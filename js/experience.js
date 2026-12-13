/* Stylista · Musica di sottofondo + Feedback aptico
   - Musica: ambient generativa (accordi, arpeggi, melodia, riverbero) con Web Audio API (nessun file esterno)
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

  // ---------- Musica generativa: accordi che cambiano, arpeggi morbidi, melodia sparsa, riverbero ----------
  // Progressione lenta in Do maggiore (Cmaj7 · Am7 · Fmaj7 · G6), con una variante ogni 8 battute; nessun file audio.
  let engine = null, schedTimer = 0;
  const mtof = function (m) { return 440 * Math.pow(2, (m - 69) / 12); };
  const PROG = [
    [48, 52, 55, 59],   // Cmaj7
    [45, 48, 52, 55],   // Am7
    [41, 45, 48, 52],   // Fmaj7
    [43, 47, 50, 52]    // G6
  ];
  const PROG_B = [
    [48, 52, 55, 59],   // Cmaj7
    [50, 53, 57, 60],   // Dm7
    [41, 45, 48, 52],   // Fmaj7
    [43, 47, 50, 53]    // G7sus-ish
  ];
  const ARP = [0, 1, 2, 3, 2, 1, 2, 1];
  const PENTA = [72, 74, 76, 79, 81, 84];

  function createEngine(ctx, dest) {
    const bus = ctx.createGain(); bus.gain.value = 1;
    const dry = ctx.createGain(); dry.gain.value = 0.78;
    const wet = ctx.createGain(); wet.gain.value = 0.55;
    bus.connect(dry); dry.connect(dest);
    // riverbero: impulso di rumore con decadimento (≈3 s)
    const rate = ctx.sampleRate, len = Math.floor(rate * 3.0), imp = ctx.createBuffer(2, len, rate);
    for (let c = 0; c < 2; c++) { const d = imp.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.6); }
    const conv = ctx.createConvolver(); conv.buffer = imp;
    // eco morbido
    const dl = ctx.createDelay(1.5); dl.delayTime.value = 0.5;
    const fb = ctx.createGain(); fb.gain.value = 0.32;
    const dlf = ctx.createBiquadFilter(); dlf.type = 'lowpass'; dlf.frequency.value = 1800;
    bus.connect(conv); bus.connect(dl); dl.connect(dlf); dlf.connect(fb); fb.connect(dl); dlf.connect(conv);
    conv.connect(wet); wet.connect(dest);

    const BPM = 66, beat = 60 / BPM, eighth = beat / 2, bar = beat * 4;
    let t0 = 0, step = 0, barN = 0, lastMel = 76, started = false;

    function voice(freq, t, dur, peak, o) {
      o = o || {};
      const g = ctx.createGain(), f = ctx.createBiquadFilter();
      f.type = 'lowpass'; f.frequency.value = o.cut || 2600; f.Q.value = 0.5;
      const att = o.att || 0.012;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(peak, t + att);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      f.connect(g); g.connect(bus);
      (o.partials || [[1, 'triangle', 1]]).forEach(function (pt) {
        const osc = ctx.createOscillator(); osc.type = pt[1]; osc.frequency.value = freq * pt[0];
        osc.detune.value = o.detune || 0;
        if (pt[2] !== 1) { const pg = ctx.createGain(); pg.gain.value = pt[2]; osc.connect(pg); pg.connect(f); } else osc.connect(f);
        osc.start(t); osc.stop(t + dur + 0.05);
      });
    }
    const pluck = function (m, t, vel) { voice(mtof(m), t, 2.2, 0.16 * vel, { partials: [[1, 'triangle', 1], [2, 'sine', 0.35]], cut: 2800, att: 0.008 }); };
    const bell = function (m, t, vel) { voice(mtof(m), t, 3.6, 0.1 * vel, { partials: [[1, 'sine', 1], [2.01, 'sine', 0.3], [3, 'sine', 0.08]], cut: 4200, att: 0.01 }); };
    const pad = function (m, t, dur, i) { voice(mtof(m + 12), t, dur, 0.055, { partials: [[1, 'sine', 1], [2, 'triangle', 0.25]], cut: 1500, att: 1.4, detune: (i % 2 ? 5 : -5) }); };

    function chordFor(n) { const prog = (Math.floor(n / 4) % 2 === 1) ? PROG_B : PROG; return prog[n % 4]; }

    return {
      reset: function (now) { t0 = now + 0.15; step = 0; barN = 0; started = true; },
      // programma gli eventi fino al tempo `until` (secondi del contesto)
      schedule: function (until) {
        if (!started) return;
        while (t0 + step * eighth < until) {
          const t = t0 + step * eighth, k = step % 8;
          if (k === 0) {
            const ch = chordFor(barN);
            ch.forEach(function (m, i) { pad(m, t, bar + 2.2, i); });
            pluck(ch[0] + 12, t, 0.9); // fondamentale
          }
          // arpeggio sulle note dell'accordo (un ottava sopra), con qualche pausa e dinamica variabile
          const ch = chordFor(barN);
          if (Math.random() < 0.82) {
            const idx = ARP[k], m = ch[idx % 4] + 12 + (idx === 3 ? 0 : 12);
            pluck(m, t + (Math.random() - 0.5) * 0.012, 0.45 + Math.random() * 0.4);
          }
          // melodia a campana, sparsa, camminata casuale sulla pentatonica
          if ((k === 0 || k === 3 || k === 6) && Math.random() < (k === 0 ? 0.5 : 0.3)) {
            let i = PENTA.indexOf(lastMel); if (i < 0) i = 2;
            i = clamp(i + Math.round((Math.random() - 0.5) * 3), 0, PENTA.length - 1);
            lastMel = PENTA[i]; bell(lastMel, t + 0.01, 0.7 + Math.random() * 0.3);
          }
          step++;
          if (step % 8 === 0) barN++;
        }
      }
    };
  }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }

  function tick() { if (engine && audioCtx && isPlaying) engine.schedule(audioCtx.currentTime + 0.9); }

  // ---------- Audio ----------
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

    engine = createEngine(audioCtx, masterGain);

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
      fadeTo(0.85, 0.9);
      isPlaying = true;
      if (engine) { engine.reset(audioCtx.currentTime); clearInterval(schedTimer); tick(); schedTimer = setInterval(tick, 200); }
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
    clearInterval(schedTimer); schedTimer = 0;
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
      clearInterval(schedTimer); schedTimer = 0;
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
