/**
 * Stylista — Comandi vocali leggeri (Web Speech API)
 * Riconoscimento in italiano nel browser. Intent locali, zero quota.
 * Opzionale: se la frase non matcha, può passare allo Stylista AI testuale.
 */
(function () {
  'use strict';

  function $(id) { return document.getElementById(id); }

  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  let recognition = null;
  let listening = false;

  function toast(msg) {
    try {
      if (window.stylistaToast) { window.stylistaToast(msg); return; }
    } catch (e) {}
    const t = $('memoryToast');
    if (t) {
      t.textContent = msg;
      t.classList.add('show');
      clearTimeout(t._timer);
      t._timer = setTimeout(() => t.classList.remove('show'), 2200);
      return;
    }
    console.info('[StylistaVoice]', msg);
  }

  function ensureMicButton() {
    let btn = $('stylistaVoiceBtn');
    if (btn) return btn;

    btn = document.createElement('button');
    btn.id = 'stylistaVoiceBtn';
    btn.type = 'button';
    btn.className = 'stylista-voice-btn';
    btn.setAttribute('aria-label', 'Comando vocale');
    btn.title = 'Comando vocale';
    btn.innerHTML = '<span class="stylista-voice-icon" aria-hidden="true">'+(window.stylistaIcon?window.stylistaIcon('mic',20):'')+'</span>';

    // Preferisci header accanto al theme toggle
    const header = document.querySelector('header');
    const theme = $('themeToggleBtn');
    if (header && theme) {
      theme.parentNode.insertBefore(btn, theme);
    } else if (header) {
      header.appendChild(btn);
    } else {
      document.body.appendChild(btn);
    }

    btn.addEventListener('click', toggleListen);
    return btn;
  }

  function injectStyles() {
    if ($('stylista-voice-css')) return;
    const style = document.createElement('style');
    style.id = 'stylista-voice-css';
    style.textContent = `
      .stylista-voice-btn {
        display: inline-flex; align-items: center; justify-content: center;
        width: 40px; height: 40px; border-radius: 50%;
        border: 1px solid color-mix(in srgb, currentColor 16%, transparent);
        background: transparent; color: inherit; cursor: pointer;
        margin-right: 6px;
        flex-shrink: 0;
      }
      .stylista-voice-icon {
        font-size: 16px; line-height: 1; display: block;
      }
      .stylista-voice-btn:hover {
        background: color-mix(in srgb, currentColor 6%, transparent);
      }
      .stylista-voice-btn.listening {
        background: color-mix(in srgb, #c45 18%, transparent);
        border-color: color-mix(in srgb, #c45 40%, transparent);
        box-shadow: 0 0 0 4px color-mix(in srgb, #c45 15%, transparent);
      }
      .stylista-voice-btn[disabled] { opacity: 0.45; cursor: not-allowed; }
      .stylista-voice-hint {
        position: fixed; bottom: 96px; left: 50%; transform: translateX(-50%);
        background: #1c1917; color: #faf7f2; padding: 10px 16px; border-radius: 999px;
        font-size: 0.85rem; z-index: 10000; max-width: 92vw; text-align: center;
        opacity: 0; pointer-events: none; transition: opacity .2s;
      }
      .stylista-voice-hint.show { opacity: 1; }
    `;
    document.head.appendChild(style);
  }

  function showHint(msg) {
    let h = $('stylistaVoiceHint');
    if (!h) {
      h = document.createElement('div');
      h.id = 'stylistaVoiceHint';
      h.className = 'stylista-voice-hint';
      document.body.appendChild(h);
    }
    h.textContent = msg;
    h.classList.add('show');
    clearTimeout(h._timer);
    h._timer = setTimeout(() => h.classList.remove('show'), 3500);
  }

  function normalize(s) {
    return String(s || '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9\s]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function go(screen) {
    try {
      if (window.WardrobeNavigation) window.WardrobeNavigation.go(screen);
    } catch (e) {}
  }

  function scrollToId(id) {
    const el = $(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  /**
   * Intent matcher locale.
   * Ritorna true se ha gestito il comando.
   */
  function handleIntent(transcript) {
    const t = normalize(transcript);
    if (!t) return false;

    const click = (id) => { const el = $(id); if (el) { el.click(); return true; } return false; };
    const after = (ms, fn) => setTimeout(fn, ms);

    // —— Navigazione ——
    if (/\b(home|oggi|inizio|schermata iniziale|torna (a )?casa|pagina (di )?oggi)\b/.test(t) || t === 'vai a oggi') {
      go('home'); toast('Oggi'); return true;
    }
    if (/\b(armadio|guardaroba|i miei capi|vedi (i )?capi|wardrobe)\b/.test(t)) {
      go('wardrobe'); toast('Guardaroba'); return true;
    }
    if (/\b(profilo|il mio profilo|preferenze profilo|chi sono)\b/.test(t)) {
      go('profile'); toast('Profilo'); return true;
    }
    if (/\b(prova|camerino|fitting|specchio|prova su di me schermo)\b/.test(t)) {
      go('fitting'); toast('Prova'); return true;
    }
    if (/\b(trucco|makeup|make up|cosmetici)\b/.test(t)) {
      go('makeup'); toast('Trucco'); return true;
    }
    if (/\b(impostazioni|settings|configurazione|api key|chiavi ai)\b/.test(t)) {
      go('settings'); toast('Impostazioni'); return true;
    }
    if (/\b(acquisti|shopping|prima di comprare|valuta acquisto)\b/.test(t)) {
      go('shopping'); toast('Shopping'); return true;
    }
    if (/\b(outfit salvati|look salvati|i miei outfit|preferiti outfit)\b/.test(t)) {
      go('home');
      after(200, () => {
        const el = $('savedHomeSection') || document.querySelector('[data-route="saved"]');
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        else go('wardrobe');
      });
      toast('Outfit salvati');
      return true;
    }
    if (/\b(aggiornamenti|novita|changelog)\b/.test(t)) {
      go('updates'); toast('Aggiornamenti'); return true;
    }

    // —— Tema ——
    if (/(tema (scuro|chiaro)|modalita (scura|chiara)|dark mode|light mode|cambia tema|inverti tema)/.test(t)) {
      if (click('themeToggleBtn')) { toast('Tema'); return true; }
    }

    // —— Meteo ——
    if (/(aggiorna meteo|meteo|che tempo fa|temperatura)/.test(t)) {
      go('home');
      after(150, () => {
        if (!click('homeWeatherRefresh') && window.stylistaRefreshWeather) {
          try { window.stylistaRefreshWeather(); } catch (e) {}
        }
        scrollToId('homeWeatherBox');
      });
      toast('Meteo');
      return true;
    }

    // —— Saluto / nome / ascolto ——
    const nameMatch = t.match(/(?:mi chiamo|il mio nome e|sono|chiamami)\s+([a-zàèéìòù]{2,24})/);
    if (nameMatch && window.StylistaMemoryAI && window.StylistaMemoryAI.setUserName) {
      const n = nameMatch[1];
      const pretty = n.charAt(0).toUpperCase() + n.slice(1);
      window.StylistaMemoryAI.setUserName(pretty);
      try { localStorage.removeItem('stylista_morning_line_v1'); } catch (e) {}
      try { window.StylistaMemoryAI.refreshMorningAgent(); } catch (e) {}
      toast('Ciao, ' + pretty);
      if (window.StylistaMemoryAI.speakText) {
        window.StylistaMemoryAI.speakText('Ciao, ' + pretty + '.');
      }
      return true;
    }
    if (/(ascolta|leggi (il )?(saluto|consiglio|messaggio)|parla|ripeti|dimmi il saluto)/.test(t)) {
      go('home');
      after(200, () => {
        const line = (document.getElementById('morningLine') || {}).textContent;
        if (window.StylistaMemoryAI && window.StylistaMemoryAI.speakText) {
          window.StylistaMemoryAI.speakText(line || localFallbackGreet());
        }
      });
      return true;
    }
    if (/(frase (del )?mattino|frase ai|consiglio vocale|rinnova (il )?saluto)/.test(t)) {
      go('home');
      after(200, () => { click('morningAiLineBtn'); });
      return true;
    }

    // —— Outfit del giorno ——
    if (/(cosa mi metto|che mi metto|che indosso|outfit del giorno|look di oggi|consiglio (di )?oggi|cosa indosso|vestimi|preparami un look)/.test(t)) {
      go('home');
      after(200, () => {
        scrollToId('dailyOutfitCard');
        if (/(rigenera|un altro|altra|cambia|nuovo)/.test(t)) click('dailyOutfitShuffle');
      });
      toast('Outfit del giorno');
      return true;
    }
    if (/(rigenera|un altro look|altra proposta|cambia (look|outfit)|shuffle|nuovo outfit|riprova)/.test(t)) {
      go('home');
      after(150, () => { click('dailyOutfitShuffle'); scrollToId('dailyOutfitCard'); });
      toast('Nuova proposta');
      return true;
    }
    if (/(salva (l )?outfit|salva (il )?look|salva questo|metti nei salvati)/.test(t)) {
      go('home');
      after(150, () => {
        if (click('dailyOutfitSave')) toast('Salvataggio…');
        else toast('Salva non disponibile');
      });
      return true;
    }
    if (/(prova (su di me|questo look|l outfit)|try on|indossa virtuale)/.test(t)) {
      go('home');
      after(200, () => {
        if (click('dailyTryOn')) toast('Prova su di me');
        else { go('fitting'); toast('Apro Prova'); }
      });
      return true;
    }
    if (/(approfondisci|perche questo look|spiega (l )?outfit|spiegami il look|dettagli (del )?look)/.test(t)) {
      go('home');
      after(200, () => {
        if (!click('dailyAiEnhanceBtn')) scrollToId('dailyOutfitCard');
      });
      toast('Approfondimento');
      return true;
    }
    if (/(vedi (l )?outfit|mostra (l )?outfit|scorri (all )?outfit)/.test(t)) {
      go('home');
      after(150, () => {
        if (!click('morningGoDaily')) scrollToId('dailyOutfitCard');
      });
      return true;
    }

    // —— Eventi / occasione (chip se presenti) ——
    if (/(modalita|occasione|evento)\s*(auto|automatica)?/.test(t) || t === 'auto') {
      after(100, () => {
        const b = document.querySelector('#eventChips [data-event="auto"], #eventChips button');
        if (b) b.click();
      });
      toast('Evento auto');
      return true;
    }
    const eventMap = [
      [/lavoro|ufficio|business/, 'lavoro'],
      [/sera|serata|evening/, 'sera'],
      [/giorno|daytime|diurno/, 'giorno'],
      [/casual|informale/, 'casual'],
      [/sport|palestra|running/, 'sport'],
      [/cerimonia|elegante|formal/, 'cerimonia']
    ];
    for (const [re, key] of eventMap) {
      if (re.test(t) && /(occasione|evento|modalita|per |look|outfit|mettimi|voglio)/.test(t) || (re.test(t) && t.split(' ').length <= 3 && /lavoro|sera|casual|sport|cerimonia|giorno/.test(t))) {
        go('home');
        after(200, () => {
          const b = document.querySelector('#eventChips [data-event="' + key + '"]');
          if (b) b.click();
          else {
            // prova testo chip
            document.querySelectorAll('#eventChips button, #eventChips .event-chip').forEach(ch => {
              if (normalize(ch.textContent).indexOf(key) >= 0) ch.click();
            });
          }
          scrollToId('dailyOutfitCard');
        });
        toast('Occasione: ' + key);
        return true;
      }
    }

    // —— Capsule ——
    if (/\bcapsule\b/.test(t) || /capsule (della )?settimana|mini armadio|settimana tipo|wardrobe capsule/.test(t)) {
      go('home');
      after(200, () => {
        const drawer = $('homeExtrasDrawer');
        if (drawer && !drawer.open) drawer.open = true;
        scrollToId('memoryCapsuleCard');
        if (/(rigenera|nuova|un altra|cambia)/.test(t)) click('memoryCapsuleRefresh');
      });
      toast('Capsule');
      return true;
    }
    if (/(salva (la )?capsule|capsule (come )?outfit)/.test(t)) {
      go('home');
      after(250, () => {
        const drawer = $('homeExtrasDrawer');
        if (drawer) drawer.open = true;
        click('memoryCapsuleSave');
      });
      return true;
    }
    if (/(condividi (la )?capsule)/.test(t)) {
      go('home');
      after(250, () => {
        const drawer = $('homeExtrasDrawer');
        if (drawer) drawer.open = true;
        click('memoryCapsuleShare');
      });
      return true;
    }
    if (/(esporta (la )?capsule)/.test(t)) {
      go('home');
      after(250, () => {
        const drawer = $('homeExtrasDrawer');
        if (drawer) drawer.open = true;
        click('memoryCapsuleExport');
      });
      return true;
    }
    if (/(piano (ai )?della settimana|piano capsule|settimana ai)/.test(t)) {
      go('home');
      after(250, () => {
        const drawer = $('homeExtrasDrawer');
        if (drawer) drawer.open = true;
        click('capsuleAiBtn');
      });
      return true;
    }

    // —— Indossa di più / memoria ——
    if (/(indossa di piu|capi dimenticati|riscoprire|sottoutilizz|capi poco usati)/.test(t)) {
      go('home');
      after(200, () => {
        const drawer = $('homeExtrasDrawer');
        if (drawer) drawer.open = true;
        scrollToId('memoryUnderusedCard');
      });
      toast('Indossa di più');
      return true;
    }
    if (/(cosa ha imparato|insights|le mie preferenze|memoria stilistica)/.test(t)) {
      go('profile');
      after(250, () => scrollToId('memoryInsightsCard'));
      toast('Insights');
      return true;
    }
    if (/(sintesi ai|riassunto preferenze|ritratto di stile)/.test(t)) {
      go('profile');
      after(300, () => { click('memoryInsightsAiBtn'); scrollToId('memoryInsightsCard'); });
      return true;
    }

    // —— Style check ——
    if (/(style check|controlla (il )?look|analizza (il )?look|come sto|check stil|valuta (questa )?foto)/.test(t)) {
      go('home');
      after(200, () => {
        const drawer = $('homeExtrasDrawer');
        if (drawer) drawer.open = true;
        scrollToId('memoryStyleCheckCard');
      });
      toast('Style check');
      return true;
    }

    // —— Guardaroba azioni ——
    if (/(aggiungi (un )?capo|nuovo capo|inserisci capo|fotografa capo)/.test(t)) {
      go('wardrobe');
      after(250, () => {
        if (!click('addItemFab') && !click('addItemBtn') && !click('openAddSheet')) {
          const fab = document.querySelector('[data-action="add-item"], .add-fab, #addSheetOpen');
          if (fab) fab.click();
        }
      });
      toast('Aggiungi capo');
      return true;
    }
    if (/(cerca (nell )?armadio|cerca capi)/.test(t)) {
      go('wardrobe');
      after(200, () => {
        const input = $('wardrobeSearch') || document.querySelector('#wardrobeSearch, input[type="search"]');
        if (input) { input.focus(); toast('Scrivi nella ricerca'); }
      });
      return true;
    }

    // —— Feedback rapido sull’ultimo outfit (se possibile) ——
    if (/(mi piace|like|cuore|bello questo)/.test(t)) {
      const like = document.querySelector('.memory-fb-like:not(.on)');
      if (like) { like.click(); toast('Like'); return true; }
    }
    if (/(non mi piace|dislike|non mi convince)/.test(t)) {
      const d = document.querySelector('.memory-fb-dislike:not(.on)');
      if (d) { d.click(); toast('Dislike'); return true; }
    }
    if (/(indossato|l ho messo|oggi l ho indossato)/.test(t)) {
      const w = document.querySelector('.memory-fb-worn:not(.on)');
      if (w) { w.click(); toast('Indossato'); return true; }
    }

    // —— Altro per oggi (drawer) ——
    if (/(altro per oggi|mostra (gli )?strumenti|apri strumenti)/.test(t)) {
      go('home');
      after(150, () => {
        const drawer = $('homeExtrasDrawer');
        if (drawer) drawer.open = true;
      });
      return true;
    }
    if (/(chiudi strumenti|nascondi strumenti)/.test(t)) {
      const drawer = $('homeExtrasDrawer');
      if (drawer) drawer.open = false;
      return true;
    }

    // —— Aiuto ——
    if (/(aiuto|cosa posso dire|comandi vocali|help|lista comandi)/.test(t)) {
      showHint('Esempi: mi chiamo Sara · cosa mi metto · look lavoro · rigenera · salva outfit · capsule · indossa di più · style check · profilo · armadio · ascolta · meteo · tema scuro');
      if (window.StylistaMemoryAI && window.StylistaMemoryAI.speakText) {
        window.StylistaMemoryAI.speakText('Puoi dire: cosa mi metto, rigenera, capsule, profilo, armadio, ascolta, o mi chiamo seguito dal nome.');
      }
      return true;
    }

    return false;
  }

  function localFallbackGreet() {
    const h = new Date().getHours();
    return h < 12 ? 'Buongiorno.' : h < 18 ? 'Buon pomeriggio.' : 'Buonasera.';
  }

  function stopListen() {
    listening = false;
    const btn = $('stylistaVoiceBtn');
    if (btn) btn.classList.remove('listening');
    try { if (recognition) recognition.stop(); } catch (e) {}
  }

  function startListen() {
    if (!SpeechRecognition) {
      toast('Comandi vocali non supportati su questo browser');
      return;
    }
    if (!recognition) {
      recognition = new SpeechRecognition();
      recognition.lang = 'it-IT';
      recognition.interimResults = false;
      recognition.maxAlternatives = 5;
      recognition.continuous = false;

      recognition.onstart = () => {
        listening = true;
        const btn = $('stylistaVoiceBtn');
        if (btn) btn.classList.add('listening');
        showHint('Ti ascolto…');
      };
      recognition.onerror = (ev) => {
        stopListen();
        const err = (ev && ev.error) || '';
        if (err === 'not-allowed') toast('Permesso microfono negato');
        else if (err === 'no-speech') toast('Nessuna voce rilevata');
        else if (err !== 'aborted') toast('Errore vocale: ' + err);
      };
      recognition.onend = () => {
        listening = false;
        const btn = $('stylistaVoiceBtn');
        if (btn) btn.classList.remove('listening');
      };
      recognition.onresult = (event) => {
        const results = event.results;
        let best = '';
        for (let i = 0; i < results.length; i++) {
          for (let j = 0; j < results[i].length; j++) {
            const alt = results[i][j].transcript;
            if (alt && alt.length > best.length) best = alt;
          }
        }
        stopListen();
        if (!best) {
          toast('Non ho capito');
          return;
        }
        showHint('«' + best + '»');
        const ok = handleIntent(best);
        if (!ok) {
          // Fallback: apri stylist chat se esiste, o messaggio
          try {
            if (typeof window.stylistaAskAboutOutfit === 'function' && window.stylistaDailyPieceIds) {
              go('stylist');
              setTimeout(() => {
                try {
                  window.stylistaAskAboutOutfit(
                    window.stylistaDailyPieceIds || [],
                    best
                  );
                } catch (e) {}
              }, 300);
              toast('Invio allo Stylista…');
              return;
            }
          } catch (e) {}
          showHint('Non riconosciuto. Di’ «aiuto» per i comandi.');
        }
      };
    }

    try {
      recognition.start();
    } catch (e) {
      // already started
      try { recognition.stop(); } catch (e2) {}
      setTimeout(() => { try { recognition.start(); } catch (e3) {} }, 200);
    }
  }

  function toggleListen() {
    if (listening) stopListen();
    else startListen();
  }

  function boot() {
    injectStyles();
    const btn = ensureMicButton();
    if (!SpeechRecognition) {
      btn.disabled = true;
      btn.title = 'Voce non supportata in questo browser';
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }

  window.StylistaVoice = {
    start: startListen,
    stop: stopListen,
    handleIntent,
    supported: Boolean(SpeechRecognition)
  };
})();
