/**
 * Stylista — Style Memory UI (v1)
 * ------------------------------------------------
 * Interfaccia visibile per il motore locale:
 *  - Card "Indossa di più" in home
 *  - Pulsanti Mi piace / Non mi piace sugli outfit
 *  - Badge leggero di "memoria" sui capi (opzionale)
 *
 * Dipende da window.StylistaMemory (style-memory.js)
 */
(function () {
  'use strict';

  const UNDERUSED_LIMIT = 5;

  function $(id) { return document.getElementById(id); }


  function ensureMemoryStatus() {
    let bar = $('memoryStatusBar');
    if (bar) return bar;
    const home = $('panel-home');
    if (!home) return null;
    bar = document.createElement('div');
    bar.id = 'memoryStatusBar';
    bar.className = 'memory-status';
    bar.hidden = true;
    bar.setAttribute('aria-live', 'polite');
    bar.innerHTML = `<span class="memory-status-dot" aria-hidden="true"></span><span class="memory-status-text" id="memoryStatusText"></span>`;

    const stats = home.querySelector('.ui-stats');
    if (stats && stats.parentNode) {
      stats.parentNode.insertBefore(bar, stats.nextSibling);
    } else {
      home.insertBefore(bar, home.firstChild);
    }
    return bar;
  }

  function renderMemoryStatus() {
    if (!window.StylistaMemory) return;
    const bar = ensureMemoryStatus();
    if (!bar) return;
    const textEl = $('memoryStatusText');
    let prefs = { totalSignals: 0, topColors: [] };
    try { prefs = window.StylistaMemory.getPreferences() || prefs; } catch (e) {}

    const signals = prefs.totalSignals || 0;
    const under = (window.state && Array.isArray(state.wardrobe))
      ? window.StylistaMemory.getUnderusedItems(state.wardrobe, 20)
      : [];

    if (signals < 1 && under.length < 2) {
      bar.hidden = true;
      return;
    }

    bar.hidden = false;
    let msg = '';
    if (signals >= 8) {
      msg = 'Memoria attiva · i look del giorno e la capsule seguono i tuoi gusti';
    } else if (signals >= 3) {
      msg = 'Memoria in apprendimento · ' + signals + ' segnali registrati';
    } else if (signals >= 1) {
      msg = 'Memoria avviata · continua a dare feedback per personalizzare';
    } else {
      msg = 'Ci sono capi da riscoprire · guarda «Indossa di più»';
    }
    if (prefs.topColors && prefs.topColors.length) {
      const top = prefs.topColors[0];
      if (top && top.score > 0.3) msg += ' · colore in salita: ' + top.color;
    }
    if (textEl) textEl.textContent = msg;
  }


  function ensureInsightsCard() {
    let card = $('memoryInsightsCard');
    if (card) return card;
    const profile = $('panel-profile');
    if (!profile) return null;

    card = document.createElement('section');
    card.id = 'memoryInsightsCard';
    card.className = 'card memory-insights';
    card.setAttribute('aria-label', 'Cosa ha imparato Stylista');
    card.innerHTML = `
      <div class="memory-head">
        <h2>Cosa ha imparato su di te</h2>
        <p class="sub">Segnali raccolti da like, rifiuti, salvataggi e usi. Tutto resta su questo dispositivo.</p>
      </div>
      <div id="memoryInsightsBody" class="memory-insights-body">
        <p class="sub">Ancora pochi dati: usa l’app, salva outfit e dai feedback.</p>
      </div>
      <div class="memory-insights-actions">
        <button type="button" class="secondary" id="memoryInsightsRefresh">Aggiorna</button>
        <button type="button" class="secondary" id="memoryInsightsAiBtn">Sintesi AI</button>
      </div>
      <div id="memoryInsightsAi" class="memory-ai-result" hidden></div>
    `;

    const intro = profile.querySelector('.screen-intro');
    if (intro && intro.parentNode) {
      intro.parentNode.insertBefore(card, intro.nextSibling);
    } else {
      profile.insertBefore(card, profile.firstChild);
    }

    card.querySelector('#memoryInsightsRefresh').addEventListener('click', renderInsights);
    card.querySelector('#memoryInsightsAiBtn').addEventListener('click', () => {
      if (window.StylistaMemoryAI && typeof window.StylistaMemoryAI.summarizeInsights === 'function') {
        window.StylistaMemoryAI.summarizeInsights();
      } else {
        toast('Modulo AI non pronto');
      }
    });
    return card;
  }

  function loadWardrobeIndex() {
    // state può non essere su window: leggi anche da localStorage
    let list = [];
    try {
      if (window.state && Array.isArray(window.state.wardrobe)) list = window.state.wardrobe;
      else if (typeof state !== 'undefined' && state && Array.isArray(state.wardrobe)) list = state.wardrobe;
    } catch (e) {}
    if (!list.length) {
      try {
        const raw = localStorage.getItem('wardrobe_mvp_wardrobe_meta');
        const parsed = raw ? JSON.parse(raw) : [];
        if (Array.isArray(parsed)) list = parsed;
      } catch (e) {}
    }
    const byId = Object.create(null);
    list.forEach(it => { if (it && it.id) byId[String(it.id)] = it; });
    return { list, byId };
  }

  function itemLabel(it, id) {
    if (!it) return 'Capo';
    const name = String(it.sub_category || it.name || it.category || '').trim();
    if (name && !/^item[_-]/i.test(name)) return name;
    const cat = String(it.category || '').trim();
    if (cat) return cat;
    return 'Capo';
  }

  function renderInsights() {
    if (!window.StylistaMemory) return;
    const card = ensureInsightsCard();
    if (!card) return;
    const body = $('memoryInsightsBody');
    if (!body) return;

    const prefs = window.StylistaMemory.getPreferences() || {};
    const raw = window.StylistaMemory._getRawMemory ? window.StylistaMemory._getRawMemory() : { items: {} };
    const items = raw.items || {};
    const { list: wardrobe, byId } = loadWardrobeIndex();

    const signals = prefs.totalSignals || 0;
    const ranked = Object.entries(items).map(([id, st]) => {
      const it = byId[String(id)];
      const used = st.timesUsed || 0;
      const accepted = st.timesAccepted || 0;
      const rejected = st.timesRejected || 0;
      const saved = st.timesSaved || 0;
      const active = used + accepted + rejected + saved;
      return {
        id,
        name: itemLabel(it, id),
        color: it ? String(it.primary_color || '') : '',
        used, accepted, rejected, saved, active,
        score: window.StylistaMemory.getItemScore(id)
      };
    }).sort((a, b) => b.score - a.score);

    // "Con storia" = almeno un uso/feedback/salvataggio (non solo hydrate)
    const withHistory = ranked.filter(x => x.active > 0);
    const loved = withHistory.filter(x => x.accepted > 0 || x.used > 0).slice(0, 5);
    // Da riscoprire: preferisci capi dell'armadio mai usati, con nome leggibile
    let cold = ranked.filter(x => x.active === 0).slice(0, 5);
    if (!cold.length) {
      cold = wardrobe.filter(it => {
        const st = items[it.id];
        return !st || ((st.timesUsed || 0) + (st.timesAccepted || 0) + (st.timesSaved || 0) === 0);
      }).slice(0, 5).map(it => ({
        id: it.id,
        name: itemLabel(it, it.id),
        color: String(it.primary_color || ''),
        used: 0, active: 0
      }));
    }

    const topColors = (prefs.topColors || []).slice(0, 6);
    const bias = Number(prefs.formalityBias) || 0;
    let biasLabel = 'neutra';
    if (bias > 0.25) biasLabel = 'più formale';
    else if (bias < -0.25) biasLabel = 'più casual';

    let html = '';
    html += '<div class="insight-stat"><strong>' + signals + '</strong><span>segnali di preferenza</span></div>';
    html += '<div class="insight-stat"><strong>' + withHistory.length + '</strong><span>capi usati o valutati</span></div>';
    html += '<div class="insight-stat"><strong>' + biasLabel + '</strong><span>tendenza formalità</span></div>';

    if (signals < 1 && withHistory.length === 0) {
      html += '<p class="sub" style="margin-top:10px">Ancora pochi dati: salva un outfit o usa ♥ / ✕ / Indossato sotto un look, poi torna qui.</p>';
    }

    if (topColors.length) {
      html += '<h3 class="insight-h">Colori in salita</h3><ul class="insight-list">';
      topColors.forEach(c => {
        html += '<li><span class="insight-swatch" style="background:' + escapeHtml(safeColor(c.color)) + '"></span>' + escapeHtml(c.color) + '</li>';
      });
      html += '</ul>';
    }

    if (loved.length) {
      html += '<h3 class="insight-h">Più in evidenza</h3><ul class="insight-list">';
      loved.forEach(x => {
        html += '<li><strong>' + escapeHtml(x.name) + '</strong> <span class="sub">' + escapeHtml(x.color) + (x.used ? ' · usi ' + x.used : '') + (x.accepted ? ' · ♥ ' + x.accepted : '') + '</span></li>';
      });
      html += '</ul>';
    }

    if (cold.length) {
      html += '<h3 class="insight-h">Da riscoprire</h3><ul class="insight-list">';
      cold.forEach(x => {
        const detail = x.color ? (escapeHtml(x.color) + ' · mai usato') : 'mai usato';
        html += '<li><strong>' + escapeHtml(x.name) + '</strong> <span class="sub">' + detail + '</span></li>';
      });
      html += '</ul>';
    }

    body.innerHTML = html;
  }

  function safeColor(c) {
    const s = String(c || '').trim();
    if (/^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(s)) return s;
    // nomi semplici: lascia un neutro se non è un colore CSS ovvio
    if (/^(nero|black)$/i.test(s)) return '#111';
    if (/^(bianco|white)$/i.test(s)) return '#f5f5f5';
    if (/^(blu|blue|navy)$/i.test(s)) return '#1e3a5f';
    if (/^(rosso|red)$/i.test(s)) return '#a33';
    if (/^(verde|green)$/i.test(s)) return '#2f6b4f';
    if (/^(beige|crema|cream)$/i.test(s)) return '#e8dcc8';
    if (/^(grigio|gray|grey)$/i.test(s)) return '#888';
    if (/^(marrone|brown)$/i.test(s)) return '#6b4a2e';
    if (/^(rosa|pink)$/i.test(s)) return '#e7a7b5';
    return 'color-mix(in srgb, currentColor 20%, transparent)';
  }



  const WHATIF_COLORS = [
    { id: 'navy', label: 'Navy', hex: '#1e3a5f' },
    { id: 'black', label: 'Nero', hex: '#1a1a1a' },
    { id: 'white', label: 'Bianco', hex: '#f4f1ea' },
    { id: 'beige', label: 'Beige', hex: '#d9c3a3' },
    { id: 'olive', label: 'Oliva', hex: '#5c6b4a' },
    { id: 'burgundy', label: 'Bordeaux', hex: '#6e2a32' },
    { id: 'camel', label: 'Cammello', hex: '#c49a6c' },
    { id: 'slate', label: 'Ardesia', hex: '#6b7280' },
    { id: 'cream', label: 'Crema', hex: '#f0e6d2' },
    { id: 'forest', label: 'Verde bosco', hex: '#2f5d50' }
  ];

  function ensureWhatIfInEditModal() {
    const form = $('editItemForm');
    if (!form || $('whatIfBox')) return;
    const box = document.createElement('div');
    box.id = 'whatIfBox';
    box.className = 'whatif-box';
    box.innerHTML = `
      <h3 class="whatif-title">E se fosse…</h3>
      <p class="sub">Anteprima colore locale sul capo (non modifica l’originale). Opzionale: consiglio AI.</p>
      <div class="whatif-swatches" id="whatIfSwatches"></div>
      <canvas id="whatIfCanvas" class="whatif-canvas" width="320" height="320" hidden></canvas>
      <p class="sub" id="whatIfNote" hidden></p>
      <button type="button" class="secondary" id="whatIfAiBtn" hidden>Consiglio AI su questo colore</button>
      <div id="whatIfAiResult" class="memory-ai-result" hidden></div>
    `;
    form.appendChild(box);

    const sw = $('whatIfSwatches');
    WHATIF_COLORS.forEach(c => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'whatif-swatch';
      b.title = c.label;
      b.dataset.hex = c.hex;
      b.dataset.label = c.label;
      b.style.setProperty('background', c.hex, 'important'); // le regole globali dei pulsanti usano !important e coprivano il colore
      b.setAttribute('aria-label', 'Anteprima in ' + c.label);
      b.addEventListener('click', () => applyWhatIfColor(c));
      sw.appendChild(b);
    });

    const aiBtn = $('whatIfAiBtn');
    if (aiBtn) aiBtn.addEventListener('click', () => {
      if (window.StylistaMemoryAI && window.StylistaMemoryAI.whatIfColorAdvice) {
        window.StylistaMemoryAI.whatIfColorAdvice(window.__whatIfCurrent);
      }
    });
  }

  async function resolveItemImageSrc(item) {
    if (!item) return '';
    if (item.imageDataUrl && String(item.imageDataUrl).startsWith('data:image')) return item.imageDataUrl;
    if (item.image && String(item.image).startsWith('data:image')) return item.image;
    // IndexedDB
    try {
      if (item.imageId && typeof getImageFromIDB === 'function') {
        const u = await getImageFromIDB(item.imageId);
        if (u && String(u).startsWith('data:image')) {
          item.imageDataUrl = u; // cache in memoria sessione
          return u;
        }
      }
    } catch (e) {}
    // DOM: miniatura già in pagina
    try {
      const tile = document.querySelector('.photo-tile[data-item-id="' + item.id + '"] img, [data-item-id="' + item.id + '"] img');
      if (tile && tile.src) return tile.src;
    } catch (e) {}
    return '';
  }

  async function applyWhatIfColor(color) {
    const id = ($('editItemId') || {}).value;
    let item = null;
    try {
      const wardrobe = (typeof state !== 'undefined' && state && state.wardrobe)
        || (window.state && window.state.wardrobe)
        || [];
      item = (wardrobe || []).find(x => x && String(x.id) === String(id));
    } catch (e) {}
    if (!item) {
      toast('Capo non trovato');
      return;
    }

    const canvas = $('whatIfCanvas');
    const note = $('whatIfNote');
    const aiBtn = $('whatIfAiBtn');
    const aiRes = $('whatIfAiResult');
    if (aiRes) { aiRes.hidden = true; aiRes.innerHTML = ''; }
    try {
      document.querySelectorAll('#whatIfSwatches .whatif-swatch').forEach(el => {
        el.classList.toggle('is-active', el.dataset.hex === color.hex);
      });
    } catch (e) {}
    if (note) {
      note.hidden = false;
      note.textContent = 'Preparazione anteprima «' + color.label + '»…';
    }

    const src = await resolveItemImageSrc(item);
    if (!src || !canvas) {
      if (note) {
        note.textContent = 'Senza foto del capo: prova «' + color.label + '» al posto di «' + (item.primary_color || 'colore attuale') + '». Puoi comunque chiedere il consiglio AI.';
      }
      window.__whatIfCurrent = { item, color };
      if (aiBtn) aiBtn.hidden = false;
      return;
    }

    try {
      const img = new Image();
      // data URL non serve crossOrigin; per blob/http sì
      if (!String(src).startsWith('data:')) img.crossOrigin = 'anonymous';
      await new Promise((resolve, reject) => {
        img.onload = resolve;
        img.onerror = () => reject(new Error('immagine non caricabile'));
        img.src = src;
      });
      const max = 320;
      let w = img.naturalWidth || img.width || 320;
      let h = img.naturalHeight || img.height || 320;
      if (w > max || h > max) {
        if (w > h) { h = Math.round(h * max / w); w = max; }
        else { w = Math.round(w * max / h); h = max; }
      }
      canvas.width = w;
      canvas.height = h;
      canvas.hidden = false;
      canvas.style.display = 'block';
      const ctx = canvas.getContext('2d', { willReadFrequently: true });
      ctx.clearRect(0, 0, w, h);
      ctx.drawImage(img, 0, 0, w, h);
      let imageData;
      try {
        imageData = ctx.getImageData(0, 0, w, h);
      } catch (sec) {
        // canvas tainted: mostra originale senza tinta
        if (note) note.textContent = 'Anteprima originale (tinta non applicabile su questa foto). Colore scelto: ' + color.label;
        window.__whatIfCurrent = { item, color };
        if (aiBtn) aiBtn.hidden = false;
        return;
      }
      const d = imageData.data;
      const tr = parseInt(color.hex.slice(1, 3), 16);
      const tg = parseInt(color.hex.slice(3, 5), 16);
      const tb = parseInt(color.hex.slice(5, 7), 16);
      for (let i = 0; i < d.length; i += 4) {
        const a = d[i + 3];
        if (a < 20) continue;
        const r = d[i], g = d[i + 1], b = d[i + 2];
        const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
        if (lum > 248 || lum < 8) continue;
        // mix più deciso per vedere la differenza
        const mix = 0.72;
        const scale = lum / 255;
        d[i]     = Math.min(255, Math.round(r * (1 - mix) + tr * scale * mix + tr * 0.12));
        d[i + 1] = Math.min(255, Math.round(g * (1 - mix) + tg * scale * mix + tg * 0.12));
        d[i + 2] = Math.min(255, Math.round(b * (1 - mix) + tb * scale * mix + tb * 0.12));
      }
      ctx.putImageData(imageData, 0, 0);
      if (note) {
        note.hidden = false;
        note.textContent = 'Anteprima «' + color.label + '» (indicativa). L’originale non è stato modificato.';
      }
      window.__whatIfCurrent = { item, color, previewDataUrl: canvas.toDataURL('image/jpeg', 0.85) };
      if (aiBtn) aiBtn.hidden = false;
    } catch (e) {
      if (note) {
        note.hidden = false;
        note.textContent = 'Anteprima non disponibile. Colore scelto: ' + color.label + '. Puoi chiedere comunque un consiglio AI.';
      }
      window.__whatIfCurrent = { item, color };
      if (aiBtn) aiBtn.hidden = false;
    }
  }


  function ensureHomeExtrasDrawer() {
    let drawer = $('homeExtrasDrawer');
    if (drawer) return drawer;
    const home = $('panel-home');
    if (!home) return null;

    drawer = document.createElement('details');
    drawer.id = 'homeExtrasDrawer';
    drawer.className = 'home-extras-drawer';
    drawer.innerHTML = `
      <summary class="home-extras-summary">
        <span>Altro per oggi</span>
        <span class="home-extras-badge" id="homeExtrasBadge" hidden></span>
      </summary>
      <div class="home-extras-body" id="homeExtrasBody"></div>
    `;

    // Inserisci dopo daily outfit (o dopo morning se daily manca)
    const daily = $('dailyOutfitCard');
    const morning = $('memoryMorningAgent');
    const anchor = daily || morning;
    if (anchor && anchor.parentNode) {
      anchor.parentNode.insertBefore(drawer, anchor.nextSibling);
    } else {
      home.appendChild(drawer);
    }
    return drawer;
  }

  function parkInHomeExtras(el) {
    if (!el) return;
    const drawer = ensureHomeExtrasDrawer();
    if (!drawer) return;
    const body = $('homeExtrasBody');
    if (!body) return;
    if (el.parentNode === body) return;
    // evita doppi spostamenti confusi
    body.appendChild(el);
  }

  function restructureHomeLayout() {
    const home = $('panel-home');
    if (!home) return;

    ensureHomeExtrasDrawer();

    // Ordine ideale sopra: stats → morning → weather compatto → daily
    const stats = home.querySelector('.ui-stats');
    const morning = $('memoryMorningAgent');
    const weather = $('homeWeatherBox');
    const daily = $('dailyOutfitCard');
    const status = $('memoryStatusBar');

    // Status memoria: riga discreta vicino al morning, non hero
    if (status && morning && morning.parentNode) {
      if (status.parentNode !== morning.parentNode || status.nextSibling !== morning) {
        morning.parentNode.insertBefore(status, morning);
      }
      status.classList.add('memory-status-compact');
    }

    // Weather dopo morning, prima del daily — stile compatto
    if (weather) {
      weather.classList.add('home-weather-compact');
      if (daily && daily.parentNode) {
        daily.parentNode.insertBefore(weather, daily);
      }
    }

    // Strumenti secondari nel drawer
    parkInHomeExtras($('memoryUnderusedCard'));
    parkInHomeExtras($('memoryCapsuleCard'));
    parkInHomeExtras($('memoryStyleCheckCard'));
    // install invitation e saved home section: sotto il drawer se presenti
    const install = $('installInvitation');
    const saved = $('savedHomeSection');
    const drawer = $('homeExtrasDrawer');
    if (drawer && drawer.parentNode) {
      if (install && install.parentNode !== drawer.parentNode) {
        // lascia install dopo drawer
        drawer.parentNode.insertBefore(install, drawer.nextSibling);
      }
      if (saved) {
        // saved dopo install o drawer
        const after = install && install.parentNode ? install : drawer;
        if (after && after.parentNode) after.parentNode.insertBefore(saved, after.nextSibling);
      }
    }

    // Badge sul drawer se ci sono capi da riscoprire
    try {
      updateHomeExtrasBadge();
    } catch (e) {}

    // Demote AI primary buttons in daily card
    const dailyAi = $('dailyAiEnhanceBtn');
    if (dailyAi) {
      dailyAi.classList.add('linkish');
      dailyAi.classList.remove('primary');
      if (!dailyAi.classList.contains('secondary')) dailyAi.classList.add('secondary');
    }
  }

  function updateHomeExtrasBadge() {
    const badge = $('homeExtrasBadge');
    if (!badge || !window.StylistaMemory || !window.state) return;
    const n = window.StylistaMemory.getUnderusedItems(state.wardrobe || [], 8).length;
    if (n > 0) {
      badge.hidden = false;
      badge.textContent = n + (n === 1 ? ' capo da riscoprire' : ' capi da riscoprire');
    } else {
      badge.hidden = true;
      badge.textContent = '';
    }
  }


  function ensureUnderusedCard() {
    let card = $('memoryUnderusedCard');
    if (card) return card;

    const home = $('panel-home');
    if (!home) return null;

    card = document.createElement('section');
    card.id = 'memoryUnderusedCard';
    card.className = 'card memory-underused';
    card.setAttribute('aria-label', 'Capi da riscoprire');
    card.hidden = true;
    card.innerHTML = `
      <div class="memory-head">
        <h2>Indossa di più</h2>
        <p class="sub">Capi che hai usato poco o da tempo. Riscoprirli rende l’armadio più vivo.</p>
      </div>
      <div class="memory-grid" id="memoryUnderusedGrid"></div>
      <p class="sub memory-empty" id="memoryUnderusedEmpty" hidden>Ancora pochi dati: usa e salva qualche outfit e qui compariranno i capi da riscoprire.</p>
    `;

    // Inserisci dopo la card dell’outfit del giorno, prima dell’invito install / saved
    const daily = $('dailyOutfitCard');
    const install = $('installInvitation');
    const saved = $('savedHomeSection');
    const anchor = daily || install || saved;
    if (anchor && anchor.parentNode) {
      anchor.parentNode.insertBefore(card, anchor.nextSibling);
    } else {
      home.appendChild(card);
    }
    return card;
  }

  function renderUnderused() {
    if (!window.StylistaMemory || !window.state || !Array.isArray(state.wardrobe)) return;

    const card = ensureUnderusedCard();
    if (!card) return;

    const grid = $('memoryUnderusedGrid');
    const empty = $('memoryUnderusedEmpty');
    if (!grid) return;

    const list = window.StylistaMemory.getUnderusedItems(state.wardrobe, UNDERUSED_LIMIT);
    grid.replaceChildren();

    if (!list.length) {
      card.hidden = state.wardrobe.length < 4; // nascondi solo se armadio quasi vuoto
      if (empty) empty.hidden = false;
      return;
    }

    card.hidden = false;
    if (empty) empty.hidden = true;

    try { updateHomeExtrasBadge(); } catch (e) {}
    list.forEach(({ item, days, timesUsed }) => {
      const el = document.createElement('article');
      el.className = 'memory-item';
      el.dataset.id = item.id;

      const imgSrc = item.imageDataUrl || '';
      const title = item.sub_category || item.category || 'Capo';
      const color = item.primary_color || '';
      const daysLabel = timesUsed === 0
        ? 'Mai usato'
        : (days >= 60 ? 'Oltre 2 mesi' : days >= 30 ? 'Oltre 1 mese' : days >= 14 ? '2+ settimane' : 'Di recente poco');

      el.innerHTML = `
        <div class="memory-thumb">${imgSrc ? `<img src="${imgSrc}" alt="" loading="lazy">` : '<span class="memory-ph">◇</span>'}</div>
        <div class="memory-meta">
          <strong>${escapeHtml(title)}</strong>
          <span>${escapeHtml(color)}</span>
          <small>${daysLabel}</small>
        </div>
        <div class="memory-item-actions">
          <button type="button" class="secondary memory-use" data-id="${item.id}">Usa in un look</button>
          <button type="button" class="secondary memory-reinsert" data-id="${item.id}">Come reinserirlo</button>
        </div>
      `;
      grid.appendChild(el);
    });
  }

  function escapeHtml(s) {
    return String(s || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  /** Aggiunge i pulsanti feedback a una card outfit già renderizzata */
  function enhanceOutfitCard(card, itemIds, items) {
    if (!card || !window.StylistaMemory) return;
    if (card.querySelector('.memory-feedback')) return; // già presente

    const bar = document.createElement('div');
    bar.className = 'memory-feedback';
    bar.innerHTML = `
      <span class="memory-feedback-label">Ti piace?</span>
      <button type="button" class="memory-btn memory-like" title="Mi piace" aria-label="Mi piace">♥</button>
      <button type="button" class="memory-btn memory-dislike" title="Non fa per me" aria-label="Non fa per me">✕</button>
      <button type="button" class="memory-btn memory-worn secondary" title="L’ho indossato" aria-label="L’ho indossato">Indossato</button>
    `;

    const like = bar.querySelector('.memory-like');
    const dislike = bar.querySelector('.memory-dislike');
    const worn = bar.querySelector('.memory-worn');

    const lock = () => {
      like.disabled = true;
      dislike.disabled = true;
      worn.disabled = true;
    };

    like.addEventListener('click', () => {
      window.StylistaMemory.recordFeedback(itemIds, 'like', items);
      lock();
      like.classList.add('on');
      toast('Preferenza salvata · l’app impara');
      renderUnderused();
      renderMemoryStatus();
      renderCapsule(false);
    });

    dislike.addEventListener('click', () => {
      window.StylistaMemory.recordFeedback(itemIds, 'dislike', items);
      lock();
      dislike.classList.add('on');
      toast('Segnalato · terrò conto');
      renderUnderused();
      renderMemoryStatus();
      renderCapsule(false);
    });

    worn.addEventListener('click', () => {
      window.StylistaMemory.recordWorn(itemIds);
      lock();
      worn.classList.add('on');
      worn.textContent = 'Indossato ✓';
      toast('Registrato come indossato');
      renderUnderused();
      renderMemoryStatus();
      renderCapsule(false);
    });

    card.appendChild(bar);
  }

  function toast(msg) {
    try {
      // riusa eventuale sistema toast esistente
      if (window.setStatus && document.getElementById('outfitStatus')) {
        window.setStatus(document.getElementById('outfitStatus'), msg, 'ok');
        return;
      }
    } catch (e) {}
    // fallback leggero
    let t = document.getElementById('memoryToast');
    if (!t) {
      t = document.createElement('div');
      t.id = 'memoryToast';
      t.className = 'memory-toast';
      document.body.appendChild(t);
    }
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(t._timer);
    t._timer = setTimeout(() => t.classList.remove('show'), 2200);
  }

  /** Osserva il contenitore degli outfit generati e aggiunge i feedback */
  function watchOutfitResults() {
    const results = $('outfitResults');
    if (!results || results._memoryObserved) return;
    results._memoryObserved = true;

    const observer = new MutationObserver(() => {
      results.querySelectorAll('.outfit-card').forEach(card => {
        if (card.querySelector('.memory-feedback')) return;
        let ids = [];
        if (card.dataset.itemIds) {
          ids = card.dataset.itemIds.split(',').map(s => s.trim()).filter(Boolean);
        }
        if (!ids.length) {
          card.querySelectorAll('[data-item-id]').forEach(n => {
            if (n.dataset.itemId) ids.push(n.dataset.itemId);
          });
        }
        if (!ids.length) {
          card.querySelectorAll('img[data-id], [data-id]').forEach(n => {
            if (n.dataset.id && !ids.includes(n.dataset.id)) ids.push(n.dataset.id);
          });
        }
        if (!ids.length) return;
        const items = ids.map(id => (window.state && state.wardrobe || []).find(x => x.id === id)).filter(Boolean);
        enhanceOutfitCard(card, ids, items);
      });
    });

    observer.observe(results, { childList: true, subtree: true });
  }

  /** Click su "Usa in un look" / "Come reinserirlo" */
  function wireUnderusedClicks() {
    document.addEventListener('click', (e) => {
      const reinsert = e.target.closest('.memory-reinsert');
      if (reinsert) {
        const id = reinsert.dataset.id;
        if (!id) return;
        if (window.StylistaMemoryAI && typeof window.StylistaMemoryAI.reinsertItem === 'function') {
          window.StylistaMemoryAI.reinsertItem(id, reinsert);
        } else {
          toast('Modulo AI non pronto');
        }
        return;
      }
      const btn = e.target.closest('.memory-use');
      if (!btn) return;
      const id = btn.dataset.id;
      if (!id) return;
      try {
        if (window.WardrobeNavigation) window.WardrobeNavigation.go('stylist');
        const item = (state.wardrobe || []).find(x => x.id === id);
        if (item) {
          toast((item.sub_category || item.category || 'Capo') + ' · usalo come base del prossimo look');
        }
      } catch (err) {}
    });
  }


  function ensureCapsuleCard() {
    let card = $('memoryCapsuleCard');
    if (card) return card;

    const home = $('panel-home');
    if (!home) return null;

    card = document.createElement('section');
    card.id = 'memoryCapsuleCard';
    card.className = 'card memory-capsule';
    card.setAttribute('aria-label', 'Capsule della settimana');
    card.hidden = true;
    card.innerHTML = `
      <div class="memory-head">
        <h2>Capsule della settimana</h2>
        <p class="sub" id="memoryCapsuleRationale">Un set ridotto di pezzi versatili per vivere 5–7 giorni senza ripensamenti.</p>
      </div>
      <div class="memory-grid" id="memoryCapsuleGrid"></div>
      <div class="memory-capsule-actions">
        <button type="button" class="secondary" id="memoryCapsuleRefresh">Rigenera capsule</button>
        <button type="button" class="secondary" id="memoryCapsuleSave" hidden>Salva come outfit</button>
        <button type="button" class="secondary" id="memoryCapsuleShare" hidden>Condividi</button>
        <button type="button" class="secondary" id="memoryCapsuleExport" hidden>Esporta</button>
      </div>
    `;

    const underused = $('memoryUnderusedCard');
    const daily = $('dailyOutfitCard');
    const anchor = underused || daily;
    if (anchor && anchor.parentNode) {
      anchor.parentNode.insertBefore(card, anchor.nextSibling);
    } else {
      home.appendChild(card);
    }

    const refreshBtn = card.querySelector('#memoryCapsuleRefresh');
    if (refreshBtn) refreshBtn.addEventListener('click', () => renderCapsule(true));
    const saveBtn = card.querySelector('#memoryCapsuleSave');
    if (saveBtn) saveBtn.addEventListener('click', saveCapsuleAsOutfit);
    const shareBtn = card.querySelector('#memoryCapsuleShare');
    if (shareBtn) shareBtn.addEventListener('click', shareCapsule);
    const exportBtn = card.querySelector('#memoryCapsuleExport');
    if (exportBtn) exportBtn.addEventListener('click', exportCapsule);

    return card;
  }

  let lastCapsule = null;

  function renderCapsule(forceNew) {
    if (!window.StylistaMemory || !window.state || !Array.isArray(state.wardrobe)) return;
    if (state.wardrobe.filter(i => i.availability === 'available').length < 4) {
      const c = $('memoryCapsuleCard');
      if (c) c.hidden = true;
      return;
    }

    const card = ensureCapsuleCard();
    if (!card) return;

    const grid = $('memoryCapsuleGrid');
    const rationaleEl = $('memoryCapsuleRationale');
    const saveBtn = $('memoryCapsuleSave');
    if (!grid) return;

    // Stabilità: stessa capsule per giorno salvo forceNew
    const dayKey = new Date().toISOString().slice(0, 10);
    let salt = 0;
    try { salt = forceNew ? (parseInt(localStorage.getItem('stylista_capsule_salt') || '0', 10) || 0) + 1 : (parseInt(localStorage.getItem('stylista_capsule_salt') || '0', 10) || 0); } catch (e) {}
    if (forceNew) {
      try { localStorage.setItem('stylista_capsule_salt', String(salt)); } catch (e) {}
    }

    // Stima formalità target e calore da meteo se disponibile
    let targetF = 3;
    let weatherW = 0;
    try {
      const dow = new Date().getDay();
      // Lun–Ven leggermente più formale, weekend più soft (per capsule "settimana tipo")
      targetF = (dow === 0 || dow === 6) ? 2.6 : 3.4;
    } catch (e) {}
    try {
      const snap = state.weatherSnapshot;
      if (snap && Array.isArray(snap.slots) && snap.slots.length) {
        const temps = snap.slots.slice(0, 12).map(s => s.feels ?? s.temp).filter(Number.isFinite);
        if (temps.length) {
          const avg = temps.reduce((a, b) => a + b, 0) / temps.length;
          weatherW = avg < 5 ? 5 : avg < 12 ? 4 : avg < 18 ? 3 : avg < 24 ? 2 : 1;
        }
      }
    } catch (e) {}

    // Leggera randomizzazione controllata via salt (riordina i pari merito)
    const wardrobe = state.wardrobe.slice();
    if (salt) {
      // shuffle stabile basato su salt
      wardrobe.sort((a, b) => {
        const ha = (String(a.id) + salt).split('').reduce((x, c) => x + c.charCodeAt(0), 0);
        const hb = (String(b.id) + salt).split('').reduce((x, c) => x + c.charCodeAt(0), 0);
        return (ha % 97) - (hb % 97);
      });
    }

    const result = window.StylistaMemory.buildWeeklyCapsule(wardrobe, {
      maxItems: 10,
      targetFormality: targetF,
      weatherWarmth: weatherW
    });

    lastCapsule = result;
    grid.replaceChildren();

    if (!result.items.length) {
      card.hidden = true;
      return;
    }

    card.hidden = false;
    if (rationaleEl) rationaleEl.textContent = result.rationale;
    if (saveBtn) saveBtn.hidden = false;
    const shareBtn = $('memoryCapsuleShare');
    const exportBtn = $('memoryCapsuleExport');
    if (shareBtn) shareBtn.hidden = false;
    if (exportBtn) exportBtn.hidden = false;

    result.items.forEach(item => {
      const el = document.createElement('article');
      el.className = 'memory-item';
      el.dataset.id = item.id;
      const imgSrc = item.imageDataUrl || '';
      const title = item.sub_category || item.category || 'Capo';
      const color = item.primary_color || '';
      const cat = item.category || '';
      el.innerHTML = `
        <div class="memory-thumb">${imgSrc ? `<img src="${imgSrc}" alt="" loading="lazy">` : '<span class="memory-ph">◇</span>'}</div>
        <div class="memory-meta">
          <strong>${escapeHtml(title)}</strong>
          <span>${escapeHtml(color)}</span>
          <small>${escapeHtml(cat)}</small>
        </div>
      `;
      grid.appendChild(el);
    });
  }


  function capsuleTextPayload() {
    if (!lastCapsule || !lastCapsule.items || !lastCapsule.items.length) return null;
    const lines = [];
    lines.push('Capsule Stylista · ' + new Date().toLocaleDateString('it-IT'));
    lines.push(lastCapsule.rationale || '');
    lines.push('');
    lines.push('Pezzi:');
    lastCapsule.items.forEach((it, i) => {
      const name = it.sub_category || it.category || 'Capo';
      const color = it.primary_color || '';
      const cat = it.category || '';
      lines.push((i + 1) + '. ' + name + (color ? ' · ' + color : '') + (cat ? ' (' + cat + ')' : ''));
    });
    // include AI plan if present
    try {
      const ai = document.getElementById('capsuleAiResult');
      if (ai && !ai.hidden && ai.textContent && ai.textContent.trim().length > 10) {
        lines.push('');
        lines.push('Piano settimanale:');
        lines.push(ai.innerText.trim());
      }
    } catch (e) {}
    lines.push('');
    lines.push('Generata con Stylista (armadio personale, senza pubblicare foto).');
    return lines.join('\n');
  }

  async function shareCapsule() {
    const payload = capsuleTextPayload();
    if (!payload) {
      toast('Genera prima una capsule');
      return;
    }
    try {
      if (navigator.share) {
        await navigator.share({
          title: 'Capsule Stylista',
          text: payload
        });
        toast('Capsule condivisa');
        return;
      }
    } catch (e) {
      if (e && e.name === 'AbortError') return;
    }
    try {
      await navigator.clipboard.writeText(payload);
      toast('Testo capsule copiato negli appunti');
    } catch (e) {
      // fallback download
      exportCapsule();
    }
  }

  function exportCapsule() {
    const payload = capsuleTextPayload();
    if (!payload) {
      toast('Genera prima una capsule');
      return;
    }
    try {
      const blob = new Blob([payload], { type: 'text/plain;charset=utf-8' });
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'stylista-capsule-' + new Date().toISOString().slice(0, 10) + '.txt';
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 2000);
      toast('Capsule esportata');
    } catch (e) {
      toast('Esportazione non riuscita');
    }
  }


  function saveCapsuleAsOutfit() {
    if (!lastCapsule || !lastCapsule.items || !lastCapsule.items.length || !window.state) return;
    const ids = lastCapsule.items.map(it => it.id);
    const entry = {
      id: 'capsule_' + Date.now(),
      savedAt: new Date().toISOString(),
      title: 'Capsule settimana · ' + new Date().toLocaleDateString('it-IT'),
      item_ids: ids,
      rationale: lastCapsule.rationale || 'Capsule settimanale generata localmente.',
      layering_and_shift_note: '',
      occasion: 'Settimana tipo',
      weather: '',
      upcomingWeather: '',
      favorite: false,
      providerBadge: 'Memoria locale'
    };
    try {
      state.savedOutfits = state.savedOutfits || [];
      state.savedOutfits.unshift(entry);
      if (typeof persistSavedOutfits === 'function') persistSavedOutfits();
      if (window.StylistaMemory) {
        window.StylistaMemory.recordOutfitSaved(ids, { items: lastCapsule.items, occasion: entry.occasion });
      }
      toast('Capsule salvata negli outfit');
      if (typeof renderSavedOutfits === 'function') renderSavedOutfits();
    } catch (e) {
      toast('Non è stato possibile salvare la capsule');
    }
  }

  function injectStyles() {
    if (document.getElementById('style-memory-ui-css')) return;
    const style = document.createElement('style');
    style.id = 'style-memory-ui-css';
    style.textContent = `
      .memory-status {
        display: flex;
        align-items: center;
        gap: 8px;
        margin: 10px 0 4px;
        padding: 8px 12px;
        border-radius: 999px;
        font-size: 0.82rem;
        background: color-mix(in srgb, currentColor 6%, transparent);
        border: 1px solid color-mix(in srgb, currentColor 10%, transparent);
        line-height: 1.3;
      }
      .memory-status-dot {
        width: 8px;
        height: 8px;
        border-radius: 50%;
        background: #3d9a6a;
        flex-shrink: 0;
        box-shadow: 0 0 0 3px color-mix(in srgb, #3d9a6a 25%, transparent);
      }
      .memory-status-text { opacity: 0.9; }
      .memory-why {
        margin-top: 10px;
        padding: 10px 12px;
        border-radius: 12px;
        background: color-mix(in srgb, currentColor 5%, transparent);
        border: 1px solid color-mix(in srgb, currentColor 8%, transparent);
        font-size: 0.86rem;
        line-height: 1.35;
      }
      .memory-why-label {
        display: block;
        font-size: 0.72rem;
        text-transform: uppercase;
        letter-spacing: 0.04em;
        opacity: 0.55;
        margin-bottom: 4px;
      }
      .memory-why p { margin: 0; }
      .memory-insights { margin-top: 14px; }
      .memory-insights-body { margin-top: 10px; }
      .insight-stat {
        display: inline-flex; flex-direction: column; gap: 2px;
        min-width: 96px; margin: 0 12px 12px 0; vertical-align: top;
      }
      .insight-stat strong { font-size: 1.15rem; }
      .insight-stat span { font-size: 0.75rem; opacity: 0.7; }
      .insight-h { font-size: 0.92rem; margin: 14px 0 6px; }
      .insight-list { list-style: none; padding: 0; margin: 0; }
      .insight-list li {
        display: flex; align-items: center; gap: 8px; flex-wrap: wrap;
        padding: 6px 0; border-bottom: 1px solid color-mix(in srgb, currentColor 8%, transparent);
        font-size: 0.9rem;
      }
      .insight-swatch {
        width: 14px; height: 14px; border-radius: 50%;
        border: 1px solid color-mix(in srgb, currentColor 20%, transparent);
        flex-shrink: 0;
      }
      .memory-insights-actions { display: flex; gap: 8px; flex-wrap: wrap; margin-top: 12px; }
      .whatif-box {
        margin-top: 16px; padding-top: 14px;
        border-top: 1px solid color-mix(in srgb, currentColor 10%, transparent);
      }
      .whatif-title { margin: 0 0 4px; font-size: 1rem; }
      .whatif-swatches { display: flex; flex-wrap: wrap; gap: 8px; margin: 10px 0; }
      .whatif-swatch {
        width: 32px; height: 32px; border-radius: 50% !important; border: 2px solid #fff;
        box-shadow: 0 0 0 1px color-mix(in srgb, currentColor 25%, transparent); cursor: pointer; padding: 0;
        appearance: none; -webkit-appearance: none; flex: 0 0 auto;
      }
      .whatif-swatch.is-active { box-shadow: 0 0 0 2px #1c1917; }
      .whatif-canvas {
        display: block; width: 100%; max-width: 320px; min-height: 120px; margin: 8px 0; border-radius: 12px;
        background: color-mix(in srgb, currentColor 6%, transparent);
      }

      .home-extras-drawer {
        margin: 14px 0 8px;
        border-radius: 16px;
        border: 1px solid color-mix(in srgb, currentColor 10%, transparent);
        background: color-mix(in srgb, var(--card, #f6f2ea) 92%, transparent);
        padding: 0;
        overflow: hidden;
      }
      .home-extras-summary {
        list-style: none;
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        padding: 14px 16px;
        font-weight: 600;
        font-size: 0.95rem;
      }
      .home-extras-summary::-webkit-details-marker { display: none; }
      .home-extras-summary::after {
        content: '›';
        transform: rotate(90deg);
        opacity: 0.5;
        transition: transform .2s;
      }
      .home-extras-drawer[open] > .home-extras-summary::after {
        transform: rotate(-90deg);
      }
      .home-extras-badge {
        font-weight: 500;
        font-size: 0.75rem;
        padding: 3px 8px;
        border-radius: 999px;
        background: color-mix(in srgb, currentColor 8%, transparent);
        opacity: 0.85;
        margin-left: auto;
        margin-right: 6px;
      }
      .home-extras-body {
        padding: 0 12px 14px;
        display: flex;
        flex-direction: column;
        gap: 12px;
      }
      .home-extras-body > .card {
        margin-top: 0;
        box-shadow: none;
      }
      .memory-status-compact {
        margin: 6px 0 2px !important;
        padding: 6px 10px !important;
        font-size: 0.78rem !important;
      }
      .home-weather-compact {
        padding: 10px 14px !important;
      }
      .home-weather-compact .skeleton.block { display: none; }
      .memory-morning {
        margin: 8px 0 6px !important;
        padding: 12px 14px !important;
      }
      .morning-top h2 { font-size: 1.08rem !important; }
      .morning-line { margin: 8px 0 10px !important; font-size: 0.92rem !important; }
      #dailyAiEnhanceBtn.linkish {
        width: auto;
        margin-top: 6px;
        font-size: 0.82rem;
        text-decoration: underline;
        text-underline-offset: 3px;
        background: transparent;
        border: none;
        padding: 4px 0;
      }
      /* Outfit del giorno resta il focus */
      #dailyOutfitCard {
        order: 0;
      }

      .memory-underused { margin-top: 0; }
      .memory-capsule { margin-top: 0; }
      .memory-style-check { margin-top: 0; }
      .memory-head h2 { margin: 0 0 4px; font-size: 1.15rem; }
      .memory-grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(140px, 1fr));
        gap: 12px;
        margin-top: 12px;
      }
      .memory-item {
        display: flex;
        flex-direction: column;
        gap: 8px;
        padding: 10px;
        border-radius: 14px;
        background: color-mix(in srgb, var(--card, #f6f2ea) 88%, #000 4%);
        border: 1px solid color-mix(in srgb, currentColor 8%, transparent);
      }
      .memory-thumb {
        aspect-ratio: 1;
        border-radius: 10px;
        overflow: hidden;
        background: color-mix(in srgb, currentColor 6%, transparent);
        display: grid;
        place-items: center;
      }
      .memory-thumb img {
        width: 100%;
        height: 100%;
        object-fit: cover;
      }
      .memory-ph { opacity: 0.35; font-size: 1.4rem; }
      .memory-meta { display: flex; flex-direction: column; gap: 2px; min-height: 3.2em; }
      .memory-meta strong { font-size: 0.92rem; line-height: 1.2; }
      .memory-meta span { font-size: 0.8rem; opacity: 0.75; }
      .memory-meta small { font-size: 0.72rem; opacity: 0.6; }
      .memory-item-actions { display: flex; flex-direction: column; gap: 6px; }
      .memory-use, .memory-reinsert { width: 100%; font-size: 0.78rem; padding: 6px 8px; }

      .memory-feedback {
        display: flex;
        align-items: center;
        gap: 8px;
        margin-top: 12px;
        padding-top: 10px;
        border-top: 1px solid color-mix(in srgb, currentColor 10%, transparent);
        flex-wrap: wrap;
      }
      .memory-feedback-label { font-size: 0.82rem; opacity: 0.7; margin-right: 4px; }
      .memory-btn {
        border: 1px solid color-mix(in srgb, currentColor 18%, transparent);
        background: transparent;
        border-radius: 999px;
        padding: 6px 12px;
        font-size: 0.85rem;
        cursor: pointer;
        line-height: 1;
      }
      .memory-btn:hover { background: color-mix(in srgb, currentColor 6%, transparent); }
      .memory-btn.on { background: color-mix(in srgb, currentColor 12%, transparent); font-weight: 600; }
      .memory-btn:disabled { opacity: 0.55; cursor: default; }
      .memory-like.on { color: #c45; }
      .memory-worn { margin-left: auto; }

      .memory-toast {
        position: fixed;
        bottom: 88px;
        left: 50%;
        transform: translateX(-50%) translateY(12px);
        background: #1c1917;
        color: #faf7f2;
        padding: 10px 16px;
        border-radius: 999px;
        font-size: 0.88rem;
        opacity: 0;
        pointer-events: none;
        transition: opacity .25s, transform .25s;
        z-index: 9999;
        max-width: 90vw;
        text-align: center;
      }
      .memory-toast.show {
        opacity: 1;
        transform: translateX(-50%) translateY(0);
      }

      @media (max-width: 480px) {
        .memory-grid { grid-template-columns: repeat(2, 1fr); }
      }
      .memory-capsule { margin-top: 18px; }
      .memory-capsule-actions {
        display: flex;
        gap: 8px;
        margin-top: 12px;
        flex-wrap: wrap;
      }
      .memory-capsule-actions button { font-size: 0.85rem; }
    `;
    document.head.appendChild(style);
  }

  function boot() {
    injectStyles();
    ensureMemoryStatus();
    ensureInsightsCard();
    ensureUnderusedCard();
    ensureCapsuleCard();
    renderMemoryStatus();
    renderUnderused();
    renderCapsule(false);
    watchOutfitResults();
    wireUnderusedClicks();
    ensureWhatIfInEditModal();
    // quando si apre la modale modifica capo
    const editModal = $('editItemModal');
    if (editModal && !editModal._whatIfObserved) {
      editModal._whatIfObserved = true;
      new MutationObserver(() => {
        if (editModal.classList.contains('open')) {
          ensureWhatIfInEditModal();
          const canvas = $('whatIfCanvas');
          const note = $('whatIfNote');
          const aiBtn = $('whatIfAiBtn');
          const aiRes = $('whatIfAiResult');
          if (canvas) { canvas.hidden = true; }
          if (note) note.hidden = true;
          if (aiBtn) aiBtn.hidden = true;
          if (aiRes) { aiRes.hidden = true; aiRes.innerHTML = ''; }
        }
      }).observe(editModal, { attributes: true, attributeFilter: ['class'] });
    }

    // ricalcola quando cambia armadio o si naviga in home
    document.addEventListener('wardrobe:navigate', (e) => {
      if (e.detail && e.detail.screen === 'home') {
        renderMemoryStatus();
        renderUnderused();
        renderCapsule(false);
      }
      if (e.detail && e.detail.screen === 'profile') {
        renderInsights();
      }
    });
    document.addEventListener('stylista:scripts-ready', () => {
      setTimeout(renderUnderused, 400);
    });

    // aggiorna periodicamente leggero (dopo salvataggi)
    const origPersist = window.stylistaPersistWardrobe;
    if (typeof origPersist === 'function') {
      window.stylistaPersistWardrobe = function () {
        const r = origPersist.apply(this, arguments);
        try { renderUnderused(); } catch (e) {}
        return r;
      };
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }

  // esponi per debug / refresh manuale
  window.StylistaMemoryUI = {
    renderUnderused,
    renderCapsule,
    renderMemoryStatus,
    renderInsights,
    enhanceOutfitCard,
    restructureHomeLayout,
    refresh: function(){ renderMemoryStatus(); renderUnderused(); renderCapsule(false); renderInsights(); restructureHomeLayout(); }
  };
})();
