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
  let nodes = [];
  let isPlaying = false;

  // ---------- Audio (Web Audio ambient pad più udibile) ----------
  function ensureAudio() {
    if (audioCtx) return true;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) {
      console.warn('[Stylista] Web Audio non supportato');
      return false;
    }
    audioCtx = new AC();
    masterGain = audioCtx.createGain();
    masterGain.gain.value = 0;
    masterGain.connect(audioCtx.destination);

    // Pad ambient più ricco e udibile:
    // - note più alte (meno "sub" inudibile su speaker telefono)
    // - leggero detune per calore
    // - mix sine + triangle
    const voices = [
      { freq: 196.00, type: 'sine',    gain: 0.11, detune: 0 },    // G3
      { freq: 246.94, type: 'sine',    gain: 0.08, detune: -6 },   // B3
      { freq: 293.66, type: 'triangle',gain: 0.05, detune: 4 },    // D4
      { freq: 392.00, type: 'sine',    gain: 0.04, detune: -3 }    // G4
    ];

    voices.forEach(function (v) {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      const filter = audioCtx.createBiquadFilter();

      osc.type = v.type;
      osc.frequency.value = v.freq;
      osc.detune.value = v.detune;

      filter.type = 'lowpass';
      filter.frequency.value = 1200;
      filter.Q.value = 0.6;

      gain.gain.value = v.gain;

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(masterGain);

      osc.start();
      nodes.push({ osc: osc, gain: gain, filter: filter });
    });

    // Lieve modulazione di volume (respirazione) per non essere statico
    try {
      const lfo = audioCtx.createOscillator();
      const lfoGain = audioCtx.createGain();
      lfo.type = 'sine';
      lfo.frequency.value = 0.08; // molto lento
      lfoGain.gain.value = 0.12;
      lfo.connect(lfoGain);
      lfoGain.connect(masterGain.gain);
      lfo.start();
      nodes.push({ osc: lfo, gain: lfoGain });
    } catch (e) {}

    return true;
  }

  function fadeTo(value, duration) {
    if (!masterGain || !audioCtx) return;
    const now = audioCtx.currentTime;
    masterGain.gain.cancelScheduledValues(now);
    masterGain.gain.setValueAtTime(masterGain.gain.value, now);
    masterGain.gain.linearRampToValueAtTime(value, now + Math.max(0.05, duration));
  }

  function startMusic() {
    if (!musicEnabled) return;
    if (!ensureAudio()) return;

    function doPlay() {
      // Volume udibile ma non invadente
      fadeTo(0.72, 0.9);
      isPlaying = true;
    }

    if (audioCtx.state === 'suspended') {
      audioCtx.resume().then(doPlay).catch(function (err) {
        console.warn('[Stylista] AudioContext resume fallito', err);
      });
    } else {
      doPlay();
    }
  }

  function stopMusic() {
    if (!masterGain) return;
    fadeTo(0, 0.6);
    isPlaying = false;
  }

  function setMusic(on) {
    musicEnabled = !!on;
    try { localStorage.setItem(PREF_MUSIC, on ? 'on' : 'off'); } catch (e) {}
    const toggle = document.getElementById('bgMusicToggle');
    if (toggle) toggle.checked = musicEnabled;

    if (musicEnabled) {
      // Il cambio del toggle è un'interazione utente → basta per sbloccare autoplay
      startMusic();
    } else {
      stopMusic();
    }
  }

  // Ferma / riprendi con visibility
  document.addEventListener('visibilitychange', function () {
    if (!musicEnabled || !audioCtx) return;
    if (document.hidden) {
      fadeTo(0, 0.35);
      isPlaying = false;
    } else {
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
   *   tap | light | confirm | save | success | error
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
      musicToggle.addEventListener('change', function () {
        setMusic(musicToggle.checked);
        if (musicToggle.checked) haptic('light');
      });
    }
    if (hapticToggle) {
      hapticToggle.checked = hapticEnabled;
      hapticToggle.addEventListener('change', function () {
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
    // Se era già attiva da una sessione precedente:
    // mostriamo il toggle acceso e avviamo al primo tap ovunque.
    if (musicEnabled) {
      const kick = function () {
        document.removeEventListener('pointerdown', kick, true);
        startMusic();
      };
      document.addEventListener('pointerdown', kick, true);
    }
  }

  // API pubblica
  window.StylistaExperience = {
    haptic: haptic,
    setMusic: setMusic,
    setHaptic: setHaptic,
    init: init,
    _isPlaying: function () { return isPlaying; },
    _ctxState: function () { return audioCtx ? audioCtx.state : 'none'; }
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
