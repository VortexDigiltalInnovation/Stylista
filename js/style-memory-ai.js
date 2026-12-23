/**
 * Stylista — AI enhancements on top of local memory (v1)
 * -------------------------------------------------------
 * Usa l'AI solo nei momenti ad alto valore:
 *  - Approfondisci outfit del giorno (rationale + styling)
 *  - Piano d'uso della capsule settimanale
 *
 * Preferisce runAiChain / callGemini già presenti.
 * Locale resta il default; l'AI è on-demand e esplicita.
 */
(function () {
  'use strict';

  function $(id) { return document.getElementById(id); }

  function canUseAi() {
    try {
      if (typeof hasProxy === 'function' && hasProxy()) return true;
      if (window.state && (state.apiKey || state.openRouterKey || state.groqKey || state.aiProxyUrl)) return true;
    } catch (e) {}
    return false;
  }

  function toast(msg, type) {
    try {
      const el = $('outfitStatus') || $('homeAiResults');
      if (el && typeof setStatus === 'function') {
        setStatus(el, msg, type || 'info');
        return;
      }
    } catch (e) {}
    if (window.StylistaMemoryUI && typeof window.stylistaToast === 'function') {
      try { window.stylistaToast(msg); return; } catch (e) {}
    }
    console.info('[StylistaMemoryAI]', msg);
  }

  function compactItem(it) {
    if (!it) return null;
    return {
      id: it.id,
      category: it.category,
      sub: it.sub_category || '',
      color: it.primary_color || '',
      formality: it.formality,
      warmth: it.warmth_level,
      fiber: it.fiber || '',
      fit: it.fit_cut || ''
    };
  }

  function profileBrief() {
    try {
      const p = window.state && state.profile;
      if (!p) return null;
      return {
        gender: p.gender || (document.body && document.body.dataset.persona) || '',
        body_shape: p.body_shape || '',
        color_season: p.color_season || '',
        fit_preference: p.fit_preference || ''
      };
    } catch (e) { return null; }
  }

  function prefsBrief() {
    try {
      if (!window.StylistaMemory) return null;
      const pr = window.StylistaMemory.getPreferences() || {};
      return {
        signals: pr.totalSignals || 0,
        formalityBias: pr.formalityBias || 0,
        topColors: (pr.topColors || []).slice(0, 5).map(c => c.color)
      };
    } catch (e) { return null; }
  }

  async function callTextAi(prompt, stageLabel) {
    // Preferisci la catena già presente nell'app
    if (typeof runAiChain === 'function') {
      const r = await runAiChain({
        prompt,
        systemPrompt: 'Sei uno stylist italiano conciso, pratico e rispettoso. Rispondi solo con il testo richiesto, senza markdown rumoroso.',
        stageLabel: stageLabel || 'Stile',
        onProgress: (m) => toast(m, 'info')
      });
      const data = r && r.results && r.results[0] && r.results[0].data;
      if (typeof data === 'string') return data;
      if (data && typeof data === 'object') {
        return data.text || data.answer || data.rationale || data.summary || JSON.stringify(data);
      }
      // a volte il wrapper espone breakdown
      if (r && r.breakdown && r.breakdown[0] && r.breakdown[0].data) {
        const d = r.breakdown[0].data;
        if (typeof d === 'string') return d;
        if (d && d.text) return d.text;
      }
      return String(data || '');
    }
    if (typeof callGemini === 'function') {
      const data = await callGemini({ prompt });
      if (typeof data === 'string') return data;
      if (data && data.text) return data.text;
      return JSON.stringify(data || {});
    }
    throw new Error('Nessun motore AI disponibile. Configura il proxy o una chiave in Impostazioni.');
  }

  function ensureDailyAiBox() {
    const card = $('dailyOutfitCard');
    if (!card) return null;
    let box = $('dailyAiEnhanceBox');
    if (box) return box;
    box = document.createElement('div');
    box.id = 'dailyAiEnhanceBox';
    box.className = 'memory-ai-box';
    box.innerHTML = `
      <button type="button" class="secondary" id="dailyAiEnhanceBtn">Approfondisci con AI</button>
      <p class="sub" id="dailyAiEnhanceStatus" hidden></p>
      <div id="dailyAiEnhanceResult" class="memory-ai-result" hidden></div>
    `;
    const actions = card.querySelector('.daily-actions');
    if (actions && actions.parentNode) {
      actions.parentNode.insertBefore(box, actions.nextSibling);
    } else {
      card.appendChild(box);
    }
    box.querySelector('#dailyAiEnhanceBtn').addEventListener('click', enhanceDailyOutfit);
    return box;
  }

  async function enhanceDailyOutfit() {
    if (!canUseAi()) {
      toast('Configura AI in Impostazioni (proxy o chiave) per approfondire.', 'err');
      return;
    }
    const pieces = window.lastPieces || (window.StylistaDailyPieces) || null;
    // lastPieces è nello scope di wardrobe-extras (non globale). Recuperiamo dal DOM o da API se esposta.
    let items = [];
    try {
      if (Array.isArray(window.stylistaDailyPieceIds) && window.state) {
        items = window.stylistaDailyPieceIds.map(id => state.wardrobe.find(x => x.id === id)).filter(Boolean);
      }
    } catch (e) {}
    // fallback: leggi i titoli dalla card
    if (!items.length) {
      const body = $('dailyOutfitBody');
      if (body) {
        // non abbiamo id: chiediamo un consiglio generico basato su testo
      }
    }

    const status = $('dailyAiEnhanceStatus');
    const result = $('dailyAiEnhanceResult');
    const btn = $('dailyAiEnhanceBtn');
    if (btn) btn.disabled = true;
    if (status) { status.hidden = false; status.textContent = 'L’AI sta approfondendo il look…'; }
    if (result) { result.hidden = true; result.innerHTML = ''; }

    const compact = items.map(compactItem);
    const occasion = (document.getElementById('homeOccasionInput') || {}).value ||
      (document.querySelector('#eventChips .event-chip[aria-pressed="true"], #eventChips .event-chip.on') || {}).textContent ||
      'giornata tipo';
    const weather = (($('dailyWeatherNote') || {}).textContent || '').trim().slice(0, 180);

    const prompt = `Sei stylist. Ti do un outfit già scelto dall'armadio dell'utente (motore locale).
Scrivi in italiano, tono atelier, massimo 120 parole, strutturato così:
1) Una frase sul perché funziona oggi
2) Due consigli pratici di styling (tuck, strati, scarpe, accessori già posseduti o generici)
3) Una variante mini (solo testo) cambiando al massimo un pezzo concettuale

Non inventare marche. Non giudicare il corpo. Non chiedere dati extra.

Contesto:
- occasione: ${String(occasion).slice(0, 80)}
- meteo (se presente): ${weather || 'n/d'}
- profilo: ${JSON.stringify(profileBrief() || {})}
- preferenze apprese: ${JSON.stringify(prefsBrief() || {})}
- capi (JSON): ${JSON.stringify(compact.length ? compact : 'outfit locale non dettagliato — dai consigli generici di giornata')}
`;

    try {
      const text = await callTextAi(prompt, 'Approfondimento look');
      const clean = String(text || '').trim();
      if (!clean) throw new Error('Risposta vuota');
      if (result) {
        result.hidden = false;
        result.innerHTML = '<div class="memory-ai-body">' + escapeHtml(clean).replace(/\n/g, '<br>') + '</div>';
      }
      if (status) status.textContent = 'Approfondimento AI pronto';
      // registra segnale leggero positivo (ha chiesto AI su questo set)
      try {
        if (window.StylistaMemory && items.length) {
          window.StylistaMemory.recordFeedback(items.map(i => i.id), 'like', items);
        }
      } catch (e) {}
    } catch (err) {
      if (status) status.textContent = (err && err.message) || 'AI non disponibile';
      toast((err && err.message) || 'AI non disponibile', 'err');
    } finally {
      if (btn) btn.disabled = false;
    }
  }

  function ensureCapsuleAiControls() {
    const card = $('memoryCapsuleCard');
    if (!card) return;
    if ($('capsuleAiBtn')) return;
    const actions = card.querySelector('.memory-capsule-actions');
    if (!actions) return;
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'secondary';
    btn.id = 'capsuleAiBtn';
    btn.textContent = 'Piano AI della settimana';
    actions.appendChild(btn);
    const box = document.createElement('div');
    box.id = 'capsuleAiResult';
    box.className = 'memory-ai-result';
    box.hidden = true;
    card.appendChild(box);
    btn.addEventListener('click', enhanceCapsule);
  }

  async function enhanceCapsule() {
    if (!canUseAi()) {
      toast('Configura AI in Impostazioni per il piano settimanale.', 'err');
      return;
    }
    const grid = $('memoryCapsuleGrid');
    if (!grid || !window.state) return;
    const ids = [...grid.querySelectorAll('.memory-item[data-id]')].map(n => n.dataset.id).filter(Boolean);
    const items = ids.map(id => state.wardrobe.find(x => x.id === id)).filter(Boolean);
    if (!items.length) {
      toast('Genera prima una capsule.', 'err');
      return;
    }

    const btn = $('capsuleAiBtn');
    const result = $('capsuleAiResult');
    if (btn) btn.disabled = true;
    if (result) {
      result.hidden = false;
      result.innerHTML = '<p class="sub">L’AI sta preparando il piano d’uso…</p>';
    }

    const prompt = `Sei stylist. Ti do una CAPSULE settimanale (8-10 pezzi) già selezionata dall'armadio.
Scrivi in italiano un piano pratico di 5 giorni (Lun→Ven) + idea weekend.
Regole:
- Solo testo, max 160 parole
- Per ogni giorno: nome look in 3-5 parole + 1 riga su come combinare i pezzi della capsule
- Non inventare capi fuori elenco
- Tono concreto, da atelier

Profilo: ${JSON.stringify(profileBrief() || {})}
Preferenze: ${JSON.stringify(prefsBrief() || {})}
Capi capsule: ${JSON.stringify(items.map(compactItem))}
`;

    try {
      const text = await callTextAi(prompt, 'Piano capsule');
      const clean = String(text || '').trim();
      if (!clean) throw new Error('Risposta vuota');
      if (result) {
        result.innerHTML = '<div class="memory-ai-body">' + escapeHtml(clean).replace(/\n/g, '<br>') + '</div>';
      }
      try {
        if (window.StylistaMemory) {
          window.StylistaMemory.recordOutfitSaved(ids, { items, occasion: 'Capsule settimana' });
        }
      } catch (e) {}
    } catch (err) {
      if (result) result.innerHTML = '<p class="sub">' + escapeHtml((err && err.message) || 'AI non disponibile') + '</p>';
    } finally {
      if (btn) btn.disabled = false;
    }
  }

  function escapeHtml(s) {
    return String(s || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }


  /**
   * AI: come reinserire un capo sottoutilizzato nell'armadio esistente.
   */

  async function callVisionAi(prompt, dataUrl, stageLabel) {
    if (!dataUrl) throw new Error('Manca la foto');
    if (typeof runAllAvailableAIs === 'function') {
      const r = await runAllAvailableAIs({
        prompt,
        dataUrl,
        systemPrompt: 'Sei uno stylist italiano esperto di proporzioni, colore e dress code. Sii concreto e rispettoso. Niente giudizi sul corpo o bellezza.',
        includeTextOnlyProviders: false,
        stageLabel: stageLabel || 'Style check',
        onProgress: (m) => toast(m, 'info')
      });
      // Estrai testo dalla prima risposta utile
      const results = (r && r.results) || [];
      for (const row of results) {
        const d = row && row.data;
        if (!d) continue;
        if (typeof d === 'string' && d.trim()) return d.trim();
        if (d.answer) return String(d.answer);
        if (d.summary) return String(d.summary);
        if (d.rationale) return String(d.rationale);
        if (d.text) return String(d.text);
        if (d.feedback) return String(d.feedback);
        try { return JSON.stringify(d); } catch (e) {}
      }
      if (r && r.breakdown) {
        for (const b of r.breakdown) {
          if (b && b.status === 'ok' && b.data) {
            if (typeof b.data === 'string') return b.data;
            if (b.data.feedback || b.data.answer || b.data.summary) {
              return String(b.data.feedback || b.data.answer || b.data.summary);
            }
          }
        }
      }
      throw new Error('Nessuna AI visiva ha risposto in modo leggibile');
    }
    // fallback: solo Gemini con immagine
    if (typeof callGemini === 'function') {
      const data = await callGemini({ prompt, dataUrls: [dataUrl] });
      if (typeof data === 'string') return data;
      if (data && (data.feedback || data.answer || data.text)) return String(data.feedback || data.answer || data.text);
      return JSON.stringify(data || {});
    }
    throw new Error('Nessun motore vision disponibile');
  }


  function ensureMorningAgent() {
    let bar = $('memoryMorningAgent');
    if (bar) return bar;
    const home = $('panel-home');
    if (!home) return null;

    bar = document.createElement('section');
    bar.id = 'memoryMorningAgent';
    bar.className = 'card memory-morning';
    bar.setAttribute('aria-label', 'Look del mattino');
    bar.innerHTML = `
      <div class="morning-top">
        <div>
          <p class="morning-eyebrow" id="morningEyebrow">Il tuo stylist</p>
          <h2 id="morningTitle">Look di oggi</h2>
        </div>
        <div class="morning-top-actions">
          <button type="button" class="secondary morning-ai-quiet" id="morningSpeakBtn" title="Ascolta il saluto" aria-label="Ascolta il saluto">${(window.stylistaIcon?window.stylistaIcon('volume',18):'')}</button>
          <button type="button" class="secondary morning-ai-quiet" id="morningAiLineBtn" title="Frase AI del mattino">AI</button>
        </div>
      </div>
      <p class="morning-line" id="morningLine">Sto preparando il consiglio di oggi…</p>
      <div class="morning-name-row" id="morningNameRow">
        <label class="sub" for="morningNameInput">Come ti chiami?</label>
        <div class="morning-name-fields">
          <input id="morningNameInput" type="text" maxlength="40" placeholder="Il tuo nome" autocomplete="given-name" />
          <button type="button" class="secondary" id="morningNameSave">Salva</button>
        </div>
      </div>
      <div class="morning-actions">
        <button type="button" class="primary" id="morningGoDaily">Vedi l’outfit</button>
        <button type="button" class="secondary" id="morningShuffle">Altra proposta</button>
      </div>
      <p class="sub" id="morningAiStatus" hidden></p>
    `;

    const stats = home.querySelector('.ui-stats');
    if (stats && stats.parentNode) {
      stats.parentNode.insertBefore(bar, stats.nextSibling);
    } else {
      home.insertBefore(bar, home.firstChild);
    }

    bar.querySelector('#morningGoDaily').addEventListener('click', () => {
      const daily = $('dailyOutfitCard');
      if (daily) daily.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
    bar.querySelector('#morningShuffle').addEventListener('click', () => {
      const btn = $('dailyOutfitShuffle');
      if (btn) btn.click();
      setTimeout(refreshMorningAgent, 200);
    });
    bar.querySelector('#morningAiLineBtn').addEventListener('click', writeMorningAiLine);
    const speakBtn = bar.querySelector('#morningSpeakBtn');
    if (speakBtn) speakBtn.addEventListener('click', () => {
      const line = ($('morningLine') || {}).textContent || localMorningLine();
      speakText(line);
    });
    const nameInput = bar.querySelector('#morningNameInput');
    const nameSave = bar.querySelector('#morningNameSave');
    if (nameInput) nameInput.value = getUserName();
    if (nameSave) nameSave.addEventListener('click', () => {
      const n = setUserName(nameInput ? nameInput.value : '');
      // invalida cache frase del giorno così si rigenera col nome
      try { localStorage.removeItem('stylista_morning_line_v1'); } catch (e) {}
      refreshMorningAgent();
      toast(n ? ('Ciao, ' + n) : 'Nome rimosso');
      // saluto vocale immediato
      if (isGreetVoiceOn()) speakText(timeGreeting(n) + '.');
    });

    return bar;
  }

  const USER_NAME_KEY = 'stylista_user_name_v1';

  function getUserName() {
    try {
      const n = (localStorage.getItem(USER_NAME_KEY) || '').trim();
      if (n) return n.slice(0, 40);
    } catch (e) {}
    try {
      const p = (window.state && state.profile) || null;
      if (p && (p.name || p.display_name || p.nome)) {
        return String(p.name || p.display_name || p.nome).trim().slice(0, 40);
      }
    } catch (e) {}
    return '';
  }

  function setUserName(name) {
    const n = String(name || '').trim().slice(0, 40);
    try {
      if (n) localStorage.setItem(USER_NAME_KEY, n);
      else localStorage.removeItem(USER_NAME_KEY);
    } catch (e) {}
    return n;
  }

  function timeGreeting(name) {
    const hour = new Date().getHours();
    const base = hour < 12 ? 'Buongiorno' : hour < 18 ? 'Buon pomeriggio' : 'Buonasera';
    if (name) return base + ', ' + name;
    return base;
  }

  function localMorningLine() {
    const name = getUserName();
    const greet = timeGreeting(name);
    const dow = new Date().getDay();
    const weekend = (dow === 0 || dow === 6);

    let weatherBit = '';
    try {
      const w = ($('dailyWeatherNote') || {}).textContent || (($('homeWeatherBody') || {}).textContent || '');
      const t = String(w).replace(/\s+/g, ' ').trim();
      if (t && t.length < 100 && !/skeleton|Caric/i.test(t)) weatherBit = t;
    } catch (e) {}

    let memBit = '';
    try {
      if (window.StylistaMemory) {
        const pr = window.StylistaMemory.getPreferences() || {};
        if (pr.totalSignals >= 5) memBit = 'Ho tenuto conto dei tuoi gusti.';
        else if (pr.totalSignals >= 1) memBit = 'Sto ancora imparando i tuoi gusti.';
      }
    } catch (e) {}

    const tone = weekend ? 'Tono più rilassato da weekend.' : 'Tono da settimana.';
    const pieces = (window.stylistaDailyPieceIds || []).length;
    const outfitBit = pieces
      ? ('Outfit pronto con ' + pieces + ' pezzi dal tuo armadio.')
      : 'Aggiungi capi all’armadio per un outfit automatico.';

    const bits = [greet + '.', outfitBit, tone];
    if (weatherBit) bits.push(weatherBit);
    if (memBit) bits.push(memBit);
    return bits.join(' ');
  }

  // Su alcuni telefoni l'elenco delle voci si carica in ritardo: si attende (max ~0,9 s) per scegliere una voce italiana.
  function withVoices(cb) {
    const syn = window.speechSynthesis;
    const have = () => { try { return syn.getVoices() || []; } catch (e) { return []; } };
    if (have().length) { cb(have()); return; }
    let done = false;
    const fin = () => {
      if (done) return; done = true;
      try { syn.removeEventListener('voiceschanged', fin); } catch (e) {}
      cb(have());
    };
    try { syn.addEventListener('voiceschanged', fin); } catch (e) {}
    setTimeout(fin, 900);
  }

  function pickItalianVoice(voices) {
    const it = (voices || []).filter(v => /^it([-_]|$)/i.test(v.lang || ''));
    return it.find(v => /it[-_]IT/i.test(v.lang) && v.localService) || it.find(v => /it[-_]IT/i.test(v.lang)) || it[0] || null;
  }

  function speakText(text, opts) {
    const quiet = !!(opts && opts.quiet);
    try {
      if (!window.speechSynthesis) {
        if (!quiet) toast('Sintesi vocale non disponibile su questo dispositivo', 'err');
        return;
      }
      window.speechSynthesis.cancel();
      withVoices(voices => {
        try {
          const u = new SpeechSynthesisUtterance(String(text || '').slice(0, 500));
          u.lang = 'it-IT';
          u.rate = 1;
          u.pitch = 1;
          const v = pickItalianVoice(voices);
          if (v) u.voice = v;
          window.speechSynthesis.speak(u);
        } catch (e) { if (!quiet) toast('Impossibile riprodurre l’audio', 'err'); }
      });
    } catch (e) {
      if (!quiet) toast('Impossibile riprodurre l’audio', 'err');
    }
  }

  function refreshMorningAgent() {
    const bar = ensureMorningAgent();
    if (!bar) return;
    const line = $('morningLine');
    const title = $('morningTitle');
    const eye = $('morningEyebrow');
    const nameRow = $('morningNameRow');
    const nameInput = $('morningNameInput');
    const hour = new Date().getHours();
    const name = getUserName();
    if (eye) eye.textContent = timeGreeting(name);
    if (title) {
      const pieces = (window.stylistaDailyPieceIds || []).length;
      title.textContent = pieces ? 'Il tuo look di oggi' : 'Prepara l’armadio';
    }
    if (nameRow) nameRow.hidden = !!name;
    if (nameInput && name && !nameInput.value) nameInput.value = name;

    const cached = loadMorningCache();
    if (line) {
      // se c’è nome nuovo e la cache non lo contiene, rigenera locale
      const cacheOk = cached && cached.line && cached.day === todayKey() && (!name || cached.line.indexOf(name) !== -1 || cached.source === 'ai');
      if (cacheOk) {
        line.textContent = cached.line;
        line.dataset.source = cached.source || 'ai';
      } else {
        line.textContent = localMorningLine();
        line.dataset.source = 'local';
      }
    }
  }

  function todayKey() {
    const d = new Date();
    return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate();
  }

  function loadMorningCache() {
    try {
      return JSON.parse(localStorage.getItem('stylista_morning_line_v1') || 'null');
    } catch (e) { return null; }
  }

  function saveMorningCache(line, source) {
    try {
      localStorage.setItem('stylista_morning_line_v1', JSON.stringify({
        day: todayKey(),
        line: String(line || '').slice(0, 400),
        source: source || 'ai'
      }));
    } catch (e) {}
  }

  async function writeMorningAiLine() {
    if (!canUseAi()) {
      toast('Configura AI in Impostazioni per la frase del mattino.', 'err');
      return;
    }
    const btn = $('morningAiLineBtn');
    const status = $('morningAiStatus');
    const lineEl = $('morningLine');
    if (btn) btn.disabled = true;
    if (status) { status.hidden = false; status.textContent = 'Scrivo la frase del mattino…'; }

    const ids = window.stylistaDailyPieceIds || [];
    const items = ids.map(id => (window.state && state.wardrobe || []).find(x => x.id === id)).filter(Boolean).map(compactItem);
    const weather = (($('dailyWeatherNote') || {}).textContent || '').replace(/\s+/g, ' ').trim().slice(0, 140);

    const prompt = `Scrivi UNA sola frase di saluto/stylist in italiano (max 35 parole) per l'utente che apre l'app.
Se c'è un nome, usalo nel saluto (Buongiorno/Buon pomeriggio/Buonasera + nome).
Tono caldo e concreto da atelier, non commerciale.
Se ci sono capi, alludi al look senza elencare tutto.
Se c'è meteo, usalo in modo naturale.
Niente emoji, niente markdown.

Nome utente: ${getUserName() || "non indicato"}
Ora del giorno: ${new Date().getHours()}
Giorno settimana: ${new Date().getDay()} (0=dom)
Meteo: ${weather || 'n/d'}
Profilo: ${JSON.stringify(profileBrief() || {})}
Preferenze: ${JSON.stringify(prefsBrief() || {})}
Capi outfit locale: ${JSON.stringify(items)}
Frase locale di partenza: ${localMorningLine()}
`;

    try {
      const textOut = await callTextAi(prompt, 'Frase mattina');
      let clean = String(textOut || '').trim().replace(/^["«]|["»]$/g, '');
      // se l'AI ha scritto troppo, taglia alla prima frase lunga
      if (clean.length > 220) clean = clean.slice(0, 217) + '…';
      if (!clean) throw new Error('Risposta vuota');
      if (lineEl) {
        lineEl.textContent = clean;
        lineEl.dataset.source = 'ai';
      }
      saveMorningCache(clean, 'ai');
      if (status) status.textContent = 'Frase AI aggiornata';
    } catch (err) {
      if (status) status.textContent = (err && err.message) || 'AI non disponibile';
      // resta sulla frase locale
      if (lineEl && lineEl.dataset.source !== 'ai') lineEl.textContent = localMorningLine();
    } finally {
      if (btn) btn.disabled = false;
    }
  }


  function ensureStyleCheckCard() {
    let card = $('memoryStyleCheckCard');
    if (card) return card;
    const home = $('panel-home');
    if (!home) return null;

    card = document.createElement('section');
    card.id = 'memoryStyleCheckCard';
    card.className = 'card memory-style-check';
    card.setAttribute('aria-label', 'Style check dal vivo');
    card.innerHTML = `
      <div class="memory-head">
        <h2>Style check</h2>
        <p class="sub">Scatta o carica una foto di te vestito: l’AI commenta proporzioni, colori e occasione. Nessun giudizio sul corpo.</p>
      </div>
      <div class="style-check-actions">
        <label class="secondary style-check-btn">
          Gallery
          <input id="styleCheckGallery" accept="image/jpeg,image/png,image/webp" type="file" hidden />
        </label>
        <label class="secondary style-check-btn">
          Camera
          <input id="styleCheckCamera" accept="image/jpeg,image/png,image/webp" capture="user" type="file" hidden />
        </label>
      </div>
      <div id="styleCheckPreviewWrap" class="style-check-preview" hidden>
        <img id="styleCheckPreview" alt="Anteprima look" />
      </div>
      <button type="button" class="primary" id="styleCheckRun" hidden>Analizza look</button>
      <p class="sub" id="styleCheckStatus" hidden></p>
      <div id="styleCheckResult" class="memory-ai-result" hidden></div>
    `;

    const capsule = $('memoryCapsuleCard');
    const underused = $('memoryUnderusedCard');
    const daily = $('dailyOutfitCard');
    const anchor = capsule || underused || daily;
    if (anchor && anchor.parentNode) {
      anchor.parentNode.insertBefore(card, anchor.nextSibling);
    } else {
      home.appendChild(card);
    }

    let currentDataUrl = null;

    function setPreview(dataUrl) {
      currentDataUrl = dataUrl;
      const wrap = $('styleCheckPreviewWrap');
      const img = $('styleCheckPreview');
      const run = $('styleCheckRun');
      if (img) img.src = dataUrl;
      if (wrap) wrap.hidden = false;
      if (run) run.hidden = false;
      const res = $('styleCheckResult');
      if (res) { res.hidden = true; res.innerHTML = ''; }
    }

    async function fileToDataUrl(file) {
      if (!file) return null;
      // Ridimensiona per non bruciare quota/bandwith
      const bitmap = await createImageBitmap(file);
      try {
        let { width, height } = bitmap;
        const maxSide = 1024;
        if (width > maxSide || height > maxSide) {
          if (width > height) {
            height = Math.round((height * maxSide) / width);
            width = maxSide;
          } else {
            width = Math.round((width * maxSide) / height);
            height = maxSide;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(bitmap, 0, 0, width, height);
        return canvas.toDataURL('image/jpeg', 0.85);
      } finally {
        if (bitmap.close) bitmap.close();
      }
    }

    async function onFile(input) {
      const file = input.files && input.files[0];
      input.value = '';
      if (!file) return;
      try {
        const status = $('styleCheckStatus');
        if (status) { status.hidden = false; status.textContent = 'Preparazione foto…'; }
        const dataUrl = await fileToDataUrl(file);
        setPreview(dataUrl);
        if (status) status.hidden = true;
      } catch (e) {
        toast('Impossibile leggere la foto', 'err');
      }
    }

    card.querySelector('#styleCheckGallery').addEventListener('change', function(){ onFile(this); });
    card.querySelector('#styleCheckCamera').addEventListener('change', function(){ onFile(this); });
    card.querySelector('#styleCheckRun').addEventListener('click', async function(){
      if (!currentDataUrl) return;
      if (!canUseAi()) {
        toast('Configura AI con supporto immagini (proxy o Gemini/OpenRouter) in Impostazioni.', 'err');
        return;
      }
      const btn = $('styleCheckRun');
      const status = $('styleCheckStatus');
      const result = $('styleCheckResult');
      if (btn) btn.disabled = true;
      if (status) { status.hidden = false; status.textContent = 'Analisi del look in corso…'; }
      if (result) { result.hidden = true; result.innerHTML = ''; }

      const occasion = ((document.getElementById('homeOccasionInput') || {}).value || '').slice(0, 80);
      const weather = (($('dailyWeatherNote') || {}).textContent || '').trim().slice(0, 160);
      const wardrobeBrief = (() => {
        try {
          const ids = window.stylistaDailyPieceIds || [];
          const items = ids.map(id => (state.wardrobe || []).find(x => x.id === id)).filter(Boolean).map(compactItem);
          return items;
        } catch (e) { return []; }
      })();

      const prompt = `Analizza questa foto di una persona vestita. Sei stylist, non critico estetico del corpo.
Rispondi in italiano, max 150 parole, struttura:
1) Impression generale del look (2 righe)
2) Colori e contrasto (cosa funziona / cosa bilanciare)
3) Proporzioni e volume (silhouettes, strati, scarpe) — solo abiti, mai corpo
4) Occasione: per cosa è adatto; 1 aggiustamento pratico se serve
5) Se utile: un'idea di upgrade usando solo concetti generici o i capi dell'armadio elencati sotto

Non descrivere o giudicare viso, peso, età, pelle, genere apparente.
Non inventare marche.

Contesto utente:
- occasione dichiarata: ${occasion || 'n/d'}
- meteo (se presente): ${weather || 'n/d'}
- profilo: ${JSON.stringify(profileBrief() || {})}
- preferenze memoria: ${JSON.stringify(prefsBrief() || {})}
- eventuale outfit del giorno locale: ${JSON.stringify(wardrobeBrief)}
`;

      try {
        const textOut = await callVisionAi(prompt, currentDataUrl, 'Style check');
        const clean = String(textOut || '').trim();
        if (!clean) throw new Error('Risposta vuota');
        if (result) {
          result.hidden = false;
          result.innerHTML = '<div class="memory-ai-body">' + escapeHtml(clean).replace(/\n/g, '<br>') + '</div>';
        }
        if (status) status.textContent = 'Style check pronto';
      } catch (err) {
        if (status) status.textContent = (err && err.message) || 'Analisi non riuscita';
        toast((err && err.message) || 'Analisi non riuscita', 'err');
      } finally {
        if (btn) btn.disabled = false;
      }
    });

    return card;
  }



  async function summarizeInsights() {
    if (!canUseAi()) {
      toast('Configura AI in Impostazioni per la sintesi.', 'err');
      return;
    }
    if (!window.StylistaMemory) return;
    const box = document.getElementById('memoryInsightsAi');
    const btn = document.getElementById('memoryInsightsAiBtn');
    if (btn) btn.disabled = true;
    if (box) {
      box.hidden = false;
      box.innerHTML = '<p class="sub">L’AI sta leggendo le tue abitudini di stile…</p>';
    }

    const prefs = window.StylistaMemory.getPreferences() || {};
    const raw = window.StylistaMemory._getRawMemory ? window.StylistaMemory._getRawMemory() : { items: {} };
    const items = raw.items || {};
    const wardrobe = (window.state && state.wardrobe) || [];
    const byId = Object.fromEntries(wardrobe.map(i => [i.id, i]));
    const top = Object.entries(items)
      .map(([id, st]) => ({
        name: byId[id] ? (byId[id].sub_category || byId[id].category) : id,
        color: byId[id] ? byId[id].primary_color : '',
        used: st.timesUsed || 0,
        accepted: st.timesAccepted || 0,
        rejected: st.timesRejected || 0,
        score: window.StylistaMemory.getItemScore(id)
      }))
      .sort((a, b) => b.score - a.score)
      .slice(0, 12);

    const prompt = `Sei stylist. Ti do le preferenze apprese localmente da un utente (nessuna foto).
Scrivi in italiano un ritratto di stile di massimo 90 parole:
- 2 frasi su gusto dominante (colori, formalità, ritmo d'uso)
- 1 frase su cosa valorizzare di più
- 1 frase su cosa riscoprire
Tono atelier, concreto, niente giudizi sul corpo.

Segnali totali: ${prefs.totalSignals || 0}
Bias formalità (-1 casual … +1 formale): ${prefs.formalityBias || 0}
Colori top: ${JSON.stringify(prefs.topColors || [])}
Capi in evidenza: ${JSON.stringify(top)}
Profilo dichiarato: ${JSON.stringify(profileBrief() || {})}
`;

    try {
      const out = await callTextAi(prompt, 'Sintesi preferenze');
      const clean = String(out || '').trim();
      if (!clean) throw new Error('Risposta vuota');
      if (box) box.innerHTML = '<div class="memory-ai-body">' + escapeHtml(clean).replace(/\n/g, '<br>') + '</div>';
    } catch (err) {
      if (box) box.innerHTML = '<p class="sub">' + escapeHtml((err && err.message) || 'AI non disponibile') + '</p>';
    } finally {
      if (btn) btn.disabled = false;
    }
  }



  async function whatIfColorAdvice(ctx) {
    if (!ctx || !ctx.item || !ctx.color) {
      toast('Scegli prima un colore', 'err');
      return;
    }
    if (!canUseAi()) {
      toast('Configura AI in Impostazioni.', 'err');
      return;
    }
    const box = document.getElementById('whatIfAiResult');
    const btn = document.getElementById('whatIfAiBtn');
    if (btn) btn.disabled = true;
    if (box) {
      box.hidden = false;
      box.innerHTML = '<p class="sub">L’AI valuta il colore…</p>';
    }

    const item = compactItem(ctx.item);
    const color = ctx.color;
    // Candidati armadio per abbinamenti
    let others = [];
    try {
      others = (state.wardrobe || [])
        .filter(x => x.id !== ctx.item.id && x.availability === 'available')
        .slice(0, 20)
        .map(compactItem);
    } catch (e) {}

    const prompt = `Sei stylist. L'utente immagina lo STESSO capo in un altro colore (what-if).
Scrivi in italiano max 80 parole:
1) Se il colore funziona con il tipo di capo e il profilo
2) 2 abbinamenti possibili usando solo i capi elencati (se ci sono)
3) Occasione ideale
Niente giudizi sul corpo. Non inventare capi fuori elenco.

Capo originale: ${JSON.stringify(item)}
Colore immaginato: ${color.label} (${color.hex})
Altri capi: ${JSON.stringify(others)}
Profilo: ${JSON.stringify(profileBrief() || {})}
Preferenze: ${JSON.stringify(prefsBrief() || {})}
`;

    try {
      const out = await callTextAi(prompt, 'What-if colore');
      const clean = String(out || '').trim();
      if (!clean) throw new Error('Risposta vuota');
      if (box) box.innerHTML = '<div class="memory-ai-body">' + escapeHtml(clean).replace(/\n/g, '<br>') + '</div>';
    } catch (err) {
      if (box) box.innerHTML = '<p class="sub">' + escapeHtml((err && err.message) || 'AI non disponibile') + '</p>';
    } finally {
      if (btn) btn.disabled = false;
    }
  }


  async function reinsertItem(itemId, triggerBtn) {
    if (!canUseAi()) {
      toast('Configura AI in Impostazioni per i suggerimenti di reinserimento.', 'err');
      return;
    }
    if (!window.state || !Array.isArray(state.wardrobe)) return;
    const item = state.wardrobe.find(x => x.id === itemId);
    if (!item) {
      toast('Capo non trovato', 'err');
      return;
    }

    // Candidati: altri capi disponibili, preferendo ranking memoria
    let others = state.wardrobe.filter(x => x.id !== itemId && x.availability === 'available');
    try {
      if (window.StylistaMemory && typeof window.StylistaMemory.rankItems === 'function') {
        others = window.StylistaMemory.rankItems(others, {
          targetFormality: Number(item.formality) || 3
        }).map(r => r.item).slice(0, 24);
      } else {
        others = others.slice(0, 24);
      }
    } catch (e) {
      others = others.slice(0, 24);
    }

    if (triggerBtn) triggerBtn.disabled = true;

    // Box risultato sotto la card Indossa di più
    let host = document.getElementById('memoryReinsertResult');
    if (!host) {
      const card = document.getElementById('memoryUnderusedCard');
      host = document.createElement('div');
      host.id = 'memoryReinsertResult';
      host.className = 'memory-ai-result';
      if (card) card.appendChild(host);
      else document.body.appendChild(host);
    }
    host.hidden = false;
    const label = item.sub_category || item.category || 'Capo';
    host.innerHTML = '<p class="sub">L’AI sta cercando come reinserire <strong>' + escapeHtml(label) + '</strong>…</p>';

    const prompt = `Sei stylist italiano. L'utente ha un capo POCO USATO e vuole reinserirlo nell'armadio reale.
Proponi 3 look concreti usando SOLO i capi elencati (più il capo target).
Formato obbligatorio, max 140 parole:

Per ogni look (1)(2)(3):
- Titolo breve
- Elenco pezzi (categoria + colore/sottocategoria)
- Una riga su perché funziona e in quale occasione

Regole: non inventare capi; non giudicare il corpo; tono pratico.

CAPO TARGET:
${JSON.stringify(compactItem(item))}

ALTRI CAPI DISPONIBILI (max 24, già filtrati):
${JSON.stringify(others.map(compactItem))}

Profilo: ${JSON.stringify(profileBrief() || {})}
Preferenze memoria: ${JSON.stringify(prefsBrief() || {})}
`;

    try {
      const textOut = await callTextAi(prompt, 'Reinserimento capo');
      const clean = String(textOut || '').trim();
      if (!clean) throw new Error('Risposta vuota');
      host.innerHTML = '<div class="memory-ai-head">Come reinserire: <strong>' + escapeHtml(label) + '</strong></div>' +
        '<div class="memory-ai-body">' + escapeHtml(clean).replace(/\n/g, '<br>') + '</div>';
      try {
        if (window.StylistaMemory) {
          window.StylistaMemory.recordFeedback([itemId], 'like', [item]);
        }
      } catch (e) {}
    } catch (err) {
      host.innerHTML = '<p class="sub">' + escapeHtml((err && err.message) || 'AI non disponibile') + '</p>';
    } finally {
      if (triggerBtn) triggerBtn.disabled = false;
    }
  }

  function injectStyles() {
    if ($('style-memory-ai-css')) return;
    const style = document.createElement('style');
    style.id = 'style-memory-ai-css';
    style.textContent = `
      .memory-ai-box { margin-top: 12px; }
      .memory-ai-result {
        margin-top: 10px;
        padding: 12px 14px;
        border-radius: 14px;
        background: color-mix(in srgb, currentColor 5%, transparent);
        border: 1px solid color-mix(in srgb, currentColor 10%, transparent);
        font-size: 0.92rem;
        line-height: 1.45;
      }
      .memory-ai-body { white-space: normal; }
      .memory-ai-head { font-size: 0.9rem; margin-bottom: 8px; opacity: 0.9; }
      #dailyAiEnhanceBtn, #capsuleAiBtn { font-size: 0.85rem; }
      .memory-morning { margin: 12px 0 8px; }
      .morning-top { display: flex; align-items: flex-start; justify-content: space-between; gap: 10px; }
      .morning-eyebrow { margin: 0; font-size: 0.72rem; text-transform: uppercase; letter-spacing: 0.06em; opacity: 0.55; }
      .morning-top h2 { margin: 2px 0 0; font-size: 1.2rem; }
      .morning-line { margin: 10px 0 12px; font-size: 0.98rem; line-height: 1.45; }
      .morning-actions { display: flex; gap: 8px; flex-wrap: wrap; }
      .morning-actions .primary, .morning-actions .secondary { font-size: 0.85rem; }
      .morning-ai-quiet { font-size: 0.78rem !important; padding: 6px 10px !important; opacity: 0.85; }
      .morning-top-actions { display: flex; gap: 6px; flex-shrink: 0; }
      .morning-name-row { margin: 8px 0 10px; }
      .morning-name-fields { display: flex; gap: 8px; margin-top: 4px; }
      .morning-name-fields input {
        flex: 1; min-width: 0; padding: 8px 10px; border-radius: 10px;
        border: 1px solid color-mix(in srgb, currentColor 14%, transparent);
        background: transparent; color: inherit; font: inherit;
      }
      .memory-style-check { margin-top: 0; }
      .style-check-actions { display: flex; gap: 8px; flex-wrap: wrap; margin-top: 8px; }
      .style-check-btn {
        display: inline-flex; align-items: center; justify-content: center;
        padding: 8px 14px; border-radius: 999px; cursor: pointer; font-size: 0.85rem;
      }
      .style-check-preview {
        margin-top: 12px; border-radius: 14px; overflow: hidden;
        background: color-mix(in srgb, currentColor 6%, transparent);
        max-height: 280px;
      }
      .style-check-preview img {
        display: block; width: 100%; max-height: 280px; object-fit: contain;
      }
      #styleCheckRun { margin-top: 10px; width: 100%; }
    `;
    document.head.appendChild(style);
  }

  // Messaggio vocale di benvenuto: SOLO saluto + nome (es. «Buongiorno, Marco.»)
  function welcomeLine() {
    return timeGreeting(getUserName()) + '.';
  }

  // Interruttore «Saluto vocale» (Profilo). Vale per il benvenuto automatico e dopo il nome; il tasto con l'altoparlante resta sempre attivo.
  const GREET_VOICE_KEY = 'stylista_greet_voice_off';
  function isGreetVoiceOn() { try { return localStorage.getItem(GREET_VOICE_KEY) !== '1'; } catch (e) { return true; } }
  function setGreetVoice(on) {
    try { if (on) localStorage.removeItem(GREET_VOICE_KEY); else localStorage.setItem(GREET_VOICE_KEY, '1'); } catch (e) {}
    if (!on) { try { window.speechSynthesis && window.speechSynthesis.cancel(); } catch (e) {} }
    return !!on;
  }

  function markGreetingSpoken() {
    try { localStorage.setItem('stylista_greet_spoken_' + todayKey(), '1'); } catch (e) {}
  }

  // Usata anche dall'avvio guidato subito dopo l'inserimento del nome (c'è un tocco dell'utente, quindi l'audio parte).
  function speakWelcome() {
    try {
      if (!window.speechSynthesis || !isGreetVoiceOn()) return;
      speakText(welcomeLine(), { quiet: true });
      markGreetingSpoken();
    } catch (e) {}
  }

  function maybeSpeakGreetingOnce() {
    // Autoplay spesso bloccato: prova una volta al giorno; se fallisce resta il testo.
    try {
      const key = 'stylista_greet_spoken_' + todayKey();
      if (localStorage.getItem(key) === '1') return;
      // niente saluto vocale finché non c'è un nome (evita un «Buongiorno» a vuoto prima dell'avvio guidato)
      if (!getUserName()) return;
      if (!window.speechSynthesis || !isGreetVoiceOn()) return;
      speakText(welcomeLine(), { quiet: true });
      // marca comunque dopo breve delay: se il browser blocca l'audio non si insiste
      setTimeout(markGreetingSpoken, 1200);
    } catch (e) {}
  }

  function boot() {
    injectStyles();
    ensureMorningAgent();
    refreshMorningAgent();
    ensureDailyAiBox();
    ensureStyleCheckCard();
    const tryCapsule = () => ensureCapsuleAiControls();
    tryCapsule();
    setTimeout(tryCapsule, 800);
    setTimeout(tryCapsule, 2000);
    setTimeout(ensureStyleCheckCard, 600);
    setTimeout(function(){
      try { window.StylistaMemoryUI && window.StylistaMemoryUI.restructureHomeLayout(); } catch(e){}
      ensureMorningAgent();
      refreshMorningAgent();
      // prova saluto vocale (può essere bloccato dal browser)
      maybeSpeakGreetingOnce();
    }, 700);
    setTimeout(function(){
      ensureMorningAgent();
      refreshMorningAgent();
    }, 1800);

    document.addEventListener('stylista:daily-rendered', () => {
      ensureDailyAiBox();
      refreshMorningAgent();
    });
    document.addEventListener('wardrobe:navigate', (e) => {
      if (e.detail && e.detail.screen === 'home') {
        ensureDailyAiBox();
        ensureCapsuleAiControls();
        ensureStyleCheckCard();
        ensureMorningAgent();
        refreshMorningAgent();
      }
    });
    // primo tap in pagina: se autoplay era bloccato, offri ascolto silenzioso solo se non ancora parlato
    document.addEventListener('pointerdown', function once() {
      document.removeEventListener('pointerdown', once);
      try {
        const key = 'stylista_greet_spoken_' + todayKey();
        if (localStorage.getItem(key) === '1') return;
        maybeSpeakGreetingOnce();
      } catch (e) {}
    }, { passive: true });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }

  window.StylistaMemoryAI = {
    enhanceDailyOutfit,
    enhanceCapsule,
    reinsertItem,
    summarizeInsights,
    whatIfColorAdvice,
    ensureStyleCheckCard,
    ensureMorningAgent,
    refreshMorningAgent,
    writeMorningAiLine,
    getUserName,
    setUserName,
    speakWelcome,
    isGreetVoiceOn,
    setGreetVoice,
    speakText,
    canUseAi
  };
})();
