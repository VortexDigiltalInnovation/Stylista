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
    /* Catena: bus → (secco) + riverbero scuro stereo + eco filtrato → compressore morbido → uscita.
       Voci: piano elettrico FM (caldo), pad a dente di sega detunati e filtrati, basso sinusoidale, campana FM morbida. */
    const bus = ctx.createGain(); bus.gain.value = 1;
    const dry = ctx.createGain(); dry.gain.value = 0.72;
    const wet = ctx.createGain(); wet.gain.value = 0.5;
    const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -22; comp.knee.value = 24; comp.ratio.value = 3; comp.attack.value = 0.02; comp.release.value = 0.4;
    const tone = ctx.createBiquadFilter(); tone.type = 'highshelf'; tone.frequency.value = 4200; tone.gain.value = -6; // toglie la "rigidità" metallica
    const lo = ctx.createBiquadFilter(); lo.type = 'highpass'; lo.frequency.value = 38;
    bus.connect(dry); dry.connect(comp);
    // riverbero: coda di rumore stereo che si scurisce col tempo (filtro a un polo con coefficiente crescente), predelay 25 ms
    const rate = ctx.sampleRate, len = Math.floor(rate * 3.6), pre = Math.floor(rate * 0.025), imp = ctx.createBuffer(2, len, rate);
    for (let c = 0; c < 2; c++) {
      const d = imp.getChannelData(c); let lp = 0;
      for (let i = pre; i < len; i++) {
        const x = (i - pre) / (len - pre), a = 0.55 + 0.42 * x; // 0.55 → 0.97: sempre più scuro
        lp = lp * a + (Math.random() * 2 - 1) * (1 - a);
        d[i] = lp * Math.pow(1 - x, 2.2) * (i - pre < rate * 0.02 ? (i - pre) / (rate * 0.02) : 1) * 2.4;
      }
    }
    const conv = ctx.createConvolver(); conv.buffer = imp;
    const dl = ctx.createDelay(1.5); dl.delayTime.value = 0.68;
    const fb = ctx.createGain(); fb.gain.value = 0.28;
    const dlf = ctx.createBiquadFilter(); dlf.type = 'lowpass'; dlf.frequency.value = 1500;
    bus.connect(conv); bus.connect(dl); dl.connect(dlf); dlf.connect(fb); fb.connect(dl); dlf.connect(conv);
    conv.connect(wet); wet.connect(comp);
    const mk = ctx.createGain(); mk.gain.value = 1.5; // guadagno di compensazione dopo il compressore
    comp.connect(mk); mk.connect(tone); tone.connect(lo); lo.connect(dest);

    const BPM = 60, beat = 60 / BPM, eighth = beat / 2, bar = beat * 4;
    let t0 = 0, step = 0, barN = 0, lastMel = 3, started = false;
    const pan = function (p) { if (ctx.createStereoPanner) { const s = ctx.createStereoPanner(); s.pan.value = p; s.connect(bus); return s; } return bus; };

    // piano elettrico FM: portante + modulatore con indice che decade (suono "tondo") + breve "tine" acuto molto basso
    function epiano(m, t, vel, p) {
      const f = mtof(m), out = ctx.createGain(), lp = ctx.createBiquadFilter(), dur = 2.6;
      lp.type = 'lowpass'; lp.frequency.value = 2200 + vel * 1200; lp.Q.value = 0.4;
      out.gain.setValueAtTime(0.0001, t); out.gain.linearRampToValueAtTime(0.15 * vel, t + 0.006); out.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      out.connect(lp); lp.connect(pan(p || 0));
      const car = ctx.createOscillator(), mod = ctx.createOscillator(), mg = ctx.createGain();
      car.type = 'sine'; mod.type = 'sine'; car.frequency.value = f; mod.frequency.value = f; car.detune.value = (Math.random() - .5) * 6;
      mg.gain.setValueAtTime(f * 0.9 * (0.5 + vel * 0.6), t); mg.gain.exponentialRampToValueAtTime(f * 0.05, t + 1.1);
      mod.connect(mg); mg.connect(car.frequency); car.connect(out);
      const tine = ctx.createOscillator(), tg = ctx.createGain(); tine.type = 'sine'; tine.frequency.value = f * 7;
      tg.gain.setValueAtTime(0.0001, t); tg.gain.linearRampToValueAtTime(0.018 * vel, t + 0.004); tg.gain.exponentialRampToValueAtTime(0.0001, t + 0.25);
      tine.connect(tg); tg.connect(out);
      [car, mod, tine].forEach(function (o) { o.start(t); o.stop(t + dur + 0.1); });
    }
    // campana morbida (FM a rapporto non intero, poco brillante)
    function bell(m, t, vel, p) {
      const f = mtof(m), out = ctx.createGain(), dur = 4.2, lp = ctx.createBiquadFilter();
      lp.type = 'lowpass'; lp.frequency.value = 2600;
      out.gain.setValueAtTime(0.0001, t); out.gain.linearRampToValueAtTime(0.07 * vel, t + 0.02); out.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      out.connect(lp); lp.connect(pan(p || 0));
      const car = ctx.createOscillator(), mod = ctx.createOscillator(), mg = ctx.createGain();
      car.type = 'sine'; mod.type = 'sine'; car.frequency.value = f; mod.frequency.value = f * 2.76;
      mg.gain.setValueAtTime(f * 0.5, t); mg.gain.exponentialRampToValueAtTime(f * 0.02, t + 1.6);
      mod.connect(mg); mg.connect(car.frequency); car.connect(out);
      car.start(t); mod.start(t); car.stop(t + dur + 0.1); mod.stop(t + dur + 0.1);
    }
    // pad: tre denti di sega leggermente scordati, filtrati scuri, attacco lungo; il filtro "respira" lentamente
    function pad(m, t, dur, i) {
      const f = mtof(m + 12), g = ctx.createGain(), lp = ctx.createBiquadFilter(), att = 1.8;
      lp.type = 'lowpass'; lp.Q.value = 0.3; lp.frequency.setValueAtTime(520, t); lp.frequency.linearRampToValueAtTime(1150, t + dur * 0.55); lp.frequency.linearRampToValueAtTime(560, t + dur);
      g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.034, t + att); g.gain.setValueAtTime(0.034, t + dur - 1.2); g.gain.linearRampToValueAtTime(0.0001, t + dur + 1.2);
      lp.connect(g); g.connect(pan(i % 2 ? 0.35 : -0.35));
      [-8, 0, 8].forEach(function (c) { const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f; o.detune.value = c + (Math.random() - .5) * 3; o.connect(lp); o.start(t); o.stop(t + dur + 1.4); });
    }
    // basso: fondamentale + seconda armonica (gli altoparlanti dei telefoni non riproducono bene sotto ~150 Hz, così si sente comunque)
    function bass(m, t, dur) {
      [[0, 0.1], [12, 0.045]].forEach(function (pr) {
        const o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'sine'; o.frequency.value = mtof(m + pr[0]);
        g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(pr[1], t + 0.3); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
        o.connect(g); g.connect(bus); o.start(t); o.stop(t + dur + 0.1);
      });
    }

    // progressioni con nona/sesta (più morbide e meno "da carillon"): Cmaj9 · Am9 · Fmaj9 · G6/9  /  Cmaj9 · Dm9 · Fmaj9 · Gsus
    const A = [[48, 55, 59, 62, 64], [45, 55, 59, 60, 64], [41, 52, 55, 60, 64], [43, 50, 55, 59, 62]];
    const B = [[48, 55, 59, 62, 64], [50, 57, 60, 64, 65], [41, 52, 55, 60, 64], [43, 50, 53, 57, 60]];
    const SCALE = [67, 69, 72, 74, 76, 79]; // pentatonica di Do, ottava centrale-alta
    function chordFor(n) { return ((Math.floor(n / 4) % 2) ? B : A)[n % 4]; }
    const hum = function () { return (Math.random() - 0.5) * 0.03; };

    return {
      reset: function (now) { t0 = now + 0.15; step = 0; barN = 0; started = true; },
      schedule: function (until) {
        if (!started) return;
        while (t0 + step * eighth < until) {
          const t = t0 + step * eighth, k = step % 8, ch = chordFor(barN);
          if (k === 0) {
            ch.slice(1).forEach(function (m, i) { pad(m, t, bar + 1.5, i); });
            bass(ch[0], t, bar + 0.5);
          }
          // accordi spezzati radi, sul registro medio, con dinamica e posizione stereo diverse; spesso una pausa
          if ((k === 0 || k === 2 || k === 4 || k === 5 || k === 7) && Math.random() < (k === 0 ? 0.9 : 0.5)) {
            const idx = [1, 2, 3, 4, 2, 3][Math.floor(Math.random() * 6)], m = ch[idx] + 12;
            epiano(m, t + hum(), 0.45 + Math.random() * 0.45, (Math.random() - 0.5) * 0.6);
          }
          // melodia: poche note lunghe, camminata sulla pentatonica, quasi sempre per gradi congiunti
          if ((k === 0 || k === 4) && Math.random() < (k === 0 ? 0.42 : 0.28)) {
            lastMel = clamp(lastMel + [-1, 1, 1, -1, 2, -2][Math.floor(Math.random() * 6)], 0, SCALE.length - 1);
            bell(SCALE[lastMel], t + 0.03 + hum(), 0.6 + Math.random() * 0.3, (Math.random() - 0.5) * 0.8);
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
