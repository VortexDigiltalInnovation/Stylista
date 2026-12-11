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
    btn.innerHTML = '<span class="stylista-voice-icon" aria-hidden="true">🎤</span>';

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

    // Navigazione
    if (/\b(home|oggi|inizio|mattina)\b/.test(t) || t === 'vai a oggi') {
      go('home'); toast('Home'); return true;
    }
    if (/\b(armadio|guardaroba|capi)\b/.test(t)) {
      go('wardrobe'); toast('Guardaroba'); return true;
    }
    if (/\b(profilo|preferenze|chi sono)\b/.test(t)) {
      go('profile'); toast('Profilo'); return true;
    }
    if (/\b(prova|fitting|specchio)\b/.test(t)) {
      go('fitting'); toast('Prova'); return true;
    }
    if (/\b(trucco|makeup)\b/.test(t)) {
      go('makeup'); toast('Trucco'); return true;
    }
    if (/\b(impostazioni|settings)\b/.test(t)) {
      go('settings'); toast('Impostazioni'); return true;
    }

    // Outfit del giorno
    if (/(cosa mi metto|outfit del giorno|look di oggi|che mi metto|cosa indosso)/.test(t)) {
      go('home');
      setTimeout(() => {
        scrollToId('dailyOutfitCard');
        const shuffle = $('dailyOutfitShuffle');
        // se chiede di rigenerare esplicitamente
        if (/(rigenera|un altro|altra proposta|cambia look|nuovo outfit)/.test(t) && shuffle) shuffle.click();
      }, 200);
      toast('Outfit del giorno');
      return true;
    }
    if (/(rigenera|un altro look|altra proposta|cambia outfit|shuffle)/.test(t)) {
      go('home');
      setTimeout(() => { const b = $('dailyOutfitShuffle'); if (b) b.click(); }, 150);
      toast('Nuova proposta');
      return true;
    }
    if (/(salva outfit|salva il look|salva questo)/.test(t)) {
      const b = $('dailyOutfitSave');
      if (b) { b.click(); toast('Salvataggio outfit'); return true; }
    }

    // Capsule
    if (/\bcapsule\b/.test(t) || /capsule della settimana|mini armadio|settimana tipo/.test(t)) {
      go('home');
      setTimeout(() => {
        scrollToId('memoryCapsuleCard');
        if (/(rigenera|un altra|nuova)/.test(t)) {
          const b = $('memoryCapsuleRefresh');
          if (b) b.click();
        }
      }, 200);
      toast('Capsule');
      return true;
    }
    if (/(condividi capsule|esporta capsule)/.test(t)) {
      go('home');
      setTimeout(() => {
        scrollToId('memoryCapsuleCard');
        const b = /esporta/.test(t) ? $('memoryCapsuleExport') : $('memoryCapsuleShare');
        if (b) b.click();
      }, 250);
      return true;
    }

    // Indossa di più
    if (/(indossa di piu|capi dimenticati|riscoprire|sottoutilizz)/.test(t)) {
      go('home');
      setTimeout(() => scrollToId('memoryUnderusedCard'), 200);
      toast('Indossa di più');
      return true;
    }

    // Style check
    if (/(style check|controlla il look|analizza (il )?look|come sto|check stil)/.test(t)) {
      go('home');
      setTimeout(() => scrollToId('memoryStyleCheckCard'), 200);
      toast('Style check');
      return true;
    }

    // Approfondisci AI
    if (/(approfondisci|perche questo look|spiega (l )?outfit)/.test(t)) {
      go('home');
      setTimeout(() => {
        const b = $('dailyAiEnhanceBtn');
        if (b) b.click();
        else scrollToId('dailyOutfitCard');
      }, 200);
      toast('Approfondimento');
      return true;
    }

    // Frase del mattino AI
    if (/(frase del mattino|frase ai|consiglio vocale)/.test(t)) {
      go('home');
      setTimeout(() => {
        const b = $('morningAiLineBtn');
        if (b) b.click();
      }, 200);
      return true;
    }

    // Nome utente
    const nameMatch = t.match(/(?:mi chiamo|il mio nome e|sono)\s+([a-zàèéìòù]{2,20})/);
    if (nameMatch && window.StylistaMemoryAI && window.StylistaMemoryAI.setUserName) {
      const n = nameMatch[1];
      const pretty = n.charAt(0).toUpperCase() + n.slice(1);
      window.StylistaMemoryAI.setUserName(pretty);
      try { localStorage.removeItem('stylista_morning_line_v1'); } catch (e) {}
      try { window.StylistaMemoryAI.refreshMorningAgent(); } catch (e) {}
      toast('Ciao, ' + pretty);
      if (window.StylistaMemoryAI.speakText) {
        window.StylistaMemoryAI.speakText('Ciao, ' + pretty + '. Benvenuta in Stylista.');
      }
      return true;
    }

    // Ascolta saluto
    if (/(ascolta|leggi (il )?saluto|parla|ripeti)/.test(t)) {
      go('home');
      setTimeout(() => {
        const line = (document.getElementById('morningLine') || {}).textContent;
        if (window.StylistaMemoryAI && window.StylistaMemoryAI.speakText) {
          window.StylistaMemoryAI.speakText(line || 'Buongiorno.');
        }
      }, 200);
      return true;
    }

    // Aiuto
    if (/(aiuto|cosa posso dire|comandi vocali|help)/.test(t)) {
      showHint('Prova: «mi chiamo Anna», «ascolta», «cosa mi metto», «rigenera», «capsule», «style check»');
      return true;
    }

    return false;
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
      recognition.maxAlternatives = 3;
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
