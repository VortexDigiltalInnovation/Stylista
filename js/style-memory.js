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


  /**
   * Capsule settimanale locale.
   * Seleziona 8–12 pezzi versatili che coprono il più possibile la settimana
   * (categorie, formalità, meteo tipico) privilegiando i capi con buon score.
   *
   * options: { maxItems?: number, targetFormality?: number, weatherWarmth?: number }
   * returns: { items: Item[], byCategory: Object, rationale: string }
   */
  function buildWeeklyCapsule(wardrobe, options = {}) {
    if (!Array.isArray(wardrobe) || !wardrobe.length) {
      return { items: [], byCategory: {}, rationale: 'Armadio vuoto.' };
    }

    const maxItems = Math.min(14, Math.max(6, Number(options.maxItems) || 10));
    const targetF = Number(options.targetFormality) || 3;
    const weatherW = Number(options.weatherWarmth) || 0; // 1-5 se noto

    const available = wardrobe.filter(it => it && it.availability === 'available');
    if (!available.length) {
      return { items: [], byCategory: {}, rationale: 'Nessun capo disponibile.' };
    }

    // Categorie essenziali da coprire
    const need = ['top', 'bottom', 'shoes', 'outerwear', 'full_body'];
    const catOf = (it) => {
      const c = String(it.category || '').toLowerCase();
      if (['top','bottom','shoes','outerwear','full_body','hat','accessories','intimo'].includes(c)) return c;
      return 'top';
    };

    // Score composito: memoria + copertura formalità + calore
    const scored = available.map(it => {
      let s = getItemScore(it);
      const formality = Number(it.formality) || 3;
      const warmth = Number(it.warmth_level) || 3;
      // penalizza estremi se target è medio
      s *= 1 - Math.min(0.35, Math.abs(formality - targetF) * 0.08);
      if (weatherW >= 1 && weatherW <= 5) {
        s *= 1 - Math.min(0.3, Math.abs(warmth - weatherW) * 0.07);
      }
      // leggero bonus a pezzi “versatili” (formalità 2-4)
      if (formality >= 2 && formality <= 4) s *= 1.08;
      return { it, s, cat: catOf(it), formality, warmth };
    }).sort((a, b) => b.s - a.s);

    const picked = [];
    const usedIds = new Set();
    const byCat = {};

    // 1) Garantisci almeno 1 pezzo per categoria essenziale (se esiste)
    need.forEach(cat => {
      const candidate = scored.find(x => x.cat === cat && !usedIds.has(x.it.id));
      if (candidate) {
        picked.push(candidate);
        usedIds.add(candidate.it.id);
        byCat[cat] = (byCat[cat] || 0) + 1;
      }
    });

    // 1b) Per una settimana tipo: cerca un top un po' più formale e uno più casual
    const formalTop = scored.find(x => x.cat === 'top' && x.formality >= 3.5 && !usedIds.has(x.it.id));
    const casualTop = scored.find(x => x.cat === 'top' && x.formality <= 2.5 && !usedIds.has(x.it.id));
    [formalTop, casualTop].forEach(row => {
      if (row && picked.length < maxItems) {
        picked.push(row);
        usedIds.add(row.it.id);
        byCat.top = (byCat.top || 0) + 1;
      }
    });

    // 2) Riempi fino a maxItems privilegiando score e varietà di colore
    const colors = new Set(picked.map(x => String(x.it.primary_color || '').toLowerCase()).filter(Boolean));
    for (const row of scored) {
      if (picked.length >= maxItems) break;
      if (usedIds.has(row.it.id)) continue;
      // evita troppi pezzi della stessa categoria stretta
      const count = byCat[row.cat] || 0;
      const limit = row.cat === 'top' || row.cat === 'bottom' ? 4 : row.cat === 'shoes' ? 2 : row.cat === 'outerwear' ? 2 : 2;
      if (count >= limit) continue;
      const color = String(row.it.primary_color || '').toLowerCase();
      // leggero bias verso nuovi colori se già ne abbiamo 3+
      if (colors.size >= 3 && color && colors.has(color) && Math.random() > 0.65) continue;
      picked.push(row);
      usedIds.add(row.it.id);
      byCat[row.cat] = count + 1;
      if (color) colors.add(color);
    }

    // Ordina per categoria “logica” di vestizione
    const order = { full_body: 0, top: 1, bottom: 2, outerwear: 3, shoes: 4, hat: 5, accessories: 6, intimo: 7 };
    picked.sort((a, b) => (order[a.cat] ?? 9) - (order[b.cat] ?? 9) || b.s - a.s);

    const items = picked.map(x => x.it);
    const n = items.length;
    const hasFormal = picked.some(x => x.formality >= 3.5);
    const hasCasual = picked.some(x => x.formality <= 2.5);
    let rationale = n
      ? `Capsule di ${n} pezzi per 5–7 giorni: categorie coperte, gusto personale e meteo considerati.`
      : 'Non è stato possibile costruire una capsule.';
    if (n && hasFormal && hasCasual) rationale += ' Include pezzi più formali e più casual.';
    else if (n && hasFormal) rationale += ' Orientata un po’ più sul formale.';
    else if (n && hasCasual) rationale += ' Orientata un po’ più sul casual.';

    return { items, byCategory: byCat, rationale, scores: picked.map(x => ({ id: x.it.id, score: x.s })) };
  }

  // API pubblica
  window.StylistaMemory = {
    recordOutfitSaved,
    recordFeedback,
    recordWorn,
    getItemScore,
    getUnderusedItems,
    rankItems,
    buildWeeklyCapsule,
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
