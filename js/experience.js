/* Stylista · Musica di sottofondo + Feedback aptico
   - Musica: ambient soft generata con Web Audio API (nessun file esterno)
   - Default musica: OFF
   - Default aptico: ON
   - Preferenze salvate in localStorage
*/
(function () {
  'use strict';

  const PREF_MUSIC = 'stylista_bg_music';
  const PREF_HAPTIC = 'stylista_haptic';

  let musicEnabled = false;
  let hapticEnabled = true;
  let audioCtx = null;
  let masterGain = null;
  let oscillators = [];
  let isPlaying = false;
  let startedOnce = false;

  // ---------- Audio (Web Audio ambient pad) ----------
  function ensureAudio() {
    if (audioCtx) return;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    audioCtx = new AC();
    masterGain = audioCtx.createGain();
    masterGain.gain.value = 0;
    masterGain.connect(audioCtx.destination);

    // Soft ambient pad: due oscillatori sinusoidali a intervallo di quinta + un po' di filtro
    const freqs = [110, 164.81]; // A2 + E3
    freqs.forEach((freq, i) => {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      const filter = audioCtx.createBiquadFilter();

      osc.type = 'sine';
      osc.frequency.value = freq;

      filter.type = 'lowpass';
      filter.frequency.value = 480;
      filter.Q.value = 0.7;

      gain.gain.value = i === 0 ? 0.045 : 0.028;

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(masterGain);

      osc.start();
      oscillators.push({ osc, gain, filter });
    });
  }

  function fadeTo(value, duration) {
    if (!masterGain || !audioCtx) return;
    const now = audioCtx.currentTime;
    masterGain.gain.cancelScheduledValues(now);
    masterGain.gain.setValueAtTime(masterGain.gain.value, now);
    masterGain.gain.linearRampToValueAtTime(value, now + duration);
  }

  function startMusic() {
    if (!musicEnabled) return;
    ensureAudio();
    if (!audioCtx) return;

    const resume = () => {
      if (audioCtx.state === 'suspended') {
        audioCtx.resume().then(() => {
          fadeTo(0.55, 1.4);
          isPlaying = true;
        }).catch(() => {});
      } else {
        fadeTo(0.55, 1.4);
        isPlaying = true;
      }
    };

    // Autoplay policy: richiede interazione utente
    if (!startedOnce) {
      const kick = () => {
        startedOnce = true;
        document.removeEventListener('pointerdown', kick, true);
        document.removeEventListener('keydown', kick, true);
        resume();
      };
      document.addEventListener('pointerdown', kick, true);
      document.addEventListener('keydown', kick, true);
      // Se l'utente ha appena attivato il toggle, prova subito
      resume();
    } else {
      resume();
    }
  }

  function stopMusic() {
    if (!masterGain) return;
    fadeTo(0, 0.8);
    isPlaying = false;
  }

  function setMusic(on) {
    musicEnabled = !!on;
    try { localStorage.setItem(PREF_MUSIC, on ? 'on' : 'off'); } catch (e) {}
    const toggle = document.getElementById('bgMusicToggle');
    if (toggle) toggle.checked = musicEnabled;

    if (musicEnabled) startMusic();
    else stopMusic();
  }

  // Ferma / riprendi con visibility
  document.addEventListener('visibilitychange', () => {
    if (!musicEnabled || !audioCtx) return;
    if (document.hidden) {
      fadeTo(0, 0.4);
      isPlaying = false;
    } else if (startedOnce) {
      startMusic();
    }
  });

  // ---------- Haptic ----------
  function setHaptic(on) {
    hapticEnabled = !!on;
    try { localStorage.setItem(PREF_HAPTIC, on ? 'on' : 'off'); } catch (e) {}
    const toggle = document.getElementById('hapticToggle');
    if (toggle) toggle.checked = hapticEnabled;
  }

  /**
   * Pattern leggeri:
   *   tap     → 10ms
   *   light   → 6ms
   *   confirm → 22ms
   *   save    → 12-35-12
   *   success → 15-40-15
   *   error   → 35-25-35
   */
  function haptic(type) {
    if (!hapticEnabled) return;
    if (!navigator.vibrate) return;
    const patterns = {
      tap: 10,
      light: 6,
      confirm: 22,
      save: [12, 35, 12],
      success: [15, 40, 15],
      error: [35, 25, 35]
    };
    try {
      navigator.vibrate(patterns[type] || 10);
    } catch (e) {}
  }

  // ---------- UI binding ----------
  function bindToggles() {
    const musicToggle = document.getElementById('bgMusicToggle');
    const hapticToggle = document.getElementById('hapticToggle');

    if (musicToggle) {
      musicToggle.checked = musicEnabled;
      musicToggle.addEventListener('change', () => {
        setMusic(musicToggle.checked);
        if (musicToggle.checked) haptic('light');
      });
    }
    if (hapticToggle) {
      hapticToggle.checked = hapticEnabled;
      hapticToggle.addEventListener('change', () => {
        setHaptic(hapticToggle.checked);
        if (hapticToggle.checked) haptic('confirm');
      });
    }
  }

  function loadPrefs() {
    try {
      musicEnabled = localStorage.getItem(PREF_MUSIC) === 'on';
      hapticEnabled = localStorage.getItem(PREF_HAPTIC) !== 'off'; // default ON
    } catch (e) {}
  }

  function init() {
    loadPrefs();
    bindToggles();
    // Non avviare la musica automaticamente: solo se l'utente l'ha lasciata ON
    // e c'è già stata un'interazione precedente (startedOnce resta false al primo load)
  }

  // API pubblica
  window.StylistaExperience = {
    haptic: haptic,
    setMusic: setMusic,
    setHaptic: setHaptic,
    init: init
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
