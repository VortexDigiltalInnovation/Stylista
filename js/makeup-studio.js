/* Stylista · Studio trucco su foto — interfaccia editor
   Foto → rilevamento → analisi → rendering a strati (js/makeup-engine.js).
   Barra superiore (indietro, cambia foto, annulla/ripeti, Salva), vista con cursore verticale di intensità,
   confronto Prima/Dopo (cerchio, pressione prolungata, divisione), finish, modalità colore, swatch 3D,
   barra categorie, LOOK, trasferimento da riferimento, pittura su viso, ritocco manuale dei punti. */
(function () {
  'use strict';
  const E = window.StylistaMakeupEngine;
  if (!E) return;
  const $ = id => document.getElementById(id);
  const el = (tag, cls, html) => { const n = document.createElement(tag); if (cls) n.className = cls; if (html !== undefined) n.innerHTML = html; return n; };
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const U = E.util, clamp = U.clamp;
  const LS_LOOKS = 'stylista_makeup_photo_looks';
  const MAX_FULL = (navigator.deviceMemory && navigator.deviceMemory <= 2) ? 1280 : 1600, MAX_PREV = 820;

  /* ---------- Icone ---------- */
  const ICONS = {
    back: '<path d="M15 5l-7 7 7 7"/>', person: '<circle cx="12" cy="9" r="3.5"/><path d="M5 20c1.2-3.6 4-5 7-5s5.8 1.4 7 5"/>',
    undo: '<path d="M9 14L4 9l5-5"/><path d="M4 9h10a6 6 0 010 12h-3"/>', redo: '<path d="M15 14l5-5-5-5"/><path d="M20 9H10a6 6 0 000 12h3"/>',
    adjust: '<circle cx="12" cy="12" r="3"/><path d="M12 3v4M12 17v4M3 12h4M17 12h4"/>', help: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 015 .3c0 1.7-2.5 2-2.5 3.7"/><circle cx="12" cy="17" r=".6"/>',
    notes: '<rect x="5" y="4" width="14" height="16" rx="1"/><path d="M8 9h8M8 13h8M8 17h5"/>', split: '<rect x="4" y="5" width="16" height="14"/><path d="M12 5v14"/><path d="M7 9l-2 3 2 3M17 9l2 3-2 3"/>',
    heart: '<path d="M12 20s-7-4.5-7-10a4 4 0 017-2.6A4 4 0 0119 10c0 5.5-7 10-7 10z"/>',
    look: '<path d="M12 4a8 8 0 100 16c1.5 0 2-1 1.5-2s0-2 1.5-2h2a3 3 0 003-3c0-4-4-9-8-9z"/><circle cx="8" cy="11" r=".8"/><circle cx="11" cy="8" r=".8"/><circle cx="15" cy="8.5" r=".8"/>',
    base: '<ellipse cx="12" cy="12" rx="6" ry="8"/><path d="M9 10.5h1M14 10.5h1M10 15c1 .8 3 .8 4 0"/>', concealer: '<path d="M12 4c3 4 5 6.5 5 9a5 5 0 01-10 0c0-2.5 2-5 5-9z"/>',
    contour: '<path d="M5 8c3 1 5 3 6 7M19 8c-3 1-5 3-6 7"/><path d="M12 4v4"/>', highlight: '<path d="M12 4l1.8 5.2L19 11l-5.2 1.8L12 18l-1.8-5.2L5 11l5.2-1.8z"/>',
    blush: '<ellipse cx="12" cy="12" rx="7" ry="4.5" transform="rotate(-20 12 12)"/>', lips: '<path d="M4 12c2.5-3 5-3.5 8-1.5 3-2 5.5-1.5 8 1.5-2 4.5-5 6-8 6s-6-1.5-8-6z"/><path d="M4 12h16"/>',
    shadow: '<path d="M3 12c3-5 15-5 18 0-3 5-15 5-18 0z"/><circle cx="12" cy="12" r="2.5"/>', liner: '<path d="M3 13c4-5 13-5 18-1"/><path d="M19 12l2-2"/><path d="M5 15c4 3 10 3 13-1"/>',
    lashes: '<path d="M4 15c4-4 12-4 16 0"/><path d="M6 12l-1-3M9 10.5L8.3 7M12 10V6.5M15 10.5l.7-3.5M18 12l1-3"/>', brows: '<path d="M3 14c3-4 10-6 18-3"/><path d="M3 14c4-2 10-3.5 18-2.5"/>',
    eyeColor: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3.5"/><path d="M12 4v2M12 18v2M4 12h2M18 12h2"/>', transfer: '<path d="M5 19L16 8"/><path d="M15 5l.8 1.7 1.7.8-1.7.8L15 10l-.8-1.7-1.7-.8 1.7-.8z"/><path d="M19 12l.5 1 1 .5-1 .5-.5 1-.5-1-1-.5 1-.5z"/>',
    paint: '<path d="M15 4l5 5-8 8-5-5z"/><path d="M7 12c-3 1-3 5-4 7 3 0 6-1 7-4"/>', camera: '<path d="M4 8h3l1.5-2h7L17 8h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>',
    upload: '<path d="M12 16V5M7 9l5-5 5 5"/><path d="M5 19h14"/>', chev: '<path d="M14 6l-6 6 6 6"/>',
    hair: '<path d="M12 3c-3 0-6 2.5-6 7 0 2 .8 3.5 2 4.5V20h8v-5.5c1.2-1 2-2.5 2-4.5 0-4.5-3-7-6-7z"/><path d="M9 20h6"/>'
  };
  const svg = (n, s) => '<svg viewBox="0 0 24 24" width="' + (s || 20) + '" height="' + (s || 20) + '" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (ICONS[n] || '') + '</svg>';

  const CATS = [
    { id: 'look', name: 'Look' },
    { id: 'lips', name: 'Rossetto' },
    { id: 'lashes', name: 'Ciglia' },
    { id: 'liner', name: 'Matita per occhi' },
    { id: 'brows', name: 'Sopracciglia' },
    { id: 'shadow', name: 'Ombretto' },
    { id: 'eyeColor', name: 'Colore occhi' },
    { id: 'blush', name: 'Rossore' },
    { id: 'base', name: 'Base' },
    { id: 'concealer', name: 'Correttore' },
    { id: 'contour', name: 'Contorno' },
    { id: 'highlight', name: 'In Evidenza' },
    { id: 'transfer', name: 'Trasferimento AI' },
    { id: 'paint', name: 'Pittura su viso' },
    { id: 'hair', name: 'Capelli' }
  ];
  const SWKEY = { contour: 'contour', highlight: 'highlight', blush: 'blush', liner: 'liner', brows: 'brows', eyeColor: 'eyeColor' };
  const DEFAULT_AMT = { base: 40, concealer: 40, contour: 30, highlight: 35, blush: 40, lips: 55, shadow: 50, liner: 50, lashes: 50, brows: 45, eyeColor: 60 };
  const HINT = {
    base: 'Uniforma l\u2019incarnato in modo leggero e lo tinge in soft-light, senza cancellare i pori.', concealer: 'Illumina le occhiaie e attenua i rossori vicino al naso con il tono della tua pelle.',
    contour: 'Modella zigomi, mascella, tempie e lati del naso con tonalità opache in multiply.', highlight: 'Punti luce in screen su zigomi, dorso del naso, arco di Cupido, mento e arcata.',
    blush: 'Ellisse orientata verso la tempia, adattata alla forma del tuo viso.', liner: 'Tratto sulla rima ciliare con codina; l\u2019intensità allunga la linea.',
    lashes: 'Rima più piena e ciuffetti irregolari che si curvano verso l\u2019esterno.', brows: 'Riempimento e peli diagonali, più intensi verso la coda.',
    lips: 'Pigmento in modalità colore con riflesso separato in screen: scegli finish e colore.', shadow: 'Gradiente dall\u2019angolo esterno verso l\u2019interno; con 2 colori la palpebra e la piega hanno tinte diverse.',
    eyeColor: 'Colora l\u2019iride mantenendo pupilla e riflessi naturali della luce.', paint: 'Disegna sul viso: il tratto resta dentro il contorno e si annulla con Annulla.',
    hair: 'Scegli una tinta professionale (copre volume, laterali e riflessi, non solo un alone). Poi scegli uno stile. Per cambiare davvero taglio e lunghezza usa «Applica taglio AI».'
  };
  const hexName = hex => { for (const k of Object.keys(E.SW)) for (const s of E.SW[k]) if (s[1] && s[1].toLowerCase() === String(hex).toLowerCase()) return s[0]; return hex; };

  /* ---------- Stato ---------- */
  const NEUTRAL_ADAPT = { k: 1, hl: 1, cb: 1, blushAngle: 1, blushWide: 1, shape: 'ovale', note: [] };
  const S = { src: null, prev: null, pts: null, ptsP: null, an: null, engine: '', W: 0, H: 0, k: 1, look: E.defaultLook(), strength: 1, adjust: {}, cat: 'look', undo: [], redo: [], autoAdapt: true,
    showOrig: false, hold: false, split: false, splitPos: 0.5, adjusting: false, selGroup: 'lips', collapsed: false, eraser: false, brush: { size: 0.025, soft: 0.4 }, ref: null, pendingLook: null, busy: false, q: '',
    hair: { mode: 'mine', tab: 'nuovo', selectedId: null, color: '#4a2f20', amt: 60, variant: 0 }, activeLookId: null };
  const snap = () => JSON.stringify({ look: S.look, strength: S.strength, adjust: S.adjust, hair: S.hair });
  const restore = j => { const o = JSON.parse(j); S.look = o.look; S.strength = o.strength; S.adjust = o.adjust || {}; if (o.hair) S.hair = o.hair; };
  const scaledLook = () => { const l = U.clone(S.look), k = S.strength; for (const key of Object.keys(l)) if (l[key] && typeof l[key].amt === 'number') l[key].amt = clamp(l[key].amt * k, 0, 100); return l; };
  const adaptNow = () => S.an ? (S.autoAdapt ? S.an.adapt : NEUTRAL_ADAPT) : NEUTRAL_ADAPT;
  const pushUndo = before => { if (S.undo[S.undo.length - 1] !== before) { S.undo.push(before); if (S.undo.length > 60) S.undo.shift(); } S.redo = []; };
  function change(fn) { const before = snap(); fn(); if (snap() !== before) { pushUndo(before); } schedule(); refreshTop(); }
  let pendingSnap = null; const beginDrag = () => { pendingSnap = snap(); }; const endDrag = () => { if (pendingSnap && snap() !== pendingSnap) pushUndo(pendingSnap); pendingSnap = null; refreshTop(); };

  /* ---------- Costruzione dell'interfaccia ---------- */
  function build() {
    const panel = $('panel-makeup'); if (!panel || $('mkStudio')) return;
    const sec = el('section', 'card mk-studio'); sec.id = 'mkStudio'; sec.setAttribute('aria-label', 'Studio trucco su foto');
    sec.innerHTML =
      '<div class="mk-empty" id="mkEmpty"><span class="ui-kicker">Trucco su foto</span><h3>Prova il trucco su una tua foto</h3>' +
      '<p class="sub">Carica un selfie frontale e ben illuminato, oppure scattane uno. Il viso viene analizzato sul dispositivo e il trucco è applicato con luce e ombre reali. La foto non viene salvata né inviata.</p>' +
      '<div class="mk-empty-actions"><label class="primary mk-file">' + svg('upload', 18) + ' Carica foto<input type="file" accept="image/*" id="mkFileInput" hidden></label>' +
      '<label class="secondary mk-file">' + svg('camera', 18) + ' Scatta<input type="file" accept="image/*" capture="user" id="mkCamInput" hidden></label></div>' +
      '<p class="sub mk-status" id="mkEmptyStatus" role="status"></p></div>' +
      '<div class="mk-editor" id="mkEditor" hidden>' +
      '<div class="mk-top"><button type="button" class="mk-ic" id="mkBack" aria-label="Chiudi l\u2019editor">' + svg('back') + '</button>' +
      '<label class="mk-ic" aria-label="Cambia foto" title="Cambia foto">' + svg('person') + '<input type="file" accept="image/*" id="mkChangeInput" hidden></label>' +
      '<span class="mk-grow"></span><button type="button" class="mk-ic" id="mkUndo" aria-label="Annulla">' + svg('undo') + '</button><button type="button" class="mk-ic" id="mkRedo" aria-label="Ripeti">' + svg('redo') + '</button>' +
      '<button type="button" class="primary mk-save" id="mkSave">Salva</button></div>' +
      '<div class="mk-tools"><button type="button" class="mk-ic" id="mkAdjust" aria-pressed="false" aria-label="Ritocca i punti del viso" title="Ritocca i punti">' + svg('adjust') + '</button>' +
      '<button type="button" class="mk-ic" id="mkHelp" aria-label="Aiuto" title="Aiuto">' + svg('help') + '</button><button type="button" class="mk-ic" id="mkNotes" aria-label="Riepilogo del look" title="Riepilogo">' + svg('notes') + '</button>' +
      '<button type="button" class="mk-ic" id="mkSplitBtn" aria-pressed="false" aria-label="Confronto diviso" title="Confronto diviso">' + svg('split') + '</button>' +
      '<button type="button" class="mk-ic" id="mkFav" aria-pressed="false" aria-label="Salva tra i preferiti" title="Salva il look">' + svg('heart') + '</button></div>' +
      '<div class="mk-stage" id="mkStage"><canvas id="mkCanvas" aria-label="Foto con il trucco applicato"></canvas><canvas id="mkOrigOverlay" aria-hidden="true"></canvas>' +
      '<div class="mk-split" id="mkSplit" hidden><span></span></div><div class="mk-handles" id="mkHandles" hidden></div>' +
      '<button type="button" class="mk-before" id="mkBeforeBtn" aria-label="Prima: tocca per vedere l\u2019originale, tieni premuto per confrontare"><canvas id="mkBefore" width="120" height="120"></canvas><span>Prima</span></button>' +
      '<div class="mk-vs" id="mkVs" role="slider" tabindex="0" aria-orientation="vertical" aria-valuemin="0" aria-valuemax="100" aria-valuenow="50" aria-label="Intensità"><div class="mk-vs-track"><div class="mk-vs-fill"></div><div class="mk-vs-knob"><b id="mkVsVal">50</b></div></div></div></div>' +
      '<p class="mk-status" id="mkStatus" role="status" aria-live="polite"></p><div class="mk-controls" id="mkControls"></div>' +
      '<div class="mk-catwrap"><button type="button" class="mk-collapse" id="mkCollapse" aria-label="Chiudi o apri il pannello" aria-expanded="true">' + svg('chev', 18) + '</button><nav class="mk-catbar" id="mkCatbar" aria-label="Categorie"></nav></div>' +
      '<div class="mk-sheet" id="mkSheet" hidden></div>' +
      '<details class="mk-analysis" id="mkAnalysis"><summary>Analisi del viso: luce, sottotono, morfologia</summary><div id="mkAnalysisBody"></div></details></div>';
    const adviser = panel.querySelector('.makeup-adviser, .makeup-match-card, #makeupEvent') ;
    const anchor = adviser ? (adviser.closest('.card') || adviser) : null;
    if (anchor) anchor.insertAdjacentElement('afterend', sec); else panel.appendChild(sec);
    // lo specchio live resta disponibile, in coda e ripiegato
    const consent = $('makeupConsent');
    if (consent) { const liveCard = consent.closest('.card'); if (liveCard && !liveCard.closest('details.mk-live-wrap')) { const d = el('details', 'mk-live-wrap'); d.appendChild(el('summary', '', 'Specchio live (sperimentale)')); liveCard.replaceWith(d); d.appendChild(liveCard); } }
    wire();
    buildCatbar();
  }
  function status(msg) { const a = $('mkStatus'), b = $('mkEmptyStatus'); if (a) a.textContent = msg || ''; if (b) b.textContent = msg || ''; }
  function toast(m) { if (window.stylistaToast) return window.stylistaToast(m); let t = $('mkToast'); if (!t) { t = el('div', 'shopping-toast'); t.id = 'mkToast'; t.setAttribute('role', 'status'); document.body.appendChild(t); } t.textContent = m; t.classList.add('show'); clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('show'), 2800); }

  /* ---------- Caricamento foto ---------- */
  async function fileToCanvas(file, maxSide) {
    let bmp = null;
    try { bmp = await createImageBitmap(file, { imageOrientation: 'from-image' }); } catch (e) { try { bmp = await createImageBitmap(file); } catch (e2) { bmp = null; } }
    let w, h, drawable;
    if (bmp) { w = bmp.width; h = bmp.height; drawable = bmp; }
    else { const url = URL.createObjectURL(file), img = new Image(); img.src = url; await img.decode(); w = img.naturalWidth; h = img.naturalHeight; drawable = img; setTimeout(() => URL.revokeObjectURL(url), 8000); }
    const k = Math.min(1, maxSide / Math.max(w, h)), c = document.createElement('canvas'); c.width = Math.round(w * k); c.height = Math.round(h * k);
    c.getContext('2d').drawImage(drawable, 0, 0, c.width, c.height); if (bmp && bmp.close) bmp.close(); return c;
  }
  const scaledCopy = (c, k) => { const o = document.createElement('canvas'); o.width = Math.max(1, Math.round(c.width * k)); o.height = Math.max(1, Math.round(c.height * k)); o.getContext('2d').drawImage(c, 0, 0, o.width, o.height); return o; };
  const MAX_BIG = (navigator.deviceMemory && navigator.deviceMemory <= 2) ? 1600 : 2400, MAX_DET = 1280;
  // Se il viso occupa poco spazio, ritaglio attorno al viso dalla copia ad alta risoluzione (più dettaglio per il trucco)
  function cropAroundFace(big, pts) {
    const fw = U.dist(pts[234], pts[454]), fh = U.dist(pts[10], pts[152]);
    if (fw / big.width >= 0.36) return null;
    const cx = (pts[10].x + pts[152].x + pts[234].x + pts[454].x) / 4, cy = (pts[10].y + pts[152].y + pts[234].y + pts[454].y) / 4;
    const side = Math.min(Math.max(fw * 2.5, fh * 2.1), Math.min(big.width, big.height));
    const x0 = clamp(cx - side / 2, 0, big.width - side), y0 = clamp(cy - side / 2, 0, big.height - side);
    const up = Math.min(4, Math.max(1, 720 / side)); // crop piccolo: lo porto ad almeno ~720 px per lavorare con più precisione
    const c = document.createElement('canvas'); c.width = Math.round(side * up); c.height = Math.round(side * up);
    const cx2 = c.getContext('2d'); cx2.imageSmoothingEnabled = true; cx2.imageSmoothingQuality = 'high'; cx2.drawImage(big, x0, y0, side, side, 0, 0, c.width, c.height);
    return { canvas: c, pts: pts.map(p => ({ x: (p.x - x0) * up, y: (p.y - y0) * up })) };
  }
  async function openPhoto(file) {
    if (!file) return;
    try {
      status('Carico la foto…');
      const big = await fileToCanvas(file, MAX_BIG);
      status('Cerco il viso…');
      const detCanvas = Math.max(big.width, big.height) > MAX_DET ? scaledCopy(big, MAX_DET / Math.max(big.width, big.height)) : big;
      const det = await E.detect(detCanvas, status);
      let canvas = big, pts = E.toPixels(det.landmarks, big.width, big.height), cropped = false;
      const cr = cropAroundFace(big, pts); if (cr) { canvas = cr.canvas; pts = cr.pts; cropped = true; }
      const longSide = Math.max(canvas.width, canvas.height);
      if (longSide > MAX_FULL) { const k = MAX_FULL / longSide; canvas = scaledCopy(canvas, k); pts = pts.map(p => ({ x: p.x * k, y: p.y * k })); }
      const an = E.analyze(canvas, pts);
      Object.assign(S, { src: canvas, pts, an, engine: det.engine, W: canvas.width, H: canvas.height, k: Math.min(1, MAX_PREV / Math.max(canvas.width, canvas.height)), adjust: {}, undo: [], redo: [], showOrig: false, hold: false, split: false, adjusting: false, ref: null });
      S.prev = scaledCopy(canvas, S.k); S.ptsP = pts.map(p => ({ x: p.x * S.k, y: p.y * S.k }));
      S.look = E.defaultLook(); S.strength = 1;
      if (S.pendingLook) { applyPending(); }
      $('mkEmpty').hidden = true; $('mkEditor').hidden = false; $('mkBeforeBtn').classList.remove('on');
      layoutStage(); drawBefore(); renderOrigOverlay(); renderAnalysis(); renderControls(); refreshTop(); renderPreview(); schedule();
      status('Viso rilevato (' + det.engine + ')' + (cropped ? ', foto inquadrata sul viso per più dettaglio' : '') + '. Scegli un look o personalizza.');
    } catch (e) {
      console.warn('Trucco su foto', e);
      const m = e && /Nessun viso/.test(e.message) ? 'Non trovo un viso nella foto: usa un selfie frontale, ben illuminato e senza il viso troppo coperto.' : 'Impossibile analizzare la foto' + (e && e.details ? ' (' + e.details + ')' : '') + '. Controlla la connessione per il primo avvio e riprova.';
      status(m);
    }
  }

  /* ---------- Rendering ---------- */
  let raf = 0, idleT = 0;
  function schedule() { if (!S.src) return; if (raf) return; raf = requestAnimationFrame(() => { raf = 0; renderPreview(); clearTimeout(idleT); idleT = setTimeout(renderFull, 380); }); }
  function paintTo(c, srcCanvas, pts) {
    const W = srcCanvas.width, H = srcCanvas.height; if (c.width !== W || c.height !== H) { c.width = W; c.height = H; }
    if (S.showOrig || S.hold) { const x = c.getContext('2d'); x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1; x.drawImage(srcCanvas, 0, 0); }
    else E.render(c, srcCanvas, pts, scaledLook(), S.an, { adjust: S.adjust, adapt: adaptNow() });
    // Roadmap: simulazione tinta capelli (zona superiore stimata dai landmark)
    try { applyHairTint(c, pts, W, H); } catch (e) {}
  }
  function applyHairTint(c, pts, W, H) {
    const Hstate = S.hair;
    if (!Hstate || !Hstate.color || !pts || !pts[10]) return;
    if (Hstate.mode !== 'tinta' && !Hstate.selectedId) return;
    const x = c.getContext('2d');
    // Landmarks: 10 forehead top, 127/356 temples, 234/454 cheeks, 21/251 near hairline sides, 54/284 upper forehead
    const top = pts[10];
    const Ltemple = pts[127] || pts[234] || top;
    const Rtemple = pts[356] || pts[454] || top;
    const Lcheek = pts[234] || Ltemple;
    const Rcheek = pts[454] || Rtemple;
    const Lhair = pts[21] || pts[54] || Ltemple;
    const Rhair = pts[251] || pts[284] || Rtemple;
    const faceW = Math.hypot((Rcheek.x - Lcheek.x), (Rcheek.y - Lcheek.y)) || W * 0.4;
    // Wider and taller coverage for real hair volume (not just forehead halo)
    const rx = faceW * 0.95;
    const ry = faceW * 0.95;
    const cx = (Ltemple.x + Rtemple.x) / 2;
    const cy = top.y - faceW * 0.28;
    const amt = clamp((Hstate.amt || 55) / 100, 0.12, 0.95);
    const [r, g, b] = (function(h){ h=String(h||'#4a2f20').replace('#',''); if(h.length===3)h=h.split('').map(ch=>ch+ch).join(''); const n=parseInt(h,16); return [(n>>16)&255,(n>>8)&255,n&255]; })(Hstate.color);

    // Build soft hair mask: main scalp + side wings + top crown
    x.save();
    // 1) Strong color blend on scalp/hair volume
    x.globalCompositeOperation = 'color';
    x.globalAlpha = amt * 0.92;
    let grd = x.createRadialGradient(cx, cy, rx * 0.08, cx, cy, rx * 1.05);
    grd.addColorStop(0, 'rgba(' + r + ',' + g + ',' + b + ',1)');
    grd.addColorStop(0.45, 'rgba(' + r + ',' + g + ',' + b + ',0.92)');
    grd.addColorStop(0.78, 'rgba(' + r + ',' + g + ',' + b + ',0.55)');
    grd.addColorStop(1, 'rgba(' + r + ',' + g + ',' + b + ',0)');
    x.fillStyle = grd;
    x.beginPath();
    x.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
    x.fill();

    // 2) Side locks / temples extension (left + right)
    const sideRy = faceW * 0.55;
    const sideCy = top.y + faceW * 0.12;
    x.globalAlpha = amt * 0.75;
    // left
    let gL = x.createRadialGradient(Lhair.x - faceW * 0.08, sideCy, 2, Lhair.x - faceW * 0.05, sideCy, faceW * 0.42);
    gL.addColorStop(0, 'rgba(' + r + ',' + g + ',' + b + ',0.95)');
    gL.addColorStop(0.7, 'rgba(' + r + ',' + g + ',' + b + ',0.4)');
    gL.addColorStop(1, 'rgba(' + r + ',' + g + ',' + b + ',0)');
    x.fillStyle = gL;
    x.beginPath();
    x.ellipse(Lhair.x - faceW * 0.05, sideCy, faceW * 0.38, sideRy, -0.25, 0, Math.PI * 2);
    x.fill();
    // right
    let gR = x.createRadialGradient(Rhair.x + faceW * 0.08, sideCy, 2, Rhair.x + faceW * 0.05, sideCy, faceW * 0.42);
    gR.addColorStop(0, 'rgba(' + r + ',' + g + ',' + b + ',0.95)');
    gR.addColorStop(0.7, 'rgba(' + r + ',' + g + ',' + b + ',0.4)');
    gR.addColorStop(1, 'rgba(' + r + ',' + g + ',' + b + ',0)');
    x.fillStyle = gR;
    x.beginPath();
    x.ellipse(Rhair.x + faceW * 0.05, sideCy, faceW * 0.38, sideRy, 0.25, 0, Math.PI * 2);
    x.fill();

    // 3) Soft multiply for natural depth and saturation (avoids flat halo)
    x.globalCompositeOperation = 'multiply';
    x.globalAlpha = amt * 0.32;
    x.fillStyle = grd;
    x.beginPath();
    x.ellipse(cx, cy, rx * 0.92, ry * 0.88, 0, 0, Math.PI * 2);
    x.fill();

    // 4) Soft light for shine on mid-tones (professional look)
    x.globalCompositeOperation = 'soft-light';
    x.globalAlpha = amt * 0.28;
    const shine = x.createRadialGradient(cx, cy - ry * 0.15, 2, cx, cy - ry * 0.1, rx * 0.55);
    shine.addColorStop(0, 'rgba(' + Math.min(255, r + 40) + ',' + Math.min(255, g + 30) + ',' + Math.min(255, b + 20) + ',0.7)');
    shine.addColorStop(1, 'rgba(' + r + ',' + g + ',' + b + ',0)');
    x.fillStyle = shine;
    x.beginPath();
    x.ellipse(cx, cy - ry * 0.12, rx * 0.55, ry * 0.4, 0, 0, Math.PI * 2);
    x.fill();
    x.restore();
  }
  function renderPreview() { if (!S.src) return; const c = $('mkCanvas'); paintTo(c, S.prev, S.ptsP); S.q = 'prev'; if (S.adjusting) placeHandles(); }
  function renderFull() { if (!S.src || S.busy || pendingSnap) return; const c = $('mkCanvas'); paintTo(c, S.src, S.pts); S.q = 'full'; }
  function layoutStage() {
    const st = $('mkStage'), r = S.W / S.H; st.style.aspectRatio = S.W + ' / ' + S.H; st.style.width = 'min(100%, ' + (70 * r).toFixed(1) + 'vh)';
    $('mkCanvas').width = S.prev.width; $('mkCanvas').height = S.prev.height;
  }
  function drawBefore() {
    const c = $('mkBefore'), x = c.getContext('2d'), p = S.pts, xs = [p[234].x, p[454].x], ys = [p[10].y, p[152].y];
    const cx = (xs[0] + xs[1]) / 2, cy = (ys[0] + ys[1]) / 2, sz = Math.max(Math.abs(xs[1] - xs[0]), Math.abs(ys[1] - ys[0])) * 1.25;
    x.clearRect(0, 0, 120, 120); x.drawImage(S.src, cx - sz / 2, cy - sz / 2, sz, sz, 0, 0, 120, 120);
  }
  function renderOrigOverlay() { const c = $('mkOrigOverlay'); c.width = S.prev.width; c.height = S.prev.height; c.getContext('2d').drawImage(S.prev, 0, 0); applySplit(); }
  function applySplit() {
    const c = $('mkOrigOverlay'), sp = $('mkSplit'); c.hidden = !S.split; sp.hidden = !S.split;
    if (S.split) { c.style.clipPath = 'inset(0 ' + ((1 - S.splitPos) * 100).toFixed(1) + '% 0 0)'; sp.style.left = (S.splitPos * 100).toFixed(1) + '%'; }
    $('mkSplitBtn').setAttribute('aria-pressed', S.split ? 'true' : 'false');
  }

  /* ---------- Barra superiore ---------- */
  function refreshTop() {
    if (!$('mkUndo')) return;
    $('mkUndo').disabled = !S.undo.length; $('mkRedo').disabled = !S.redo.length;
    const saved = loadSaved().some(x => JSON.stringify(x.look) === JSON.stringify(S.look) && x.strength === S.strength);
    $('mkFav').setAttribute('aria-pressed', saved ? 'true' : 'false'); $('mkAdjust').setAttribute('aria-pressed', S.adjusting ? 'true' : 'false');
  }
  function doUndo() { if (!S.undo.length) return; S.redo.push(snap()); restore(S.undo.pop()); renderControls(); schedule(); refreshTop(); }
  function doRedo() { if (!S.redo.length) return; S.undo.push(snap()); restore(S.redo.pop()); renderControls(); schedule(); refreshTop(); }
  function exportPNG() {
    if (!S.src) return; status('Preparo l\u2019immagine ad alta definizione…');
    setTimeout(() => {
      const c = document.createElement('canvas'); c.width = S.W; c.height = S.H; E.render(c, S.src, S.pts, scaledLook(), S.an, { adjust: S.adjust, adapt: adaptNow() });
      c.toBlob(blob => { if (!blob) { status('Esportazione non riuscita.'); return; } const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'stylista-trucco.png'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); status('Immagine salvata (' + S.W + '×' + S.H + ' px, PNG senza perdita).'); }, 'image/png');
    }, 30);
  }
  function loadSaved() { try { const v = JSON.parse(localStorage.getItem(LS_LOOKS) || '[]'); return Array.isArray(v) ? v : []; } catch (e) { return []; } }
  function storeSaved(a) { try { localStorage.setItem(LS_LOOKS, JSON.stringify(a.slice(0, 12))); } catch (e) { toast('Spazio del browser pieno: impossibile salvare il look.'); } }
  function toggleFav() {
    const list = loadSaved(), i = list.findIndex(x => JSON.stringify(x.look) === JSON.stringify(S.look) && x.strength === S.strength);
    if (i >= 0) { list.splice(i, 1); storeSaved(list); toast('Look rimosso dai preferiti.'); }
    else { list.unshift({ id: 'l' + Date.now().toString(36), name: 'Look ' + (list.length + 1), look: U.clone(S.look), strength: S.strength, date: new Date().toISOString() }); storeSaved(list); toast('Look salvato nei preferiti.'); }
    refreshTop(); if (S.cat === 'look') renderControls();
  }

  /* ---------- Cursore verticale di intensità ---------- */
  const hasSlider = () => !['transfer', 'hair'].includes(S.cat);
  function getVal() {
    if (S.cat === 'look') return clamp(S.strength / 1.5 * 100, 0, 100);
    if (S.cat === 'paint') return clamp((S.brush.alpha == null ? 0.9 : S.brush.alpha) * 100, 5, 100);
    const o = S.look[S.cat]; return o ? o.amt : 0;
  }
  function setVal(v) {
    v = clamp(Math.round(v), 0, 100);
    if (S.cat === 'look') S.strength = +(v / 100 * 1.5).toFixed(2);
    else if (S.cat === 'paint') S.brush.alpha = Math.max(0.05, v / 100);
    else if (S.look[S.cat]) S.look[S.cat].amt = v;
  }
  function paintSlider() {
    const vs = $('mkVs'); vs.hidden = !hasSlider(); if (vs.hidden) return;
    const v = getVal(); vs.setAttribute('aria-valuenow', Math.round(v)); vs.querySelector('.mk-vs-fill').style.height = v + '%'; vs.querySelector('.mk-vs-knob').style.bottom = v + '%';
    $('mkVsVal').textContent = S.cat === 'look' ? Math.round(S.strength * 100) + '%' : Math.round(v);
  }
  function wireSlider() {
    const vs = $('mkVs'); let active = false;
    const fromEvent = ev => { const r = vs.querySelector('.mk-vs-track').getBoundingClientRect(); return clamp(100 * (1 - (ev.clientY - r.top) / r.height), 0, 100); };
    vs.addEventListener('pointerdown', ev => { active = true; vs.setPointerCapture(ev.pointerId); beginDrag(); setVal(fromEvent(ev)); paintSlider(); schedule(); ev.preventDefault(); });
    vs.addEventListener('pointermove', ev => { if (!active) return; setVal(fromEvent(ev)); paintSlider(); schedule(); });
    const end = () => { if (!active) return; active = false; endDrag(); };
    vs.addEventListener('pointerup', end); vs.addEventListener('pointercancel', end);
    vs.addEventListener('keydown', ev => { const d = ev.key === 'ArrowUp' || ev.key === 'ArrowRight' ? 5 : ev.key === 'ArrowDown' || ev.key === 'ArrowLeft' ? -5 : 0; if (!d) return; ev.preventDefault(); change(() => setVal(getVal() + d)); paintSlider(); });
  }

  /* ---------- Barra categorie e pannello contestuale ---------- */
  function buildCatbar() {
    const bar = $('mkCatbar'); bar.innerHTML = '';
    CATS.forEach(c => { const b = el('button', 'mk-cat', svg(c.id === 'paint' ? 'paint' : c.id, 22) + '<span>' + c.name + '</span>'); b.type = 'button'; b.dataset.cat = c.id; b.setAttribute('aria-pressed', 'false'); b.addEventListener('click', () => selectCat(c.id)); bar.appendChild(b); });
    paintCatbar();
  }
  function paintCatbar() {
    const bar = $('mkCatbar');
    const left = bar ? bar.scrollLeft : 0;
    document.querySelectorAll('#mkCatbar .mk-cat').forEach(b => {
      const on = b.dataset.cat === S.cat;
      b.classList.toggle('on', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    if (bar) bar.scrollLeft = left; // preserve scroll position (anti-reset bug)
  }
  function selectCat(id) {
    // Roadmap Fase 3: preserva categoria, sotto-scheda e posizione scroll del carosello
    const bar = $('mkCatbar');
    if (bar) S._catScroll = bar.scrollLeft;
    S.cat = id; S.adjusting = false;
    $('mkStage').classList.toggle('painting', id === 'paint');
    S.collapsed = false;
    paintCatbar();
    renderControls();
    paintSlider();
    $('mkHandles').hidden = true;
    refreshTop();
    // Restore horizontal scroll and center active category without resetting to first item
    requestAnimationFrame(() => {
      const on = $('mkCatbar') && $('mkCatbar').querySelector('.mk-cat.on');
      if (on && on.scrollIntoView) on.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' });
      else if (bar && typeof S._catScroll === 'number') bar.scrollLeft = S._catScroll;
    });
  }

  function swatch(hex, name, on, fn, fin) {
    const b = el('button', 'mk-sw' + (on ? ' on' : '')); b.type = 'button'; b.style.setProperty('--c', hex); b.dataset.fin = fin || ''; b.title = name; b.setAttribute('aria-label', name + (on ? ' (selezionato)' : '')); b.addEventListener('click', fn); return b;
  }
  const row = (cls, ...kids) => { const r = el('div', cls); kids.forEach(k => k && r.appendChild(k)); return r; };
  function pills(items, current, fn, cls) { const r = el('div', cls || 'mk-pills'); items.forEach(([id, label]) => { const b = el('button', 'mk-pill' + (id === current ? ' on' : ''), esc(label)); b.type = 'button'; b.setAttribute('aria-pressed', id === current ? 'true' : 'false'); b.addEventListener('click', () => fn(id)); r.appendChild(b); }); return r; }
  const ensureAmt = key => { if (S.look[key] && S.look[key].amt === 0) S.look[key].amt = DEFAULT_AMT[key] || 40; };

  function saveControlScrolls() {
    const out = {};
    document.querySelectorAll('#mkControls .mk-looks, #mkControls .mk-sw-row, #mkControls .mk-hair-presets, #mkControls .mk-pills').forEach((el, i) => {
      if (el.scrollWidth > el.clientWidth + 4) out[i + ':' + (el.className || '')] = el.scrollLeft;
    });
    S._ctlScroll = out;
  }
  function restoreControlScrolls() {
    const saved = S._ctlScroll || {};
    requestAnimationFrame(() => {
      document.querySelectorAll('#mkControls .mk-looks, #mkControls .mk-sw-row, #mkControls .mk-hair-presets, #mkControls .mk-pills').forEach((el, i) => {
        const key = i + ':' + (el.className || '');
        if (typeof saved[key] === 'number') el.scrollLeft = saved[key];
        // Also center the selected item if present
        const on = el.querySelector('.on, .mk-look.on, .mk-sw.on, .mk-pill.on');
        if (on && on.scrollIntoView && el.scrollWidth > el.clientWidth + 4) {
          try { on.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'instant' }); } catch (e) {}
        }
      });
    });
  }
  function renderControls() {
    saveControlScrolls();
    const box = $('mkControls'); if (!box) return; box.innerHTML = ''; box.hidden = S.collapsed;
    paintSlider();
    if (S.adjusting) { renderAdjust(box); restoreControlScrolls(); return; }
    const cat = S.cat, L = S.look[cat];
    if (cat === 'look') { renderLooks(box); restoreControlScrolls(); return; }
    if (cat === 'transfer') { renderTransfer(box); restoreControlScrolls(); return; }
    if (cat === 'paint') { renderPaint(box); restoreControlScrolls(); return; }
    if (cat === 'hair') { renderHair(box); restoreControlScrolls(); return; }
    const title = CATS.find(c => c.id === cat).name;
    box.appendChild(row('mk-ctl-head', el('b', '', esc(title)), el('span', 'sub', esc(HINT[cat] || ''))));
    // Stili matita (modello) e ciglia — selezione persistente
    if (cat === 'liner' && E.LINER_STYLES) {
      const styles = Object.keys(E.LINER_STYLES).map(k => [k, E.LINER_STYLES[k].name]);
      if (!L.style) L.style = 'classic';
      box.appendChild(pills(styles, L.style, id => { change(() => { L.style = id; ensureAmt('liner'); }); renderControls(); }, 'mk-pills mk-styles'));
      box.appendChild(el('p', 'sub', 'Modello: ' + (E.LINER_STYLES[L.style] || {}).name));
    }
    if (cat === 'lashes' && E.LASH_STYLES) {
      const styles = Object.keys(E.LASH_STYLES).map(k => [k, E.LASH_STYLES[k].name]);
      if (!L.style) L.style = 'natural';
      box.appendChild(pills(styles, L.style, id => { change(() => { L.style = id; ensureAmt('lashes'); }); renderControls(); }, 'mk-pills mk-styles'));
      box.appendChild(el('p', 'sub', 'Stile ciglia: ' + (E.LASH_STYLES[L.style] || {}).name));
    }
    if (cat === 'lips' || cat === 'shadow') {
      box.appendChild(pills(Object.keys(E.FINISH).map(k => [k, E.FINISH[k].name]), L.finish, id => { change(() => { L.finish = id; ensureAmt(cat); }); renderControls(); }, 'mk-pills mk-finish'));
      box.appendChild(pills([['solid', 'Un colore'], ['two', '2 colori'], ['gradient', 'Sfumatura']], L.mode, id => { change(() => { L.mode = id; ensureAmt(cat); }); renderControls(); }, 'mk-pills mk-modes'));
      const mk = (key, label) => { const r = el('div', 'mk-sw-row'); r.appendChild(el('span', 'mk-sw-label', label)); E.SW[cat].forEach(([n, h]) => r.appendChild(swatch(h, n, L[key].toLowerCase() === h, () => { change(() => { L[key] = h; ensureAmt(cat); }); renderControls(); }, L.finish))); return r; };
      box.appendChild(mk('color', L.mode === 'solid' ? 'Colore' : 'Colore 1'));
      if (L.mode !== 'solid') box.appendChild(mk('color2', 'Colore 2'));
      restoreControlScrolls();
      return;
    }
    if (cat === 'base') {
      const r = el('div', 'mk-sw-row'); r.appendChild(el('span', 'mk-sw-label', 'Tono'));
      E.SW.base.forEach(([k, name]) => r.appendChild(swatch(E.baseTone(S.an.skinRGB, k), name, L.tone === k, () => { change(() => { L.tone = k; ensureAmt('base'); }); renderControls(); }, 'matte'))); box.appendChild(r); restoreControlScrolls(); return;
    }
    if (SWKEY[cat]) {
      const r = el('div', 'mk-sw-row'); r.appendChild(el('span', 'mk-sw-label', 'Colore'));
      E.SW[SWKEY[cat]].forEach(([n, h]) => r.appendChild(swatch(h, n, (L.color || '').toLowerCase() === h, () => { change(() => { L.color = h; ensureAmt(cat); }); renderControls(); }, 'satin'))); box.appendChild(r); restoreControlScrolls(); return;
    }
    const b = el('button', 'secondary mk-small', L && L.amt ? 'Azzera ' + title.toLowerCase() : 'Applica ' + title.toLowerCase()); b.type = 'button';
    b.addEventListener('click', () => { change(() => { L.amt = L.amt ? 0 : DEFAULT_AMT[cat] || 40; }); renderControls(); }); box.appendChild(b);
    restoreControlScrolls();
  }

  /* --- LOOK --- */
  function lookDots(l) { return [l.lips.color, l.shadow.color, l.blush.color].map(c => '<i style="background:' + c + '"></i>').join(''); }
  function applyLook(look, strength) { change(() => { S.look = U.clone(look); S.look.paint = S.look.paint || { strokes: [] }; S.look.paint.strokes = (S.look.paint.strokes || []); if (strength != null) S.strength = strength; }); renderControls(); }
  function currentCode() {
    const D = window.StylistaDressCode; const txt = ($('makeupEvent') && $('makeupEvent').value) || '';
    const det = D ? D.detect(txt || 'smart casual') : { id: 'smart_casual', flags: {} };
    return { codeId: det.id, evening: !!(det.flags && det.flags.evening), label: det.label || '' };
  }
  function seasonNow() { const D = window.StylistaDressCode; let s = null; try { s = D && typeof state !== 'undefined' && state.profile ? D.seasonOf(state.profile) : null; } catch (e) { s = null; } return s || (S.an && S.an.season) || 'autunno'; }

  /* --- STILE CAPELLI (Roadmap Fase 3 §15) --- */
  const HAIR_TABS = [
    { id: 'nuovo', label: 'Nuovo' },
    { id: 'caldo', label: 'CALDO' },
    { id: 'stili', label: 'Stili' },
    { id: 'bang', label: 'Bang' },
    { id: 'ondulati', label: 'Ondulati' },
    { id: 'volume', label: 'Volume' }
  ];
  const HAIR_PRESETS = {
    nuovo: [
      { id: 'n1', name: 'Lob Moderno Mosso', desc: 'Sulle spalle, soft wave', color: '#5c3a24' },
      { id: 'n2', name: 'Caschetto Corto', desc: 'Linea netta al mento', color: '#3b2418' },
      { id: 'n3', name: 'Lunghi e Dritti', desc: 'Stick-straight lucido', color: '#5c3a24' },
      { id: 'n4', name: 'Bob viola nebbia', desc: 'Bob con tinta creativa', color: '#5a3a6a' },
      { id: 'n5', name: 'Biondi lunghi mossi', desc: 'Lunghezza e movimento', color: '#d4b06a' },
      { id: 'n6', name: 'Chignon alto', desc: 'Raccolto elegante', color: '#3b2418' },
      { id: 'n7', name: 'Scuri a Strati a C', desc: 'Layers a C', color: '#1a1210' },
      { id: 'n8', name: 'Balayage miele', desc: 'Riflessi caldi', color: '#b08950' },
      { id: 'n9', name: 'Shag moderno', desc: 'Strati mossi leggeri', color: '#5c3a24' },
      { id: 'n10', name: 'Wolf cut', desc: 'Mullet contemporaneo', color: '#3b2418' },
      { id: 'n11', name: 'Curtain long', desc: 'Lunghi con tendina', color: '#8a5a34' },
      { id: 'n12', name: 'Platino ice', desc: 'Biondo ghiaccio', color: '#dfe4e8' }
    ],
    caldo: [
      { id: 'c1', name: 'Castano dorato', desc: 'Riflessi caldi', color: '#9a6a38' },
      { id: 'c2', name: 'Rame soft', desc: 'Rosso naturale', color: '#a84a28' },
      { id: 'c3', name: 'Caramello', desc: 'Balayage caldo', color: '#b07840' },
      { id: 'c4', name: 'Miele', desc: 'Biondo caldo luminoso', color: '#d4b06a' },
      { id: 'c5', name: 'Cioccolato', desc: 'Castano intenso', color: '#3b2418' },
      { id: 'c6', name: 'Ramato intenso', desc: 'Rame acceso', color: '#c45a30' },
      { id: 'c7', name: 'Mogano caldo', desc: 'Rosso-marrone ricco', color: '#6a2a22' },
      { id: 'c8', name: 'Biondo champagne', desc: 'Luminoso e caldo', color: '#e6d4b8' },
      { id: 'c9', name: 'Espresso dorato', desc: 'Scuro con riflessi', color: '#2e1c14' },
      { id: 'c10', name: 'Rame rame', desc: 'Copper brillante', color: '#b03a20' }
    ],
    stili: [
      { id: 's1', name: 'Raccolto alto', desc: 'Coda o bun alto', color: null },
      { id: 's2', name: 'Onde morbide', desc: 'Beach waves', color: null },
      { id: 's3', name: 'Liscio setoso', desc: 'Stick-straight', color: null },
      { id: 's4', name: 'Treccia laterale', desc: 'Romantica', color: null },
      { id: 's5', name: 'Mezzo raccolto', desc: 'Soft half-up', color: null },
      { id: 's6', name: 'Pixie strutturato', desc: 'Corto definito', color: null },
      { id: 's7', name: 'Chignon basso', desc: 'Elegante e soft', color: null },
      { id: 's8', name: 'Coda bassa', desc: 'Sleek ponytail', color: null },
      { id: 's9', name: 'Treccia a corona', desc: 'Halo braid', color: null },
      { id: 's10', name: 'Space buns', desc: 'Due bun laterali', color: null },
      { id: 's11', name: 'Messy bun', desc: 'Raccolto disordinato', color: null },
      { id: 's12', name: 'Wet look', desc: 'Bagnato lucido', color: null }
    ],
    bang: [
      { id: 'b1', name: 'Frangia dritta', desc: 'Curtain-free', color: null },
      { id: 'b2', name: 'Curtain bangs', desc: 'A tendina', color: null },
      { id: 'b3', name: 'Frangia a spazzola', desc: 'Voluminosa', color: null },
      { id: 'b4', name: 'Baby bangs', desc: 'Molto corta', color: null },
      { id: 'b5', name: 'Frangia laterale', desc: 'Side-swept', color: null },
      { id: 'b6', name: 'Wispy bangs', desc: 'Sottili e soft', color: null },
      { id: 'b7', name: 'Frangia a tendina lunga', desc: 'Face-framing', color: null },
      { id: 'b8', name: 'Micro bangs', desc: 'Ultra corta', color: null }
    ],
    ondulati: [
      { id: 'o1', name: 'Onde da spiaggia', desc: 'Beach waves naturali', color: null },
      { id: 'o2', name: 'Onde hollywood', desc: 'Vintage glamour', color: null },
      { id: 'o3', name: 'Ricci definiti', desc: 'Curl pattern chiaro', color: null },
      { id: 'o4', name: 'Onde a S', desc: 'Soft S-waves', color: null },
      { id: 'o5', name: 'Bouclé soft', desc: 'Ricci morbidi', color: null },
      { id: 'o6', name: 'Onde bagnate', desc: 'Wet waves', color: null },
      { id: 'o7', name: 'Loose curls', desc: 'Ricci larghi', color: null },
      { id: 'o8', name: 'Spiral curls', desc: 'Ricci a spirale', color: null }
    ],
    volume: [
      { id: 'v1', name: 'Volume root', desc: 'Radici sollevate', color: null },
      { id: 'v2', name: 'Blowout', desc: 'Asciugatura volumizzante', color: null },
      { id: 'v3', name: 'Big curls', desc: 'Ricci voluminosi', color: null },
      { id: 'v4', name: 'Teased crown', desc: 'Chignon con volume', color: null },
      { id: 'v5', name: 'Layered volume', desc: 'Strati volumizzanti', color: null },
      { id: 'v6', name: 'Farrah waves', desc: 'Onde anni 70', color: null },
      { id: 'v7', name: 'Body wave', desc: 'Onda corpo', color: null },
      { id: 'v8', name: 'Volume laterale', desc: 'Side volume', color: null }
    ]
  };
  const HAIR_COLORS = [
    // Naturali scuri e castani
    ['Nero intenso', '#1a1210'], ['Nero soft', '#2a1e1a'], ['Castano espresso', '#2e1c14'],
    ['Castano scuro', '#3b2418'], ['Castano medio', '#5c3a24'], ['Castano chiaro', '#8a5a34'],
    ['Castano dorato', '#9a6a38'], ['Castano cenere', '#6b5344'], ['Castano cioccolato', '#4a2e20'],
    // Biondi
    ['Caramello', '#b07840'], ['Biondo scuro', '#b08950'], ['Biondo miele', '#d4b06a'],
    ['Biondo dorato', '#e0c070'], ['Biondo sabbia', '#c9b07a'], ['Biondo platino', '#e8d9b5'],
    ['Biondo cenere', '#c8c0b0'], ['Biondo ghiaccio', '#dfe4e8'], ['Biondo champagne', '#e6d4b8'],
    // Rame e rossi
    ['Rame soft', '#a84a28'], ['Rame intenso', '#c45a30'], ['Rosso ciliegia', '#7a2a1c'],
    ['Rosso rame', '#b03a20'], ['Mogano', '#6a2a22'], ['Bordeaux hair', '#5a1a28'],
    // Grigi e fashion
    ['Grigio argento', '#7a7a7e'], ['Grigio perla', '#a8a8b0'], ['Grigio fumo', '#5a5a60'],
    ['Rosa soft', '#c9959a'], ['Rosa pastello', '#e0b0b8'], ['Viola nebbia', '#5a3a6a'],
    ['Viola lavanda', '#7a5a8a'], ['Blu petrolio', '#2a4050'], ['Blu elettrico', '#1a3a6a'],
    ['Verde menta', '#4a7a68'], ['Verde smeraldo', '#2a5a48'], ['Balayage miele', '#c9a060'],
    ['Balayage platino', '#ddd5c8'], ['Ombré scuro-biondo', '#8a6a40']
  ];


  /* Applica taglio capelli via Gemini Image (unico modo reale di cambiare taglio/lunghezza) */
  async function applyHaircutViaAI() {
    const H = S.hair || {};
    const preset = (HAIR_PRESETS[H.tab] || []).find(p => p.id === H.selectedId);
    if (!preset && H.mode !== 'tinta') {
      status('Seleziona prima uno stile o una tinta.');
      toast('Scegli uno stile capelli prima di applicare il taglio AI');
      return;
    }
    if (!S.src) {
      status('Carica prima una foto.');
      return;
    }
    // Chiave Gemini da impostazioni (stessa usata dal resto dell'app)
    let key = '';
    try {
      const inp = document.getElementById('apiKeyInput');
      key = (inp && inp.value.trim())
        || (typeof state !== 'undefined' && state.apiKey)
        || localStorage.getItem('wardrobe_mvp_api_key')
        || localStorage.getItem('stylista_api_key')
        || '';
    } catch (e) {}
    if (!key) {
      status('Serve una chiave Gemini nelle Impostazioni per il taglio fotorealistico.');
      toast('Apri Impostazioni e inserisci la chiave Gemini');
      return;
    }
    const allow = document.getElementById('allowAiTransfer');
    if (allow && !allow.checked) {
      status('Autorizza l\'invio alle AI nelle Impostazioni (Controllo dati).');
      toast('Attiva «Consenti invio alle AI» nelle Impostazioni');
      return;
    }
    const colorName = (HAIR_COLORS.find(x => x[1].toLowerCase() === (H.color || '').toLowerCase()) || ['', ''])[0];
    const styleParts = [];
    if (preset) {
      styleParts.push(preset.name);
      if (preset.desc) styleParts.push(preset.desc);
    }
    // Prompt professionale: solo capelli, identità e scene intatte
    let prompt = 'Edit this photo of a real person. Change ONLY the hair. ';
    if (styleParts.length) prompt += 'New hairstyle: ' + styleParts.join(', ') + '. ';
    if (H.mode === 'tinta' && colorName) prompt += 'Hair color: ' + colorName + '. ';
    else if (preset && preset.color) {
      const cn = (HAIR_COLORS.find(x => x[1].toLowerCase() === preset.color.toLowerCase()) || ['', ''])[0];
      if (cn) prompt += 'Hair color: ' + cn + '. ';
    }
    prompt += 'Keep the exact same face, identity, skin tone, eyes, expression, makeup, body, clothing, pose, background and lighting. '
      + 'Natural photorealistic hair, clean hairline, realistic volume and texture. No text, no logos, no extra people, no face morphing. '
      + 'Return one edited photorealistic image.';

    status('Applico il taglio con AI… può richiedere fino a un minuto.');
    toast('Generazione taglio in corso…');
    S.busy = true;
    try {
      const c = document.createElement('canvas');
      const maxSide = 1280;
      const sc = Math.min(1, maxSide / Math.max(S.src.width, S.src.height));
      c.width = Math.round(S.src.width * sc);
      c.height = Math.round(S.src.height * sc);
      c.getContext('2d').drawImage(S.src, 0, 0, c.width, c.height);
      const dataUrl = c.toDataURL('image/jpeg', 0.9);
      const b64 = dataUrl.split(',')[1];

      // Modelli immagine Gemini attuali (dic 2026) + eventuali preferenze salvate
      const preferred = (localStorage.getItem('stylista_tryon_model') || '').trim();
      const modelsToTry = [
        preferred,
        'gemini-3.1-flash-image-preview',
        'gemini-3.1-flash-image',
        'gemini-2.5-flash-image',
        'gemini-3-pro-image-preview',
        'gemini-nano-banana-2.1',
        'gemini-2.0-flash-exp-image-generation'
      ].filter((m, i, a) => m && a.indexOf(m) === i);

      let out = null, lastErr = null, usedModel = '';
      for (const m of modelsToTry) {
        try {
          status('Provo modello ' + m + '…');
          const partsBody = [
            { text: prompt },
            { inlineData: { mimeType: 'image/jpeg', data: b64 } }
          ];
          const body = {
            contents: [{ role: 'user', parts: partsBody }],
            generationConfig: { responseModalities: ['TEXT', 'IMAGE'] }
          };
          const res = await fetch('https://generativelanguage.googleapis.com/v1beta/models/' + encodeURIComponent(m) + ':generateContent', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
            body: JSON.stringify(body)
          });
          const data = await res.json().catch(() => ({}));
          if (!res.ok) {
            const msg = (data.error && data.error.message) || ('HTTP ' + res.status);
            throw new Error(msg);
          }
          const cand = data.candidates && data.candidates[0];
          if (!cand) throw new Error('Nessun candidato restituito');
          if (cand.finishReason && /SAFETY|BLOCK|RECITATION/i.test(String(cand.finishReason))) {
            throw new Error('Risposta bloccata dal filtro sicurezza (' + cand.finishReason + ')');
          }
          const ps = (cand.content && cand.content.parts) || [];
          const im = ps.find(p => p.inlineData || p.inline_data);
          if (im) {
            const v = im.inlineData || im.inline_data;
            out = { mime: v.mimeType || v.mime_type || 'image/png', data: v.data };
            usedModel = m;
            break;
          }
          const txt = ps.map(p => p.text || '').join(' ').trim();
          throw new Error(txt ? txt.slice(0, 180) : 'Nessuna immagine nel risultato');
        } catch (e) {
          lastErr = e;
        }
      }
      if (!out) throw lastErr || new Error('Generazione fallita su tutti i modelli');

      const resultUrl = 'data:' + out.mime + ';base64,' + out.data;
      const blob = await (await fetch(resultUrl)).blob();
      const file = new File([blob], 'haircut.jpg', { type: out.mime || 'image/jpeg' });
      // Mantieni selezione stile/tinta dopo il reload della foto
      const keepHair = JSON.parse(JSON.stringify(H));
      await openPhoto(file);
      if (S.hair) {
        S.hair.selectedId = keepHair.selectedId;
        S.hair.tab = keepHair.tab;
        S.hair.mode = keepHair.mode;
        S.hair.color = keepHair.color;
        S.hair.amt = keepHair.amt;
      }
      status('Taglio applicato: ' + (preset ? preset.name : 'tinta') + (colorName ? ' · ' + colorName : '') + (usedModel ? ' · ' + usedModel : '') + '.');
      toast('Taglio fotorealistico applicato');
      try { renderControls(); } catch (e) {}
    } catch (e) {
      const msg = (e && e.message) ? e.message : 'errore sconosciuto';
      status('Taglio non applicato: ' + msg + '. Verifica chiave Gemini, quota e che il progetto abbia accesso ai modelli immagine.');
      toast('Errore taglio AI — controlla Impostazioni');
    } finally {
      S.busy = false;
    }
  }

  function renderHair(box) {
    const H = S.hair || (S.hair = { mode: 'mine', tab: 'nuovo', selectedId: null, color: '#4a2f20', amt: 60, variant: 0 });
    box.appendChild(row('mk-ctl-head', el('b', '', 'Stile capelli'), el('span', 'sub', esc(HINT.hair || ''))));

    // Switch Mio colore | Tinta
    const modeRow = el('div', 'mk-pills mk-hair-mode');
    [['mine', 'Mio colore'], ['tinta', 'Tinta']].forEach(([id, label]) => {
      const b = el('button', 'mk-pill' + (H.mode === id ? ' on' : ''), label);
      b.type = 'button'; b.setAttribute('aria-pressed', H.mode === id ? 'true' : 'false');
      b.addEventListener('click', () => { H.mode = id; renderControls(); schedule(); });
      modeRow.appendChild(b);
    });
    box.appendChild(modeRow);

    // Tabs
    const tabRow = el('div', 'mk-pills mk-hair-tabs');
    HAIR_TABS.forEach(t => {
      const b = el('button', 'mk-pill' + (H.tab === t.id ? ' on' : ''), t.label);
      b.type = 'button'; b.setAttribute('aria-pressed', H.tab === t.id ? 'true' : 'false');
      b.addEventListener('click', () => { H.tab = t.id; renderControls(); });
      tabRow.appendChild(b);
    });
    box.appendChild(tabRow);

    // Color swatches when Tinta — priorità ai colori della stagione armocromia (filo conduttore)
    if (H.mode === 'tinta') {
      const season = (S.analysis && S.analysis.season) || (window.StylistaDressCode && window.StylistaDressCode.seasonOf && window.StylistaDressCode.seasonOf(S)) || null;
      const seasonList = (season && window.StylistaMakeupEngine && window.StylistaMakeupEngine.seasonHairColors)
        ? window.StylistaMakeupEngine.seasonHairColors(season) : [];
      const r = el('div', 'mk-sw-row');
      r.appendChild(el('span', 'mk-sw-label', season ? ('Tinta · ' + (season.charAt(0).toUpperCase() + season.slice(1))) : 'Tinta'));
      // Prima i colori stagione (consigliati), poi il resto
      const seen = new Set();
      const ordered = [];
      seasonList.forEach(([n, h]) => { const k = h.toLowerCase(); if (!seen.has(k)) { seen.add(k); ordered.push([n + ' ★', h, true]); } });
      HAIR_COLORS.forEach(([n, h]) => { const k = h.toLowerCase(); if (!seen.has(k)) { seen.add(k); ordered.push([n, h, false]); } });
      ordered.forEach(([n, h, recommended]) => {
        const sw = swatch(h, n, (H.color || '').toLowerCase() === h.toLowerCase(), () => {
          H.color = h; H.selectedId = H.selectedId || 'color';
          renderControls(); schedule();
        }, 'matte');
        if (recommended) sw.classList.add('mk-sw-rec');
        r.appendChild(sw);
      });
      box.appendChild(r);
      if (seasonList.length) {
        const tip = el('p', 'mk-hint', '★ = consigliati dalla tua stagione armocromia (' + season + '). Gli altri restano disponibili.');
        box.appendChild(tip);
      }
      // Intensity
      const w = el('label', 'mk-range', '<span>Intensità tinta</span>');
      const i = el('input'); i.type = 'range'; i.min = 10; i.max = 90; i.value = H.amt;
      const v = el('b', '', H.amt + '%');
      i.addEventListener('input', () => { H.amt = +i.value; v.textContent = H.amt + '%'; schedule(); });
      w.appendChild(i); w.appendChild(v); box.appendChild(w);
    }

    // Preset cards for current tab
    const presets = HAIR_PRESETS[H.tab] || [];
    const strip = el('div', 'mk-looks mk-hair-presets');
    presets.forEach(p => {
      const on = H.selectedId === p.id;
      const card = el('button', 'mk-look' + (on ? ' on' : ''));
      card.type = 'button';
      card.setAttribute('aria-pressed', on ? 'true' : 'false');
      card.innerHTML = '<b>' + esc(p.name) + '</b><small>' + esc(p.desc) + '</small>' + (on ? '<span class="mk-hair-check" aria-hidden="true">✓</span>' : '');
      card.addEventListener('click', () => {
        H.selectedId = p.id;
        H.variant = 0;
        if (H.mode !== 'tinta') H.mode = 'tinta';
        // Se lo stile ha un colore associato (es. Biondi lunghi mossi → biondo), applicalo
        if (p.color) {
          H.color = p.color;
          H.amt = Math.max(H.amt || 45, 70);
        } else if (!H.color) {
          H.color = HAIR_COLORS[2][1];
        }
        const tintName = (HAIR_COLORS.find(x => x[1].toLowerCase() === (H.color || '').toLowerCase()) || [p.name, ''])[0];
        status('Stile: ' + p.name + ' · Tinta: ' + tintName + '. Premi «✓ Applica taglio AI» per cambiare davvero taglio e lunghezza sulla foto.');
        renderControls(); schedule();
      });
      strip.appendChild(card);
    });
    box.appendChild(strip);

    // Actions: Rigenera + Conferma bar
    const actions = el('div', 'mk-hair-actions');
    const regen = el('button', 'secondary mk-small', '↻ Rigenera variante');
    regen.type = 'button';
    regen.addEventListener('click', () => {
      if (!H.selectedId && H.mode === 'mine') { status('Seleziona prima uno stile.'); return; }
      H.variant = (H.variant || 0) + 1;
      schedule();
      status('Variante ' + (H.variant + 1) + ' · ' + (presets.find(p => p.id === H.selectedId) || {}).name || 'tinta');
    });
    actions.appendChild(regen);

    const bar = el('div', 'mk-hair-bar');
    const cancel = el('button', 'secondary mk-small', '✕ Annulla');
    cancel.type = 'button';
    cancel.addEventListener('click', () => {
      H.selectedId = null; H.variant = 0; H.amt = 45;
      renderControls(); schedule();
      status('Stile capelli annullato.');
    });
    const ok = el('button', 'primary mk-small', '✓ Applica taglio AI');
    ok.type = 'button';
    ok.addEventListener('click', async () => {
      pushUndo(snap());
      try { S.look._hair = JSON.parse(JSON.stringify(H)); } catch (e) {}
      // Tinta locale subito; taglio reale via AI
      schedule();
      await applyHaircutViaAI();
    });
    bar.appendChild(cancel); bar.appendChild(ok);
    actions.appendChild(bar);

    // Collegamento Capelli → Studio Genera AI
    const aiBtn = el('button', 'secondary mk-small', 'Applica taglio qui (AI)');
    aiBtn.type = 'button';
    aiBtn.addEventListener('click', async () => {
      await applyHaircutViaAI();
    });
    
    actions.appendChild(aiBtn);
    box.appendChild(actions);

    const note = el('p', 'sub');
    note.textContent = 'La tinta è applicata in locale su volume, laterali e riflessi (non solo alone). Per cambiare taglio e lunghezza usa «Applica taglio AI» (fotorealistico).';
    box.appendChild(note);
  }

  function renderLooks(box) {
    const rec = E.recommend(S.an, Object.assign({ season: seasonNow() }, currentCode()));
    const strip = el('div', 'mk-looks');
    const card = (id, name, mood, dots, fn, extra) => {
      const isOn = S.activeLookId === id;
      const b = el('button', 'mk-look' + (extra ? ' ' + extra : '') + (isOn ? ' on' : ''), '<span class="mk-look-dots">' + dots + '</span><b>' + esc(name) + '</b><small>' + esc(mood) + '</small>');
      b.type = 'button'; b.setAttribute('aria-pressed', isOn ? 'true' : 'false');
      b.addEventListener('click', () => { S.activeLookId = id; fn(); renderControls(); });
      return b;
    };
    strip.appendChild(card('rec', 'Consigliato per te', rec.label, lookDots(rec.look), () => { applyLook(rec.look, 1); toast('Look consigliato applicato. Colori e finish elencati nel riepilogo.'); }, 'is-rec'));
    E.LOOKS.forEach(l => strip.appendChild(card(l.id, l.name, l.mood, lookDots(l.look), () => applyLook(l.look, 1))));
    box.appendChild(row('mk-ctl-head', el('b', '', 'Look completi'), el('span', 'sub', 'Un tocco imposta colori, intensità e finish di occhi, guance e labbra. Il cursore regola la forza dell\u2019intero look. La selezione resta evidenziata.')));
    box.appendChild(strip);
    // Elenco colori e materiali del look attivo / consigliato
    const activeLook = (S.activeLookId === 'rec' ? rec.look : (E.LOOKS.find(x => x.id === S.activeLookId) || {}).look) || rec.look;
    const recipe = buildRecipeList(activeLook || S.look);
    box.appendChild(el('div', 'mk-recipe-box', '<h4>Colori e materiali usati</h4>' + recipe));
    box.appendChild(el('p', 'sub mk-rec-reason', esc(rec.reason)));
    const saved = loadSaved();
    if (saved.length) {
      box.appendChild(el('b', 'mk-mini', 'I tuoi look'));
      const s2 = el('div', 'mk-looks');
      saved.forEach(x => { const b = card(x.id || x.name, x.name, new Date(x.date).toLocaleDateString('it-IT'), lookDots(x.look), () => { S.activeLookId = x.id || x.name; applyLook(x.look, x.strength); }); const d = el('span', 'mk-look-del', '×'); d.setAttribute('role', 'button'); d.setAttribute('aria-label', 'Elimina ' + x.name); d.addEventListener('click', ev => { ev.stopPropagation(); storeSaved(loadSaved().filter(y => y.id !== x.id)); renderControls(); }); b.appendChild(d); s2.appendChild(b); });
      box.appendChild(s2);
    }
    const clear = el('button', 'secondary mk-small', 'Azzera tutto il trucco'); clear.type = 'button'; clear.addEventListener('click', () => { change(() => { S.look = E.defaultLook(); S.strength = 1; }); renderControls(); }); box.appendChild(clear);
  }

  /* --- Pittura su viso --- */
  function renderPaint(box) {
    box.appendChild(row('mk-ctl-head', el('b', '', 'Pittura su viso'), el('span', 'sub', esc(HINT.paint))));
    const r = el('div', 'mk-sw-row'); r.appendChild(el('span', 'mk-sw-label', 'Colore'));
    E.SW.paint.forEach(([n, h]) => r.appendChild(swatch(h, n, !S.eraser && (S.brush.color || '#e02727') === h, () => { S.brush.color = h; S.eraser = false; renderControls(); }, 'satin'))); box.appendChild(r);
    const rg = (label, key, min, max, step, fmt) => { const w = el('label', 'mk-range', '<span>' + label + '</span>'); const i = el('input'); i.type = 'range'; i.min = min; i.max = max; i.step = step; i.value = S.brush[key]; i.addEventListener('input', () => { S.brush[key] = +i.value; v.textContent = fmt(+i.value); }); const v = el('b', '', fmt(S.brush[key])); w.appendChild(i); w.appendChild(v); return w; };
    box.appendChild(rg('Spessore', 'size', 0.006, 0.07, 0.001, v => Math.round(v * 1000) / 10 + '%'));
    box.appendChild(rg('Sfumatura', 'soft', 0, 1, 0.05, v => Math.round(v * 100) + '%'));
    box.appendChild(pills([['draw', 'Pennello'], ['erase', 'Gomma']], S.eraser ? 'erase' : 'draw', id => { S.eraser = id === 'erase'; renderControls(); }));
    const clr = el('button', 'secondary mk-small', 'Cancella la pittura'); clr.type = 'button'; clr.addEventListener('click', () => { change(() => { S.look.paint.strokes = []; }); }); box.appendChild(clr);
    box.appendChild(el('p', 'sub', 'Disegna direttamente sulla foto. Il cursore verticale regola l\u2019opacità.'));
  }
  function wirePaint() {
    const c = $('mkCanvas'); let cur = null;
    const pos = ev => { const r = c.getBoundingClientRect(); return [clamp((ev.clientX - r.left) / r.width, 0, 1), clamp((ev.clientY - r.top) / r.height, 0, 1)]; };
    c.addEventListener('pointerdown', ev => {
      if (S.cat !== 'paint' || S.adjusting || !S.src) return;
      c.setPointerCapture(ev.pointerId); beginDrag();
      cur = { color: S.brush.color || '#e02727', size: S.brush.size, soft: S.brush.soft, alpha: S.brush.alpha == null ? 0.9 : S.brush.alpha, erase: S.eraser, p: [pos(ev)] };
      S.look.paint.strokes.push(cur); schedule(); ev.preventDefault();
    });
    c.addEventListener('pointermove', ev => { if (!cur) return; cur.p.push(pos(ev)); schedule(); });
    const end = () => { if (!cur) return; cur = null; endDrag(); };
    c.addEventListener('pointerup', end); c.addEventListener('pointercancel', end);
  }

  /* --- Trasferimento da riferimento (calcolo locale) --- */
  function renderTransfer(box) {
    box.appendChild(row('mk-ctl-head', el('b', '', 'Trasferimento da riferimento'), el('span', 'sub', 'Scegli una foto con il trucco che ti piace: stimo colori e intensità di labbra, guance, palpebre e sopracciglia direttamente sul dispositivo e li applico al tuo viso.')));
    const lab = el('label', 'secondary mk-file', svg('upload', 18) + ' Scegli la foto di riferimento<input type="file" accept="image/*" hidden>');
    lab.querySelector('input').addEventListener('change', ev => loadRef(ev.target.files && ev.target.files[0]));
    box.appendChild(lab);
    if (!S.ref) return;
    const r = S.ref, sw = el('div', 'mk-sw-row'); sw.appendChild(el('span', 'mk-sw-label', 'Stimati'));
    [['lips', 'Labbra'], ['blush', 'Guance'], ['shadow', 'Palpebre'], ['brows', 'Sopracciglia']].forEach(([k, n]) => { if (r.colors[k]) sw.appendChild(swatch(r.colors[k].hex, n + ' ' + r.colors[k].amt + '%', false, () => { }, 'satin')); });
    box.appendChild(sw);
    const w = el('label', 'mk-range', '<span>Intensità del trasferimento</span>'); const i = el('input'); i.type = 'range'; i.min = 0; i.max = 100; i.value = r.k; const v = el('b', '', r.k + '%'); i.addEventListener('input', () => { r.k = +i.value; v.textContent = r.k + '%'; }); w.appendChild(i); w.appendChild(v); box.appendChild(w);
    const ck = el('label', 'checkbox-row mk-check', '<input type="checkbox" ' + (r.snap ? 'checked' : '') + '><span>Riapplica le regole armocromiche (colori della tua stagione: ' + esc(seasonNow()) + ')</span>');
    ck.querySelector('input').addEventListener('change', e => { r.snap = e.target.checked; }); box.appendChild(ck);
    const ap = el('button', 'primary mk-small', 'Applica al mio viso'); ap.type = 'button'; ap.addEventListener('click', applyTransfer); box.appendChild(ap);
  }
  async function loadRef(file) {
    if (!file) return;
    try {
      status('Analizzo la foto di riferimento…');
      const c = await fileToCanvas(file, 1100), det = await E.detect(c, status), pts = E.toPixels(det.landmarks, c.width, c.height), ex = E.extractLook(c, pts);
      S.ref = Object.assign(ex, { k: 70, snap: true }); status('Riferimento analizzato: scegli l\u2019intensità e applica.'); renderControls();
    } catch (e) { status(e && /Nessun viso/.test(e.message) ? 'Nel riferimento non trovo un viso.' : 'Riferimento non analizzabile.'); }
  }
  function applyTransfer() {
    const r = S.ref; if (!r) return; const season = seasonNow();
    change(() => {
      const put = (key, swk) => { const c = r.colors[key]; if (!c) return; const hex = r.snap ? E.snapToPalette(c.hex, swk, season) : c.hex, a = Math.round(c.amt * r.k / 100);
        S.look[key].color = hex; S.look[key].amt = key === 'brows' ? clamp(a, 0, 100) : a; };
      put('lips', 'lips'); put('blush', 'blush'); put('shadow', 'shadow'); put('brows', 'brows');
      if (S.look.lips.amt && S.look.lips.finish === 'sheer') S.look.lips.finish = 'satin';
    });
    toast('Trasferimento applicato.'); S.cat = 'look'; paintCatbar(); renderControls();
  }

  /* --- Ritocco manuale dei punti --- */
  const GROUP_NAMES = { lips: 'Labbra', eyeR: 'Occhio sinistro', eyeL: 'Occhio destro', browR: 'Sopracciglio sinistro', browL: 'Sopracciglio destro' };
  function renderAdjust(box) {
    box.appendChild(row('mk-ctl-head', el('b', '', 'Ritocca i punti'), el('span', 'sub', 'Se il rilevamento non è preciso, trascina i punti sul volto per spostare labbra, occhi e sopracciglia. Il cursore sotto li ingrandisce o li riduce.')));
    box.appendChild(pills(Object.keys(GROUP_NAMES).map(k => [k, GROUP_NAMES[k]]), S.selGroup, id => { S.selGroup = id; renderControls(); placeHandles(); }, 'mk-pills'));
    const a = S.adjust[S.selGroup] || { dx: 0, dy: 0, s: 1 };
    const w = el('label', 'mk-range', '<span>Dimensione</span>'); const i = el('input'); i.type = 'range'; i.min = 0.7; i.max = 1.4; i.step = 0.01; i.value = a.s || 1; const v = el('b', '', Math.round((a.s || 1) * 100) + '%');
    i.addEventListener('pointerdown', beginDrag); i.addEventListener('change', endDrag);
    i.addEventListener('input', () => { S.adjust[S.selGroup] = Object.assign({ dx: 0, dy: 0 }, S.adjust[S.selGroup], { s: +i.value }); v.textContent = Math.round(+i.value * 100) + '%'; schedule(); });
    w.appendChild(i); w.appendChild(v); box.appendChild(w);
    const rs = el('button', 'secondary mk-small', 'Ripristina i punti'); rs.type = 'button'; rs.addEventListener('click', () => { change(() => { S.adjust = {}; }); renderControls(); placeHandles(); }); box.appendChild(rs);
  }
  function placeHandles() {
    const h = $('mkHandles'); h.hidden = !S.adjusting; if (!S.adjusting) return; h.innerHTML = '';
    const pts = E.applyAdjust(S.pts, S.adjust);
    Object.keys(E.GROUPS).forEach(g => {
      const c = U.centroid(pts, E.GROUPS[g]), b = el('button', 'mk-handle' + (g === S.selGroup ? ' on' : '')); b.type = 'button'; b.style.left = (c.x / S.W * 100) + '%'; b.style.top = (c.y / S.H * 100) + '%'; b.setAttribute('aria-label', 'Sposta ' + GROUP_NAMES[g]); b.dataset.g = g;
      let last = null;
      b.addEventListener('pointerdown', ev => { S.selGroup = g; b.setPointerCapture(ev.pointerId); last = { x: ev.clientX, y: ev.clientY }; beginDrag(); ev.preventDefault(); });
      b.addEventListener('pointermove', ev => {
        if (!last) return; const r = $('mkStage').getBoundingClientRect(), fx = S.W / r.width, fw = U.dist(S.pts[234], S.pts[454]);
        const a = S.adjust[g] = Object.assign({ dx: 0, dy: 0, s: 1 }, S.adjust[g]); a.dx += (ev.clientX - last.x) * fx / fw; a.dy += (ev.clientY - last.y) * fx / fw; last = { x: ev.clientX, y: ev.clientY };
        const c2 = U.centroid(E.applyAdjust(S.pts, S.adjust), E.GROUPS[g]); b.style.left = (c2.x / S.W * 100) + '%'; b.style.top = (c2.y / S.H * 100) + '%'; schedule();
      });
      const end = () => { if (!last) return; last = null; endDrag(); renderControls(); placeHandles(); };
      b.addEventListener('pointerup', end); b.addEventListener('pointercancel', end); h.appendChild(b);
    });
  }

  /* --- Analisi del viso --- */
  function renderAnalysis() {
    const a = S.an, box = $('mkAnalysisBody'); if (!a) return; const sc = E.SEASON_COLORS[a.season], prof = (() => { try { const D = window.StylistaDressCode; return D && typeof state !== 'undefined' && state.profile ? D.seasonOf(state.profile) : null; } catch (e) { return null; } })();
    const bar = (label, val, txt) => '<div class="mk-metric"><span>' + label + '</span><i style="--v:' + clamp(val, 0, 1) + '"></i><b>' + txt + '</b></div>';
    box.innerHTML = bar('Luminosità', a.L, Math.round(a.L * 100) + '%') + bar('Contrasto', a.contrast / 0.6, a.contrastLevel) + bar('Sottotono (R/B)', (a.rb - 1) / 1.2, a.undertone + ' · ' + a.rb.toFixed(2)) +
      '<p class="sub">Proporzioni: viso <b>' + a.shape + '</b> (altezza/larghezza ' + a.ratio.toFixed(2) + '). Terzi ' + a.thirds.map(t => Math.round(t * 100) + '%').join(' · ') + '.</p>' +
      '<p class="sub">Stagione indicativa dalla foto: <b>' + a.season + '</b>' + (prof ? ' · dal tuo profilo: <b>' + prof + '</b>' : '') + '. Metalli e luci consigliati: ' + sc.metals + '. L\u2019analisi è una stima sulla foto, non una diagnosi.</p>' +
      (a.adapt.note.length ? '<ul class="mk-notes">' + a.adapt.note.map(n => '<li>' + esc(n) + '</li>').join('') + '</ul>' : '<p class="sub">Luce e proporzioni nella norma: nessun adattamento necessario.</p>') +
      '<label class="checkbox-row mk-check"><input type="checkbox" id="mkAdaptChk" ' + (S.autoAdapt ? 'checked' : '') + '><span>Adattamento automatico a luce, contrasto e forma del viso</span></label>' +
      '<div class="mk-analysis-actions"><button type="button" class="primary mk-small" id="mkApplyRec">Applica il look consigliato</button></div><p class="sub mk-engine">Rilevatore: ' + esc(S.engine) + '</p>';
    $('mkAdaptChk').addEventListener('change', e => { S.autoAdapt = e.target.checked; schedule(); });
    $('mkApplyRec').addEventListener('click', () => { const rec = E.recommend(S.an, Object.assign({ season: seasonNow() }, currentCode())); applyLook(rec.look, 1); toast('Look «' + rec.label + '» applicato.'); });
  }

  /* --- Riepilogo e aiuto --- */
  function sheet(html) { const s = $('mkSheet'); if (!html || (s.dataset.open === html)) { s.hidden = true; s.dataset.open = ''; return; } s.hidden = false; s.dataset.open = html; s.innerHTML = '<button type="button" class="mk-sheet-close" aria-label="Chiudi">×</button>' + html; s.querySelector('.mk-sheet-close').addEventListener('click', () => { s.hidden = true; s.dataset.open = ''; }); }
  
  function buildRecipeList(look) {
    if (!look) look = S.look;
    const l = look;
    const lines = [];
    const fin = (k) => (E.FINISH[k] && E.FINISH[k].name) || k || '';
    const hx = (c) => hexName(c) || c || '';
    if (l.base && l.base.amt > 0) lines.push('<li><b>Base</b> · ' + hx(l.base.tone || l.base.color) + ' · ' + Math.round(l.base.amt) + '%</li>');
    if (l.concealer && l.concealer.amt > 0) lines.push('<li><b>Correttore</b> · ' + Math.round(l.concealer.amt) + '%</li>');
    if (l.contour && l.contour.amt > 0) lines.push('<li><b>Contorno</b> · ' + hx(l.contour.color) + ' · ' + Math.round(l.contour.amt) + '%</li>');
    if (l.highlight && l.highlight.amt > 0) lines.push('<li><b>In evidenza</b> · ' + hx(l.highlight.color) + ' · ' + Math.round(l.highlight.amt) + '%</li>');
    if (l.blush && l.blush.amt > 0) lines.push('<li><b>Blush</b> · ' + hx(l.blush.color) + ' · ' + Math.round(l.blush.amt) + '%</li>');
    if (l.lips && l.lips.amt > 0) lines.push('<li><b>Labbra</b> · ' + hx(l.lips.color) + (l.lips.mode !== 'solid' ? ' + ' + hx(l.lips.color2) : '') + ' · finish ' + fin(l.lips.finish) + ' · ' + Math.round(l.lips.amt) + '%</li>');
    if (l.shadow && l.shadow.amt > 0) lines.push('<li><b>Ombretto</b> · ' + hx(l.shadow.color) + (l.shadow.mode !== 'solid' ? ' + ' + hx(l.shadow.color2) : '') + ' · finish ' + fin(l.shadow.finish) + ' · ' + Math.round(l.shadow.amt) + '%</li>');
    if (l.liner && l.liner.amt > 0) lines.push('<li><b>Matita occhi</b> · ' + hx(l.liner.color) + ' · ' + Math.round(l.liner.amt) + '%</li>');
    if (l.lashes && l.lashes.amt > 0) lines.push('<li><b>Ciglia</b> · ' + Math.round(l.lashes.amt) + '%</li>');
    if (l.brows && l.brows.amt > 0) lines.push('<li><b>Sopracciglia</b> · ' + hx(l.brows.color) + ' · ' + Math.round(l.brows.amt) + '%</li>');
    if (l.eyeColor && l.eyeColor.amt > 0) lines.push('<li><b>Colore occhi</b> · ' + hx(l.eyeColor.color) + ' · ' + Math.round(l.eyeColor.amt) + '%</li>');
    return lines.length ? '<ul class="mk-notes mk-recipe-list">' + lines.join('') + '</ul>' : '<p class="sub">Nessun prodotto attivo.</p>';
  }

  function summaryHtml() {
    const l = scaledLook();
    const c = currentCode();
    return '<h4>Colori e materiali usati</h4>' + buildRecipeList(l) +
      (l.paint && l.paint.strokes && l.paint.strokes.length ? '<p class="sub">Pittura: ' + l.paint.strokes.length + ' tratti</p>' : '') +
      '<p class="sub">Forza del look ' + Math.round(S.strength * 100) + '% · adattamento ' + (S.autoAdapt ? 'attivo' : 'disattivato') + (S.an ? ' (' + S.an.shape + ', contrasto ' + S.an.contrastLevel + ')' : '') + '.</p>' + (c.label ? '<p class="sub">Occasione indicata: ' + esc(c.label) + '.</p>' : '');
  }
  const HELP_HTML = '<h4>Come si usa</h4><ul class="mk-notes"><li><b>Look</b>: un tocco applica un trucco completo; il cursore verticale ne regola la forza.</li><li><b>Categorie</b>: scegli un distretto in basso, poi colore, finish e intensità.</li><li><b>Prima</b>: tocca il cerchio per vedere l\u2019originale, tienilo premuto per confrontare al volo, oppure usa il confronto diviso.</li><li><b>Annulla/Ripeti</b>: tornano indietro anche di più modifiche.</li><li><b>Ritocca i punti</b>: sposta labbra, occhi e sopracciglia se il rilevamento è impreciso.</li><li><b>Salva</b>: esporta la foto in PNG alla massima definizione.</li></ul>';

  /* ---------- Collegamenti ---------- */
  function wire() {
    $('mkFileInput').addEventListener('change', e => { openPhoto(e.target.files && e.target.files[0]); e.target.value = ''; });
    $('mkCamInput').addEventListener('change', e => { openPhoto(e.target.files && e.target.files[0]); e.target.value = ''; });
    $('mkChangeInput').addEventListener('change', e => { openPhoto(e.target.files && e.target.files[0]); e.target.value = ''; });
    $('mkBack').addEventListener('click', () => { if (S.undo.length && !confirm('Chiudere l\u2019editor? Le modifiche non salvate andranno perse.')) return; $('mkEditor').hidden = true; $('mkEmpty').hidden = false; S.src = null; status(''); });
    $('mkUndo').addEventListener('click', doUndo); $('mkRedo').addEventListener('click', doRedo); $('mkSave').addEventListener('click', exportPNG);
    $('mkFav').addEventListener('click', toggleFav);
    $('mkHelp').addEventListener('click', () => sheet(HELP_HTML)); $('mkNotes').addEventListener('click', () => sheet(summaryHtml()));
    $('mkSplitBtn').addEventListener('click', () => { S.split = !S.split; applySplit(); });
    $('mkAdjust').addEventListener('click', () => { S.adjusting = !S.adjusting; $('mkHandles').hidden = !S.adjusting; if (S.adjusting) placeHandles(); renderControls(); refreshTop(); });
    $('mkCollapse').addEventListener('click', () => { S.collapsed = !S.collapsed; $('mkControls').hidden = S.collapsed; $('mkCollapse').setAttribute('aria-expanded', S.collapsed ? 'false' : 'true'); $('mkCollapse').classList.toggle('flip', S.collapsed); });
    // Prima: tocco = inverte; pressione prolungata = mostra l'originale finché tieni premuto
    const bb = $('mkBeforeBtn'); let ht = 0;
    bb.addEventListener('pointerdown', ev => { ev.preventDefault(); ht = setTimeout(() => { S.hold = true; renderPreview(); }, 260); });
    const rel = () => { clearTimeout(ht); if (S.hold) { S.hold = false; renderPreview(); } else if (ht) { S.showOrig = !S.showOrig; bb.classList.toggle('on', S.showOrig); renderPreview(); } ht = 0; };
    bb.addEventListener('pointerup', rel); bb.addEventListener('pointercancel', () => { clearTimeout(ht); ht = 0; if (S.hold) { S.hold = false; renderPreview(); } });
    // divisore del confronto
    const sp = $('mkSplit'); let drag = false; const mv = ev => { const r = $('mkStage').getBoundingClientRect(); S.splitPos = clamp((ev.clientX - r.left) / r.width, 0.03, 0.97); applySplit(); };
    sp.addEventListener('pointerdown', ev => { drag = true; sp.setPointerCapture(ev.pointerId); ev.preventDefault(); }); sp.addEventListener('pointermove', ev => { if (drag) mv(ev); }); sp.addEventListener('pointerup', () => { drag = false; }); sp.addEventListener('pointercancel', () => { drag = false; });
    wireSlider(); wirePaint();
  }

  /* ---------- Proposta dal consulente "Trucco per il tuo look" ---------- */
  const PAL = { nude: { lips: '#c9857a', blush: '#f0a48a', shadow: '#e2c9a0' }, rose: { lips: '#e0788f', blush: '#e98aa0', shadow: '#d8a38e' }, peach: { lips: '#e99a80', blush: '#f0a48a', shadow: '#e2c9a0' }, plum: { lips: '#6b2a50', blush: '#b9708b', shadow: '#6a3f5c' } };
  function lookFromAdviser(d) {
    const p = PAL[d && d.palette] || PAL.nude, k = d && d.strength === 'bold' ? 1.25 : d && d.strength === 'soft' ? 0.7 : 1;
    const l = U.clone(E.LOOKS.find(x => x.id === (d && d.strength === 'bold' ? 'cocktail' : 'naturale')).look);
    l.lips.color = p.lips; l.blush.color = p.blush; l.shadow.color = p.shadow; return { look: l, strength: clamp(k, 0.4, 1.5) };
  }
  function applyPending() { const x = S.pendingLook; S.pendingLook = null; if (x) { S.look = x.look; S.strength = x.strength; } }
  document.addEventListener('wardrobe:makeup-look', ev => {
    const x = lookFromAdviser(ev.detail || {});
    if (S.src) { applyLook(x.look, x.strength); toast('Proposta applicata alla tua foto.'); } else S.pendingLook = x;
  });

  build();
  document.addEventListener('wardrobe:navigate', build);
  window.StylistaMakeupStudio = { state: S, openPhoto, applyLook, exportPNG };
})();
