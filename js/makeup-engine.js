/* Stylista · Motore trucco su foto (Guida Tecnica "Trucco su Foto ad Alto Realismo")
   Pipeline: acquisizione → rilevamento (478 landmark) → analisi (luce, sottotono, contrasto, morfologia) → rendering a strati.
   Ogni prodotto usa il blending coerente con la sua fisica: multiply (assorbe), soft-light/overlay/color (fonde),
   screen (riflette). Le geometrie seguono l'anatomia (ellissi ruotate, curve palpebrali, maschera labbra). */
(function () {
  'use strict';

  /* ---------- Indici dei landmark (topologia FaceMesh / FaceLandmarker, 478 punti) ---------- */
  const IDX = {
    FACE_OVAL: [10, 338, 297, 332, 284, 251, 389, 356, 454, 323, 361, 288, 397, 365, 379, 378, 400, 377, 152, 148, 176, 149, 150, 136, 172, 58, 132, 93, 234, 127, 162, 21, 54, 103, 67, 109],
    LIPS_OUTER: [61, 185, 40, 39, 37, 0, 267, 269, 270, 409, 291, 375, 321, 405, 314, 17, 84, 181, 91, 146],
    LIPS_INNER: [78, 95, 88, 178, 87, 14, 317, 402, 318, 324, 308, 415, 310, 311, 312, 13, 82, 81, 80, 191],
    EYE_R: [33, 246, 161, 160, 159, 158, 157, 173, 133, 155, 154, 153, 145, 144, 163, 7],
    EYE_L: [362, 398, 384, 385, 386, 387, 388, 466, 263, 249, 390, 373, 374, 380, 381, 382],
    // curve orientate dall'angolo esterno a quello interno
    UPPER_R: [33, 246, 161, 160, 159, 158, 157, 173, 133], LOWER_R: [33, 7, 163, 144, 145, 153, 154, 155, 133],
    UPPER_L: [263, 466, 388, 387, 386, 385, 384, 398, 362], LOWER_L: [263, 249, 390, 373, 374, 380, 381, 382, 362],
    BROW_R: [70, 63, 105, 66, 107, 55, 65, 52, 53, 46], BROW_L: [300, 293, 334, 296, 336, 285, 295, 282, 283, 276],
    BROW_R_UP: [70, 63, 105, 66, 107], BROW_R_LO: [46, 53, 52, 65, 55], BROW_L_UP: [300, 293, 334, 296, 336], BROW_L_LO: [276, 283, 282, 295, 285],
    IRIS_R: [469, 470, 471, 472], IRIS_L: [474, 475, 476, 477]
  };
  const GROUPS = {
    lips: IDX.LIPS_OUTER.concat(IDX.LIPS_INNER),
    eyeR: IDX.EYE_R.concat([468, 469, 470, 471, 472]), eyeL: IDX.EYE_L.concat([473, 474, 475, 476, 477]),
    browR: IDX.BROW_R, browL: IDX.BROW_L
  };

  /* ---------- Utilità ---------- */
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, t) => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });
  const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  const add = (a, v) => ({ x: a.x + v.x, y: a.y + v.y });
  const sub = (a, b) => ({ x: a.x - b.x, y: a.y - b.y });
  const mul = (a, k) => ({ x: a.x * k, y: a.y * k });
  const norm2 = v => { const d = Math.hypot(v.x, v.y) || 1; return { x: v.x / d, y: v.y / d }; };
  const perp = v => ({ x: -v.y, y: v.x });
  function centroid(pts, idx) { let x = 0, y = 0; idx.forEach(i => { x += pts[i].x; y += pts[i].y; }); return { x: x / idx.length, y: y / idx.length }; }
  function hexRgb(h) { h = String(h || '#000').replace('#', ''); if (h.length === 3) h = h.split('').map(c => c + c).join(''); const n = parseInt(h, 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
  const rgbHex = (r, g, b) => '#' + [r, g, b].map(v => clamp(Math.round(v), 0, 255).toString(16).padStart(2, '0')).join('');
  const rgba = (h, a) => { const [r, g, b] = hexRgb(h); return 'rgba(' + r + ',' + g + ',' + b + ',' + clamp(a, 0, 1) + ')'; };
  const lum = h => { const [r, g, b] = hexRgb(h); return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255; };
  const mix = (a, b, t) => { const A = hexRgb(a), B = hexRgb(b); return rgbHex(A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t, A[2] + (B[2] - A[2]) * t); };
  const darker = (h, t) => mix(h, '#000000', t), lighter = (h, t) => mix(h, '#ffffff', t);
  function rng(seed) { let s = seed >>> 0 || 1; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }

  // Campiona una curva (lista di indici) in n punti equidistanti lungo il percorso
  function resample(poly, n) {
    const len = [0]; for (let i = 1; i < poly.length; i++) len.push(len[i - 1] + dist(poly[i - 1], poly[i]));
    const total = len[len.length - 1] || 1, out = [];
    for (let k = 0; k < n; k++) {
      const d = total * k / (n - 1); let i = 1; while (i < len.length - 1 && len[i] < d) i++;
      const seg = (len[i] - len[i - 1]) || 1; out.push(lerp(poly[i - 1], poly[i], clamp((d - len[i - 1]) / seg, 0, 1)));
    }
    return out;
  }
  const curve = (pts, idx, n) => resample(idx.map(i => pts[i]), n || 14);

  function polyPath(ctx, pts, idx) { ctx.beginPath(); idx.forEach((i, k) => { const p = pts[i]; if (k) ctx.lineTo(p.x, p.y); else ctx.moveTo(p.x, p.y); }); ctx.closePath(); }
  function pointsPath(ctx, arr, close) { ctx.beginPath(); arr.forEach((p, k) => { if (k) ctx.lineTo(p.x, p.y); else ctx.moveTo(p.x, p.y); }); if (close) ctx.closePath(); }
  // Percorso liscio (curve quadratiche tra i punti medi)
  function smoothPath(ctx, arr, close) {
    ctx.beginPath(); if (arr.length < 3) { pointsPath(ctx, arr, close); return; }
    ctx.moveTo(arr[0].x, arr[0].y);
    for (let i = 1; i < arr.length - 1; i++) { const m = lerp(arr[i], arr[i + 1], 0.5); ctx.quadraticCurveTo(arr[i].x, arr[i].y, m.x, m.y); }
    const l = arr[arr.length - 1]; ctx.lineTo(l.x, l.y); if (close) ctx.closePath();
  }

  /* ---------- Compatibilità: blur con ctx.filter, ripiego con shadowBlur (Safari/iOS) ---------- */
  const HAS_FILTER = (() => { try { return 'filter' in document.createElement('canvas').getContext('2d'); } catch (e) { return false; } })();
  function soft(ctx, blur, draw, flat) {
    if (!(blur > 0.3)) { draw(ctx); return; }
    if (HAS_FILTER) { ctx.save(); ctx.filter = 'blur(' + blur.toFixed(2) + 'px)'; draw(ctx); ctx.restore(); return; }
    ctx.save(); const OFF = 40000; ctx.translate(-OFF, 0); ctx.shadowColor = flat || '#000'; ctx.shadowBlur = blur * 2; ctx.shadowOffsetX = OFF; draw(ctx); ctx.restore();
  }

  /* ---------- Rilevamento (FaceLandmarker IMAGE → ripiego locale FaceMesh) ---------- */
  const TASKS_VER = '0.10.14';
  const ENG_KEY = 'stylista_mk_engine';
  const detectors = { tasks: null, mesh: null, last: (() => { try { const v = JSON.parse(localStorage.getItem(ENG_KEY) || 'null'); return v && Date.now() - v.t < 7 * 864e5 ? v.e : ''; } catch (e) { return ''; } })() };
  const rememberEngine = e => { detectors.last = e; try { localStorage.setItem(ENG_KEY, JSON.stringify({ e, t: Date.now() })); } catch (err) { } };
  function loadScript(src) {
    return new Promise((res, rej) => { const s = document.createElement('script'); s.src = src; s.async = true; s.onload = res; s.onerror = () => rej(new Error('Impossibile caricare ' + src)); document.head.appendChild(s); });
  }
  let tasksP = null;
  function initTasks(onStatus) {
    if (detectors.tasks) return Promise.resolve(detectors.tasks);
    if (!tasksP) tasksP = initTasksRaw(onStatus).catch(e => { tasksP = null; throw e; });
    return tasksP;
  }
  async function initTasksRaw(onStatus) {
    if (detectors.tasks) return detectors.tasks;
    onStatus && onStatus('Preparo il rilevatore del viso…');
    let api;
    try { api = await import('https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@' + TASKS_VER + '/+esm'); }
    catch (e) { api = await import('https://esm.sh/@mediapipe/tasks-vision@' + TASKS_VER); }
    const files = await api.FilesetResolver.forVisionTasks('https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@' + TASKS_VER + '/wasm');
    const android = /android/i.test(navigator.userAgent);
    const options = { baseOptions: { modelAssetPath: 'https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task', delegate: android ? 'CPU' : 'GPU' }, runningMode: 'IMAGE', numFaces: 1, minFaceDetectionConfidence: 0.3, minFacePresenceConfidence: 0.3, minTrackingConfidence: 0.3 };
    let lm;
    try { lm = await api.FaceLandmarker.createFromOptions(files, options); }
    catch (e) { options.baseOptions.delegate = options.baseOptions.delegate === 'GPU' ? 'CPU' : 'GPU'; lm = await api.FaceLandmarker.createFromOptions(files, options); }
    detectors.tasks = lm; return lm;
  }
  async function initMesh(onStatus) {
    if (detectors.mesh) return detectors.mesh;
    onStatus && onStatus('Preparo il rilevatore locale del viso…');
    if (!window.FaceMesh) await loadScript('./vendor/face_mesh/face_mesh.js');
    const fm = new window.FaceMesh({ locateFile: f => './vendor/face_mesh/' + f });
    // Confidence leggermente più basse: su foto con luce difficile o angolazione leggera il default 0.5 falliva spesso.
    fm.setOptions({ maxNumFaces: 1, refineLandmarks: true, minDetectionConfidence: 0.3, minTrackingConfidence: 0.3 });
    detectors.mesh = { fm, result: null };
    fm.onResults(r => { detectors.mesh.result = r; });
    // initialize() carica wasm + asset; senza di essa il primo send può restare silenzioso su alcuni dispositivi
    if (typeof fm.initialize === 'function') {
      try { await fm.initialize(); } catch (e) { /* alcuni build non espongono initialize, ok */ }
    }
    return detectors.mesh;
  }
  // Un solo rilevamento FaceMesh alla volta: l'oggetto condiviso ha un solo «slot» risultato, e due richieste
  // in parallelo (es. Studio trucco + analisi foto profilo) si scambiavano i landmark → punti/trucco/«Prima» fuori posto.
  let meshChain = Promise.resolve();
  const meshQueue = fn => { const run = meshChain.then(fn, fn); meshChain = run.catch(() => { }); return run; };
  // Qualità 0–1 dei 468/478 punti: fronte→occhi→naso→labbra→mento, proporzioni, dentro il frame
  function faceQuality(lm) {
    try {
      if (!lm || lm.length < 468) return 0;
      let bad = 0; for (let i = 0; i < lm.length; i++) { const p = lm[i]; if (!p || !isFinite(p.x) || !isFinite(p.y)) bad++; }
      if (bad > 12) return 0;
      const P = i => lm[i];
      const top = P(10), chin = P(152), L = P(234), R = P(454), le = P(33), re = P(263), nose = P(1), lipU = P(13), lipD = P(14);
      if (!top || !chin || !L || !R || !le || !re || !nose) return 0;
      const ax = chin.x - top.x, ay = chin.y - top.y, len = Math.hypot(ax, ay);
      if (len < 0.012) return 0;
      const t = q => ((q.x - top.x) * ax + (q.y - top.y) * ay) / (len * len);
      const eyes = { x: (le.x + re.x) / 2, y: (le.y + re.y) / 2 };
      const lips = lipU && lipD ? { x: (lipU.x + lipD.x) / 2, y: (lipU.y + lipD.y) / 2 } : null;
      const te = t(eyes), tn = t(nose), tl = lips ? t(lips) : tn + 0.15;
      // asse del viso: occhi sotto fronte, naso sotto occhi, labbra sotto naso
      let q = 0.35;
      if (te > 0.02 && te < 0.8) q += 0.12;
      if (tn > te - 0.08 && tn < 0.95) q += 0.12;
      if (tl > tn - 0.1 && tl < 1.2) q += 0.1;
      const fw = Math.hypot(R.x - L.x, R.y - L.y); if (fw < 0.012) return 0;
      const ratio = len / fw; if (ratio < 0.35 || ratio > 4) return 0;
      if (ratio > 0.55 && ratio < 2.8) q += 0.1;
      const eyeDist = Math.hypot(re.x - le.x, re.y - le.y);
      if (eyeDist > fw * 0.15 && eyeDist < fw * 0.85) q += 0.08;
      const inside = lm.filter(p => p && p.x > -0.55 && p.x < 1.55 && p.y > -0.55 && p.y < 1.55).length;
      const inRatio = inside / lm.length;
      if (inRatio < 0.85) return 0;
      q += Math.min(0.15, (inRatio - 0.85) * 1.2);
      // iris (refine): 468–477 presenti → bonus
      if (lm.length >= 478) q += 0.05;
      return Math.max(0, Math.min(1, q));
    } catch (e) { return 0; }
  }
  function plausibleFace(lm) { return faceQuality(lm) >= 0.45; }
  // Pre-process: ridimensiona se enorme (i modelli preferiscono ~512–1280) e normalizza contrasto
  function prepCanvas(c, maxSide) {
    const M = Math.max(c.width, c.height);
    if (M <= (maxSide || 1280) && M >= 240) return c;
    const k = M > (maxSide || 1280) ? (maxSide || 1280) / M : (M < 240 ? 320 / M : 1);
    const o = document.createElement('canvas'); o.width = Math.max(1, Math.round(c.width * k)); o.height = Math.max(1, Math.round(c.height * k));
    const x = o.getContext('2d'); x.imageSmoothingEnabled = true; x.imageSmoothingQuality = 'high'; x.drawImage(c, 0, 0, o.width, o.height);
    return o;
  }
  // canvas → { landmarks:[{x,y,z}...478] normalizzati, engine, quality }
  async function detectOnce(canvas, onStatus, opt) {
    opt = opt || {};
    const src = prepCanvas(canvas, opt.maxSide || 1280);
    // Ordine: ultimo motore riuscito prima, poi FaceLandmarker, poi FaceMesh locale
    let order = ['tasks', 'mesh'];
    if (detectors.last === 'mesh') order = ['mesh', 'tasks'];
    if (detectors.tasksDead) order = ['mesh'];
    if (opt.only) order = [opt.only];
    let lastErr = null, noFace = false; const errs = [];
    let best = null, bestQ = 0;
    for (const eng of order) {
      try {
        if (eng === 'tasks') {
          const lm = await Promise.race([initTasks(onStatus), new Promise((_, rej) => setTimeout(() => rej(new Error('timeout rilevatore online')), detectors.tasks ? 5000 : 40000))]);
          const r = lm.detect(src);
          const face = r && r.faceLandmarks && r.faceLandmarks[0];
          if (face && face.length >= 468) {
            const q = faceQuality(face);
            if (q > bestQ) { bestQ = q; best = { landmarks: face, engine: 'FaceLandmarker (IMAGE)', quality: q }; }
            if (q >= 0.55) { rememberEngine('tasks'); return best; }
          } else { lastErr = new Error('Nessun viso trovato'); noFace = true; }
        } else {
          const m = await initMesh(onStatus);
          const l = await meshQueue(async () => {
            let got = null, lastCand = null, lastQ = 0;
            const cold = !m.warm, maxW = cold ? 600 : (opt.fast ? 40 : 70);
            const attempts = opt.fast && !cold ? 2 : 3;
            for (let attempt = 0; attempt < attempts && !(got && faceQuality(got) >= 0.6); attempt++) {
              m.result = null; await m.fm.send({ image: src });
              for (let w = 0; w < maxW && !m.result; w++) await new Promise(r => setTimeout(r, 40));
              if (m.result) m.warm = true;
              const cand = m.result && m.result.multiFaceLandmarks && m.result.multiFaceLandmarks[0];
              if (cand && cand.length >= 468) {
                const q = faceQuality(cand);
                if (q >= 0.45 && q > lastQ) { got = cand; lastQ = q; }
                else if (!lastCand && cand.every(p => p && isFinite(p.x) && isFinite(p.y))) { lastCand = cand; }
              }
              if (!(got && lastQ >= 0.6)) { await new Promise(r => setTimeout(r, cold ? 500 : 280)); m.result = null; }
            }
            return got || lastCand;
          });
          if (l && l.length >= 468) {
            const q = faceQuality(l);
            if (q > bestQ) { bestQ = q; best = { landmarks: l, engine: 'FaceMesh locale', quality: q }; }
            if (q >= 0.5) { rememberEngine('mesh'); return best; }
          } else { lastErr = new Error('Nessun viso trovato'); noFace = true; }
        }
      } catch (e) {
        lastErr = e;
        if (eng === 'tasks' && !/timeout/.test(String(e && e.message))) detectors.tasksDead = true;
        errs.push((eng === 'tasks' ? 'FaceLandmarker' : 'FaceMesh') + ': ' + String(e && e.message || e).slice(0, 90));
      }
    }
    if (best && bestQ >= 0.35) { rememberEngine(best.engine.indexOf('Mesh') >= 0 ? 'mesh' : 'tasks'); return best; }
    const out = new Error(noFace ? 'Nessun viso trovato nella foto' : 'Rilevamento non riuscito'); out.details = errs.join(' | '); throw out;
  }
  /* Rilevamento potenziato: multi-esposizione → multi-scala → finestre pelle → rotazioni → mirror */
  function cloneCanvas(c, f) { const o = document.createElement('canvas'); o.width = c.width; o.height = c.height; const x = o.getContext('2d'); if (f) x.filter = f; x.drawImage(c, 0, 0); return o; }
  function skinGrid(c) {
    const k = 64 / Math.max(c.width, c.height), w = Math.max(8, Math.round(c.width * k)), h = Math.max(8, Math.round(c.height * k));
    const t = document.createElement('canvas'); t.width = w; t.height = h; const x = t.getContext('2d'); x.drawImage(c, 0, 0, w, h);
    const d = x.getImageData(0, 0, w, h).data, g = new Uint8Array(w * h);
    // range YCbCr pelle più ampio (toni scuri e chiari)
    for (let i = 0; i < w * h; i++) {
      const r = d[i * 4], gr = d[i * 4 + 1], b = d[i * 4 + 2];
      const cb = 128 - .168736 * r - .331264 * gr + .5 * b, cr = 128 + .5 * r - .418688 * gr - .081312 * b;
      g[i] = (cb > 70 && cb < 140 && cr > 125 && cr < 185 && r > 40 && gr > 25) ? 1 : 0;
    }
    return { g, w, h };
  }
  function windows(c) {
    const sg = skinGrid(c), M = Math.min(c.width, c.height), out = [];
    [.7, .5, .36, .26].forEach(fr => {
      const side = Math.max(100, Math.round(M * fr)), step = Math.max(28, Math.round(side * .42));
      for (let y = 0; y + side <= c.height + step / 2; y += step) for (let x = 0; x + side <= c.width + step / 2; x += step) {
        const X = Math.min(x, c.width - side), Y = Math.min(y, c.height - side); if (X < 0 || Y < 0) continue;
        let hit = 0, tot = 0; const sx = sg.w / c.width, sy = sg.h / c.height;
        for (let yy = Math.floor(Y * sy); yy < Math.min(sg.h, Math.ceil((Y + side) * sy)); yy++) for (let xx = Math.floor(X * sx); xx < Math.min(sg.w, Math.ceil((X + side) * sx)); xx++) { tot++; hit += sg.g[yy * sg.w + xx]; }
        out.push({ X, Y, side, score: tot ? hit / tot : 0 });
      }
    });
    return out.filter(o => o.score > .08).sort((a, b) => b.score - a.score).slice(0, 16);
  }
  async function detect(canvas, onStatus, o) {
    let first, best = null, bestQ = 0;
    const consider = det => {
      if (!det || !det.landmarks) return false;
      const q = det.quality != null ? det.quality : faceQuality(det.landmarks);
      if (q > bestQ) { bestQ = q; best = Object.assign({}, det, { quality: q }); }
      return q >= 0.62;
    };
    try {
      const det = await detectOnce(canvas, onStatus, o);
      if (consider(det)) return det;
    } catch (e) { first = e; if (!/Nessun viso/.test(e.message)) throw e; }
    // Multi-esposizione
    for (const f of ['brightness(1.3) contrast(1.2)', 'brightness(0.85) contrast(1.25)', 'contrast(1.35) saturate(1.1)', 'brightness(1.15) contrast(1.05)']) {
      try {
        onStatus && onStatus('Rafforzo il contrasto della foto…');
        const det = await detectOnce(cloneCanvas(canvas, f), onStatus, { fast: true });
        if (consider(det)) return det;
      } catch (e) { /* continua */ }
    }
    // Scala intermedia (modelli spesso preferiscono ~720–960)
    try {
      const mid = prepCanvas(canvas, 900);
      if (mid !== canvas) {
        onStatus && onStatus('Provo a una risoluzione intermedia…');
        const det = await detectOnce(mid, onStatus, { fast: true, maxSide: 900 });
        if (consider(det)) return det;
      }
    } catch (e) { /* continua */ }
    // Zoom su zone pelle
    const W = canvas.width, H = canvas.height; let n = 0;
    for (const w of windows(canvas)) {
      n++; onStatus && onStatus('Cerco il viso più da vicino (' + n + ')…');
      const sub = document.createElement('canvas'); const out = Math.min(720, Math.max(280, w.side)); sub.width = out; sub.height = out;
      const sx = sub.getContext('2d'); sx.imageSmoothingEnabled = true; sx.imageSmoothingQuality = 'high';
      sx.filter = 'brightness(1.12) contrast(1.12)'; sx.drawImage(canvas, w.X, w.Y, w.side, w.side, 0, 0, out, out);
      try {
        const det = await detectOnce(sub, null, { fast: true });
        const lm = det.landmarks.map(p => ({ x: (w.X + p.x * w.side) / W, y: (w.Y + p.y * w.side) / H, z: p.z }));
        const mapped = { landmarks: lm, engine: det.engine + ' (zoom)', quality: faceQuality(lm) };
        if (consider(mapped)) return mapped;
      } catch (e) { /* prossima finestra */ }
    }
    // Rotazioni ±90 e 180
    for (const deg of [90, -90, 180]) {
      try {
        onStatus && onStatus('Provo a ruotare la foto…');
        const r = document.createElement('canvas');
        if (deg === 180) { r.width = W; r.height = H; const x = r.getContext('2d'); x.translate(W, H); x.rotate(Math.PI); x.drawImage(canvas, 0, 0); }
        else { r.width = H; r.height = W; const x = r.getContext('2d'); x.translate(r.width / 2, r.height / 2); x.rotate(deg * Math.PI / 180); x.drawImage(canvas, -W / 2, -H / 2); }
        const det = await detectOnce(r, null, { fast: true });
        const lm = det.landmarks.map(p => {
          if (deg === 90) return { x: p.y, y: 1 - p.x, z: p.z };
          if (deg === -90) return { x: 1 - p.y, y: p.x, z: p.z };
          return { x: 1 - p.x, y: 1 - p.y, z: p.z };
        });
        const mapped = { landmarks: lm, engine: det.engine + ' (ruotata)', quality: faceQuality(lm) };
        if (consider(mapped)) return mapped;
      } catch (e) { /* niente */ }
    }
    // Mirror orizzontale
    try {
      onStatus && onStatus('Provo con l’immagine specchiata…');
      const fl = document.createElement('canvas'); fl.width = W; fl.height = H;
      const fx = fl.getContext('2d'); fx.translate(W, 0); fx.scale(-1, 1); fx.drawImage(canvas, 0, 0);
      const det = await detectOnce(fl, null, { fast: true });
      const lm = det.landmarks.map(p => ({ x: 1 - p.x, y: p.y, z: p.z }));
      const mapped = { landmarks: lm, engine: det.engine + ' (mirror)', quality: faceQuality(lm) };
      if (consider(mapped)) return mapped;
    } catch (e) { /* niente */ }
    if (best && bestQ >= 0.35) return best;
    throw first || new Error('Nessun viso trovato nella foto');
  }
  const toPixels = (lms, W, H) => lms.map(p => ({ x: p.x * W, y: p.y * H }));

  /* ---------- MediaPipe Pose (silhouette corpo, 33 landmark) ---------- */
  // Indici Pose: 11 L shoulder, 12 R shoulder, 23 L hip, 24 R hip, 13/14 elbow, 15/16 wrist, 25/26 knee, 27/28 ankle
  const POSE_IDX = {
    NOSE: 0, L_SHOULDER: 11, R_SHOULDER: 12, L_HIP: 23, R_HIP: 24,
    L_ELBOW: 13, R_ELBOW: 14, L_WRIST: 15, R_WRIST: 16,
    L_KNEE: 25, R_KNEE: 26, L_ANKLE: 27, R_ANKLE: 28
  };
  async function initPose(onStatus) {
    if (detectors.pose) return detectors.pose;
    onStatus && onStatus('Preparo il rilevatore della postura (MediaPipe Pose)…');
    if (!window.Pose) await loadScript('./vendor/pose/pose.js');
    const pose = new window.Pose({ locateFile: f => './vendor/pose/' + f });
    pose.setOptions({
      modelComplexity: 2,
      smoothLandmarks: true,
      enableSegmentation: false,
      minDetectionConfidence: 0.3,
      minTrackingConfidence: 0.3
    });
    detectors.pose = { pose, result: null };
    pose.onResults(r => { detectors.pose.result = r; });
    // initialize graph
    try { await pose.initialize(); } catch (e) { /* alcune build inizializzano al primo send */ }
    return detectors.pose;
  }
  /** canvas/image → { landmarks: 33 punti normalizzati, engine } o null se nessuno */
  async function detectPose(canvas, onStatus) {
    const m = await initPose(onStatus);
    let l = null;
    // Coda condivisa come FaceMesh: evita che due analisi parallele si scambino i risultati
    if (!detectors._poseChain) detectors._poseChain = Promise.resolve();
    const score = cand => {
      if (!cand || cand.length < 25) return 0;
      // visibility spesso 0 su Pose web: conta anche la presenza geometrica
      const ok = i => {
        const p = cand[i]; if (!p || !isFinite(p.x) || !isFinite(p.y)) return false;
        if (p.visibility != null && p.visibility < 0.12) return false;
        return p.x > -0.2 && p.x < 1.2 && p.y > -0.2 && p.y < 1.2;
      };
      let s = 0;
      if (ok(11) && ok(12)) s += 3;
      if (ok(23) && ok(24)) s += 3;
      if (ok(25) || ok(26)) s += 1;
      if (ok(27) || ok(28)) s += 1;
      if (ok(0)) s += 1;
      return s;
    };
    const run = async () => {
      let best = null, bestS = 0;
      for (let attempt = 0; attempt < 4 && bestS < 6; attempt++) {
        m.result = null;
        await m.pose.send({ image: canvas });
        const maxW = attempt === 0 ? 100 : 60;
        for (let w = 0; w < maxW && !m.result; w++) await new Promise(r => setTimeout(r, 40));
        const cand = m.result && m.result.poseLandmarks;
        const sc = score(cand);
        if (sc > bestS) { bestS = sc; best = cand; }
        if (bestS >= 6) break;
        await new Promise(r => setTimeout(r, 250));
      }
      return bestS >= 3 ? best : null; // bastano spalle O fianchi + altro punto
    };
    const queued = detectors._poseChain.then(run, run);
    detectors._poseChain = queued.catch(() => { });
    l = await queued;
    if (!l) return null;
    return { landmarks: l, engine: 'MediaPipe Pose locale' };
  }
  /**
   * Classifica silhouette da landmark Pose (coordinate normalizzate 0–1).
   * Usa larghezze spalle/fianchi e proporzioni torso/gambe.
   */
  function analyzeBody(poseLms, imgW, imgH) {
    if (!poseLms || poseLms.length < 25) return null;
    const px = (i) => {
      const p = poseLms[i];
      // Sulla build web di Pose la visibility è spesso 0 anche su punti validi: non scartarli troppo presto
      if (!p || !isFinite(p.x) || !isFinite(p.y)) return null;
      if (p.visibility != null && p.visibility < 0.08) return null;
      if (p.x < -0.25 || p.x > 1.25 || p.y < -0.25 || p.y > 1.25) return null;
      return { x: p.x * (imgW || 1), y: p.y * (imgH || 1), v: p.visibility == null ? 1 : p.visibility };
    };
    const ls = px(POSE_IDX.L_SHOULDER), rs = px(POSE_IDX.R_SHOULDER);
    const lh = px(POSE_IDX.L_HIP), rh = px(POSE_IDX.R_HIP);
    const lk = px(POSE_IDX.L_KNEE), rk = px(POSE_IDX.R_KNEE);
    const la = px(POSE_IDX.L_ANKLE), ra = px(POSE_IDX.R_ANKLE);
    if (!ls || !rs || !lh || !rh) return null;

    const shoulderW = dist(ls, rs);
    const hipW = dist(lh, rh);
    if (shoulderW < 1 || hipW < 1) return null;

    const shRatio = shoulderW / hipW; // >1 spalle più larghe, <1 fianchi più larghi
    // stima vita: punto medio spalla-fianco, distanza orizzontale approssimata
    const midL = { x: (ls.x + lh.x) / 2, y: (ls.y + lh.y) / 2 };
    const midR = { x: (rs.x + rh.x) / 2, y: (rs.y + rh.y) / 2 };
    const waistW = dist(midL, midR);
    const waistToHip = waistW / hipW;
    const waistToShoulder = waistW / shoulderW;

    // altezze relative
    const torsoH = ((lh.y + rh.y) / 2) - ((ls.y + rs.y) / 2);
    const legH = (la && ra) ? ((la.y + ra.y) / 2) - ((lh.y + rh.y) / 2) : (lk && rk) ? ((lk.y + rk.y) / 2) - ((lh.y + rh.y) / 2) : torsoH;
    const legToTorso = legH / Math.max(1, torsoH);

    let shape = 'rettangolo';
    let confidence = 0.55;
    // regole classiche di silhouette
    if (shRatio > 1.18 && waistToHip > 0.85) {
      shape = 'triangolo_inverso'; confidence = Math.min(0.92, 0.55 + (shRatio - 1.18) * 1.5);
    } else if (shRatio < 0.88) {
      shape = 'triangolo'; confidence = Math.min(0.92, 0.55 + (0.88 - shRatio) * 1.5);
    } else if (waistToHip < 0.78 && waistToShoulder < 0.82 && shRatio > 0.92 && shRatio < 1.12) {
      shape = 'clessidra'; confidence = Math.min(0.9, 0.6 + (0.78 - waistToHip) * 2);
    } else if (waistToHip > 0.92 && shRatio > 0.9 && shRatio < 1.12) {
      // vita poco definita, volumi simili → rettangolo o mela/ovale
      if (torsoH > 0 && legToTorso < 1.05) {
        shape = 'mela'; confidence = 0.6;
      } else {
        shape = 'rettangolo'; confidence = 0.65;
      }
    } else if (shRatio >= 0.95 && shRatio <= 1.08 && waistToHip < 0.88) {
      shape = 'clessidra'; confidence = 0.62;
    } else {
      shape = 'rettangolo'; confidence = 0.55;
    }

    return {
      body_shape: shape,
      confidence: Math.round(confidence * 100) / 100,
      ratios: {
        shoulderToHip: Math.round(shRatio * 100) / 100,
        waistToHip: Math.round(waistToHip * 100) / 100,
        waistToShoulder: Math.round(waistToShoulder * 100) / 100,
        legToTorso: Math.round(legToTorso * 100) / 100
      },
      measures: {
        shoulderW: Math.round(shoulderW),
        hipW: Math.round(hipW),
        waistW: Math.round(waistW),
        torsoH: Math.round(torsoH),
        legH: Math.round(legH)
      },
      engine: 'MediaPipe Pose locale'
    };
  }

  // Regolazione manuale dei gruppi di punti (traslazione + scala, in frazioni della larghezza del viso)
  function applyAdjust(pts, adjust) {
    if (!adjust) return pts;
    const out = pts.map(p => ({ x: p.x, y: p.y })), fw = dist(pts[234], pts[454]);
    for (const [g, idx] of Object.entries(GROUPS)) {
      const a = adjust[g]; if (!a || (!a.dx && !a.dy && (!a.s || a.s === 1))) continue;
      const c = centroid(pts, idx), s = a.s || 1;
      idx.forEach(i => { out[i] = { x: c.x + (pts[i].x - c.x) * s + (a.dx || 0) * fw, y: c.y + (pts[i].y - c.y) * s + (a.dy || 0) * fw }; });
    }
    return out;
  }

  /* ---------- Analisi del viso: luce, sottotono, contrasto, morfologia ---------- */
  function sampleWindow(ctx, p, size) {
    const s = Math.max(4, Math.round(size)), x = clamp(Math.round(p.x - s / 2), 0, ctx.canvas.width - s), y = clamp(Math.round(p.y - s / 2), 0, ctx.canvas.height - s);
    const d = ctx.getImageData(x, y, s, s).data; let r = 0, g = 0, b = 0, n = 0;
    for (let i = 0; i < d.length; i += 4) { r += d[i]; g += d[i + 1]; b += d[i + 2]; n++; }
    return [r / n, g / n, b / n];
  }
  const L255 = c => (0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]) / 255;
  function analyze(srcCanvas, pts) {
    const ctx = srcCanvas.getContext('2d', { willReadFrequently: true });
    const fw = dist(pts[234], pts[454]), fh = dist(pts[10], pts[152]), win = Math.max(8, fw * 0.045);
    // quattro finestre di pelle neutra: guancia sx, guancia dx, centro fronte, mento
    const spots = [pts[205], pts[425], pts[151], lerp(pts[17], pts[152], 0.62)];
    const samples = spots.map(p => sampleWindow(ctx, p, win));
    const avg = [0, 1, 2].map(k => samples.reduce((a, c) => a + c[k], 0) / samples.length);
    const L = L255(avg), rb = avg[0] / Math.max(1, avg[2]), warmth = (avg[0] - avg[2]) / Math.max(1, avg[0] + avg[2]);
    // sottotono dal rapporto R/B (soglie empiriche su pelle neutra)
    const undertone = rb > 1.62 ? 'caldo' : rb < 1.38 ? 'freddo' : 'neutro';
    // contrasto: luminanza pelle vs sopracciglia e iride
    const browC = centroid(pts, IDX.BROW_R.concat(IDX.BROW_L));
    const irisR = pts[468] || pts[159], irisL = pts[473] || pts[386];
    const irisC = lerp(irisR, irisL, 0.5);
    const feat = [sampleWindow(ctx, browC, fw * 0.03), sampleWindow(ctx, irisR, fw * 0.025), sampleWindow(ctx, irisL, fw * 0.025)].map(L255);
    const contrast = clamp(L - feat.reduce((a, b) => a + b, 0) / feat.length, 0, 1);
    const contrastLevel = contrast > 0.42 ? 'alto' : contrast < 0.26 ? 'basso' : 'medio';
    // proporzioni viso
    const ratio = fh / Math.max(1, fw);
    const shape = ratio > 1.28 ? 'allungato' : ratio < 1.07 ? 'tondo' : 'ovale';
    const t1 = dist(pts[10], pts[168]), t2 = dist(pts[168], pts[2]), t3 = dist(pts[2], pts[152]), tt = t1 + t2 + t3 || 1;
    const eyeSpace = dist(pts[133], pts[362]) / Math.max(1, dist(pts[33], pts[133]));
    // forma occhi (rapporto altezza/larghezza palpebra)
    const eyeH_R = dist(pts[159], pts[145]) || 1, eyeW_R = dist(pts[33], pts[133]) || 1;
    const eyeH_L = dist(pts[386], pts[374]) || 1, eyeW_L = dist(pts[263], pts[362]) || 1;
    const eyeRatio = ((eyeH_R / eyeW_R) + (eyeH_L / eyeW_L)) / 2;
    const eyeShape = eyeRatio > 0.38 ? 'tondi' : eyeRatio < 0.28 ? 'allungati' : 'a mandorla';
    // labbra: pienezza (altezza / larghezza)
    const lipH = dist(pts[13], pts[14]) || dist(pts[0], pts[17]) * 0.35;
    const lipW = dist(pts[61], pts[291]) || fw * 0.45;
    const lipRatio = lipH / Math.max(1, lipW);
    const lipFullness = lipRatio > 0.22 ? 'pieno' : lipRatio < 0.14 ? 'sottile' : 'medio';
    // distanza interoculare vs larghezza viso (per proporzioni)
    const interocular = dist(pts[133], pts[362]);
    const eyeSet = interocular / Math.max(1, fw);
    const eyeSetLabel = eyeSet > 0.48 ? 'distanziati' : eyeSet < 0.38 ? 'ravvicinati' : 'proporzionati';
    // stima colore capelli: campioni sopra la fronte e alle tempie
    const hairPts = [
      lerp(pts[10], pts[151], -0.35), // sopra fronte
      lerp(pts[54], pts[10], 0.4),
      lerp(pts[284], pts[10], 0.4)
    ];
    const hairSamples = hairPts.map(p => sampleWindow(ctx, p, Math.max(6, fw * 0.04))).filter(s => s && s[0] + s[1] + s[2] > 30);
    let hairHex = '#4a2f20', hairL = 0.25, hairWarm = 0;
    if (hairSamples.length) {
      const hAvg = [0, 1, 2].map(k => hairSamples.reduce((a, c) => a + c[k], 0) / hairSamples.length);
      hairHex = rgbHex(hAvg[0], hAvg[1], hAvg[2]);
      hairL = L255(hAvg);
      hairWarm = (hAvg[0] - hAvg[2]) / Math.max(1, hAvg[0] + hAvg[2]);
    }
    const hairValue = hairL > 0.55 ? 'chiaro' : hairL < 0.28 ? 'scuro' : 'medio';
    const hairTemp = hairWarm > 0.08 ? 'caldo' : hairWarm < -0.05 ? 'freddo' : 'neutro';
    // stagione armocromia (regole locali: sottotono × valore × contrasto × capelli)
    let season;
    if (undertone === 'caldo') {
      season = (L > 0.52 && contrast >= 0.28 && hairValue !== 'scuro') ? 'primavera' : 'autunno';
    } else if (undertone === 'freddo') {
      season = (L < 0.48 || contrast > 0.36 || hairValue === 'scuro') ? 'inverno' : 'estate';
    } else {
      season = contrast > 0.36 ? 'inverno' : (L > 0.58 ? 'estate' : 'autunno');
    }
    // adattamento automatico rendering
    const adapt = {
      k: contrastLevel === 'basso' ? 0.82 : contrastLevel === 'alto' ? 1.12 : 1,
      hl: L < 0.35 ? 0.6 : 1,
      cb: L > 0.75 ? 0.8 : 1,
      shape,
      blushAngle: shape === 'allungato' ? 0.25 : shape === 'tondo' ? 1.35 : 1,
      blushWide: shape === 'allungato' ? 1.2 : shape === 'tondo' ? 0.92 : 1,
      note: []
    };
    if (L < 0.35) adapt.note.push('Foto sottoesposta: ridotti illuminante e gloss.');
    if (L > 0.75) adapt.note.push('Foto molto luminosa: attenuati contour e blush.');
    if (contrastLevel === 'basso') adapt.note.push('Contrasto basso: intensità più delicata.');
    if (contrastLevel === 'alto') adapt.note.push('Contrasto alto: intensità più decisa.');
    if (shape === 'allungato') adapt.note.push('Viso allungato: blush orientato più in orizzontale.');
    if (shape === 'tondo') adapt.note.push('Viso tondo: blush e contour inclinati verso le tempie.');
    if (lipFullness === 'sottile') adapt.note.push('Labbra sottili: privilegia finish cremoso e definizione leggera.');
    if (lipFullness === 'pieno') adapt.note.push('Labbra piene: matte o satinato definiscono senza appesantire.');

    return {
      skinHex: rgbHex(avg[0], avg[1], avg[2]), skinRGB: avg, L, rb, warmth, undertone,
      contrast, contrastLevel, ratio, shape,
      thirds: [t1 / tt, t2 / tt, t3 / tt],
      eyeSpace, eyeShape, eyeSet: eyeSetLabel, lipFullness,
      hairHex, hairValue, hairTemp,
      season, adapt, faceW: fw, faceH: fh,
      // metriche grezze utili per regole successive
      metrics: { eyeRatio, lipRatio, eyeSet, hairL, hairWarm }
    };
  }

  /** Costruisce un profilo locale completo da analisi volto + corpo (Pose) (+ opzioni utente). Nessuna AI. */
  function buildLocalProfile(analysis, opts) {
    opts = opts || {};
    const season = (analysis && analysis.season) || opts.season || 'autunno';
    const sc = SEASON_COLORS[season] || SEASON_COLORS.autunno;
    const faceShape = (analysis && analysis.shape) || 'ovale';
    const rules = [];
    const bodyInfo = opts.body || null; // risultato di analyzeBody
    const bodyFromUser = opts.body_shape && opts.body_shape !== 'auto' && opts.body_shape !== 'non_definita' ? opts.body_shape : null;
    const body = bodyFromUser || (bodyInfo && bodyInfo.body_shape) || 'non_definita';

    if (analysis) {
      rules.push('Armocromia ' + season + ' (' + [analysis.undertone ? 'sottotono ' + analysis.undertone : '', analysis.contrastLevel ? 'contrasto ' + analysis.contrastLevel : ''].filter(Boolean).join(', ') + '): ' + (sc.makeupNote || ''));
      if (faceShape === 'tondo') rules.push('Viso tondo: contour leggero sulle tempie e blush inclinato verso l’alto; evita volume sulle guance.');
      if (faceShape === 'allungato') rules.push('Viso allungato: blush orizzontale e volume laterale; evita contour troppo verticale.');
      if (analysis.lipFullness === 'sottile') rules.push('Labbra sottili: privilegia nude luminosi o corallo soft della palette; evita matte molto scuri.');
      if (analysis.eyeShape === 'allungati') rules.push('Occhi allungati: eyeliner sottile che allunga ulteriormente; ombretto chiaro sull’angolo interno.');
      if (analysis.eyeShape === 'tondi') rules.push('Occhi tondi: sfumatura allungata verso le tempie per allungare lo sguardo.');
      const hairSug = (sc.hairNames && sc.hairNames.slice(0, 3).join(', ')) || 'toni della stagione';
      rules.push('Tinte capelli consigliate (' + season + '): ' + hairSug + '. Temperatura naturale stimata: ' + (analysis.hairTemp || 'neutro') + '.');
    }

    rules.push('Vicino al viso usa colori della palette ' + season + ': ' + (sc.clothing || '') + '. Metalli: ' + (sc.metals || '') + '.');
    if (sc.avoid) rules.push('Da evitare vicino al viso: ' + sc.avoid + '.');

    const bodyRules = {
      clessidra: 'Silhouette a clessidra: valorizza la vita con cinture e tagli sartoriali; bilancia volumi alto/basso.',
      triangolo: 'Silhouette a triangolo (fianchi più ampi): privilegia spalle strutturate e tops con volume; gonne a trapezio o pantaloni dritti.',
      triangolo_inverso: 'Silhouette a triangolo inverso: ammorbidisci le spalle con scollature a V e volumi sotto; evita spalline marcate.',
      rettangolo: 'Silhouette a rettangolo: crea vita con cinture e drappeggi; aggiungi volume su seno o fianchi.',
      ovale: 'Silhouette a ovale: linee verticali, abiti a trapezio e scollature che allungano; evita elastici in vita.',
      mela: 'Silhouette a mela: privilegia tops fluidi e pantaloni/gonna a vita alta che definiscono sotto il punto vita.'
    };
    if (body && body !== 'non_definita' && bodyRules[body]) rules.push(bodyRules[body]);
    if (bodyInfo && bodyInfo.ratios) {
      rules.push('Proporzioni rilevate (Pose): spalle/fianchi ' + bodyInfo.ratios.shoulderToHip + ', vita/fianchi ' + bodyInfo.ratios.waistToHip + ' (confidenza ' + Math.round((bodyInfo.confidence || 0) * 100) + '%).');
    }

    const summaryParts = [];
    if (analysis) {
      summaryParts.push('Viso ' + faceShape + ', sottotono ' + analysis.undertone + ', stagione ' + season + '.');
      summaryParts.push('Occhi ' + (analysis.eyeShape || '') + ' (' + (analysis.eyeSet || '') + '), labbra ' + (analysis.lipFullness || '') + '.');
      summaryParts.push('Capelli stimati: valore ' + (analysis.hairValue || '') + ', temperatura ' + (analysis.hairTemp || '') + '.');
    }
    if (body && body !== 'non_definita') {
      summaryParts.push('Silhouette: ' + body + (bodyFromUser ? ' (scelta da te)' : bodyInfo ? ' (MediaPipe Pose, conf. ' + Math.round((bodyInfo.confidence || 0) * 100) + '%)' : '') + '.');
    } else {
      summaryParts.push('Silhouette corpo non classificata: usa una foto a figura intera o selezionala manualmente.');
    }

    const sources = [];
    if (analysis) sources.push('volto FaceMesh');
    if (bodyInfo) sources.push('corpo Pose');
    if (bodyFromUser) sources.push('silhouette utente');

    return {
      body_shape: body,
      color_season: season,
      fit_preference: opts.fit_preference || 'regular',
      summary: summaryParts.join(' '),
      styling_rules: rules.slice(0, 10),
      profileSource: 'Analisi locale (' + (sources.join(' + ') || 'regole') + ')',
      face: analysis ? {
        shape: faceShape,
        undertone: analysis.undertone,
        contrast: analysis.contrastLevel,
        eyeShape: analysis.eyeShape,
        eyeSet: analysis.eyeSet,
        lipFullness: analysis.lipFullness,
        hairValue: analysis.hairValue,
        hairTemp: analysis.hairTemp,
        hairHex: analysis.hairHex,
        skinHex: analysis.skinHex,
        season
      } : undefined,
      body: bodyInfo || undefined
    };
  }

  /* ---------- Colori e look ---------- */
  const SW = {
    lips: [
      ['Nude', '#c9857a'], ['Nude beige', '#d2a88a'], ['Rosa antico', '#c26b7a'],
      ['Rosa', '#e0788f'], ['Corallo', '#e8695a'], ['Pesca', '#e99a80'],
      ['Rosso classico', '#c8202f'], ['Rosso matte', '#9e1520'], ['Bordeaux', '#7a1730'],
      ['Prugna', '#6b2a50'], ['Fucsia', '#d1307f'], ['Marrone', '#7a4034']
    ],
    blush: [
      ['Pesca', '#f0a48a'], ['Corallo', '#ec7c6a'], ['Rosa', '#e98aa0'],
      ['Rosa antico', '#cf8497'], ['Terracotta', '#c4684a'], ['Berry', '#a8476a'],
      ['Nude', '#d4a090'], ['Bronzo soft', '#c48860']
    ],
    shadow: [
      ['Champagne', '#e2c9a0'], ['Oro rosa', '#d8a38e'], ['Bronzo', '#a97c50'],
      ['Taupe', '#8a7566'], ['Cioccolato', '#5b3a2e'], ['Prugna', '#6a3f5c'],
      ['Blu notte', '#2d3a66'], ['Smeraldo', '#21675a'], ['Grigio fumo', '#55545c'],
      ['Viola', '#7a4fa0'], ['Rame', '#b5693c'], ['Oliva', '#6b6b3a']
    ],
    liner: [
      ['Nero', '#15110f'], ['Nero carbone', '#2b2a2c'], ['Marrone', '#5a3a28'], ['Cioccolato', '#3f241a'], ['Bronzo', '#8c5a2e'], ['Rame', '#b4643a'], ['Oro', '#cfa645'], ['Champagne', '#e3cc9c'], ['Argento', '#b9bcc4'], ['Grigio', '#4a4a50'], ['Antracite', '#35383f'], ['Blu notte', '#1b2447'], ['Blu royal', '#2347b5'], ['Blu elettrico', '#1f6fe5'], ['Azzurro', '#6fb7e8'], ['Turchese', '#159a9c'], ['Petrolio', '#0f4f5c'], ['Verde', '#1f3a2e'], ['Smeraldo', '#0f7a55'], ['Oliva', '#5f6130'], ['Menta', '#8fd6b5'], ['Prugna', '#55213f'], ['Viola', '#5e2d91'], ['Lilla', '#b497da'], ['Bordeaux', '#5e1525'], ['Rosso', '#c02632'], ['Fucsia', '#cc2375'], ['Rosa', '#ee8fb0'], ['Corallo', '#ee7058'], ['Arancio', '#e9801f'], ['Giallo', '#f2cc2f'], ['Bianco', '#f7f4ef']
    ],
    brows: [
      ['Biondo', '#9a7a54'], ['Castano chiaro', '#6e4a30'], ['Castano', '#4a2f20'],
      ['Nero', '#1d1512'], ['Rosso', '#7a3b22'], ['Grigio', '#6a6a6e']
    ],
    contour: [
      ['Sabbia', '#a8806a'], ['Nocciola', '#9a6b50'], ['Cacao', '#7a4d3a'], ['Taupe', '#6e5a52']
    ],
    highlight: [
      ['Champagne', '#f3dcc0'], ['Oro', '#f0d19a'], ['Perla', '#f4efe8'], ['Rosa', '#f6d2d2']
    ],
    eyeColor: [
      ['Marrone', '#6b4226'], ['Nocciola', '#8a6a2f'], ['Verde', '#4f7d4a'],
      ['Blu', '#4a78b0'], ['Azzurro', '#7fb2d6'], ['Grigio', '#7b8794'], ['Ambra', '#b9772f']
    ],
    paint: [
      ['Bianco', '#ffffff'], ['Nero', '#111111'], ['Rosso', '#e02727'], ['Rosa', '#ff3fa4'],
      ['Blu', '#2b6ff2'], ['Verde', '#23b26b'], ['Oro', '#d4af37'], ['Viola', '#8a3ffc']
    ],
    base: [['naturale', 'Naturale'], ['chiaro', 'Più chiaro'], ['caldo', 'Più caldo'], ['rosato', 'Rosato'], ['dorato', 'Dorato'], ['profondo', 'Più profondo']]
  };
  const FINISH = {
    sheer: { name: 'Velato', a: 0.55, gloss: 0.12, blur: 1.7, shimmer: 0 }, matte: { name: 'Matto', a: 1, gloss: 0, blur: 0.9, shimmer: 0 },
    gloss: { name: 'Lucida', a: 0.85, gloss: 0.62, blur: 1.2, shimmer: 0 }, satin: { name: 'Satinata', a: 0.95, gloss: 0.3, blur: 1.1, shimmer: 0 },
    shimmer: { name: 'Brillante', a: 0.9, gloss: 0.3, blur: 1.2, shimmer: 1 }
  };
  const baseTone = (skin, key) => {
    const [r, g, b] = skin;
    return { naturale: rgbHex(r, g, b), chiaro: rgbHex(r + 14, g + 14, b + 14), caldo: rgbHex(r + 8, g + 2, b - 12), rosato: rgbHex(r + 6, g - 6, b + 2), dorato: rgbHex(r + 12, g + 6, b - 14), profondo: rgbHex(r - 22, g - 24, b - 22) }[key] || rgbHex(r, g, b);
  };
  const defaultLook = () => ({
    base: { amt: 0, tone: 'naturale' }, concealer: { amt: 0 }, contour: { amt: 0, color: '#9a6b50' }, highlight: { amt: 0, color: '#f3dcc0' }, blush: { amt: 0, color: '#e98aa0' },
    lips: { amt: 0, color: '#c26b7a', color2: '#e8695a', mode: 'solid', finish: 'satin' },
    shadow: { amt: 0, color: '#a97c50', color2: '#5b3a2e', mode: 'solid', finish: 'matte' },
    liner: { amt: 0, color: '#15110f', style: 'classic' }, lashes: { amt: 0, style: 'natural' }, brows: { amt: 0, color: '#4a2f20' }, eyeColor: { amt: 0, color: '#4f7d4a' }, paint: { strokes: [] }
  });
  // Stili matita e ciglia (usati dallo Studio)
  const LINER_STYLES = {
    classic: { name: 'Classica', thick: 1, wing: .35, lift: .25, low:7 },
    thin: { name: 'Sottile', thick: .7, wing: .15, lift: .25, low:5 },
    winged: { name: 'Codina', thick: 1.05, wing: .85, lift: .4, low:7 },
    thick: { name: 'Spessa', thick: 1.45, wing: .4, lift: .25, low:7 },
    smoky: { name: 'Smoky', thick: 1.2, wing: .25, lift: .2, low:11,smudge:1 },
    wave: { name: 'Onda', thick: 1, wing: .9, lift: .15, low:10,bend:-1.6 },
    sharp: { name: 'Affilata', thick: 1, wing: 1.2, lift: .45, low:6,out:1 },
    fine_long: { name: 'Allungata', thick: .75, wing: 1.5, lift: .5, low:9,out:1 },
    split: { name: 'Doppia punta', thick: 1, wing: 1, lift: .55, low:7,dbl:1 },
    cat: { name: 'Felina piena', thick: 1.5, wing: 1.1, lift: .55, low:5,out:1,tip:1.8 },
    kajal: { name: 'Kajal fumé', thick: 1.5, wing: .7, lift: .15, low:14,lowA:.9,smudge:1.7 },
    fox: { name: 'Fox eye', thick: 1, wing: 1.4, lift: .2, low:6,out:1,inner:.6 },
    siren: { name: 'Siren', thick: 1.05, wing: 1.25, lift: .35, low:10,inner:1,smudge:.5 },
    puppy: { name: 'Puppy', thick: 1, wing: .8, lift: -.35, low:9,out:1 },
    kitten: { name: 'Kitten', thick: .75, wing: .45, lift: .6, out:1 },
    egypt: { name: 'Egizia', thick: 1.3, wing: 1.7, lift: .08, low:14,lowA:1,inner:.8,tip:1.4 },
    fish: { name: 'Coda di pesce', thick: 1, wing: 1.1, lift: .45, low:12,lowA:.85,fish:1 },
    tight: { name: 'Infracigliare', thick: .55, wing: 0, lift: 0 },
    half: { name: 'Solo esterno', thick: 1.1, wing: .7, lift: .45, from:.55,out:1 },
    bottom: { name: 'Rima inferiore', thick: 1, wing: 0, lift: 0, only:1,low:14,lowA:.9 },
    sixties: { name: 'Anni 60', thick: 1.35, wing: .9, lift: .6, crease:1 },
    floating: { name: 'Floating', thick: .8, wing: .8, lift: .4, float:1 },
    negative: { name: 'Grafica vuota', thick: .7, wing: 1.3, lift: .55, out:1,neg:1 },
    inner: { name: 'Angolo interno', thick: .8, wing: .5, lift: .35, inner:1.5,low:6 }
  };
  // Disegna la matita su un occhio. U/Lw vanno dall'angolo esterno a quello interno; B0 = sopracciglio esterno.
  function drawLinerEye(c, U, Lw, B0, st, a, fw) {
    const P = (p, v, k) => ({ x: p.x + v.x * k, y: p.y + v.y * k });
    const D = (p, q) => ({ x: p.x - q.x, y: p.y - q.y });
    const N = v => { const l = Math.hypot(v.x, v.y) || 1; return { x: v.x / l, y: v.y / l }; };
    const line = pts => { c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y)); c.stroke(); };
    const n = U.length, o = U[0], inn = U[n - 1], ax = N(D(o, inn));
    let up = { x: -ax.y, y: ax.x }; const tb = D(B0, o); if (up.x * tb.x + up.y * tb.y < 0) up = { x: -up.x, y: -up.y };
    const w0 = fw * (0.0055 + 0.007 * Math.min(a, 1.4)) * (0.55 + 0.45 * st.thick);
    const wl = fw * 0.036 * (st.wing || 0) * (0.75 + 0.25 * Math.min(a, 1));
    const dir = N(P(ax, up, st.lift || 0)), tip = P(o, dir, wl);
    const wingShape = (from, end, h) => {
      const m = P(from, D(end, from), 0.5), bend = (st.bend || 0) * h;
      c.beginPath(); c.moveTo(from.x + up.x * h, from.y + up.y * h);
      c.quadraticCurveTo(m.x + up.x * (h * 0.5 + bend), m.y + up.y * (h * 0.5 + bend), end.x, end.y);
      c.quadraticCurveTo(m.x - up.x * (h * 0.15 - bend), m.y - up.y * (h * 0.15 - bend), from.x - up.x * h * 0.4, from.y - up.y * h * 0.4);
      c.closePath(); c.fill();
    };
    const upper = (off, wk) => {
      const last = Math.round((n - 1) * (st.from || 1));
      for (let k = 0; k < last; k++) {
        const t = (k + 0.5) / (n - 1);
        c.lineWidth = w0 * wk * (st.out ? 1.55 - 1.3 * t : 0.65 + 0.7 * Math.sin(Math.PI * t));
        line([P(U[k], up, off), P(U[k + 1], up, off)]);
      }
    };
    if (!st.only) {
      if (st.float) { upper(fw * 0.034, 1); wingShape(P(o, up, fw * 0.034), P(tip, up, fw * 0.034), w0 * 0.6); upper(0, 0.4); }
      else {
        if (st.neg) { upper(0, 1); c.lineWidth = w0 * 0.7; line([o, tip, P(U[Math.round(n * 0.45)], up, w0 * 2.8)]); }
        else { upper(0, 1); if (wl > fw * 0.006) wingShape(U[2], tip, w0 * 0.65 * (st.tip || 1)); }
      }
      if (st.dbl) wingShape(U[1], P(o, N(P(ax, up, -0.05)), wl * 0.85), w0 * 0.4);
      if (st.crease) { c.lineWidth = w0 * 0.55; line(U.slice(0, Math.round(n * 0.7)).map(p => P(p, up, fw * 0.03))); }
      if (st.inner) wingShape(U[n - 3], P(inn, N(P({ x: -ax.x, y: -ax.y }, up, -0.35)), fw * 0.018 * st.inner), w0 * 0.35);
    }
    if (st.low) {
      c.save(); c.globalAlpha *= (st.lowA || 0.45) * Math.min(a, 1); c.lineWidth = w0 * (st.lowA ? 0.8 : 0.55);
      line(Lw.slice(0, st.low)); c.restore();
      if (st.fish) { c.lineWidth = w0 * 0.6; line([Lw[3], P(o, N(P(ax, up, -0.2)), wl * 0.9)]); }
    }
  }
  // Miniatura del modello (occhio stilizzato) per il selettore
  function drawLinerThumb(canvas, id, color) {
    const c = canvas.getContext('2d'), st = LINER_STYLES[id] || LINER_STYLES.classic;
    const arc = h => Array.from({ length: 14 }, (_, k) => { const t = k / 13; return { x: 72 - 48 * t, y: 40 + 3 * t + h * Math.sin(Math.PI * t) }; });
    const U = arc(-13), Lw = arc(10);
    c.clearRect(0, 0, canvas.width, canvas.height);
    c.save(); c.beginPath(); U.concat(Lw.slice().reverse()).forEach((p, i) => i ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y)); c.fillStyle = '#f3f1f0'; c.fill(); c.clip();
    [[11, '#8d8886'], [5, '#252120']].forEach(([r, col]) => { c.beginPath(); c.arc(48, 40, r, 0, 7); c.fillStyle = col; c.fill(); }); c.restore();
    c.strokeStyle = c.fillStyle = color; c.lineCap = c.lineJoin = 'round';
    if (st.smudge) { c.save(); c.globalAlpha = 0.22; c.lineWidth = 7 * st.smudge; c.beginPath(); Lw.slice(0, 10).forEach(p => c.lineTo(p.x, p.y + 2)); c.stroke(); c.restore(); }
    drawLinerEye(c, U, Lw, { x: 74, y: 8 }, st, 0.9, 270);
  }
  const LASH_STYLES = {
    natural: { name: 'Naturali', dens: 1, len: 1 },
    volume: { name: 'Volume', dens: 1.4, len: 1.1 },
    long: { name: 'Allungate', dens: 1.05, len: 1.45 },
    dramatic: { name: 'Drammatiche', dens: 1.55, len: 1.35 },
    doll: { name: 'Bambola', dens: 1.25, len: 1.55 }
  };
  const L = (o) => { const l = defaultLook(); for (const k of Object.keys(o)) l[k] = Object.assign({}, l[k], o[k]); return l; };
  const LOOKS = [
    { id: 'naturale', name: 'Naturale', mood: 'Giorno, luce soft', look: L({ base: { amt: 35 }, concealer: { amt: 30 }, contour: { amt: 15 }, highlight: { amt: 25 }, blush: { amt: 35, color: '#f0a48a' }, lips: { amt: 45, color: '#c9857a', finish: 'sheer' }, shadow: { amt: 30, color: '#e2c9a0', finish: 'sheer' }, lashes: { amt: 35 }, brows: { amt: 40 } }) },
    { id: 'ufficio', name: 'Ufficio', mood: 'Curato e sobrio', look: L({ base: { amt: 45 }, concealer: { amt: 40 }, contour: { amt: 20 }, highlight: { amt: 20, color: '#f4efe8' }, blush: { amt: 35, color: '#cf8497' }, lips: { amt: 50, color: '#c26b7a', finish: 'satin' }, shadow: { amt: 40, color: '#8a7566', finish: 'matte' }, liner: { amt: 25 }, lashes: { amt: 45 }, brows: { amt: 50 } }) },
    { id: 'cocktail', name: 'Cocktail', mood: 'Serata elegante', look: L({ base: { amt: 50 }, concealer: { amt: 40 }, contour: { amt: 25 }, highlight: { amt: 35, color: '#f0d19a' }, blush: { amt: 40, color: '#ec7c6a' }, lips: { amt: 65, color: '#b5122e', finish: 'satin' }, shadow: { amt: 50, color: '#d8a38e', finish: 'shimmer' }, liner: { amt: 45 }, lashes: { amt: 60 }, brows: { amt: 50 } }) },
    { id: 'sera', name: 'Sera', mood: 'Gala e cerimonie', look: L({ base: { amt: 55 }, concealer: { amt: 45 }, contour: { amt: 35 }, highlight: { amt: 40 }, blush: { amt: 35, color: '#a8476a' }, lips: { amt: 70, color: '#7a1730', finish: 'matte' }, shadow: { amt: 60, color: '#a97c50', color2: '#5b3a2e', mode: 'two', finish: 'shimmer' }, liner: { amt: 60 }, lashes: { amt: 70 }, brows: { amt: 55 } }) },
    { id: 'glam', name: 'Glam', mood: 'Alto impatto', look: L({ base: { amt: 60 }, concealer: { amt: 45 }, contour: { amt: 45 }, highlight: { amt: 55, color: '#f0d19a' }, blush: { amt: 45, color: '#e98aa0' }, lips: { amt: 75, color: '#c8202f', finish: 'gloss' }, shadow: { amt: 65, color: '#e2c9a0', color2: '#a97c50', mode: 'gradient', finish: 'shimmer' }, liner: { amt: 65 }, lashes: { amt: 80 }, brows: { amt: 60 } }) },
    { id: 'romantico', name: 'Romantico', mood: 'Dolce e luminoso', look: L({ base: { amt: 40 }, concealer: { amt: 30 }, contour: { amt: 15 }, highlight: { amt: 35, color: '#f6d2d2' }, blush: { amt: 55, color: '#e98aa0' }, lips: { amt: 55, color: '#e0788f', finish: 'gloss' }, shadow: { amt: 40, color: '#d8a38e', finish: 'shimmer' }, liner: { amt: 20 }, lashes: { amt: 50 }, brows: { amt: 40 } }) },
    { id: 'smokey', name: 'Smokey', mood: 'Sguardo intenso', look: L({ base: { amt: 50 }, concealer: { amt: 40 }, contour: { amt: 35 }, highlight: { amt: 25 }, blush: { amt: 25, color: '#b9708b' }, lips: { amt: 40, color: '#c9857a', finish: 'matte' }, shadow: { amt: 80, color: '#55545c', color2: '#15110f', mode: 'two', finish: 'matte' }, liner: { amt: 75 }, lashes: { amt: 85 }, brows: { amt: 60 } }) },
    { id: 'rosso', name: 'Rosso classico', mood: 'Labbra protagoniste', look: L({ base: { amt: 45 }, concealer: { amt: 40 }, contour: { amt: 20 }, highlight: { amt: 25 }, blush: { amt: 25, color: '#f0a48a' }, lips: { amt: 80, color: '#c8202f', finish: 'satin' }, shadow: { amt: 25, color: '#8a7566', finish: 'matte' }, liner: { amt: 40 }, lashes: { amt: 55 }, brows: { amt: 50 } }) },
    { id: 'editoriale', name: 'Editoriale', mood: 'Creativo da sfilata', look: L({ base: { amt: 55 }, concealer: { amt: 40 }, contour: { amt: 40 }, highlight: { amt: 45 }, blush: { amt: 30, color: '#a8476a' }, lips: { amt: 75, color: '#d1307f', finish: 'matte' }, shadow: { amt: 60, color: '#2d3a66', color2: '#7a4fa0', mode: 'gradient', finish: 'shimmer' }, liner: { amt: 65 }, lashes: { amt: 75 }, brows: { amt: 55 } }) }
  ];
  // Colori coerenti con la stagione cromatica (Guida ai Codici: armocromia)
  const SEASON_COLORS = {
    /* Filo conduttore unico armocromia (sistema 4 stagioni + sottogruppi IT/EU):
       stessa stagione guida trucco, tinte capelli, colori abiti e layering.
       Fonti sintetizzate: Accademia Armocromia, Rossella Migliaccio, The Wom, Beautydea, L'Oréal, standard 12-season. */
    inverno: {
      lips: '#c8202f', lipsSoft: '#b84a6a', blush: '#a8476a', shadow: '#2d3a66', shadow2: '#4a3558', hl: '#f4efe8',
      liner: '#1a1a1e', metals: 'argento, oro bianco, platino',
      temp: 'freddo', value: 'profondo', chroma: 'brillante', contrast: 'alto',
      hair: ['#1a1210', '#2c1a14', '#3b2418', '#4a3a48', '#7a7a7e', '#2a4050', '#5a3a6a'],
      hairNames: ['Nero corvino', 'Castano scuro freddo', 'Castano medio cenere', 'Castano violino', 'Grigio argento', 'Blu petrolio (fashion)', 'Viola nebbia (fashion)'],
      clothing: 'nero, bianco ottico, blu notte, blu reale, smeraldo, fucsia, magenta, rosso ciliegia, bordeaux freddo, grigio antracite, prugna, viola imperiale',
      avoid: 'avorio, crema, terracotta, senape, oro giallo caldo, pastelli soft',
      makeupNote: 'Contrasto alto e freddo: eyeliner nero/grafico, rossetto rosso ciliegia/berry/fucsia, ombretti blu notte-grigio-prugna-smeraldo. Illuminante argento/perla. Evita bronzer aranciati e oro caldo.',
      lipFinishes: ['matte', 'satin', 'cream'], eyeStyles: ['smoky freddo', 'liner netto', 'smeraldo'], blushTone: 'rosa freddo / berry'
    },
    estate: {
      lips: '#a65d7e', lipsSoft: '#c9959a', blush: '#cf8497', shadow: '#8a7566', shadow2: '#6a5a6e', hl: '#f0ece6',
      liner: '#4a4550', metals: 'argento satinato, oro bianco',
      temp: 'freddo', value: 'chiaro', chroma: 'soft', contrast: 'basso-medio',
      hair: ['#e8d9b5', '#d0c0a8', '#b08950', '#8a5a34', '#7a7a7e', '#a8a8b0', '#c9959a'],
      hairNames: ['Biondo platino cenere', 'Biondo cenere', 'Biondo scuro cenere', 'Castano chiaro freddo', 'Grigio perla', 'Grigio soft', 'Rosa soft (fashion)'],
      clothing: 'rosa antico, lavanda, malva, azzurro polvere, blu avio, grigio perla, bianco latte, salvia, menta, lilla, tortora freddo, verde acqua soft',
      avoid: 'arancio, senape, oro giallo acceso, nero puro, fucsia acceso, corallo caldo',
      makeupNote: 'Soft e freddo: malva/rosa antico/cipria sulle labbra, ombretti taupe rosati-grigio-lavanda, blush rosa polvere. Illuminante argento soft. Evita arancio, oro caldo e contrasti netti.',
      lipFinishes: ['satin', 'cream', 'sheer'], eyeStyles: ['soft smoky', 'taupe', 'lavanda'], blushTone: 'rosa antico / malva'
    },
    autunno: {
      lips: '#b97a62', lipsSoft: '#c4684a', blush: '#c4684a', shadow: '#a97c50', shadow2: '#6b6b3a', hl: '#f0d19a',
      liner: '#5c3a24', metals: 'oro giallo, bronzo, rame, ottone',
      temp: 'caldo', value: 'profondo', chroma: 'soft', contrast: 'medio-basso',
      hair: ['#3b2418', '#5c3a24', '#6b4226', '#a84a28', '#9a6a38', '#b07840', '#c45a30'],
      hairNames: ['Castano scuro caldo', 'Castano medio', 'Castano cioccolato', 'Rame soft', 'Castano dorato', 'Caramello', 'Ramato intenso'],
      clothing: 'cammello, terracotta, ruggine, verde oliva, verde bosco, cioccolato, senape, ottanio caldo, panna, bordeaux caldo, mattone, oro',
      avoid: 'bianco ottico, nero puro, fucsia, pastelli freddi, argento freddo, blu elettrico',
      makeupNote: 'Caldo e avvolgente: terracotta/bronzo/caramello su labbra e occhi, ombretti oliva-cioccolato-rame, blush pesca caldo. Illuminante oro/champagne. Evita pastelli freddi e nero assoluto vicino al viso.',
      lipFinishes: ['cream', 'satin', 'matte soft'], eyeStyles: ['bronzo', 'oliva', 'terracotta'], blushTone: 'pesca / terracotta'
    },
    primavera: {
      lips: '#e8695a', lipsSoft: '#e99a80', blush: '#f0a48a', shadow: '#d8a38e', shadow2: '#e2c9a0', hl: '#f3dcc0',
      liner: '#8a5a34', metals: 'oro giallo lucido, oro rosa',
      temp: 'caldo', value: 'chiaro', chroma: 'brillante', contrast: 'medio-alto',
      hair: ['#d4b06a', '#e0c070', '#b08950', '#a84a28', '#9a6a38', '#c45a30', '#e8c878'],
      hairNames: ['Biondo miele', 'Biondo dorato chiaro', 'Biondo scuro dorato', 'Rame soft', 'Castano dorato', 'Rame intenso', 'Biondo sole'],
      clothing: 'corallo, pesca, albicocca, turchese, verde mela, verde prato, cammello chiaro, avorio, giallo luminoso, aqua, salmone, blu cielo caldo',
      avoid: 'nero assoluto, grigio antracite, pastelli freddi, bordeaux scuro, blu notte',
      makeupNote: 'Luminoso e caldo: pesca/corallo/salmone su labbra e blush, champagne/oro leggero sugli occhi, eyeliner marrone caldo. Illuminante champagne. Evita nero puro e grigi freddi.',
      lipFinishes: ['gloss', 'satin', 'cream'], eyeStyles: ['champagne', 'verde mela', 'oro soft'], blushTone: 'pesca / corallo'
    }
  };
  const clone = o => JSON.parse(JSON.stringify(o));
  // Look consigliato da codice di abbigliamento + stagione + sottotono (nessuna AI: regole locali)
  function recommend(analysis, ctx) {
    ctx = ctx || {};
    const code = ctx.codeId || 'smart_casual', season = ctx.season || (analysis && analysis.season) || 'autunno';
    const pickId = { white_tie: 'sera', black_tie: 'sera', formal: 'ufficio', cocktail: 'cocktail', business_casual: 'ufficio', smart_casual: ctx.evening ? 'cocktail' : 'naturale', casual: 'naturale', sport: 'naturale' }[code] || 'naturale';
    const base = clone(LOOKS.find(l => l.id === pickId).look), sc = SEASON_COLORS[season];
    const strong = ['sera', 'cocktail'].includes(pickId);
    base.lips.color = pickId === 'naturale' ? sc.lipsSoft : sc.lips;
    base.blush.color = sc.blush; base.highlight.color = sc.hl;
    if (pickId !== 'sera') base.shadow.color = sc.shadow;
    else { base.shadow.color = sc.shadow; base.shadow.color2 = sc.shadow2; }
    if (sc.liner && base.liner) base.liner.color = sc.liner;
    if (code === 'sport') for (const k of ['lips', 'shadow', 'blush', 'liner', 'lashes']) base[k].amt = Math.round(base[k].amt * 0.5);
    const note = sc.makeupNote ? ' ' + sc.makeupNote : '';
    return { look: base, label: LOOKS.find(l => l.id === pickId).name, season, strong, reason: 'Codice ' + code.replace('_', ' ') + ', stagione ' + season + (analysis && analysis.undertone ? ', sottotono ' + analysis.undertone : '') + '. Metalli: ' + sc.metals + '.' + note };
  }

  /* ---------- Rendering a strati ---------- */
  const canvasPool = {};
  function scratch(key, w, h) { let c = canvasPool[key]; if (!c) c = canvasPool[key] = document.createElement('canvas'); if (c.width !== w || c.height !== h) { c.width = w; c.height = h; } return c; }

  function render(target, src, ptsIn, look, analysis, opts) {
    opts = opts || {};
    const W = target.width, H = target.height, main = target.getContext('2d');
    main.setTransform(1, 0, 0, 1, 0, 0); main.globalCompositeOperation = 'source-over'; main.globalAlpha = 1; main.filter = 'none';
    main.drawImage(src, 0, 0, W, H);
    if (!ptsIn || !look) return;
    const pts = applyAdjust(ptsIn, opts.adjust);
    const fw = dist(pts[234], pts[454]), roll = Math.atan2(pts[454].y - pts[234].y, pts[454].x - pts[234].x);
    const A = opts.adapt || (analysis ? analysis.adapt : { k: 1, hl: 1, cb: 1, blushAngle: 1, blushWide: 1, shape: 'ovale' });
    const skin = analysis ? analysis.skinRGB : [200, 160, 140], skinHex = rgbHex(skin[0], skin[1], skin[2]);
    const lc = scratch('layer', W, H), lctx = lc.getContext('2d');
    const T = { fw, roll, A, W, H, main, lc, lctx, pts };

    // maschera pelle: ovale del viso meno occhi, sopracciglia, labbra
    const skinMask = scratch('skin', W, H), sctx = skinMask.getContext('2d');
    sctx.setTransform(1, 0, 0, 1, 0, 0); sctx.globalCompositeOperation = 'source-over'; sctx.clearRect(0, 0, W, H);
    soft(sctx, fw * 0.012, c => { c.fillStyle = '#fff'; polyPath(c, pts, IDX.FACE_OVAL); c.fill(); }, '#fff');
    sctx.globalCompositeOperation = 'destination-out';
    const grow = (idx, k) => { const c = centroid(pts, idx); return idx.map(i => ({ x: c.x + (pts[i].x - c.x) * k, y: c.y + (pts[i].y - c.y) * k })); };
    soft(sctx, fw * 0.006, c => { c.fillStyle = '#000';
      [grow(IDX.EYE_R, 1.14), grow(IDX.EYE_L, 1.14), grow(IDX.BROW_R, 1.08), grow(IDX.BROW_L, 1.08), grow(IDX.LIPS_OUTER, 1.06)].forEach(a => { pointsPath(c, a, true); c.fill(); }); }, '#000');
    sctx.globalCompositeOperation = 'source-over';

    const ellipseAt = (c, p, rx, ry, rot, stops) => {
      c.save(); c.translate(p.x, p.y); c.rotate(rot); c.scale(1, ry / rx);
      const g = c.createRadialGradient(0, 0, 0, 0, 0, rx); stops.forEach(s => g.addColorStop(s[0], s[1])); c.fillStyle = g; c.beginPath(); c.arc(0, 0, rx, 0, Math.PI * 2); c.fill(); c.restore();
    };
    const product = (mode, alpha, blur, mask, draw, flat) => {
      if (!(alpha > 0.004)) return;
      lctx.setTransform(1, 0, 0, 1, 0, 0); lctx.globalCompositeOperation = 'source-over'; lctx.globalAlpha = 1; lctx.filter = 'none'; lctx.clearRect(0, 0, W, H);
      soft(lctx, blur, c => draw(c), flat);
      if (mask) { lctx.globalCompositeOperation = 'destination-in'; lctx.drawImage(mask, 0, 0); lctx.globalCompositeOperation = 'source-over'; }
      main.save(); main.globalCompositeOperation = mode; main.globalAlpha = clamp(alpha, 0, 0.85); main.drawImage(lc, 0, 0); main.restore();
    };
    const amt = o => clamp((o && o.amt || 0) / 100, 0, 1);
    const K = A.k;
    const eyes = [
      { U: curve(pts, IDX.UPPER_R, 14), Lw: curve(pts, IDX.LOWER_R, 14), B: curve(pts, IDX.BROW_R_LO, 14), Bu: curve(pts, IDX.BROW_R_UP, 14), iris: [468, IDX.IRIS_R], contour: IDX.EYE_R, outer: pts[33], inner: pts[133], side: 'R' },
      { U: curve(pts, IDX.UPPER_L, 14), Lw: curve(pts, IDX.LOWER_L, 14), B: curve(pts, IDX.BROW_L_LO, 14), Bu: curve(pts, IDX.BROW_L_UP, 14), iris: [473, IDX.IRIS_L], contour: IDX.EYE_L, outer: pts[263], inner: pts[362], side: 'L' }
    ];

    /* 1. Base: uniformità (leggera sfocatura della pelle) + tinta in soft-light */
    const base = look.base;
    if (amt(base) > 0) {
      const a = amt(base) * K;
      if (HAS_FILTER) {
        const bl = scratch('blur', W, H), bctx = bl.getContext('2d'); bctx.setTransform(1, 0, 0, 1, 0, 0); bctx.clearRect(0, 0, W, H);
        bctx.filter = 'blur(' + (fw * 0.012).toFixed(2) + 'px)'; bctx.drawImage(src, 0, 0, W, H); bctx.filter = 'none';
        bctx.globalCompositeOperation = 'destination-in'; bctx.drawImage(skinMask, 0, 0); bctx.globalCompositeOperation = 'source-over';
        main.save(); main.globalAlpha = clamp(0.55 * a, 0, 0.6); main.drawImage(bl, 0, 0); main.restore();
      }
      const tone = baseTone(skin, base.tone);
      product('soft-light', 0.5 * a, fw * 0.02, skinMask, c => { c.fillStyle = tone; polyPath(c, pts, IDX.FACE_OVAL); c.fill(); }, tone);
    }
    /* 2. Correttore: occhiaie (cerchi sotto l'occhio) e rossori (ali del naso) con il tono della pelle */
    if (amt(look.concealer) > 0) {
      const a = amt(look.concealer), tone = lighter(skinHex, 0.06);
      product('source-over', 0.32 * a, fw * 0.022, skinMask, c => {
        c.fillStyle = tone;
        eyes.forEach(e => { const lw = e.Lw, off = fw * 0.05; const low = lw.map((p, k) => add(p, mul(norm2(sub(p, lerp(e.U[k], lw[k], 0.5))), off * (0.5 + 0.5 * Math.sin(Math.PI * k / (lw.length - 1)))))); pointsPath(c, lw.concat(low.slice().reverse()), true); c.fill(); });
        [pts[129], pts[358]].forEach(p => { c.beginPath(); c.ellipse(p.x, p.y, fw * 0.05, fw * 0.045, roll, 0, Math.PI * 2); c.fill(); });
      }, tone);
      product('screen', 0.1 * a * A.hl, fw * 0.025, skinMask, c => { c.fillStyle = '#fff3e6'; eyes.forEach(e => { const m = e.Lw[7]; c.beginPath(); c.ellipse(m.x, m.y + fw * 0.03, fw * 0.06, fw * 0.022, roll, 0, Math.PI * 2); c.fill(); }); }, '#fff3e6');
    }
    /* 3. Contour: ellissi/tratti direzionali in multiply (assorbono la luce) */
    if (amt(look.contour) > 0) {
      const a = amt(look.contour) * A.cb * K, col = look.contour.color;
      product('multiply', 0.5 * a, fw * 0.03, skinMask, c => {
        c.strokeStyle = col; c.lineCap = 'round'; c.lineJoin = 'round';
        [[234, 93, 205, 61], [454, 323, 425, 291]].forEach(([ear, jaw, apple, mouth]) => {
          const p0 = lerp(pts[ear], pts[jaw], 0.15), p1 = lerp(lerp(pts[jaw], pts[apple], 0.62), pts[ear], 0.1), p2 = lerp(pts[apple], pts[mouth], 0.58);
          c.lineWidth = fw * 0.07 * (A.shape === 'tondo' ? 1.15 : 1); smoothPath(c, [p0, p1, p2], false); c.stroke();
        });
        c.lineWidth = fw * 0.05; [[58, 172, 136, 150], [288, 397, 365, 379]].forEach(j => { smoothPath(c, j.map(i => pts[i]), false); c.stroke(); });
        // tempie: sfumatura dentro l'attaccatura
        c.lineWidth = fw * 0.07; [[54, 103, 67], [284, 332, 297]].forEach(j => { smoothPath(c, j.map(i => pts[i]), false); c.stroke(); });
        // lati del naso: due tratti sottili ai lati del ponte
        const top = pts[168], bot = pts[2], axis = norm2(sub(bot, top)), nrm = perp(axis);
        c.lineWidth = fw * 0.028;[-1, 1].forEach(s => { c.beginPath(); const a1 = add(lerp(top, bot, 0.15), mul(nrm, s * fw * 0.07)), a2 = add(lerp(top, bot, 0.8), mul(nrm, s * fw * 0.1)); c.moveTo(a1.x, a1.y); c.lineTo(a2.x, a2.y); c.stroke(); });
      }, col);
    }
    /* 4. Blush: ellisse ruotata verso la tempia, gradiente a tre stop; overlay + soft-light */
    if (amt(look.blush) > 0) {
      const a = amt(look.blush) * A.cb * K, col = look.blush.color;
      const draw = (c) => {
        [[205, 127, 1], [425, 356, -1]].forEach(([apple, temple, side]) => {
          const ap = pts[apple], tp = pts[temple], v = sub(tp, ap), ang = Math.atan2(v.y, v.x) * A.blushAngle * 0.6 + roll * 0.4 + (side < 0 ? Math.PI : 0) * 0;
          const center = add(lerp(ap, tp, 0.18), { x: 0, y: -fw * 0.012 });
          const rot = side > 0 ? Math.atan2(v.y, v.x) * 0.55 * A.blushAngle + roll * 0.45 : Math.atan2(v.y, v.x) * 0.55 * A.blushAngle + Math.PI * 0.55 * 0 + roll * 0.45;
          ellipseAt(c, center, fw * 0.19 * A.blushWide, fw * 0.1, side > 0 ? rot : rot + Math.PI * 0, [[0, rgba(col, 0.62)], [0.5, rgba(col, 0.26)], [1, rgba(col, 0)]]);
        });
      };
      product('overlay', 0.7 * a, fw * 0.012, skinMask, draw, col);
      product('soft-light', 0.55 * a, fw * 0.02, skinMask, draw, col);
      product('multiply', 0.16 * a, fw * 0.025, skinMask, draw, col);
    }
    /* 5. In evidenza: punti luce in screen (zigomi, dorso del naso, arco di Cupido, mento, arcata) */
    if (amt(look.highlight) > 0) {
      const a = amt(look.highlight) * A.hl, col = look.highlight.color, top = pts[168], bot = pts[6], axis = norm2(sub(pts[2], top));
      product('screen', 0.4 * a, fw * 0.014, skinMask, c => {
        [[33, 205, 234], [263, 425, 454]].forEach(([eo, apple, ear]) => {
          const p = add(lerp(pts[eo], pts[apple], 0.72), mul(sub(pts[ear], lerp(pts[eo], pts[apple], 0.72)), 0.12));
          ellipseAt(c, p, fw * 0.13, fw * 0.045, Math.atan2(pts[ear].y - pts[apple].y, pts[ear].x - pts[apple].x) * 0.6 + roll * 0.4 + (ear === 454 ? Math.PI : 0), [[0, rgba(col, 0.95)], [0.5, rgba(col, 0.4)], [1, rgba(col, 0)]]);
        });
        ellipseAt(c, lerp(top, bot, 0.7), fw * 0.15, fw * 0.025, Math.atan2(axis.y, axis.x), [[0, rgba(col, 0.8)], [1, rgba(col, 0)]]);
        ellipseAt(c, add(pts[0], mul(axis, -fw * 0.02)), fw * 0.04, fw * 0.015, roll, [[0, rgba(col, 0.9)], [1, rgba(col, 0)]]);
        ellipseAt(c, lerp(pts[17], pts[152], 0.68), fw * 0.07, fw * 0.034, roll, [[0, rgba(col, 0.8)], [1, rgba(col, 0)]]);
        [[105, 107], [334, 336]].forEach(([a1, a2]) => ellipseAt(c, add(lerp(pts[a1], pts[a2], 0.45), mul(axis, -fw * 0.045)), fw * 0.07, fw * 0.022, roll, [[0, rgba(col, 0.6)], [1, rgba(col, 0)]]));
      }, col);
    }
    /* 6. Ombretto: lid + piega, gradiente direzionale dall'angolo esterno verso l'interno */
    const sh = look.shadow;
    if (amt(sh) > 0) {
      const fin = FINISH[sh.finish] || FINISH.matte, a = amt(sh) * K * fin.a;
      eyes.forEach(e => {
        const n = e.U.length, outer = e.U[0], inner = e.U[n - 1];
        const crease = e.U.map((p, k) => { const t = k / (n - 1); return lerp(p, e.B[k], 0.5 * (0.5 + 0.5 * (1 - t))); });
        const high = e.U.map((p, k) => { const t = k / (n - 1); return lerp(p, e.B[k], 0.86 * (0.55 + 0.45 * (1 - t))); });
        const lidPoly = e.U.concat(crease.slice().reverse()), fullPoly = e.U.concat(high.slice().reverse());
        const eyeShape = c => { c.save(); c.globalCompositeOperation = 'destination-out'; polyPath(c, pts, e.contour); c.fillStyle = '#000'; c.fill(); c.restore(); };
        const dark = lum(sh.color) < 0.5, mode = dark ? 'multiply' : 'overlay';
        const grad = (c, c1, c2) => { const g = c.createLinearGradient(outer.x, outer.y, inner.x, inner.y); g.addColorStop(0, rgba(c1, 1)); g.addColorStop(1, rgba(c2, 0.55)); return g; };
        let drawLid, drawCrease = null;
        if (sh.mode === 'two') { drawLid = c => { c.fillStyle = grad(c, sh.color, sh.color); smoothPath(c, lidPoly, true); c.fill(); }; drawCrease = c => { c.fillStyle = grad(c, sh.color2, sh.color2); smoothPath(c, crease.concat(high.slice().reverse()), true); c.fill(); }; }
        else if (sh.mode === 'gradient') { drawLid = c => { const m = lerp(e.U[Math.floor(n / 2)], e.B[Math.floor(n / 2)], 1), s = e.U[Math.floor(n / 2)]; const g = c.createLinearGradient(s.x, s.y, m.x, m.y); g.addColorStop(0, rgba(sh.color, 1)); g.addColorStop(1, rgba(sh.color2, 0.8)); c.fillStyle = g; smoothPath(c, fullPoly, true); c.fill(); }; }
        else drawLid = c => { c.fillStyle = grad(c, sh.color, darker(sh.color, 0.0)); smoothPath(c, fullPoly, true); c.fill(); };
        const blur = fw * 0.011 * fin.blur;
        product(mode, 0.82 * a, blur, null, c => { drawLid(c); eyeShape(c); });
        if (!dark) product('soft-light', 0.5 * a, blur, null, c => { drawLid(c); eyeShape(c); });
        if (drawCrease) product(lum(sh.color2) < 0.5 ? 'multiply' : 'overlay', 0.7 * a, blur * 1.1, null, c => { drawCrease(c); eyeShape(c); });
        // angolo esterno più profondo (a "V")
        product('multiply', 0.4 * a, fw * 0.012, null, c => { ellipseAt(c, lerp(outer, e.B[1], 0.28), fw * 0.05, fw * 0.035, Math.atan2(e.B[1].y - outer.y, e.B[1].x - outer.x), [[0, rgba(darker(sh.mode === 'two' ? sh.color2 : sh.color, 0.25), 0.9)], [1, rgba(sh.color, 0)]]); eyeShape(c); });
        // riflesso sul centro della palpebra (satinato / lucido / brillante)
        if (fin.gloss > 0 || fin.shimmer) {
          const mid = lerp(e.U[Math.floor(n * 0.45)], crease[Math.floor(n * 0.45)], 0.55);
          product('screen', clamp(0.3 * fin.gloss * A.hl * amt(sh) + (fin.shimmer ? 0.14 : 0), 0, 0.45), fw * 0.01, null, c => { ellipseAt(c, mid, fw * 0.06, fw * 0.03, roll, [[0, 'rgba(255,248,235,0.95)'], [1, 'rgba(255,248,235,0)']]); eyeShape(c); });
        }
        if (fin.shimmer) {
          const r = rng(7 + (e.side === 'R' ? 1 : 2));
          product('screen', 0.5 * amt(sh), 0.4, null, c => { c.fillStyle = '#fff4dc'; for (let k = 0; k < 90; k++) { const t = r(), u = r(), p = lerp(e.U[Math.floor(t * (n - 1))], crease[Math.floor(t * (n - 1))], u); c.globalAlpha = 0.35 + r() * 0.65; c.beginPath(); c.arc(p.x, p.y, fw * (0.0016 + r() * 0.0022), 0, Math.PI * 2); c.fill(); } c.globalAlpha = 1; eyeShape(c); });
        }
      });
    }
    /* 7. Colore occhi: maschera sull'iride, pupilla e riflessi preservati ('color' mantiene la luminosità) */
    if (amt(look.eyeColor) > 0 && pts.length >= 478) {
      const a = amt(look.eyeColor), col = look.eyeColor.color;
      eyes.forEach(e => {
        const c0 = pts[e.iris[0]], ring = e.iris[1].map(i => pts[i]), r = ring.reduce((s, p) => s + dist(p, c0), 0) / ring.length;
        const draw = c => { c.fillStyle = col; c.beginPath(); c.arc(c0.x, c0.y, r * 1.02, 0, Math.PI * 2); c.fill(); c.globalCompositeOperation = 'destination-out'; c.beginPath(); c.arc(c0.x, c0.y, r * 0.36, 0, Math.PI * 2); c.fillStyle = '#000'; c.fill(); c.globalCompositeOperation = 'destination-in'; polyPath(c, pts, e.contour); c.fillStyle = '#000'; c.fill(); c.globalCompositeOperation = 'source-over'; };
        product('color', 0.7 * a, r * 0.06, null, draw, col); product('soft-light', 0.4 * a, r * 0.05, null, draw, col);
      });
    }
    /* 8. Matita per occhi: segue la rima ciliare reale; la forma dipende dal modello scelto */
    if (amt(look.liner) > 0) {
      const st = LINER_STYLES[look.liner.style] || LINER_STYLES.classic;
      const a = amt(look.liner) * st.thick, col = look.liner.color, light = lum(col) > 0.2;
      const paint = c => { c.strokeStyle = col; c.fillStyle = col; c.lineCap = 'round'; c.lineJoin = 'round'; };
      if (st.smudge) product(light ? 'source-over' : 'multiply', 0.45 * amt(look.liner), fw * 0.012 * st.smudge, null, c => {
        paint(c); c.lineWidth = fw * 0.022 * st.smudge;
        eyes.forEach(e => { smoothPath(c, e.Lw.slice(0, 10), false); c.stroke(); smoothPath(c, e.U.slice(0, 6), false); c.stroke(); });
      }, col);
      // i colori chiari (bianco, oro, pastello) coprono: in multiply sparirebbero
      product(light ? 'source-over' : 'multiply', clamp(0.55 + 0.4 * amt(look.liner), 0, 0.95), fw * 0.0022, null, c => {
        paint(c); eyes.forEach(e => drawLinerEye(c, e.U, e.Lw, e.B[0], st, a, fw));
      }, col);
    }
    /* 9. Ciglia: rima più piena + ciuffetti irregolari, ricurvi verso l'esterno */
    if (amt(look.lashes) > 0) {
      const stS = (LASH_STYLES[look.lashes.style] || LASH_STYLES.natural);
      const a = amt(look.lashes) * (stS.dens || 1), lenMul = stS.len || 1, col = '#120d0c', r = rng(11), rot = (v, an) => ({ x: v.x * Math.cos(an) - v.y * Math.sin(an), y: v.x * Math.sin(an) + v.y * Math.cos(an) });
      product('multiply', 0.7 * a, fw * 0.0016, null, c => {
        c.strokeStyle = col; c.lineCap = 'round';
        eyes.forEach(e => {
          const n = e.U.length, up = norm2(sub(e.B[0], e.U[0])), out = norm2(sub(e.U[0], e.U[n - 1]));
          c.lineWidth = fw * 0.011; smoothPath(c, e.U, false); c.stroke();
          for (let k = 1; k < n - 1; k++) for (let h = 0; h < 2; h++) {
            const t = k / (n - 1), p = lerp(e.U[k], e.U[k + 1], h * 0.5);
            const len = fw * (0.014 + 0.024 * (1 - t) * (0.6 + r() * 0.8)) * (0.45 + a * 0.75);
            const v = rot(norm2(add(mul(up, 1), mul(out, 0.55 * (1 - t) + 0.08))), (r() - 0.5) * 0.5);
            c.lineWidth = Math.max(0.7, fw * (0.0016 + r() * 0.0011)); c.globalAlpha = 0.55 + r() * 0.4;
            c.beginPath(); c.moveTo(p.x, p.y); c.quadraticCurveTo(p.x + v.x * len * 0.55 + out.x * len * 0.12, p.y + v.y * len * 0.55 + out.y * len * 0.12, p.x + v.x * len + out.x * len * 0.28, p.y + v.y * len + out.y * len * 0.28); c.stroke();
          }
          c.globalAlpha = 1;
        });
      }, col);
    }
    /* 10. Sopracciglia: riempimento in multiply con peli diagonali */
    if (amt(look.brows) > 0) {
      const a = amt(look.brows), col = look.brows.color, r = rng(5);
      product('multiply', 0.5 * a, fw * 0.003, null, c => {
        [IDX.BROW_R, IDX.BROW_L].forEach((idx, bi) => {
          const up = curve(pts, bi ? IDX.BROW_L_UP : IDX.BROW_R_UP, 16), lo = curve(pts, bi ? IDX.BROW_L_LO : IDX.BROW_R_LO, 16);
          const g = c.createLinearGradient(up[0].x, up[0].y, up[up.length - 1].x, up[up.length - 1].y); g.addColorStop(0, rgba(col, 1)); g.addColorStop(1, rgba(col, 0.55)); c.fillStyle = g;
          smoothPath(c, up.concat(lo.slice().reverse()), true); c.fill();
          c.strokeStyle = rgba(darker(col, 0.15), 0.8); c.lineWidth = Math.max(0.8, fw * 0.0032);
          for (let k = 0; k < 16; k++) { const t = k / 15, p = lerp(lo[k], up[k], 0.15), q = lerp(lo[k], up[k], 0.95 + r() * 0.05), s = add(p, mul(norm2(sub(up[Math.min(15, k + 1)], up[k])), -fw * 0.006)); c.beginPath(); c.moveTo(s.x, s.y); c.lineTo(q.x, q.y); c.stroke(); }
        });
      }, col);
    }
    /* 11. Labbra: pigmento (color + multiply + soft-light) e riflesso separato in screen */
    const lp = look.lips;
    if (amt(lp) > 0) {
      const fin = FINISH[lp.finish] || FINISH.satin, a = amt(lp) * K * fin.a, edge = fw * 0.0042 * fin.blur;
      const lipsC = centroid(pts, IDX.LIPS_OUTER), lipW = dist(pts[61], pts[291]), lipH = dist(pts[0], pts[17]);
      const lipPath = c => { polyPath(c, pts, IDX.LIPS_OUTER); c.moveTo(0, 0); c.closePath(); };
      const fillLips = c => {
        let fs = lp.color;
        if (lp.mode === 'two') { const g = c.createRadialGradient(lipsC.x, lipsC.y, 0, lipsC.x, lipsC.y, lipW * 0.55); g.addColorStop(0, lp.color2); g.addColorStop(0.7, lp.color); g.addColorStop(1, lp.color); fs = g; }
        else if (lp.mode === 'gradient') { const g = c.createLinearGradient(lipsC.x, pts[0].y - lipH * 0.2, lipsC.x, pts[17].y + lipH * 0.2); g.addColorStop(0, lp.color); g.addColorStop(1, lp.color2); fs = g; }
        c.fillStyle = fs; c.beginPath();
        IDX.LIPS_OUTER.forEach((i, k) => { const p = pts[i]; k ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y); }); c.closePath();
        IDX.LIPS_INNER.forEach((i, k) => { const p = pts[i]; k ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y); }); c.closePath();
        c.fill('evenodd');
      };
      const dk = clamp((0.5 - lum(lp.color)) / 0.4, 0, 1); // colori scuri: più copertura e più assorbimento di luce
      product('color', (0.62 + 0.14 * dk) * a, edge, null, fillLips, lp.color);
      product('multiply', (0.2 + 0.5 * dk) * a, edge, null, fillLips, lp.color);
      product('soft-light', 0.3 * a, edge, null, fillLips, lp.color);
      // contorno labbra appena più scuro
      product('multiply', 0.2 * a, edge * 1.4, null, c => { c.strokeStyle = darker(lp.color, 0.3); c.lineWidth = fw * 0.004; polyPath(c, pts, IDX.LIPS_OUTER); c.stroke(); }, lp.color);
      // riflesso: centro del labbro inferiore + dossi del superiore
      if (fin.gloss > 0) {
        const mid = lerp(pts[14], pts[17], 0.45);
        product('screen', clamp(0.55 * fin.gloss * A.hl * (0.4 + amt(lp) * 0.6), 0, 0.6), fw * 0.0065, null, c => {
          c.save(); c.beginPath(); IDX.LIPS_OUTER.forEach((i, k) => { const p = pts[i]; k ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y); }); c.closePath(); c.clip();
          ellipseAt(c, mid, lipW * 0.3, lipH * 0.16, roll, [[0, 'rgba(255,255,255,0.95)'], [0.6, 'rgba(255,255,255,0.35)'], [1, 'rgba(255,255,255,0)']]);
          [-1, 1].forEach(s => ellipseAt(c, add(lerp(pts[0], pts[13], 0.2), { x: s * lipW * 0.17, y: -lipH * 0.05 }), lipW * 0.09, lipH * 0.07, roll, [[0, 'rgba(255,255,255,0.7)'], [1, 'rgba(255,255,255,0)']]));
          c.restore();
        });
      }
      if (fin.shimmer) {
        const r = rng(23);
        product('screen', 0.55 * amt(lp), 0.4, null, c => { c.save(); c.beginPath(); IDX.LIPS_OUTER.forEach((i, k) => { const p = pts[i]; k ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y); }); c.closePath(); c.clip(); c.fillStyle = '#fff3e0'; for (let k = 0; k < 160; k++) { const x = lipsC.x + (r() - 0.5) * lipW, y = lipsC.y + (r() - 0.5) * lipH * 2.2; c.globalAlpha = 0.3 + r() * 0.7; c.beginPath(); c.arc(x, y, fw * (0.0014 + r() * 0.0018), 0, Math.PI * 2); c.fill(); } c.restore(); });
      }
    }
    /* 12. Pittura su viso: tratti normalizzati (annullabili), ritagliati sull'ovale del viso */
    const strokes = look.paint && look.paint.strokes || [];
    if (strokes.length) {
      const faceMask = scratch('face', W, H), fctx = faceMask.getContext('2d');
      fctx.setTransform(1, 0, 0, 1, 0, 0); fctx.clearRect(0, 0, W, H); soft(fctx, fw * 0.004, c => { c.fillStyle = '#fff'; polyPath(c, pts, IDX.FACE_OVAL); c.fill(); }, '#fff');
      product('source-over', 1, 0, faceMask, c => {
        strokes.forEach(s => {
          if (!s.p || !s.p.length) return;
          c.save(); c.lineCap = 'round'; c.lineJoin = 'round'; c.lineWidth = Math.max(1, s.size * W); c.globalAlpha = s.alpha == null ? 0.9 : s.alpha;
          c.globalCompositeOperation = s.erase ? 'destination-out' : 'source-over'; c.strokeStyle = c.fillStyle = s.erase ? '#000' : s.color;
          if (s.soft > 0) c.filter = 'blur(' + (s.soft * s.size * W * 0.5).toFixed(2) + 'px)';
          c.beginPath(); if (s.p.length === 1) { c.arc(s.p[0][0] * W, s.p[0][1] * H, c.lineWidth / 2, 0, Math.PI * 2); c.fill(); }
          else { s.p.forEach((q, k) => { k ? c.lineTo(q[0] * W, q[1] * H) : c.moveTo(q[0] * W, q[1] * H); }); c.stroke(); }
          c.restore();
        });
      });
    }
  }

  /* ---------- Trasferimento da una foto di riferimento (calcolo locale) ---------- */
  function medianColor(ctx, pts, idxPoly, W, H) {
    const xs = idxPoly.map(i => pts[i].x), ys = idxPoly.map(i => pts[i].y);
    const x0 = Math.max(0, Math.floor(Math.min(...xs))), y0 = Math.max(0, Math.floor(Math.min(...ys))), x1 = Math.min(W - 1, Math.ceil(Math.max(...xs))), y1 = Math.min(H - 1, Math.ceil(Math.max(...ys)));
    const w = Math.max(1, x1 - x0), h = Math.max(1, y1 - y0), d = ctx.getImageData(x0, y0, w, h).data;
    const m = document.createElement('canvas'); m.width = w; m.height = h; const mc = m.getContext('2d'); mc.fillStyle = '#fff'; mc.beginPath();
    idxPoly.forEach((i, k) => { const p = { x: pts[i].x - x0, y: pts[i].y - y0 }; k ? mc.lineTo(p.x, p.y) : mc.moveTo(p.x, p.y); }); mc.closePath(); mc.fill();
    const md = mc.getImageData(0, 0, w, h).data, R = [], G = [], B = [];
    for (let i = 0; i < md.length; i += 4) if (md[i + 3] > 200) { R.push(d[i]); G.push(d[i + 1]); B.push(d[i + 2]); }
    if (!R.length) return null; const med = a => { a.sort((p, q) => p - q); return a[a.length >> 1]; };
    return [med(R), med(G), med(B)];
  }
  const colorDist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
  // Stima i colori del look di riferimento: labbra, guance, palpebra, sopracciglia (+ intensità dalla distanza dalla pelle)
  function extractLook(refCanvas, refPts) {
    const ctx = refCanvas.getContext('2d', { willReadFrequently: true }), W = refCanvas.width, H = refCanvas.height;
    const an = analyze(refCanvas, refPts), skin = an.skinRGB, fw = an.faceW;
    const lips = medianColor(ctx, refPts, IDX.LIPS_OUTER, W, H);
    const cheekR = sampleWindow(ctx, lerp(refPts[205], refPts[127], 0.2), fw * 0.06), cheekL = sampleWindow(ctx, lerp(refPts[425], refPts[356], 0.2), fw * 0.06);
    const cheek = [0, 1, 2].map(k => (cheekR[k] + cheekL[k]) / 2);
    const lid = [curve(refPts, IDX.UPPER_R, 8), curve(refPts, IDX.UPPER_L, 8)].map(u => sampleWindow(ctx, lerp(u[4], lerp(u[4], refPts[IDX.BROW_R_LO[2]], 0.4), 0.5), fw * 0.04));
    const lidC = [0, 1, 2].map(k => (lid[0][k] + lid[1][k]) / 2);
    const brow = medianColor(ctx, refPts, IDX.BROW_R, W, H);
    const out = { analysis: an, colors: {} };
    const sat = c => { const mx = Math.max(...c), mn = Math.min(...c); return mx ? (mx - mn) / mx : 0; };
    if (lips) out.colors.lips = { hex: rgbHex(...lips), amt: clamp(Math.round(30 + colorDist(lips, skin) / 1.8), 25, 90) };
    out.colors.blush = { hex: rgbHex(...cheek), amt: clamp(Math.round(colorDist(cheek, skin) * 1.4 + (sat(cheek) - sat(skin)) * 120), 0, 65) };
    out.colors.shadow = { hex: rgbHex(...lidC), amt: clamp(Math.round(colorDist(lidC, skin) / 1.7), 0, 65) };
    if (brow) out.colors.brows = { hex: rgbHex(...brow), amt: clamp(Math.round(30 + (L255(skin) - L255(brow)) * 60), 30, 75) };
    return out;
  }
  // Riporta un colore sul più vicino dei campioni (per riapplicare le regole armocromiche)
  function snapToPalette(hex, key, season) {
    const list = SW[key]; if (!list) return hex; const sc = SEASON_COLORS[season]; const target = hexRgb(hex);
    const pool = list.map(x => x[1]).concat(sc ? [sc.lips, sc.blush, sc.shadow, sc.shadow2] : []);
    const warm = season === 'primavera' || season === 'autunno';
    let best = pool[0], bd = 1e9; pool.forEach(h => { const [r, g, b] = hexRgb(h); const wc = (r - b) > 40; const d = colorDist(target, [r, g, b]) + (wc === warm ? 0 : 38); if (d < bd) { bd = d; best = h; } });
    return best;
  }

  function seasonHairColors(season) {
    const sc = SEASON_COLORS[season] || SEASON_COLORS.autunno;
    return (sc.hair || []).map((hex, i) => [ (sc.hairNames && sc.hairNames[i]) || hex, hex ]);
  }
  window.StylistaMakeupEngine = {
    IDX, GROUPS, POSE_IDX, SW, FINISH, LOOKS, LINER_STYLES, drawLinerThumb, LASH_STYLES, SEASON_COLORS, HAS_FILTER,
    defaultLook, recommend, seasonHairColors, detect, detectPose, analyzeBody, toPixels, applyAdjust,
    analyze, buildLocalProfile, render, extractLook, snapToPalette, baseTone,
    util: { hexRgb, rgbHex, lum, mix, clone, dist, lerp, centroid, clamp }
  };
})();
