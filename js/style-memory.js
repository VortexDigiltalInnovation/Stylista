/**
 * Stylista — Style Memory & Local Ranking (v1)
 * ------------------------------------------------
 * Motore locale di memoria e ranking. Zero chiamate AI.
 * Impara dalle azioni dell'utente (uso, accettazione, rifiuto)
 * e produce punteggi utili per:
 *  - Outfit del giorno locale-first
 *  - "Indossa di più"
 *  - Capsule settimanale
 *  - Ordinamento intelligente dei candidati
 *
 * Uso:
 *   window.StylistaMemory.recordOutfitSaved(itemIds, context)
 *   window.StylistaMemory.recordFeedback(itemIds, 'like'|'dislike')
 *   window.StylistaMemory.recordWorn(itemIds)
 *   window.StylistaMemory.getItemScore(item)
 *   window.StylistaMemory.getUnderusedItems(limit)
 *   window.StylistaMemory.rankItems(items, context)
 *   window.StylistaMemory.getPreferences()
 */
(function () {
  'use strict';

  const STORAGE_KEY = 'stylista_style_memory_v1';
  const PREFS_KEY = 'stylista_style_prefs_v1';

  // Pesi del ranking (somma ~1.0). Facilmente regolabili.
  const WEIGHTS = {
    recency: 0.22,       // usato di recente → più alto (ma decade)
    frequency: 0.18,     // usato spesso → più alto
    acceptance: 0.25,    // like / accettato → molto alto
    underuseBoost: 0.15, // non usato da tanto → boost controllato
    formalityMatch: 0.10,
    colorAffinity: 0.10
  };

  // Decay: dopo quanti giorni un "uso" perde peso
  const RECENCY_HALF_LIFE_DAYS = 21;
  const UNDERUSE_START_DAYS = 18;   // dopo quanti giorni inizia il boost "indossa di più"
  const UNDERUSE_MAX_DAYS = 90;

  const defaultMemory = () => ({
    version: 1,
    items: {},          // id → { timesUsed, timesAccepted, timesRejected, timesSaved, lastUsedAt, firstSeenAt }
    outfits: {},        // id → { timesWorn, timesLiked, timesDisliked, lastWornAt }
    lastUpdated: null
  });

  const defaultPrefs = () => ({
    version: 1,
    colorScore: {},     // colore → punteggio relativo
    formalityBias: 0,   // -1 … +1 (più casual / più formale)
    layeringBias: 0,
    fitBias: {},        // slim/regular/oversize
    totalSignals: 0
  });

  function loadJson(key, fallbackFactory) {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) return fallbackFactory();
      const parsed = JSON.parse(raw);
      return parsed && typeof parsed === 'object' ? parsed : fallbackFactory();
    } catch (e) {
      return fallbackFactory();
    }
  }

  function saveJson(key, data) {
    try {
      localStorage.setItem(key, JSON.stringify(data));
    } catch (e) {
      console.warn('[StylistaMemory] save failed', e);
    }
  }

  let memory = loadJson(STORAGE_KEY, defaultMemory);
  let prefs = loadJson(PREFS_KEY, defaultPrefs);

  function ensureItem(id) {
    if (!id) return null;
    if (!memory.items[id]) {
      memory.items[id] = {
        timesUsed: 0,
        timesAccepted: 0,
        timesRejected: 0,
        timesSaved: 0,
        lastUsedAt: null,
        firstSeenAt: new Date().toISOString()
      };
    }
    return memory.items[id];
  }

  function ensureOutfit(id) {
    if (!id) return null;
    if (!memory.outfits[id]) {
      memory.outfits[id] = {
        timesWorn: 0,
        timesLiked: 0,
        timesDisliked: 0,
        lastWornAt: null
      };
    }
    return memory.outfits[id];
  }

  function daysSince(iso) {
    if (!iso) return 9999;
    const t = new Date(iso).getTime();
    if (Number.isNaN(t)) return 9999;
    return Math.max(0, (Date.now() - t) / 86400000);
  }

  function recencyScore(lastUsedAt) {
    const d = daysSince(lastUsedAt);
    // Exponential decay
    return Math.exp(-d / RECENCY_HALF_LIFE_DAYS);
  }

  function underuseBoost(lastUsedAt, timesUsed) {
    const d = daysSince(lastUsedAt);
    if (timesUsed === 0 && d > 7) return 0.6; // mai usato e presente da un po'
    if (d < UNDERUSE_START_DAYS) return 0;
    const t = Math.min(1, (d - UNDERUSE_START_DAYS) / (UNDERUSE_MAX_DAYS - UNDERUSE_START_DAYS));
    return t * 0.85;
  }

  function acceptanceScore(stats) {
    const total = (stats.timesAccepted || 0) + (stats.timesRejected || 0);
    if (total === 0) return 0.5; // neutro
    return stats.timesAccepted / total;
  }

  function frequencyScore(timesUsed) {
    // Logaritmico: i primi usi contano di più
    return Math.min(1, Math.log1p(timesUsed || 0) / Math.log1p(12));
  }

  /** Punteggio grezzo 0-1 di un capo (senza contesto) */
  function getItemScore(itemOrId) {
    const id = typeof itemOrId === 'string' ? itemOrId : itemOrId?.id;
    const stats = memory.items[id] || ensureItem(id);
    if (!stats) return 0.5;

    const r = recencyScore(stats.lastUsedAt);
    const f = frequencyScore(stats.timesUsed);
    const a = acceptanceScore(stats);
    const u = underuseBoost(stats.lastUsedAt, stats.timesUsed);

    // Mix: vogliamo sia i preferiti sia i sottoutilizzati
    const base =
      WEIGHTS.recency * r +
      WEIGHTS.frequency * f +
      WEIGHTS.acceptance * a +
      WEIGHTS.underuseBoost * u;

    return Math.max(0.05, Math.min(0.98, base));
  }

  /** Aggiorna preferenze da un set di capi (colori, formalità…) */
  function updatePreferencesFromItems(items, signal) {
    // signal: +1 (like/accept) o -1 (dislike)
    if (!Array.isArray(items) || !items.length) return;
    const strength = Math.max(0.15, 1 / Math.sqrt(prefs.totalSignals + 1));

    items.forEach(item => {
      if (!item) return;
      const color = String(item.primary_color || '').toLowerCase().trim();
      if (color) {
        prefs.colorScore[color] = (prefs.colorScore[color] || 0) + signal * strength;
      }
      const formality = Number(item.formality);
      if (formality >= 1 && formality <= 5) {
        // formalità alta → bias positivo se signal positivo
        prefs.formalityBias += signal * ((formality - 3) / 2) * strength * 0.4;
        prefs.formalityBias = Math.max(-1, Math.min(1, prefs.formalityBias));
      }
      const fit = String(item.fit_cut || '').toLowerCase();
      if (fit) {
        prefs.fitBias[fit] = (prefs.fitBias[fit] || 0) + signal * strength;
      }
    });

    prefs.totalSignals += 1;
    saveJson(PREFS_KEY, prefs);
  }

  /** Registra che un outfit è stato salvato */
  function recordOutfitSaved(itemIds, context = {}) {
    if (!Array.isArray(itemIds)) return;
    const now = new Date().toISOString();
    itemIds.forEach(id => {
      const s = ensureItem(id);
      if (!s) return;
      s.timesSaved = (s.timesSaved || 0) + 1;
      s.lastUsedAt = now;
      s.timesUsed = (s.timesUsed || 0) + 1;
    });
    memory.lastUpdated = now;
    saveJson(STORAGE_KEY, memory);

    // Preferenze: salvare = segnale positivo leggero
    if (context.items && Array.isArray(context.items)) {
      updatePreferencesFromItems(context.items, 0.6);
    }
  }

  /** Registra feedback esplicito (like / dislike) su un set di capi */
  function recordFeedback(itemIds, type, items = null) {
    if (!Array.isArray(itemIds)) return;
    const positive = type === 'like' || type === 'accept' || type === 'worn';
    const now = new Date().toISOString();

    itemIds.forEach(id => {
      const s = ensureItem(id);
      if (!s) return;
      if (positive) {
        s.timesAccepted = (s.timesAccepted || 0) + 1;
        s.timesUsed = (s.timesUsed || 0) + 1;
        s.lastUsedAt = now;
      } else {
        s.timesRejected = (s.timesRejected || 0) + 1;
      }
    });

    memory.lastUpdated = now;
    saveJson(STORAGE_KEY, memory);

    if (items) updatePreferencesFromItems(items, positive ? 1 : -1);
  }

  /** Registra che l'utente ha effettivamente indossato l'outfit */
  function recordWorn(itemIds, outfitId = null) {
    recordFeedback(itemIds, 'worn');
    if (outfitId) {
      const o = ensureOutfit(outfitId);
      if (o) {
        o.timesWorn = (o.timesWorn || 0) + 1;
        o.lastWornAt = new Date().toISOString();
        saveJson(STORAGE_KEY, memory);
      }
    }
  }

  /** Capi sottoutilizzati (per "Indossa di più") */
  function getUnderusedItems(wardrobe, limit = 8) {
    if (!Array.isArray(wardrobe)) return [];
    return wardrobe
      .filter(item => item && item.availability !== 'unavailable')
      .map(item => {
        const stats = memory.items[item.id] || {};
        const days = daysSince(stats.lastUsedAt || item.addedAt || item.firstSeenAt);
        const score = underuseBoost(stats.lastUsedAt, stats.timesUsed || 0);
        return { item, days, score, timesUsed: stats.timesUsed || 0 };
      })
      .filter(x => x.score > 0.15 || x.timesUsed === 0)
      .sort((a, b) => b.score - a.score || b.days - a.days)
      .slice(0, limit);
  }

  /**
   * Ordina una lista di capi per un contesto (meteo, formalità target, ecc.)
   * context = { targetFormality?: 1-5, preferredColors?: string[], weatherWarmth?: 1-5 }
   */
  function rankItems(items, context = {}) {
    if (!Array.isArray(items)) return [];
    const targetF = Number(context.targetFormality) || 0;
    const preferred = new Set((context.preferredColors || []).map(c => String(c).toLowerCase()));

    return items
      .map(item => {
        let score = getItemScore(item);

        // Affinità colore dalle preferenze apprese
        const color = String(item.primary_color || '').toLowerCase();
        if (color && prefs.colorScore[color] !== undefined) {
          score += Math.max(-0.12, Math.min(0.12, prefs.colorScore[color] * 0.08));
        }
        if (preferred.has(color)) score += 0.06;

        // Formalità
        if (targetF >= 1 && targetF <= 5) {
          const diff = Math.abs((Number(item.formality) || 3) - targetF);
          score += (1 - diff / 4) * WEIGHTS.formalityMatch;
        }

        // Bias formale/casual appreso
        const formality = Number(item.formality) || 3;
        score += prefs.formalityBias * ((formality - 3) / 2) * 0.08;

        return { item, score: Math.max(0.02, Math.min(0.99, score)) };
      })
      .sort((a, b) => b.score - a.score);
  }

  /** Preferenze correnti (per debug o UI) */
  function getPreferences() {
    return {
      ...prefs,
      topColors: Object.entries(prefs.colorScore || {})
        .sort((a, b) => b[1] - a[1])
        .slice(0, 8)
        .map(([color, score]) => ({ color, score }))
    };
  }

  /** Statistiche di un capo (per UI) */
  function getItemStats(id) {
    return memory.items[id] ? { ...memory.items[id] } : null;
  }

  /** Inizializza campi mancanti su un array di capi (migrazione leggera) */
  function hydrateWardrobe(wardrobe) {
    if (!Array.isArray(wardrobe)) return;
    let changed = false;
    wardrobe.forEach(item => {
      if (!item || !item.id) return;
      if (!memory.items[item.id]) {
        ensureItem(item.id);
        changed = true;
      }
    });
    if (changed) saveJson(STORAGE_KEY, memory);
  }

  /** Reset completo (per debug / impostazioni) */
  function reset() {
    memory = defaultMemory();
    prefs = defaultPrefs();
    saveJson(STORAGE_KEY, memory);
    saveJson(PREFS_KEY, prefs);
  }

  // API pubblica
  window.StylistaMemory = {
    recordOutfitSaved,
    recordFeedback,
    recordWorn,
    getItemScore,
    getUnderusedItems,
    rankItems,
    getPreferences,
    getItemStats,
    hydrateWardrobe,
    reset,
    // esposti per eventuale UI avanzata
    _getRawMemory: () => memory,
    _getRawPrefs: () => prefs
  };

  // Auto-hydrate se state è già presente
  document.addEventListener('stylista:scripts-ready', () => {
    try {
      if (window.state && Array.isArray(window.state.wardrobe)) {
        window.StylistaMemory.hydrateWardrobe(window.state.wardrobe);
      }
    } catch (e) {}
  });

  console.info('[StylistaMemory] modulo caricato');
})();
