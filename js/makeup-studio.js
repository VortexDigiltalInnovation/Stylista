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
    glasses: '<circle cx="6.5" cy="14" r="4"/><circle cx="17.5" cy="14" r="4"/><path d="M10.5 13c1-1.2 2-1.2 3 0M2.5 13L4 7M21.5 13L20 7"/>',
    hair: '<path d="M12 3c-3 0-6 2.5-6 7 0 2 .8 3.5 2 4.5V20h8v-5.5c1.2-1 2-2.5 2-4.5 0-4.5-3-7-6-7z"/><path d="M9 20h6"/>',
    more: '<circle cx="6" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="18" cy="12" r="1.6"/>'
  };
  const svg = (n, s) => '<svg viewBox="0 0 24 24" width="' + (s || 20) + '" height="' + (s || 20) + '" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (ICONS[n] || '') + '</svg>';

  const CATS = [
    { id: 'look', name: 'Look' },
    { id: 'pelle', name: 'Pelle', subs: [
      { id: 'base', name: 'Base' }, { id: 'concealer', name: 'Correttore' }
    ]},
    { id: 'viso', name: 'Viso', subs: [
      { id: 'contour', name: 'Contorno' }, { id: 'highlight', name: 'Luce' }, { id: 'blush', name: 'Rossore' }
    ]},
    { id: 'occhi', name: 'Occhi', subs: [
      { id: 'shadow', name: 'Ombretto' }, { id: 'liner', name: 'Matita' }, { id: 'lashes', name: 'Ciglia' },
      { id: 'brows', name: 'Sopracciglia' }, { id: 'eyeColor', name: 'Iride' }
    ]},
    { id: 'lips', name: 'Labbra' },
    { id: 'hair', name: 'Capelli' },
    { id: 'glasses', name: 'Occhiali' },
    { id: 'extra', name: 'Extra', subs: [
      { id: 'transfer', name: 'Da foto' }, { id: 'paint', name: 'Disegno' }
    ]}
  ];
  /* Profilo: donna = niente tagli maschili; uomo = solo Capelli e barba (tagli maschili + barba e baffi). */
  const personaNow = () => { try { return localStorage.getItem('stylista_persona') || ''; } catch (e) { return ''; } };
  const MALE_TABS = ['uomo', 'barba'];
  const visibleCats = () => personaNow() === 'uomo' ? CATS.filter(c => c.id === 'hair') : CATS;
  const CAT_BY_ID = {};
  CATS.forEach(c => { CAT_BY_ID[c.id] = c; (c.subs || []).forEach(s => { CAT_BY_ID[s.id] = c; }); });
  function resolveTool(cat) {
    const g = CATS.find(c => c.id === cat);
    if (g && g.subs) return S.sub || g.subs[0].id;
    if (g) return cat;
    return cat;
  }
  const SWKEY = { contour: 'contour', highlight: 'highlight', blush: 'blush', liner: 'liner', brows: 'brows', eyeColor: 'eyeColor' };
  const DEFAULT_AMT = { base: 40, concealer: 40, contour: 30, highlight: 35, blush: 40, lips: 55, shadow: 50, liner: 50, lashes: 50, brows: 45, eyeColor: 60 };
  const HINT = {
    base: 'Uniforma l\u2019incarnato in modo leggero e lo tinge in soft-light, senza cancellare i pori.', concealer: 'Illumina le occhiaie e attenua i rossori vicino al naso con il tono della tua pelle.',
    contour: 'Modella zigomi, mascella, tempie e lati del naso con tonalità opache in multiply.', highlight: 'Punti luce in screen su zigomi, dorso del naso, arco di Cupido, mento e arcata.',
    blush: 'Ellisse orientata verso la tempia, adattata alla forma del tuo viso.', liner: 'Tratto sulla rima ciliare con codina; l\u2019intensità allunga la linea.',
    lashes: 'Rima più piena e ciuffetti irregolari che si curvano verso l\u2019esterno.', brows: 'Riempimento e peli diagonali, più intensi verso la coda.',
    lips: 'Pigmento in modalità colore con riflesso separato in screen: scegli finish e colore.', shadow: 'Gradiente dall\u2019angolo esterno verso l\u2019interno; con 2 colori la palpebra e la piega hanno tinte diverse.',
    eyeColor: 'Colora l\u2019iride mantenendo pupilla e riflessi naturali della luce.', paint: 'Disegna sul viso: il tratto resta dentro il contorno e si annulla con Annulla.',
    hair: 'Scegli stile → colore opzionale → Applica AI.', glasses: 'Scegli montatura, colore e lenti.'
  };
  const hexName = hex => { for (const k of Object.keys(E.SW)) for (const s of E.SW[k]) if (s[1] && s[1].toLowerCase() === String(hex).toLowerCase()) return s[0]; return (window.StylistaColorName && window.StylistaColorName(hex)) || hex; };

  /* ---------- Stato ---------- */
  const NEUTRAL_ADAPT = { k: 1, hl: 1, cb: 1, blushAngle: 1, blushWide: 1, shape: 'ovale', note: [] };
  const S = { src: null, prev: null, pts: null, ptsP: null, an: null, engine: '', W: 0, H: 0, k: 1, look: E.defaultLook(), strength: 1, adjust: {}, cat: 'look', sub: 'base', undo: [], redo: [], autoAdapt: true,
    showOrig: false, hold: false, split: false, splitPos: 0.5, adjusting: false, selGroup: 'lips', collapsed: false, eraser: false, brush: { size: 0.025, soft: 0.4 }, ref: null, pendingLook: null, busy: false, q: '',
    hair: { mode: 'mine', tab: 'stili', selectedId: null, color: '#4a2f20', amt: 60, variant: 0 }, activeLookId: null,
    glasses: { style: null, frame: 'nero', tint: 'chiare', size: 0, dy: 0 },
    zoom: 1, panX: 0, panY: 0 };
  const snap = () => JSON.stringify({ look: S.look, strength: S.strength, adjust: S.adjust, hair: S.hair, glasses: S.glasses });
  const restore = j => { const o = JSON.parse(j); S.look = o.look; S.strength = o.strength; S.adjust = o.adjust || {}; if (o.hair) S.hair = o.hair; if (o.glasses) S.glasses = o.glasses; };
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
      '<div class="mk-top" id="mkTopBar">' +
      '<button type="button" class="mk-ic" id="mkBack" aria-label="Chiudi l\u2019editor">' + svg('back') + '</button>' +
      '<label class="mk-ic" aria-label="Cambia foto" title="Cambia foto">' + svg('person') + '<input type="file" accept="image/*" id="mkChangeInput" hidden></label>' +
      '<button type="button" class="mk-ic" id="mkUndo" aria-label="Annulla">' + svg('undo') + '</button>' +
      '<button type="button" class="mk-ic" id="mkRedo" aria-label="Ripeti">' + svg('redo') + '</button>' +
      '<span class="mk-grow"></span>' +
      '<div class="mk-more-wrap" id="mkMoreWrap">' +
      '<button type="button" class="mk-ic" id="mkMoreBtn" aria-label="Altre azioni" aria-expanded="false" aria-haspopup="true" title="Altro">' + svg('more') + '</button>' +
      '<div class="mk-more-menu" id="mkMoreMenu" hidden role="menu">' +
      '<button type="button" class="mk-more-item" id="mkAdjust" role="menuitem" aria-pressed="false">' + svg('adjust', 18) + '<span>Ritocca punti</span></button>' +
      '<button type="button" class="mk-more-item" id="mkSplitBtn" role="menuitem" aria-pressed="false">' + svg('split', 18) + '<span>Confronto diviso</span></button>' +
      '<button type="button" class="mk-more-item" id="mkFav" role="menuitem" aria-pressed="false">' + svg('heart', 18) + '<span>Preferiti</span></button>' +
      '<button type="button" class="mk-more-item" id="mkNotes" role="menuitem">' + svg('notes', 18) + '<span>Riepilogo</span></button>' +
      '<button type="button" class="mk-more-item" id="mkHelp" role="menuitem">' + svg('help', 18) + '<span>Aiuto</span></button>' +
      '</div></div>' +
      '<button type="button" class="primary mk-save" id="mkSave">Salva</button></div>' +
      '<div class="mk-stagebox" id="mkStageBox">' +
      '<div class="mk-stage" id="mkStage"><canvas id="mkCanvas" aria-label="Foto con il trucco applicato"></canvas><canvas id="mkOrigOverlay" aria-hidden="true"></canvas>' +
      '<div class="mk-split" id="mkSplit" hidden><span></span></div><div class="mk-handles" id="mkHandles" hidden></div>' +
      '<div class="mk-vs" id="mkVs" role="slider" tabindex="0" aria-orientation="vertical" aria-valuemin="0" aria-valuemax="100" aria-valuenow="50" aria-label="Intensità"><div class="mk-vs-track"><div class="mk-vs-fill"></div><div class="mk-vs-knob"><b id="mkVsVal">50</b></div></div></div></div>' +
      '<button type="button" class="mk-before" id="mkBeforeBtn" aria-label="Prima: tocca per vedere l\u2019originale, tieni premuto per confrontare"><canvas id="mkBefore" width="120" height="120"></canvas><span>Prima</span></button>' +
      '<div class="mk-orig-badge" id="mkOrigBadge" hidden>ORIGINALE</div>' +
      '</div>' +
      '<p class="mk-status" id="mkStatus" role="status" aria-live="polite"></p><div class="mk-controls" id="mkControls"></div>' +
      '<div class="mk-catwrap"><button type="button" class="mk-collapse" id="mkCollapse" aria-label="Chiudi o apri il pannello" aria-expanded="true">' + svg('chev', 18) + '</button><nav class="mk-catbar" id="mkCatbar" aria-label="Categorie"></nav></div>' +
      '<div class="mk-sheet" id="mkSheet" hidden></div>' +
      '<details class="mk-analysis" id="mkAnalysis"><summary>Analisi del viso: luce, sottotono, morfologia</summary><div id="mkAnalysisBody"></div></details></div>';
    const adviser = panel.querySelector('.makeup-adviser, .makeup-match-card, #makeupEvent') ;
    const anchor = adviser ? (adviser.closest('.card') || adviser) : null;
    if (anchor) anchor.insertAdjacentElement('afterend', sec); else panel.appendChild(sec);
    wire();
    buildCatbar();
    syncPersona();
  }
  /* ---------- Chiusura editor: dialogo interno (niente confirm() bloccante), anti doppio-tocco, integrazione con il tasto/gesto Indietro ---------- */
  function inAppConfirm(msg, okLabel, cancelLabel) {
    return new Promise(res => {
      const ov = el('div', 'mk-confirm'); ov.setAttribute('role', 'alertdialog'); ov.setAttribute('aria-modal', 'true');
      const box = el('div', 'mk-confirm-box'); box.appendChild(el('p', '', esc(msg)));
      const row = el('div', 'mk-confirm-row');
      const no = el('button', 'secondary', esc(cancelLabel || 'Annulla')), ok = el('button', 'primary', esc(okLabel || 'OK'));
      no.type = ok.type = 'button';
      const done = v => { ov.remove(); res(v); };
      no.addEventListener('click', () => done(false)); ok.addEventListener('click', () => done(true));
      row.appendChild(no); row.appendChild(ok); box.appendChild(row); ov.appendChild(box); document.body.appendChild(ov);
      try { no.focus(); } catch (e) { }
    });
  }
  let _closing = false;
  async function requestClose(fromPop) {
    if (_closing) return; _closing = true;
    try {
      let go = true;
      if (S.undo.length) go = await inAppConfirm('Chiudere l\u2019editor? Le modifiche non salvate andranno perse.', 'Chiudi', 'Continua a modificare');
      if (!go) { if (fromPop) { try { history.pushState({ mkEditor: 1 }, ''); S._edHist = true; } catch (e) { } } return; }
      $('mkEditor').hidden = true; $('mkEmpty').hidden = false; S.src = null; status('');
      if (!fromPop && S._edHist) { S._edHist = false; try { history.back(); } catch (e) { } } else S._edHist = false;
    } finally { _closing = false; }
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
    if (fw / big.width >= 0.42) return null; // se il viso è già abbastanza grande, non ritaglio
    const cx = (pts[10].x + pts[152].x + pts[234].x + pts[454].x) / 4;
    // un po' più su del centro geometrico per includere fronte e capelli, meno le spalle
    const cy = (pts[10].y * 1.15 + pts[152].y * 0.85 + pts[234].y + pts[454].y) / 4;
    // ritaglio leggermente verticale (≈3:4) invece di quadrato: la faccia non risulta allargata
    const faceSpan = Math.max(fw * 2.35, fh * 2.2);
    let cropW = Math.min(faceSpan, big.width);
    let cropH = Math.min(faceSpan * 1.22, big.height);
    if (cropW > big.width) { cropH *= big.width / cropW; cropW = big.width; }
    if (cropH > big.height) { cropW *= big.height / cropH; cropH = big.height; }
    const x0 = clamp(cx - cropW / 2, 0, big.width - cropW);
    const y0 = clamp(cy - cropH / 2, 0, big.height - cropH);
    const up = Math.min(4, Math.max(1, 720 / Math.max(cropW, cropH)));
    const c = document.createElement('canvas');
    c.width = Math.round(cropW * up);
    c.height = Math.round(cropH * up);
    const cx2 = c.getContext('2d');
    cx2.imageSmoothingEnabled = true;
    cx2.imageSmoothingQuality = 'high';
    cx2.drawImage(big, x0, y0, cropW, cropH, 0, 0, c.width, c.height);
    return { canvas: c, pts: pts.map(p => ({ x: (p.x - x0) * up, y: (p.y - y0) * up })) };
  }
  async function openPhoto(file) {
    if (!file) return;
    try {
      status('Carico la foto…');
      const big = await fileToCanvas(file, MAX_BIG);
      status('Cerco il viso…');
      const detCanvas = Math.max(big.width, big.height) > MAX_DET ? scaledCopy(big, MAX_DET / Math.max(big.width, big.height)) : big;
      let det = await E.detect(detCanvas, status);
      let canvas = big, pts = E.toPixels(det.landmarks, big.width, big.height), cropped = false;
      const faceBad = q => { const xs = q.map(a => a.x), ys = q.map(a => a.y), bw = Math.max.apply(null, xs) - Math.min.apply(null, xs), bh = Math.max.apply(null, ys) - Math.min.apply(null, ys); return !isFinite(bw) || bw < big.width * .04 || bh < big.height * .04 || Math.min.apply(null, xs) < -big.width * .3 || Math.max.apply(null, xs) > big.width * 1.3 || Math.min.apply(null, ys) < -big.height * .3 || Math.max.apply(null, ys) > big.height * 1.3; };
      if (faceBad(pts)) {
        // il rilevatore locale ha dato punti non sensati: provo il modello online, se raggiungibile
        const dbg = det.engine + ' ' + Math.round(Math.min.apply(null, pts.map(a => a.x))) + '-' + Math.round(Math.max.apply(null, pts.map(a => a.x))) + '/' + big.width + ' x ' + Math.round(Math.min.apply(null, pts.map(a => a.y))) + '-' + Math.round(Math.max.apply(null, pts.map(a => a.y))) + '/' + big.height;
        let ok = false;
        try { status('Riprovo con il rilevatore online…'); const d2 = await E.detect(detCanvas, status, { only: 'tasks' }); const p2 = E.toPixels(d2.landmarks, big.width, big.height); if (!faceBad(p2)) { det = d2; pts = p2; ok = true; } } catch (e2) { }
        if (!ok) { const er = new Error('Punti del viso non validi'); er.details = dbg; throw er; }
      }
      const cr = cropAroundFace(big, pts); if (cr) { canvas = cr.canvas; pts = cr.pts; cropped = true; }
      const longSide = Math.max(canvas.width, canvas.height);
      if (longSide > MAX_FULL) { const k = MAX_FULL / longSide; canvas = scaledCopy(canvas, k); pts = pts.map(p => ({ x: p.x * k, y: p.y * k })); }
      const an = E.analyze(canvas, pts);
      Object.assign(S, { src: canvas, pts, an, engine: det.engine, W: canvas.width, H: canvas.height, k: Math.min(1, MAX_PREV / Math.max(canvas.width, canvas.height)), adjust: {}, undo: [], redo: [], showOrig: false, hold: false, split: false, adjusting: false, ref: null, zoom: 1, panX: 0, panY: 0, activeLookId: null });
      S.prev = scaledCopy(canvas, S.k); S.ptsP = pts.map(p => ({ x: p.x * S.k, y: p.y * S.k }));
      S.look = E.defaultLook(); S.strength = 1;
      if (S.pendingLook) { applyPending(); }
      S.lastFile = file;
      $('mkEmpty').hidden = true; $('mkEditor').hidden = false; $('mkBeforeBtn').classList.remove('on'); if (!S._edHist) { try { history.pushState({ mkEditor: 1 }, ''); S._edHist = true; } catch (e) { } }
      layoutStage(); drawBefore(); renderOrigOverlay(); renderAnalysis(); renderControls(); refreshTop(); renderPreview(); schedule();
      status(cropped ? 'Viso pronto · foto inquadrata. Scegli look o occhiali.' : 'Viso pronto. Scegli un look o prova gli occhiali.');
      if (S.wantHair) { S.wantHair = false; selectCat('hair'); }
    } catch (e) {
      console.warn('Trucco su foto', e);
      const m = e && /Punti del viso/.test(e.message) ? 'Viso trovato ma i punti non sono validi (' + (e.details || '') + '). Mandami questo testo.' : e && /Nessun viso/.test(e.message) ? 'Non trovo un viso nella foto: usa un selfie frontale, ben illuminato e senza il viso troppo coperto.' : 'Impossibile analizzare la foto' + (e && e.details ? ' (' + e.details + ')' : '') + '. Controlla la connessione per il primo avvio e riprova.';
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
    if (!(S.showOrig || S.hold)) { try { applyHairTint(c, pts, W, H, srcCanvas); } catch (e) {} }
    if (!(S.showOrig || S.hold) && S.glasses && S.glasses.style && window.StylistaGlasses) { try { window.StylistaGlasses.apply(c.getContext('2d'), pts, S.glasses); } catch (e) { console.warn('occhiali', e); } }
  }
  /* Maschera dei capelli: pixel simili al colore reale dei capelli, fuori dall'ovale del viso (niente più ellissi sulla fronte) */
  const FACE_OVAL_IDX = [10, 338, 297, 332, 284, 251, 389, 356, 454, 323, 361, 288, 397, 365, 379, 378, 400, 377, 152, 148, 176, 149, 150, 136, 172, 58, 132, 93, 234, 127, 162, 21, 54, 103, 67, 109];
  let _hairMaskCache = null, _hairLayer = null;
  function hairMask(srcCanvas, pts, W, H) {
    const top = pts[10], Lc = pts[234] || pts[127], Rc = pts[454] || pts[356];
    if (!top || !Lc || !Rc) return null;
    const fw = Math.hypot(Rc.x - Lc.x, Rc.y - Lc.y) || W * 0.4;
    if (!srcCanvas._hk) srcCanvas._hk = Math.random().toString(36).slice(2);
    const key = [srcCanvas._hk, W, H, Math.round(top.x), Math.round(top.y), Math.round(fw)].join(':');
    if (_hairMaskCache && _hairMaskCache.key === key) return _hairMaskCache.canvas;
    const cx = (Lc.x + Rc.x) / 2;
    const x0 = Math.max(0, Math.floor(cx - fw * 1.3)), x1 = Math.min(W, Math.ceil(cx + fw * 1.3));
    const chinP = pts[152], chinY = chinP ? chinP.y : top.y + fw * 1.3; /* i capelli arrivano anche sotto il mento: la maschera scende fino alle punte */
    const y0 = Math.max(0, Math.floor(top.y - fw * 1.2)), y1 = Math.min(H, Math.ceil(chinY + fw * 0.95));
    const w = x1 - x0, h = y1 - y0; if (w < 16 || h < 16) return null;
    const tmp = document.createElement('canvas'); tmp.width = w; tmp.height = h;
    const tc = tmp.getContext('2d', { willReadFrequently: true });
    tc.drawImage(srcCanvas, x0, y0, w, h, 0, 0, w, h);
    const d = tc.getImageData(0, 0, w, h).data;
    // ovale del viso (esclude pelle e fronte)
    const oc = document.createElement('canvas'); oc.width = w; oc.height = h;
    const o = oc.getContext('2d', { willReadFrequently: true });
    o.fillStyle = '#fff'; o.beginPath();
    FACE_OVAL_IDX.forEach((i, k) => { const p = pts[i]; if (!p) return; if (k === 0) o.moveTo(p.x - x0, p.y - y0); else o.lineTo(p.x - x0, p.y - y0); });
    o.closePath(); o.fill();
    const ov = o.getImageData(0, 0, w, h).data;
    const med = (arr) => { arr.sort((a, b) => a - b); return arr[arr.length >> 1] || 0; };
    const sample = (px, py, r) => {
      const R = [], G = [], B = [];
      for (let yy = Math.max(0, Math.round(py - y0) - r); yy <= Math.min(h - 1, Math.round(py - y0) + r); yy++)
        for (let xx = Math.max(0, Math.round(px - x0) - r); xx <= Math.min(w - 1, Math.round(px - x0) + r); xx++) { const k = (yy * w + xx) * 4; R.push(d[k]); G.push(d[k + 1]); B.push(d[k + 2]); }
      return [R, G, B];
    };
    const gather = (list, r) => { const R = [], G = [], B = []; list.forEach(([px, py]) => { const s = sample(px, py, r); R.push(...s[0]); G.push(...s[1]); B.push(...s[2]); }); return [R, G, B]; };
    const hs = gather([[cx, top.y - fw * 0.16], [cx - fw * 0.22, top.y - fw * 0.14], [cx + fw * 0.22, top.y - fw * 0.14], [cx - fw * 0.42, top.y + fw * 0.02], [cx + fw * 0.42, top.y + fw * 0.02]], Math.max(2, Math.round(fw * 0.02)));
    const cheekL = pts[205] || pts[50] || Lc, cheekR = pts[425] || pts[280] || Rc, brow = pts[9] || top;
    const ss = gather([[cheekL.x, cheekL.y], [cheekR.x, cheekR.y], [brow.x, brow.y]], 3);
    const skin = [med(ss[0].slice()), med(ss[1].slice()), med(ss[2].slice())];
    const dist = (r, g, b, ref) => { const dr = r - ref[0], dg = g - ref[1], db = b - ref[2]; return Math.sqrt(2 * dr * dr + 4 * dg * dg + 3 * db * db); };
    // con la fronte alta i campioni sopra il punto 10 cadono sulla pelle: si scartano, altrimenti la fronte diventa «capelli»
    const fp = pts[151] || top, fs = gather([[fp.x, fp.y], [fp.x - fw * 0.08, fp.y], [fp.x + fw * 0.08, fp.y]], 3);
    const fore = [med(fs[0].slice()), med(fs[1].slice()), med(fs[2].slice())];
    const real = [[], [], []];
    for (let i = 0; i < hs[0].length; i++) if (dist(hs[0][i], hs[1][i], hs[2][i], fore) > 45) { real[0].push(hs[0][i]); real[1].push(hs[1][i]); real[2].push(hs[2][i]); }
    if (real[0].length > 12) { hs[0] = real[0]; hs[1] = real[1]; hs[2] = real[2]; }
    const hair = [med(hs[0].slice()), med(hs[1].slice()), med(hs[2].slice())];
    // dispersione del campione → tolleranza
    let spread = 0; for (let i = 0; i < hs[0].length; i++) spread += dist(hs[0][i], hs[1][i], hs[2][i], hair); spread /= Math.max(1, hs[0].length);
    const T = clamp(55 + spread * 1.6, 65, 105);
    // Capelli vivaci (rame, rosso, rosa: tipici dell'AI): luce e ombra cambiano molto la luminosità e la somiglianza di colore con un solo campione non basta
    // (restavano mascherate solo poche ciocche). Per questi si accetta ogni pixel con tinta vicina e saturazione alta: la pelle è molto meno satura.
    const hsv = (r, g, b) => { const mx = Math.max(r, g, b), mn = Math.min(r, g, b), dl = mx - mn; let hh = 0; if (dl) { hh = mx === r ? ((g - b) / dl + 6) % 6 : mx === g ? (b - r) / dl + 2 : (r - g) / dl + 4; hh *= 60; } return [hh, mx ? dl / mx : 0, mx]; };
    const hh0 = hsv(hair[0], hair[1], hair[2]), vivid = hh0[1] >= 0.5 && hh0[2] >= 60, satMin = Math.max(0.36, hh0[1] * 0.5);
    const out = tc.createImageData(w, h), od = out.data;
    // zona plausibile: ellisse intorno alla testa con bordo morbido
    const ecx = cx - x0, ecy = top.y + fw * 0.42 - y0, erx = fw * 0.98, ery = fw * 0.92;
    const A = new Float32Array(w * h);
    for (let yy = 0; yy < h; yy++) {
      const below = (yy + y0) - chinY;             // >0: sotto il mento (ciocche sulle spalle)
      const fade = below > fw * 0.5 ? clamp(1 - (below - fw * 0.5) / (fw * 0.3), 0, 1) : 1;
      for (let xx = 0; xx < w; xx++) {
        const k = (yy * w + xx) * 4;
        if (ov[k + 3] > 100) continue;
        let env = 0;
        { // ellisse intorno alla testa e fascia laterale si fondono in modo graduale (niente tagli netti)
          const Y = yy + y0, dx = Math.abs(xx + x0 - cx);
          const nx = (xx - ecx) / erx, ny = (yy - ecy) / ery, rr = Math.sqrt(nx * nx + ny * ny);
          const envE = rr >= 1 ? 0 : (rr < 0.82 ? 1 : 1 - (rr - 0.82) / 0.18);
          const rx = dx / (fw * 1.25);
          const envB = rx < 0.85 ? 1 : Math.max(0, 1 - (rx - 0.85) / 0.15);
          const t = clamp((Y - (top.y + fw * 0.4)) / (fw * 0.4), 0, 1);
          env = envE * (1 - t) + envB * t;
          if (t > 0) { // mascella, collo e petto: mai tinta, con bordo morbido
            const jt = clamp((Y - (chinY - fw * 0.45)) / (fw * 0.2), 0, 1);
            const jx = clamp((dx - fw * 0.36) / (fw * 0.16), 0, 1);
            env *= 1 - jt * (1 - jx);
          }
          if (env <= 0) continue;
        }
        // i capelli si scuriscono verso le punte: la differenza di luminosità conta meno del colore vero e proprio
        const dl = (0.299 * d[k] + 0.587 * d[k + 1] + 0.114 * d[k + 2]) - (0.299 * hair[0] + 0.587 * hair[1] + 0.114 * hair[2]);
        const dc = dist(d[k] - dl, d[k + 1] - dl, d[k + 2] - dl, hair);
        const dh = Math.sqrt(dc * dc + (1.4 * dl) * (1.4 * dl)), ds = dist(d[k], d[k + 1], d[k + 2], skin);
        let a = 1 - clamp((dh - T * 0.5) / (T * 0.5), 0, 1);
        if (ds < dh) a *= 0.12;
        if (vivid) {
          const q = hsv(d[k], d[k + 1], d[k + 2]);
          if (q[2] >= 22) { let dhu = Math.abs(q[0] - hh0[0]); if (dhu > 180) dhu = 360 - dhu; const ah = (1 - clamp((dhu - 30) / 15, 0, 1)) * clamp((q[1] - satMin) / 0.1, 0, 1); if (ah > a) a = ah; }
        }
        A[yy * w + xx] = a * env * fade;
      }
    }
    // fronte: salendo dall'ovale, finché il pixel è pelle non si colora (l'attaccatura vera sta sopra il punto 10)
    const fx0 = Math.max(0, Math.round(cx - fw * 0.34 - x0)), fx1 = Math.min(w - 1, Math.round(cx + fw * 0.34 - x0));
    const ys = Math.min(h - 1, Math.round(top.y - y0 + fw * 0.04)), yMin = Math.max(0, Math.round(top.y - y0 - fw * 0.34));
    for (let xx = fx0; xx <= fx1; xx++) {
      for (let yy = ys, run = 0; yy >= yMin && run < 4; yy--) {
        const k = (yy * w + xx) * 4;
        if (dist(d[k], d[k + 1], d[k + 2], fore) < 55) { A[yy * w + xx] = 0; run = 0; } else run++;
      }
    }
    // tieni solo la regione collegata ai punti campione (scarta sfondo scuro isolato)
    const keep = new Uint8Array(w * h), stack = [];
    [[cx, top.y - fw * 0.16], [cx - fw * 0.22, top.y - fw * 0.14], [cx + fw * 0.22, top.y - fw * 0.14], [cx - fw * 0.42, top.y + fw * 0.02], [cx + fw * 0.42, top.y + fw * 0.02]].forEach(([px, py]) => {
      const sx = Math.round(px - x0), sy = Math.round(py - y0);
      for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) { const xx = sx + dx, yy = sy + dy; if (xx >= 0 && yy >= 0 && xx < w && yy < h && A[yy * w + xx] > 0.4 && !keep[yy * w + xx]) { keep[yy * w + xx] = 1; stack.push(yy * w + xx); } }
    });
    while (stack.length) {
      const p = stack.pop(), px = p % w, py = (p / w) | 0;
      if (px > 0 && !keep[p - 1] && A[p - 1] > 0.3) { keep[p - 1] = 1; stack.push(p - 1); }
      if (px < w - 1 && !keep[p + 1] && A[p + 1] > 0.3) { keep[p + 1] = 1; stack.push(p + 1); }
      if (py > 0 && !keep[p - w] && A[p - w] > 0.3) { keep[p - w] = 1; stack.push(p - w); }
      if (py < h - 1 && !keep[p + w] && A[p + w] > 0.3) { keep[p + w] = 1; stack.push(p + w); }
    }
    if (vivid) { // chiusura dei buchi: ciocche in ombra, tra le ciocche o vicine alla riga, restano arancioni se la maschera le salta
      const rr = Math.max(2, Math.round(fw * 0.012)), tmpA = new Float32Array(w * h), B2 = new Float32Array(w * h);
      for (let yy = 0; yy < h; yy++) for (let xx = 0; xx < w; xx++) { let m = 0; for (let t = -rr; t <= rr; t++) { const x2 = xx + t; if (x2 >= 0 && x2 < w) { const v = A[yy * w + x2]; if (v > m) m = v; } } tmpA[yy * w + xx] = m; }
      for (let yy = 0; yy < h; yy++) for (let xx = 0; xx < w; xx++) { let m = 0; for (let t = -rr; t <= rr; t++) { const y2 = yy + t; if (y2 >= 0 && y2 < h) { const v = tmpA[y2 * w + xx]; if (v > m) m = v; } } B2[yy * w + xx] = m; }
      for (let i = 0; i < A.length; i++) { const k = i * 4; if (ov[k + 3] > 100 || B2[i] <= A[i]) continue; if (dist(d[k], d[k + 1], d[k + 2], skin) < 60) continue; A[i] = Math.max(A[i], B2[i] * 0.9); }
    }
    let kept = 0; for (let i = 0; i < keep.length; i++) kept += keep[i];
    const useKeep = kept > w * h * 0.01;
    for (let i = 0; i < A.length; i++) { const a = (useKeep && !keep[i]) ? 0 : A[i]; const k = i * 4; od[k] = od[k + 1] = od[k + 2] = 255; od[k + 3] = Math.round(a * 255); }
    const m1 = document.createElement('canvas'); m1.width = w; m1.height = h; m1.getContext('2d').putImageData(out, 0, 0);
    const full = document.createElement('canvas'); full.width = W; full.height = H;
    const fx = full.getContext('2d'); try { fx.filter = 'blur(' + Math.max(1, fw * 0.006).toFixed(1) + 'px)'; } catch (e) {}
    fx.drawImage(m1, x0, y0);
    _hairMaskCache = { key: key, canvas: full };
    return full;
  }
  /* Il colore lo applica l'AI. Qui si misura il colore medio uscito sui capelli e lo si confronta con lo swatch (distanza in Lab):
     vicino → non si tocca nulla (resta il risultato naturale dell'AI); lontano → si corregge in modo graduale, fino al rimappaggio completo.
     Il rimappaggio dà a ogni pixel il colore scelto tenendo la sua luce relativa (riflessi e ombre restano). */
  const HAIR_DE_OK = 5, HAIR_DE_FULL = 15; // era 10/28: nella famiglia «Neri e castani» le tinte distano 3–9 ΔE, quindi con 10 un castano passava per «Nero caldo»
  function rgbLab(r, g, b) {
    const f = v => { v /= 255; return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); };
    const R = f(r), G = f(g), B = f(b);
    const X = (0.4124 * R + 0.3576 * G + 0.1805 * B) / 0.95047, Y = 0.2126 * R + 0.7152 * G + 0.0722 * B, Z = (0.0193 * R + 0.1192 * G + 0.9505 * B) / 1.08883;
    const t = v => v > 0.008856 ? Math.cbrt(v) : 7.787 * v + 16 / 116;
    return [116 * t(Y) - 16, 500 * (t(X) - t(Y)), 200 * (t(Y) - t(Z))];
  }
  /* Tinte chiare (simili alla pelle): la maschera dei capelli sconfina su fronte e tempie e lì lasciava un bordo giallo.
     Con la protezione si tocca solo il nucleo sicuro dei capelli: mai l'ovale del viso (leggermente allargato), mai i pixel simili alla pelle.
     Restituisce un peso 0–1 per pixel (0 = non toccare). */
  function skinGuard(d, m, W, H, pts) {
    const fw = Math.hypot(pts[454].x - pts[234].x, pts[454].y - pts[234].y), cx = (pts[454].x + pts[234].x) / 2;
    const patch = p => { const px = Math.round(p.x), py = Math.round(p.y); let r = 0, g = 0, b = 0, n = 0;
      for (let yy = py - 4; yy <= py + 4; yy++) for (let xx = px - 4; xx <= px + 4; xx++) { if (xx < 0 || yy < 0 || xx >= W || yy >= H) continue; const k = (yy * W + xx) * 4; r += d[k]; g += d[k + 1]; b += d[k + 2]; n++; }
      return n ? [r / n, g / n, b / n] : null; };
    const dist = (r, g, b, q) => { const dr = r - q[0], dg = g - q[1], db = b - q[2]; return Math.sqrt(2 * dr * dr + 4 * dg * dg + 3 * db * db); };
    const refs = [205, 425, 50, 280].map(i => pts[i] && patch(pts[i])).filter(Boolean);
    if (pts[151]) { const f = patch(pts[151]); if (f && refs.every(q => dist(f[0], f[1], f[2], q) < 60)) refs.push(f); } // la frangia può coprire il punto della fronte: allora non è pelle
    // Sotto il mento: la pelle laterale del collo, in ombra, rientrava nella maschera (la colonna centrale è già esclusa da hairMask) e restava un blocco piatto
    // con bordo verticale netto a 0,45 larghezze-viso. Si prende come riferimento la pelle vera del collo e del petto, sicuramente non tinta, con una soglia più severa.
    const chinY = pts[152].y, low = [];
    [[0, 0.2], [-0.25, 0.35], [0.25, 0.35], [0, 0.55]].forEach(([dx, dy]) => { const q = patch({ x: cx + dx * fw, y: chinY + dy * fw }); if (q && refs.length && refs.some(r => dist(q[0], q[1], q[2], r) < 70)) low.push(q); }); // se i capelli coprono il collo il campione non è pelle
    const OVAL = [10, 338, 297, 332, 284, 251, 389, 356, 454, 323, 361, 288, 397, 365, 379, 378, 400, 377, 152, 148, 176, 149, 150, 136, 172, 58, 132, 93, 234, 127, 162, 21, 54, 103, 67, 109];
    // L'ovale arriva al punto 10, ma la fronte vera sale più su e, con la pelle in ombra vicino all'attaccatura (colore simile ai capelli),
    // la maschera la scambiava per capello: restava una fascia dorata piatta sulla fronte e sulle tempie. Quindi l'ovale si allarga verso l'esterno
    // fino a 0,37 larghezze-viso in alto e circa 0,2 sulle tempie (da poco sotto l'altezza degli occhi in su), e solo 0,05 sulle guance e sulla mandibola.
    const eyeY = pts[33] && pts[263] ? (pts[33].y + pts[263].y) / 2 : (pts[10].y + pts[152].y) / 2, topY = pts[10].y, span = Math.max(1, eyeY - topY), fcy = (topY + pts[152].y) / 2;
    const ov = OVAL.filter(i => pts[i]).map(i => {
      const p = pts[i], vx = p.x - cx, vy = p.y - fcy, len = Math.hypot(vx, vy) || 1, up = clamp((eyeY + fw * 0.2 - p.y) / (span + fw * 0.2), 0, 1), e = fw * (0.05 + 0.32 * Math.pow(up, 0.6));
      return { x: p.x + vx / len * e, y: p.y + vy / len * e };
    });
    // bordo morbido: niente linea netta tra capelli corretti e non corretti
    const face = featherPoly(W, H, ov, Math.max(1, fw * 0.05)).getContext('2d', { willReadFrequently: true }).getImageData(0, 0, W, H).data;
    const P = new Float32Array(W * H);
    // capelli vivaci (rame, rosso): l'ovale allargato proteggeva anche la chioma sopra la fronte. Se il colore è lontano dalla pelle si ignora l'ovale
    let vr = 0, vg = 0, vb = 0, vn = 0;
    for (let p = 0, i = 0; p < P.length; p += 7, i += 28) if (m[i + 3] >= 192) { vr += d[i]; vg += d[i + 1]; vb += d[i + 2]; vn++; }
    const vivid = vn > 200 && (() => { const mx = Math.max(vr, vg, vb) / vn, mn = Math.min(vr, vg, vb) / vn; return mx > 60 && (mx - mn) / mx >= 0.5; })();
    for (let p = 0, i = 0; p < P.length; p++, i += 4) {
      const a = m[i + 3] / 255; if (a < (vivid ? 0.35 : 0.75)) continue;   // solo il nucleo della maschera, non il bordo morbido (con capelli vivaci si accetta anche la ciocca coperta a metà)
      let ws = 1, mdSkin = 1e9;
      if (refs.length) {
        let md = 1e9; for (const q of refs) { const v = dist(d[i], d[i + 1], d[i + 2], q); if (v < md) md = v; }
        mdSkin = md;
        ws = clamp((md - 30) / 30, 0, 1);
        if (low.length && (p / W | 0) > chinY - fw * 0.1) { // sotto il mento: soglia 60–100 contro la pelle del collo (i capelli dorati distano 85–135)
          let ml = 1e9; for (const q of low.concat(refs)) { const v = dist(d[i], d[i + 1], d[i + 2], q); if (v < ml) ml = v; }
          ws = Math.min(ws, clamp((ml - 60) / 40, 0, 1));
        } else if (ws < 1 && Math.abs((p % W) - cx) > fw * 0.62 && (p / W | 0) < chinY - fw * 0.1) {
          // ciocche ai lati della testa (oltre orecchie e tempie, sopra il mento): se l'AI le ha fatte rosate/salmone somigliano alla pelle
          // e restavano rosa. Lì non c'è pelle da proteggere (viso e tempie lo sono già dall'ovale allargato), quindi la protezione si allenta.
          ws = Math.max(ws, 0.92);
        }
      }
      P[p] = (vivid ? clamp((a - 0.35) / 0.4, 0, 1) : clamp((a - 0.75) / 0.25, 0, 1)) * ws * (1 - (face[i + 3] / 255) * (vivid ? 1 - clamp((mdSkin - 55) / 45, 0, 1) : 1));
    }
    return P;
  }
  function postTint(c, mask, W, H, tr, tg, tb, prot) {
    const x = c.getContext('2d', { willReadFrequently: true });
    const mc = document.createElement('canvas'); mc.width = W; mc.height = H;
    const mx = mc.getContext('2d', { willReadFrequently: true }); mx.drawImage(mask, 0, 0);
    const m = mx.getImageData(0, 0, W, H).data, img = x.getImageData(0, 0, W, H), d = img.data;
    const G = prot ? skinGuard(d, m, W, H, prot.pts) : null;
    const L = (i) => (0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2]) / 255;
    let sl = 0, sw = 0, sr = 0, sg = 0, sb = 0;
    for (let i = 0; i < d.length; i += 4) { if (m[i + 3] < 128) continue; if (G && G[i >> 2] < 0.5) continue; const l = L(i); if (l < 0.07) continue; sl += l; sr += d[i]; sg += d[i + 1]; sb += d[i + 2]; sw++; }
    if (sw < 50) return;
    const mean = sl / sw, A = rgbLab(sr / sw, sg / sw, sb / sw), T = rgbLab(tr, tg, tb);
    const dE = Math.hypot(A[0] - T[0], A[1] - T[1], A[2] - T[2]);
    S.hairDE = Math.round(dE); // diagnostica: distanza tra il colore uscito dall'AI e lo swatch
    if (dE <= HAIR_DE_OK) return; // l'AI ha rispettato il colore: niente da correggere
    const strength = Math.min(1, (dE - HAIR_DE_OK) / (HAIR_DE_FULL - HAIR_DE_OK));
    const vivA = (() => { const mx = Math.max(sr, sg, sb) / sw, mn = Math.min(sr, sg, sb) / sw; return mx > 60 && (mx - mn) / mx >= 0.5; })();   // capelli rame/rossi dell'AI: contrasto luce-ombra ampio, da conservare
    const kOf = (l) => vivA ? Math.min(1.9, Math.max(0.3, Math.pow(l / mean, 1.15))) : G ? Math.min(1.25, Math.max(0.75, l / mean)) : Math.min(1.5, Math.max(0.55, l / mean)); // sui colori chiari un rapporto più stretto: niente bianco bruciato
    // Il rapporto luce/ombra serve solo per il rilievo: la media dei pixel deve restare quella dello swatch. Senza questa normalizzazione i rossi scuri
    // (es. «Rosso mogano») uscivano arancioni e chiari perché i riflessi dell'AI li moltiplicavano fino a 1,9 volte.
    let kSum = 0, kW = 0;
    for (let i = 0; i < d.length; i += 4) { const a = G ? G[i >> 2] * 255 : m[i + 3]; if (!a) continue; const l = L(i), gate = Math.min(1, Math.max(0, (l - 0.03) / 0.09)); const w = (a / 255) * gate; if (w <= 0) continue; kSum += kOf(l) * w; kW += w; }
    const kNorm = kW > 0 ? Math.min(1.35, Math.max(0.65, kSum / kW)) : 1;
    const kMax = vivA ? 1.6 : 1.5;
    for (let i = 0; i < d.length; i += 4) {
      const a = G ? G[i >> 2] * 255 : m[i + 3]; if (!a) continue;
      const l = L(i), gate = Math.min(1, Math.max(0, (l - 0.03) / 0.09)); // ombre profonde e sfondo nero restano com'erano
      const w = (a / 255) * gate * 0.96 * strength; if (w <= 0) continue;
      const k = Math.min(kMax, kOf(l) / kNorm);
      d[i] += (Math.min(255, tr * k) - d[i]) * w; d[i + 1] += (Math.min(255, tg * k) - d[i + 1]) * w; d[i + 2] += (Math.min(255, tb * k) - d[i + 2]) * w;
    }
    x.putImageData(img, 0, 0);
  }
  /* colore naturale: gruppo dominante dei pixel dei capelli nella foto di partenza (mai nell'anteprima AI) */
  const NAT_SHADES = [['Nero', '#1c1715', 'black'], ['Castano scurissimo', '#2d1e18', 'very dark brown'], ['Castano scuro', '#432d23', 'dark brown'], ['Castano', '#5a3d2d', 'medium brown'], ['Castano chiaro', '#7a573d', 'light brown'], ['Biondo scuro', '#977551', 'dark blonde'], ['Biondo', '#ba9764', 'blonde'], ['Biondo chiaro', '#dac08e', 'light blonde'], ['Ramato', '#8d4529', 'auburn copper'], ['Rosso', '#7b2a22', 'red'], ['Grigio', '#8d8a87', 'gray'], ['Bianco', '#d8d5d0', 'white']];
  const rgbGap = (a, b) => { const r = (a[0] + b[0]) / 2, x = a[0] - b[0], y = a[1] - b[1], z = a[2] - b[2]; return (2 + r / 256) * x * x + 4 * y * y + (2 + (255 - r) / 256) * z * z; };
  const natShade = hex => NAT_SHADES.reduce((best, n) => rgbGap(hexRGB(hex), hexRGB(n[1])) < rgbGap(hexRGB(hex), hexRGB(best[1])) ? n : best);
  function naturalHair() {
    const base = S.hairBase || S, src = base.src, pts = base.pts;
    if (!src || !pts || !pts[10] || !pts[33]) return '';
    if (src._natPick) return src._natPick;
    if (src._nat != null) return src._nat;
    const m = hairMask(src, pts, src.width, src.height); if (!m) return '';
    const k = Math.min(1, 320 / src.width), w = Math.round(src.width * k), h = Math.round(src.height * k);
    const read = img => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(img, 0, 0, w, h); return x.getImageData(0, 0, w, h).data; };
    const a = read(m), d = read(src);
    // pelle di riferimento (fronte e guance): i pixel simili non contano
    const skin = [pts[151], pts[205], pts[425]].filter(Boolean).map(p => { const i = (Math.round(p.y * k) * w + Math.round(p.x * k)) * 4; return [d[i], d[i + 1], d[i + 2]]; });
    const yMax = Math.min(h, Math.round((pts[33].y + (pts[33].y - pts[10].y) * 0.5) * k));
    let px = [];
    for (let i = 0; i < yMax * w * 4; i += 4) {
      const c = [d[i], d[i + 1], d[i + 2]];
      if (a[i + 3] < 180 || Math.max(c[0], c[1], c[2]) < 14 || skin.some(q => rgbGap(c, q) < 2500)) continue;
      px.push(c);
    }
    if (px.length < 150) {   // filtri troppo severi (foto già ritagliata, capelli simili alla pelle): si riprova con la sola maschera dei capelli
      px = [];
      for (let i = 0; i < yMax * w * 4; i += 4) { if (a[i + 3] >= 180 && Math.max(d[i], d[i + 1], d[i + 2]) >= 14) px.push([d[i], d[i + 1], d[i + 2]]); }
      if (px.length < 60) return (src._nat = '');
    }
    // via le ombre più nere e i riflessi
    const lum = c => c[0] * 0.2126 + c[1] * 0.7152 + c[2] * 0.0722;
    px.sort((p, q) => lum(p) - lum(q));
    px = px.slice(Math.floor(px.length * 0.1), Math.ceil(px.length * 0.85));
    let mid = [0.2, 0.5, 0.8].map(f => px[Math.floor(px.length * f)]), groups = [];
    for (let it = 0; it < 6; it++) {
      groups = mid.map(() => []);
      px.forEach(c => { let g = 0; for (let j = 1; j < mid.length; j++) if (rgbGap(c, mid[j]) < rgbGap(c, mid[g])) g = j; groups[g].push(c); });
      mid = groups.map((g, j) => g.length ? [0, 1, 2].map(n => g.reduce((t, c) => t + c[n], 0) / g.length) : mid[j]);
    }
    const main = mid[groups.reduce((best, g, j) => g.length > groups[best].length ? j : best, 0)];
    src._nat = '#' + main.map(v => Math.round(v).toString(16).padStart(2, '0')).join('');
    return src._nat;
  }
  function applyHairTint(c, pts, W, H, srcCanvas) {
    const Hs = S.hair;
    // solo con «Tinta» attiva e un colore scelto; se l'AI ha già applicato il colore non si sovrappone nulla
    if (!Hs || Hs.mode !== 'tinta' || !Hs.color || Hs.baked || !pts || !pts[10]) return;
    const mask = hairMask(srcCanvas || c, pts, W, H); if (!mask) return;
    const post = !!Hs.post; // tinta esatta applicata sopra il taglio generato dall'AI (l'AI sbaglia le tonalità)
    const amt = post ? 0.92 : clamp((Hs.amt || 60) / 100, 0.15, 0.95);
    const [r, g, b] = (function (h) { h = String(h || '#4a2f20').replace('#', ''); if (h.length === 3) h = h.split('').map(ch => ch + ch).join(''); const n = parseInt(h, 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; })(Hs.color);
    if (post) {
      // Con intensità <60% il colore atteso è a metà strada tra i capelli naturali e lo swatch (l'AI riceve la stessa richiesta nel prompt);
      // prima in questo caso non si controllava nulla e restava qualunque colore l'AI avesse inventato (es. bordeaux al posto di «Nero caldo 36%»).
      const pct = Hs.amt || 60; let tr = r, tg = g, tb = b;
      if (pct < 60) {
        const nat = naturalHair();
        if (nat) { const [nr, ng, nb] = hexRGB(nat), f = pct / 100; tr = nr + (r - nr) * f; tg = ng + (g - ng) * f; tb = nb + (b - nb) * f; }
        // senza il colore naturale si usa lo swatch pieno: meglio un colore vicino a quello scelto che il rosso/arancio inventato dall'AI
      }
      // La protezione di pelle e viso vale per TUTTE le tinte: la maschera sconfina su fronte, collo e spalle e, senza protezione, quei pixel venivano
      // ridipinti con il colore atteso (chiazze piatte con bordo netto, viste con «Borgogna» al 20–29%). Prima era attiva solo sulle tinte chiare.
      postTint(c, mask, W, H, tr, tg, tb, { pts }); return;
    }
    const lum = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255, isLight = lum > 0.45, isVeryLight = lum > 0.62;
    const x = c.getContext('2d');
    if (!_hairLayer) _hairLayer = document.createElement('canvas');
    if (_hairLayer.width !== W || _hairLayer.height !== H) { _hairLayer.width = W; _hairLayer.height = H; }
    const lx = _hairLayer.getContext('2d');
    const flat = 'rgb(' + r + ',' + g + ',' + b + ')';
    function paint(alpha, comp, fill) {
      lx.globalCompositeOperation = 'source-over'; lx.globalAlpha = 1; lx.clearRect(0, 0, W, H);
      lx.fillStyle = fill; lx.fillRect(0, 0, W, H);
      lx.globalCompositeOperation = 'destination-in'; lx.drawImage(mask, 0, 0);
      x.globalCompositeOperation = comp; x.globalAlpha = alpha; x.drawImage(_hairLayer, 0, 0);
    }
    x.save();
    if (isLight) {
      paint(amt * (isVeryLight ? 0.72 : 0.55), 'screen', isVeryLight ? 'rgba(255,248,235,0.85)' : 'rgba(255,248,235,0.65)');
      paint(amt * 0.4, 'soft-light', 'rgba(255,250,240,0.9)');
      paint(amt * 0.88, 'color', flat);
      paint(amt * 0.22, 'overlay', flat);
    } else {
      paint(amt * 0.9, 'color', flat);
      paint(amt * 0.28, 'multiply', flat);
      paint(amt * 0.2, 'soft-light', flat);
    }
    x.restore();
  }
  function renderPreview() { if (!S.src) return; const c = $('mkCanvas'); paintTo(c, S.prev, S.ptsP); S.q = 'prev'; if (S.adjusting) placeHandles(); }
  function renderFull() { if (!S.src || S.busy || pendingSnap) return; const c = $('mkCanvas'); paintTo(c, S.src, S.pts); S.q = 'full'; }
  function layoutStage() {
    const st = $('mkStage'), r = S.W / S.H;
    st.style.aspectRatio = S.W + ' / ' + S.H;
    st.style.setProperty('--r', r.toFixed(4));
    // su mobile lo width è gestito dal CSS (container + aspect-ratio); inline solo fallback desktop
    if (window.matchMedia && window.matchMedia('(min-width:901px)').matches) {
      st.style.width = 'min(100%, ' + (70 * r).toFixed(1) + 'vh)';
    } else {
      st.style.width = '';
    }
    $('mkCanvas').width = S.prev.width;
    $('mkCanvas').height = S.prev.height;
    applyViewTransform();
  }
  function applyViewTransform() {
    const z = S.zoom, x = S.panX, y = S.panY;
    const t = 'translate(' + x + 'px,' + y + 'px) scale(' + z + ')';
    const origin = 'center center';
    ['mkCanvas', 'mkOrigOverlay'].forEach(id => {
      const c = $(id); if (!c) return;
      c.style.transform = t;
      c.style.transformOrigin = origin;
    });
    const st = $('mkStage');
    if (st) st.classList.toggle('zoomed', z > 1.01);
  }
  function clampPan() {
    if (S.zoom <= 1) { S.panX = 0; S.panY = 0; return; }
    const st = $('mkStage'); if (!st) return;
    const r = st.getBoundingClientRect();
    const maxX = (r.width * (S.zoom - 1)) / 2;
    const maxY = (r.height * (S.zoom - 1)) / 2;
    S.panX = clamp(S.panX, -maxX, maxX);
    S.panY = clamp(S.panY, -maxY, maxY);
  }
  function setZoom(z, cx, cy) {
    const st = $('mkStage'); if (!st) return;
    const r = st.getBoundingClientRect();
    const prev = S.zoom;
    z = clamp(z, 1, 4);
    if (cx == null) cx = r.width / 2;
    if (cy == null) cy = r.height / 2;
    // keep the point under the finger stable
    const ox = (cx - r.width / 2 - S.panX) / prev;
    const oy = (cy - r.height / 2 - S.panY) / prev;
    S.zoom = z;
    S.panX = cx - r.width / 2 - ox * z;
    S.panY = cy - r.height / 2 - oy * z;
    clampPan();
    applyViewTransform();
  }
  function resetZoom() {
    S.zoom = 1; S.panX = 0; S.panY = 0;
    applyViewTransform();
  }
  function drawBefore() {
    const vb = (S.hairState === 'preview' && S.hairBase) ? S.hairBase : S;
    const c = $('mkBefore'), x = c.getContext('2d'), p = vb.pts, src = vb.src; if (!src) return;
    x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1; x.clearRect(0, 0, 120, 120);
    let sx = 0, sy = 0, sw = src.width, sh = src.height;
    try {
      const xs = [p[234].x, p[454].x], ys = [p[10].y, p[152].y];
      const cx = (xs[0] + xs[1]) / 2, cy = (ys[0] + ys[1]) / 2, sz = Math.max(Math.abs(xs[1] - xs[0]), Math.abs(ys[1] - ys[0])) * 1.25;
      if (isFinite(cx + cy + sz) && sz > 8) {
        // ritaglio quadrato attorno al viso, sempre contenuto nella foto
        const side = Math.min(sz, src.width, src.height), x0 = Math.max(0, Math.min(src.width - side, cx - side / 2)), y0 = Math.max(0, Math.min(src.height - side, cy - side / 2));
        sx = x0; sy = y0; sw = side; sh = side;
      }
    } catch (e) { }
    if (sw === src.width && sh === src.height) { const m = Math.min(src.width, src.height); sx = (src.width - m) / 2; sy = (src.height - m) / 2; sw = sh = m; }
    x.drawImage(src, sx, sy, sw, sh, 0, 0, 120, 120);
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
  const hasSlider = () => { const t = resolveTool(S.cat); return !['transfer', 'hair'].includes(t); };
  function getVal() {
    const t = resolveTool(S.cat);
    if (t === 'look' || S.cat === 'look') return clamp(S.strength / 1.5 * 100, 0, 100);
    if (t === 'paint') return clamp((S.brush.alpha == null ? 0.9 : S.brush.alpha) * 100, 5, 100);
    const o = S.look[t]; return o ? o.amt : 0;
  }
  function setVal(v) {
    v = clamp(Math.round(v), 0, 100);
    const t = resolveTool(S.cat);
    if (t === 'look' || S.cat === 'look') S.strength = +(v / 100 * 1.5).toFixed(2);
    else if (t === 'paint') S.brush.alpha = Math.max(0.05, v / 100);
    else if (S.look[t]) S.look[t].amt = v;
  }
  function paintSlider() {
    const vs = $('mkVs'); vs.hidden = !hasSlider(); if (vs.hidden) return;
    const v = getVal();
    const t = resolveTool(S.cat);
    vs.setAttribute('aria-valuenow', Math.round(v));
    vs.querySelector('.mk-vs-fill').style.height = v + '%';
    vs.querySelector('.mk-vs-knob').style.bottom = v + '%';
    $('mkVsVal').textContent = (t === 'look' || S.cat === 'look') ? Math.round(S.strength * 100) + '%' : Math.round(v);
  }
  function wireSlider() {
    const vs = $('mkVs'); let active = false;
    const fromEvent = ev => { const r = vs.querySelector('.mk-vs-track').getBoundingClientRect(); return clamp(100 * (1 - (ev.clientY - r.top) / r.height), 0, 100); };
    vs.addEventListener('pointerdown', ev => { active = true; vs.classList.add('on'); vs.setPointerCapture(ev.pointerId); beginDrag(); setVal(fromEvent(ev)); paintSlider(); schedule(); ev.preventDefault(); });
    vs.addEventListener('pointermove', ev => { if (!active) return; setVal(fromEvent(ev)); paintSlider(); schedule(); });
    const end = () => { if (!active) return; active = false; vs.classList.remove('on'); endDrag(); };
    vs.addEventListener('pointerup', end); vs.addEventListener('pointercancel', end);
    vs.addEventListener('keydown', ev => { const d = ev.key === 'ArrowUp' || ev.key === 'ArrowRight' ? 5 : ev.key === 'ArrowDown' || ev.key === 'ArrowLeft' ? -5 : 0; if (!d) return; ev.preventDefault(); change(() => setVal(getVal() + d)); paintSlider(); });
  }

  /* ---------- Barra categorie e pannello contestuale ---------- */
  function buildCatbar() {
    const bar = $('mkCatbar'); bar.innerHTML = '';
    const iconOf = c => ({ pelle: 'base', viso: 'blush', occhi: 'shadow', extra: 'paint' }[c.id] || c.id);
    visibleCats().forEach(c => {
      const b = el('button', 'mk-cat', svg(iconOf(c), 22) + '<span>' + (c.id === 'hair' && personaNow() === 'uomo' ? 'Capelli e barba' : c.name) + '</span>');
      b.type = 'button'; b.dataset.cat = c.id; b.setAttribute('aria-pressed', 'false');
      b.addEventListener('click', () => selectCat(c.id));
      bar.appendChild(b);
    });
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
  // Adegua lo Studio al profilo (donna/uomo): barra categorie, testi e stato capelli. Chiamata all'avvio, a ogni navigazione e al cambio profilo.
  function syncPersona() {
    const per = personaNow();
    if (S._per === per) return;
    S._per = per;
    const kick = document.querySelector('#mkEmpty .ui-kicker'), h3 = document.querySelector('#mkEmpty h3');
    if (kick) kick.textContent = per === 'uomo' ? 'Capelli e barba' : 'Trucco su foto';
    if (h3) h3.textContent = per === 'uomo' ? 'Prova capelli e barba su una tua foto' : 'Prova il trucco su una tua foto';
    const esub = document.querySelector('#mkEmpty > p.sub:not(.mk-status)');
    if (esub) {
      if (!esub.dataset.orig) esub.dataset.orig = esub.textContent;
      esub.textContent = per === 'uomo' ? 'Carica un selfie frontale e ben illuminato, oppure scattane uno. Poi scegli taglio e barba e applicali con l’AI. La foto parte verso l’AI solo quando premi Applica e hai dato il consenso nelle Impostazioni.' : esub.dataset.orig;
    }
    const intro = document.querySelector('#panel-makeup .screen-intro');
    if (intro) {
      const t = intro.querySelector('h2'), sb = intro.querySelector('.sub');
      if (t) t.textContent = per === 'uomo' ? 'Capelli e barba' : 'Trucco';
      if (sb) sb.textContent = per === 'uomo' ? 'Prova tagli, barba e baffi su una tua foto: tutto sul dispositivo.' : 'Prova il trucco su una tua foto: tutto sul dispositivo.';
    }
    if (per === 'uomo') S.cat = 'hair';
    if ($('mkCatbar')) buildCatbar();
    try { renderControls(); } catch (e) {}
  }
  function selectCat(id) {
    const bar = $('mkCatbar');
    if (bar) S._catScroll = bar.scrollLeft;
    const group = CATS.find(c => c.id === id) || CAT_BY_ID[id];
    S.cat = group ? group.id : id;
    if (group && group.subs) {
      if (!group.subs.some(s => s.id === S.sub)) S.sub = group.subs[0].id;
    }
    S.adjusting = false;
    const tool = resolveTool(S.cat);
    $('mkStage').classList.toggle('painting', tool === 'paint');
    const ed = $('mkEditor'); if (ed) ed.classList.toggle('mk-paint-on', tool === 'paint');
    S.collapsed = false;
    paintCatbar();
    renderControls();
    paintSlider();
    $('mkHandles').hidden = true;
    refreshTop();
    requestAnimationFrame(() => {
      const on = $('mkCatbar') && $('mkCatbar').querySelector('.mk-cat.on');
      if (on && on.scrollIntoView) on.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'smooth' });
      else if (bar && typeof S._catScroll === 'number') bar.scrollLeft = S._catScroll;
    });
  }

  function swatch(hex, name, on, fn, fin) {
    const b = el('button', 'mk-sw' + (on ? ' on' : '')); b.type = 'button'; b.style.setProperty('--c', hex); b.dataset.fin = fin || ''; b.title = name; b.setAttribute('aria-label', name + (on ? ' (selezionato)' : '')); b.addEventListener('click', fn); return b;
  }
  const cname = (hex, label) => el('p', 'mk-colorname', (label || 'Colore') + ': <b>' + esc(hexName(hex)) + '</b>');
  const row = (cls, ...kids) => { const r = el('div', cls); kids.forEach(k => k && r.appendChild(k)); return r; };
  function pills(items, current, fn, cls) { const r = el('div', cls || 'mk-pills'); items.forEach(([id, label]) => { const b = el('button', 'mk-pill' + (id === current ? ' on' : ''), esc(label)); b.type = 'button'; b.setAttribute('aria-pressed', id === current ? 'true' : 'false'); b.addEventListener('click', () => fn(id)); r.appendChild(b); }); return r; }
  const ensureAmt = key => { if (S.look[key] && S.look[key].amt === 0) S.look[key].amt = DEFAULT_AMT[key] || 40; };

  function saveControlScrolls() {
    const out = {};
    document.querySelectorAll('#mkControls .mk-looks, #mkControls .mk-sw-row, #mkControls .mk-hair-presets, #mkControls .mk-pills').forEach((el, i) => {
      if (el.scrollWidth > el.clientWidth + 4) out[i + ':' + (el.className || '')] = el.scrollLeft;
    });
    S._ctlScroll = out;
    // Preserve vertical scroll of the studio dock (selecting a cut/tint must not jump to top)
    const dock = document.querySelector('#mkEditor .mk-dock-scroll') || document.querySelector('.mk-dock-scroll');
    if (dock) S._dockScrollTop = dock.scrollTop;
  }
  function restoreControlScrolls() {
    const saved = S._ctlScroll || {};
    const dockTop = typeof S._dockScrollTop === 'number' ? S._dockScrollTop : null;
    const apply = () => {
      document.querySelectorAll('#mkControls .mk-looks, #mkControls .mk-sw-row, #mkControls .mk-hair-presets, #mkControls .mk-pills').forEach((el, i) => {
        const key = i + ':' + (el.className || '');
        if (typeof saved[key] === 'number') el.scrollLeft = saved[key];
        // Also center the selected item if present (horizontal strips only)
        const on = el.querySelector('.on, .mk-look.on, .mk-sw.on, .mk-pill.on');
        if (on && on.scrollIntoView && el.scrollWidth > el.clientWidth + 4) {
          try { on.scrollIntoView({ inline: 'center', block: 'nearest', behavior: 'instant' }); } catch (e) {}
        }
      });
      if (dockTop != null) {
        const dock = document.querySelector('#mkEditor .mk-dock-scroll') || document.querySelector('.mk-dock-scroll');
        if (dock) dock.scrollTop = dockTop;
      }
    };
    requestAnimationFrame(() => { apply(); requestAnimationFrame(apply); });
  }

  function appendBuy(box, cat) {
    try {
      const Shop = window.StylistaMakeupShop;
      if (!Shop || !Shop.productBox) return;
      const buyCats = ['lips', 'shadow', 'blush', 'liner', 'lashes', 'brows', 'base', 'concealer', 'contour', 'highlight'];
      if (buyCats.indexOf(cat) < 0) return;
      // forza amt > 0 per mostrare link utili sul colore scelto
      const L = S.look[cat] || {};
      const look = Object.assign({}, S.look, { [cat]: Object.assign({}, L, { amt: L.amt > 0 ? L.amt : 40 }) });
      const node = Shop.productBox(cat, look);
      if (node && !node.hidden) box.appendChild(node);
    } catch (e) { /* facoltativo */ }
  }

  function renderControls() {
    saveControlScrolls();
    const box = $('mkControls'); if (!box) return; box.innerHTML = ''; box.hidden = S.collapsed;
    paintSlider();
    if (S.adjusting) { renderAdjust(box); restoreControlScrolls(); return; }
    const group = CATS.find(c => c.id === S.cat) || CAT_BY_ID[S.cat];
    if (group && group.subs) {
      const subRow = el('div', 'mk-pills mk-subs');
      group.subs.forEach(s => {
        const b = el('button', 'mk-pill' + (S.sub === s.id ? ' on' : ''), s.name);
        b.type = 'button';
        b.setAttribute('aria-pressed', S.sub === s.id ? 'true' : 'false');
        b.addEventListener('click', () => { S.sub = s.id; renderControls(); paintSlider(); });
        subRow.appendChild(b);
      });
      box.appendChild(subRow);
    }
    const cat = resolveTool(S.cat);
    const L = S.look[cat] || {};
    if (S.cat === 'look' || cat === 'look') { renderLooks(box); restoreControlScrolls(); return; }
    if (cat === 'transfer') { renderTransfer(box); restoreControlScrolls(); return; }
    if (cat === 'paint') { renderPaint(box); restoreControlScrolls(); return; }
    if (S.cat === 'glasses') { renderGlasses(box); restoreControlScrolls(); return; }
    if (S.cat === 'hair' || cat === 'hair') { renderHair(box); restoreControlScrolls(); return; }
    const title = (group && group.subs ? (group.subs.find(s => s.id === cat) || {}).name : (group || {}).name) || cat;
    box.appendChild(row('mk-ctl-head', el('b', '', esc(title)), el('span', 'sub', esc(HINT[cat] || ''))));
    // Stili matita (modello) e ciglia — selezione persistente
    if (cat === 'liner' && E.LINER_STYLES) {
      if (!L.style) L.style = 'classic';
      const r = el('div', 'mk-pills mk-liners');
      Object.keys(E.LINER_STYLES).forEach(id => {
        const on = id === L.style, b = el('button', 'mk-liner' + (on ? ' on' : ''));
        b.type = 'button'; b.setAttribute('aria-pressed', on ? 'true' : 'false');
        const cv = el('canvas'); cv.width = 112; cv.height = 64; cv.setAttribute('aria-hidden', 'true');
        E.drawLinerThumb(cv, id, '#15110f');
        b.appendChild(cv); b.appendChild(el('span', '', E.LINER_STYLES[id].name));
        b.addEventListener('click', () => { change(() => { L.style = id; ensureAmt('liner'); }); renderControls(); });
        r.appendChild(b);
      });
      box.appendChild(r);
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
      const mk = (key, label) => { const r = el('div', 'mk-sw-row'); r.appendChild(el('span', 'mk-sw-label', label)); E.SW[cat].forEach(([n, h]) => r.appendChild(swatch(h, n, L[key].toLowerCase() === h, () => { change(() => { L[key] = h; ensureAmt(cat); }); renderControls(); }, L.finish))); const w = el('div', 'mk-sw-group'); w.appendChild(r); w.appendChild(cname(L[key], label)); return w; };
      box.appendChild(mk('color', L.mode === 'solid' ? 'Colore' : 'Colore 1'));
      if (L.mode !== 'solid') box.appendChild(mk('color2', 'Colore 2'));
      appendBuy(box, cat);
      restoreControlScrolls();
      return;
    }
    if (cat === 'base') {
      const r = el('div', 'mk-sw-row'); r.appendChild(el('span', 'mk-sw-label', 'Tono'));
      E.SW.base.forEach(([k, name]) => r.appendChild(swatch(E.baseTone(S.an.skinRGB, k), name, L.tone === k, () => { change(() => { L.tone = k; ensureAmt('base'); }); renderControls(); }, 'matte'))); box.appendChild(r); appendBuy(box, 'base'); restoreControlScrolls(); return;
    }
    if (SWKEY[cat]) {
      const r = el('div', 'mk-sw-row'); r.appendChild(el('span', 'mk-sw-label', 'Colore'));
      E.SW[SWKEY[cat]].forEach(([n, h]) => r.appendChild(swatch(h, n, (L.color || '').toLowerCase() === h, () => { change(() => { L.color = h; ensureAmt(cat); }); renderControls(); }, 'satin'))); box.appendChild(r); box.appendChild(cname(L.color)); appendBuy(box, cat); restoreControlScrolls(); return;
    }
    appendBuy(box, cat);
    const b = el('button', 'secondary mk-small', L && L.amt ? 'Azzera ' + title.toLowerCase() : 'Applica ' + title.toLowerCase()); b.type = 'button';
    b.addEventListener('click', () => { change(() => { L.amt = L.amt ? 0 : DEFAULT_AMT[cat] || 40; }); renderControls(); }); box.appendChild(b);
    restoreControlScrolls();
  }

  /* --- LOOK --- */
  function lookDots(l) { return [l.lips.color, l.shadow.color, l.blush.color].map(c => '<i style="background:' + c + '"></i>').join(''); }
  function applyLook(look, strength) {
    change(() => {
      S.look = U.clone(look);
      S.look.paint = S.look.paint || { strokes: [] };
      S.look.paint.strokes = (S.look.paint.strokes || []);
      if (strength != null) S.strength = strength;
    });
    renderControls();
    // effetto wow: breve flash dorato sullo stage
    const box = $('mkStageBox');
    if (box) {
      box.classList.remove('mk-look-flash');
      void box.offsetWidth;
      box.classList.add('mk-look-flash');
      setTimeout(() => box.classList.remove('mk-look-flash'), 520);
    }
  }
  function currentCode() {
    const D = window.StylistaDressCode; const txt = ($('makeupEvent') && $('makeupEvent').value) || '';
    const det = D ? D.detect(txt || 'smart casual') : { id: 'smart_casual', flags: {} };
    return { codeId: det.id, evening: !!(det.flags && det.flags.evening), label: det.label || '' };
  }
  function seasonNow() { const D = window.StylistaDressCode; let s = null; try { s = D && typeof state !== 'undefined' && state.profile ? D.seasonOf(state.profile) : null; } catch (e) { s = null; } return s || (S.an && S.an.season) || 'autunno'; }

  /* --- STILE CAPELLI (Roadmap Fase 3 §15) --- */
  const HC = window.StylistaHairCatalog;
  const HAIR_TABS = HC ? HC.tabs : [{ id: 'stili', label: 'Stili' }];
  const HAIR_PRESETS = HC ? HC.presets : { stili: [{ id: 's1', name: 'Lisci medi', desc: 'Spalle' }] };
  const findPreset = id => { for (const k of Object.keys(HAIR_PRESETS)) { const f = HAIR_PRESETS[k].find(p => p.id === id); if (f) return f; } return null; };
  const HAIR_FAMILIES = [
    { id: 'neri', label: 'Neri e castani', colors: [
      ['Nero corvino', '#14100e'], ['Nero blu', '#1b1b24'], ['Nero caldo', '#241713'], ['Castano molto scuro', '#2e1b12'],
      ['Castano scuro', '#3b2418'], ['Castano cioccolato', '#4a2c1a'], ['Castano medio', '#5c3a24'], ['Castano cenere', '#5a4a40'],
      ['Castano dorato', '#7a5230'], ['Castano chiaro', '#8a5a34'], ['Castano nocciola', '#94683f'], ['Castano caffè', '#48332a'] ] },
    { id: 'biondi', label: 'Biondi', colors: [
      ['Biondo scuro', '#9a7448'], ['Biondo caramello', '#b07840'], ['Biondo dorato', '#c9a15a'], ['Biondo miele', '#d4b06a'],
      ['Biondo sabbia', '#cdb48a'], ['Biondo cenere', '#c2b49a'], ['Biondo beige', '#d6c3a0'], ['Biondo champagne', '#e3d0a8'],
      ['Biondo chiaro', '#e9d9a8'], ['Biondo platino', '#eee3c6'], ['Biondo ghiaccio', '#ece8dc'], ['Biondo fragola', '#d9a080'] ] },
    { id: 'rossi', label: 'Rossi e rame', colors: [
      ['Rame', '#c45a30'], ['Rame chiaro', '#d27a46'], ['Ramato intenso', '#a8441f'], ['Rosso mogano', '#6e2418'],
      ['Rosso', '#92281c'], ['Rosso fuoco', '#b3261a'], ['Rosso ciliegia', '#8a1a2a'], ['Borgogna', '#5a1228'],
      ['Rosso viola', '#6a1f45'], ['Bordeaux', '#481420'], ['Zenzero', '#c8682c'], ['Rosso rubino', '#9c1830'] ] },
    { id: 'grigi', label: 'Grigi e bianchi', colors: [
      ['Grigio antracite', '#4e4e54'], ['Grigio', '#7a7a7e'], ['Grigio perla', '#a8a8b0'], ['Grigio argento', '#c4c4ca'],
      ['Bianco', '#eeeeee'], ['Sale e pepe', '#8a8680'], ['Argento caldo', '#bdb6aa'], ['Grigio fumo', '#62626c'] ] },
    { id: 'fantasia', label: 'Fantasia', colors: [
      ['Viola', '#5a3a6a'], ['Lavanda', '#a898c8'], ['Lilla', '#c3a8d6'], ['Rosa', '#c9959a'],
      ['Rosa pastello', '#e8bcc6'], ['Rosa confetto', '#e48aa6'], ['Fucsia', '#c42a78'], ['Corallo', '#e8705a'],
      ['Blu notte', '#1c2a58'], ['Blu elettrico', '#2a5ad0'], ['Azzurro ghiaccio', '#9cc4e0'], ['Turchese', '#27a3a0'],
      ['Verde smeraldo', '#1d7a54'], ['Verde menta', '#9ad4b4'], ['Verde bosco', '#254a34'], ['Pesca', '#f0b090'] ] }
  ];
  const HAIR_COLORS = [].concat(...HAIR_FAMILIES.map(f => f.colors));


  /* Anteprima taglio: si parte sempre dalla foto originale; «Accetta» la rende definitiva */
  const HAIR_SNAP_KEYS = ['src', 'pts', 'an', 'engine', 'W', 'H', 'k', 'prev', 'ptsP'];
  function hairSnapshot() { const o = {}; HAIR_SNAP_KEYS.forEach(k => { o[k] = S[k]; }); return o; }
  function hairRestore(silent) {
    if (!S.hairBase) return;
    const keepLook = S.look, keepStrength = S.strength, keepAdjust = S.adjust;
    Object.assign(S, S.hairBase); S.hairBase = null; S.hairState = null;
    if (S.hair) { S.hair.baked = false; S.hair.post = false; }
    S.look = keepLook; S.strength = keepStrength; S.adjust = keepAdjust;
    try { layoutStage(); drawBefore(); renderOrigOverlay(); renderAnalysis(); refreshTop(); renderControls(); renderPreview(); schedule(); } catch (e) {}
    if (!silent) { status('Foto originale ripristinata.'); toast('Foto originale ripristinata'); }
  }
  function hairAccept() {
    S.hairBase = null; S.hairState = null;
    try { drawBefore(); renderControls(); } catch (e) {}
    status('Taglio accettato. Ora puoi continuare con il trucco o salvare.'); toast('Taglio accettato');
  }

  /* ---------- Si tiene la foto originale: dall'AI entrano solo capelli oppure barba ---------- */
  const ALIGN_IDX = [33, 133, 362, 263, 168, 6, 4, 98, 327]; // occhi e naso: non cambiano con taglio o barba
  function fitAffine(from, to) { // minimi quadrati: to ≈ [a b c; d e f] · from
    const M = [[0, 0, 0], [0, 0, 0], [0, 0, 0]], u = [0, 0, 0], v = [0, 0, 0];
    ALIGN_IDX.forEach(i => { const r = [from[i].x, from[i].y, 1]; for (let j = 0; j < 3; j++) { for (let k = 0; k < 3; k++) M[j][k] += r[j] * r[k]; u[j] += r[j] * to[i].x; v[j] += r[j] * to[i].y; } });
    const det = m => m[0][0] * (m[1][1] * m[2][2] - m[1][2] * m[2][1]) - m[0][1] * (m[1][0] * m[2][2] - m[1][2] * m[2][0]) + m[0][2] * (m[1][0] * m[2][1] - m[1][1] * m[2][0]);
    const D = det(M), solve = y => [0, 1, 2].map(c => det(M.map((row, j) => row.map((x, k) => k === c ? y[j] : x))) / D);
    return [solve(u), solve(v)];
  }
  const newCanvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  function featherPoly(W, H, poly, blur) {
    const c = newCanvas(W, H), x = c.getContext('2d');
    x.filter = 'blur(' + Math.max(1, blur).toFixed(1) + 'px)'; x.fillStyle = '#fff'; x.beginPath();
    poly.forEach((p, i) => i ? x.lineTo(p.x, p.y) : x.moveTo(p.x, p.y)); x.closePath(); x.fill();
    return c;
  }
  function cut(img, mask) { const c = newCanvas(mask.width, mask.height), x = c.getContext('2d'); x.drawImage(img, 0, 0); x.globalCompositeOperation = 'destination-in'; x.drawImage(mask, 0, 0); return c; }
  // Tiene dell'immagine AI solo dove cambia davvero (i peli), non la pelle lisciata attorno
  function onlyChanged(ai, orig, fw) {
    const W = orig.width, H = orig.height;
    const soft = img => { const c = newCanvas(W, H), x = c.getContext('2d', { willReadFrequently: true }); x.filter = 'blur(' + Math.max(1, fw * 0.008).toFixed(1) + 'px)'; x.drawImage(img, 0, 0); return x.getImageData(0, 0, W, H).data; };
    const a = soft(ai), b = soft(orig), m = newCanvas(W, H), mx = m.getContext('2d'), id = mx.createImageData(W, H);
    for (let i = 0; i < a.length; i += 4) {
      const d = Math.abs(a[i] - b[i]) * 0.3 + Math.abs(a[i + 1] - b[i + 1]) * 0.59 + Math.abs(a[i + 2] - b[i + 2]) * 0.11;
      id.data[i + 3] = clamp((d - 16) / 24, 0, 1) * 255;
    }
    mx.putImageData(id, 0, 0);
    const grown = newCanvas(W, H), gx = grown.getContext('2d'); gx.filter = 'blur(' + Math.max(1, fw * 0.008).toFixed(1) + 'px)'; gx.drawImage(m, 0, 0); gx.drawImage(m, 0, 0);
    return cut(ai, grown);
  }
  // Per la barba si invia solo il viso: ai motori gratuiti (500 px) arrivano così molti più dettagli
  function faceCrop(src, P, long) {
    const fw = Math.hypot(P[454].x - P[234].x, P[454].y - P[234].y), cx = (P[454].x + P[234].x) / 2;
    const x0 = Math.max(0, cx - fw * 0.75), x1 = Math.min(src.width, cx + fw * 0.75);
    const y0 = Math.max(0, P[10].y - fw * 0.1), y1 = Math.min(src.height, P[152].y + fw * (long ? 1.15 : 0.4));
    const c = newCanvas(Math.round(x1 - x0), Math.round(y1 - y0));
    c.getContext('2d').drawImage(src, x0, y0, x1 - x0, y1 - y0, 0, 0, c.width, c.height);
    return c;
  }
  // Pelle rasata: l'AI la restituisce liscia e pallida; si riporta al colore della guancia originale e le si dà grana
  function addGrain(area, orig, P, fw) {
    const s = Math.max(16, Math.round(fw * 0.1)), patch = newCanvas(s, s), px = patch.getContext('2d', { willReadFrequently: true });
    px.drawImage(orig, P[50].x - s / 2, P[50].y - s / 2, s, s, 0, 0, s, s);
    const d = px.getImageData(0, 0, s, s).data, skin = [0, 0, 0];
    for (let i = 0; i < d.length; i += 4) for (let j = 0; j < 3; j++) skin[j] += d[i + j] / (s * s);
    let dev = 0; for (let i = 0; i < d.length; i += 4) dev += Math.abs(d[i + 1] - skin[1]) / (s * s);
    const ax = area.getContext('2d', { willReadFrequently: true }), id = ax.getImageData(0, 0, area.width, area.height), a = id.data;
    const mean = [0, 0, 0]; let n = 0;
    for (let i = 0; i < a.length; i += 4) if (a[i + 3] > 200) { for (let j = 0; j < 3; j++) mean[j] += a[i + j]; n++; }
    const shift = skin.map((v, j) => (v - mean[j] / Math.max(1, n)) * 0.6), amp = clamp(dev, 4, 9) * 2;
    let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const nw = Math.ceil(area.width / 2), noise = new Float32Array(nw * Math.ceil(area.height / 2));
    for (let i = 0; i < noise.length; i++) noise[i] = (rnd() - 0.5) * amp;
    for (let i = 0; i < a.length; i += 4) {
      if (!a[i + 3]) continue;
      const x = (i / 4) % area.width, y = Math.floor(i / 4 / area.width), g = noise[(y >> 1) * nw + (x >> 1)];
      for (let j = 0; j < 3; j++) a[i + j] += shift[j] + g;
    }
    ax.putImageData(id, 0, 0);
    return area;
  }
  const hexRGB = h => { h = String(h || '#000000').replace('#', ''); if (h.length === 3) h = h.split('').map(ch => ch + ch).join(''); const n = parseInt(h, 16) || 0; return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
  // descrizione a parole del colore (tonalità, luminosità) da dare all'AI insieme al valore esadecimale
  function hairColorDesc(hex) {
    const [r, g, b] = hexRGB(hex).map(v => v / 255), mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, d = mx - mn;
    let hh = 0; if (d) { hh = mx === r ? ((g - b) / d + 6) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; hh *= 60; }
    const s = d ? d / (1 - Math.abs(2 * l - 1)) : 0;
    const lw = l < 0.15 ? 'very dark' : l < 0.32 ? 'dark' : l < 0.55 ? 'medium' : l < 0.78 ? 'light' : 'very light';
    if (s < 0.12) return 'a ' + lw + ' neutral grey/white shade.';
    const hue = hh < 15 || hh >= 345 ? 'red' : hh < 38 ? 'copper-orange' : hh < 62 ? 'golden' : hh < 160 ? 'green' : hh < 200 ? 'teal' : hh < 255 ? 'blue' : hh < 290 ? 'violet' : hh < 330 ? 'magenta-pink' : 'pink-red';
    const warm = (hh < 38 || hh >= 345) ? ' It must read as a warm ' + (l < 0.4 ? 'brown-red' : 'red') + ' with NO purple, pink or magenta cast.' : '';
    const gold = (hue === 'golden' || (hue === 'copper-orange' && l >= 0.5)) ? ' It must read as a natural ' + (l >= 0.55 ? 'blonde' : 'golden-brown') + ' with NO pink, salmon, red, orange or peach cast.' : '';
    return 'a ' + lw + ' ' + hue + ' shade.' + warm + gold;
  }
  // Attaccatura: l'AI tende ad alzarla e a scoprire più fronte. Colonna per colonna si confronta dove iniziano i capelli nella foto
  // originale e in quella AI; dove l'AI li ha alzati, la fronte in più viene ricoperta con i capelli AI (specchiati dall'alto).
  // DISATTIVATO (4.22.7): sui test reali lasciava un blocco di capelli dal bordo netto sulla fronte. Si lascia solo l'istruzione nel prompt.
  const HAIRLINE_FIX = false;
  function lowerHairline(ai, orig, P, fw) {
    const W = orig.width, H = orig.height;
    const xL = Math.max(0, Math.round(P[21].x + fw * 0.03)), xR = Math.min(W, Math.round(P[251].x - fw * 0.03));
    const browTop = Math.min(P[9].y - fw * 0.05, ...[105, 334, 66, 296, 107, 336, 70, 300].map(i => P[i].y - fw * 0.04));
    const yS = Math.min(H - 1, Math.round(browTop)), yTop = Math.max(0, Math.round(P[10].y - fw * 0.55));
    const w = xR - xL, h = yS - yTop;
    if (!(w > 20 && h > 10)) return;
    const region = c => { const t = newCanvas(w, h), x = t.getContext('2d', { willReadFrequently: true }); try { x.filter = 'blur(1.5px)'; } catch (e) {} x.drawImage(c, xL, yTop, w, h, 0, 0, w, h); return x.getImageData(0, 0, w, h).data; };
    const dO = region(orig), dA = region(ai);
    const med = a => { a.sort((p, q) => p - q); return a[a.length >> 1] || 0; };
    const dist = (r, g, b, ref) => { const dr = r - ref[0], dg = g - ref[1], db = b - ref[2]; return Math.sqrt(2 * dr * dr + 4 * dg * dg + 3 * db * db); };
    const patch = (c, cx, cy, rr) => { const x = c.getContext('2d', { willReadFrequently: true }), s = 2 * rr + 1, d = x.getImageData(Math.max(0, Math.round(cx) - rr), Math.max(0, Math.round(cy) - rr), s, s).data, R = [], G = [], B = []; for (let i = 0; i < d.length; i += 4) { R.push(d[i]); G.push(d[i + 1]); B.push(d[i + 2]); } return [R, G, B]; };
    // pelle di riferimento: guance (affidabili anche con frangia) + fronte se è davvero pelle
    const cl = patch(orig, (P[205] || P[50]).x, (P[205] || P[50]).y, 4), cr = patch(orig, (P[425] || P[280]).x, (P[425] || P[280]).y, 4);
    const cheek = [0, 1, 2].map(j => med(cl[j].concat(cr[j])));
    const fr = [[], [], []];
    [0.3, 0.5, 0.7].forEach(f => { const sx = Math.round(w * f); for (let yy = Math.max(0, h - 8); yy < h - 2; yy++) for (let xx = Math.max(0, sx - 3); xx <= Math.min(w - 1, sx + 3); xx++) { const k = (yy * w + xx) * 4; fr[0].push(dO[k]); fr[1].push(dO[k + 1]); fr[2].push(dO[k + 2]); } });
    const fore = [med(fr[0].slice()), med(fr[1].slice()), med(fr[2].slice())];
    const skin = dist(fore[0], fore[1], fore[2], cheek) > 70 ? cheek : [0, 1, 2].map(j => (fore[j] + cheek[j]) / 2);
    let spread = 0; for (let i = 0; i < fr[0].length; i++) spread += dist(fr[0][i], fr[1][i], fr[2][i], skin); spread /= Math.max(1, fr[0].length);
    const Ts = clamp(48 + spread * 1.5, 55, 90);
    const scan = d => { // riga più bassa dei capelli, salendo dalla fronte (0 = nessun capello nella finestra)
      const hl = new Float32Array(w);
      for (let xx = 0; xx < w; xx++) {
        let run = 0, found = 0;
        for (let yy = h - 1; yy >= 0; yy--) { const k = (yy * w + xx) * 4; if (dist(d[k], d[k + 1], d[k + 2], skin) > Ts) { if (++run >= 4) { found = yy + 3; break; } } else run = 0; }
        hl[xx] = found;
      }
      return hl;
    };
    const medf = (arr, r) => { const o = new Float32Array(arr.length); for (let i = 0; i < arr.length; i++) { const win = []; for (let j = Math.max(0, i - r); j <= Math.min(arr.length - 1, i + r); j++) win.push(arr[j]); win.sort((p, q) => p - q); o[i] = win[win.length >> 1]; } return o; };
    const box = (arr, r) => { const o = new Float32Array(arr.length); for (let i = 0; i < arr.length; i++) { let s = 0, n = 0; for (let j = Math.max(0, i - r); j <= Math.min(arr.length - 1, i + r); j++) { s += arr[j]; n++; } o[i] = s / n; } return o; };
    const rm = Math.max(2, Math.round(fw * 0.03));
    const hO = medf(scan(dO), rm), hA = medf(scan(dA), rm);
    const tol = fw * 0.012, cap = fw * 0.22;
    const gap = new Float32Array(w);
    for (let xx = 0; xx < w; xx++) { const g0 = hO[xx] - hA[xx]; gap[xx] = (hA[xx] < 2 || g0 <= tol || g0 > cap) ? 0 : g0; } // differenze oltre il limite = taglio che scopre la fronte per scelta
    const gS = box(gap, Math.max(2, Math.round(fw * 0.02)));
    // l'AI alza l'attaccatura su tutta la fronte; se la differenza è solo in zone isolate (frangia tolta, taglio che scopre i lati) è voluta: non si tocca
    let wide = 0; for (let xx = 0; xx < w; xx++) if (gS[xx] >= 1) wide++;
    if (wide < w * 0.5) return;
    const ax = ai.getContext('2d', { willReadFrequently: true }), raw = ax.getImageData(xL, yTop, w, h), rd = raw.data;
    const out = new ImageData(w, h), od = out.data, fade = Math.max(2, fw * 0.03);
    let any = false;
    for (let xx = 0; xx < w; xx++) {
      const g = gS[xx]; if (g < 1) continue;
      const yo = Math.round(hO[xx]), ya = Math.max(0, yo - Math.round(g));
      for (let y = ya; y < yo; y++) {
        const ys = clamp(ya - 1 - (y - ya), 0, h - 1), k = (y * w + xx) * 4, ks = (ys * w + xx) * 4;
        od[k] = rd[ks]; od[k + 1] = rd[ks + 1]; od[k + 2] = rd[ks + 2]; od[k + 3] = Math.round(clamp((yo - y) / fade, 0, 1) * clamp(g / 3, 0, 1) * 255); any = true;
      }
    }
    if (!any) return;
    const pc = newCanvas(w, h); pc.getContext('2d').putImageData(out, 0, 0);
    ax.save(); try { ax.filter = 'blur(0.8px)'; } catch (e) {} ax.globalCompositeOperation = 'source-over'; ax.globalAlpha = 1; ax.drawImage(pc, xL, yTop); ax.restore();
  }
  /* La fronte sopra le sopracciglia arriva dall'AI e di solito è più chiara/biancastra della pelle vera (guance e resto del viso restano originali),
     e può salire molto sopra l'ovale del viso. Si lavora per pixel: dove il colore è pelle (poco saturo e chiaro: i capelli sono saturi o scuri) si riporta
     il tono a quello delle guance originali, in una fascia larga quanto il viso dalle sopracciglia in su, con bordi morbidi. */
  function matchForeheadTone(out, orig, P, fw) {
    const W = out.width, H = out.height, ox = out.getContext('2d', { willReadFrequently: true });
    const by = (P[9] || P[151] || P[10]).y, xl = P[234].x + fw * 0.03, xr = P[454].x - fw * 0.03;
    const xL = Math.max(0, Math.floor(xl)), xR = Math.min(W, Math.ceil(xr)), yT = Math.max(0, Math.floor(by - fw * 1.5)), yB = Math.min(H, Math.ceil(by - fw * 0.02));
    const w = xR - xL, h = yB - yT; if (w < 20 || h < 10) return;
    const mc = newCanvas(w, h), mx = mc.getContext('2d', { willReadFrequently: true }); const fe = Math.max(2, fw * 0.025);
    mx.filter = 'blur(' + fe.toFixed(1) + 'px)'; mx.fillStyle = '#fff'; mx.fillRect(fe * 1.5, fe * 1.5, w - fe * 3, h - fe * 1.5 - fw * 0.05); // niente bordi netti (in basso la sfumatura è più lunga)
    const md = mx.getImageData(0, 0, w, h).data, img = ox.getImageData(xL, yT, w, h), d = img.data;
    const med = a => { a.sort((p, q) => p - q); return a[a.length >> 1] || 0; };
    const ocx = orig.getContext('2d', { willReadFrequently: true });
    const patch = p => { const r = Math.max(3, Math.round(fw * 0.03)), x = Math.max(0, Math.round(p.x) - r), y = Math.max(0, Math.round(p.y) - r), dd = ocx.getImageData(x, y, 2 * r + 1, 2 * r + 1).data, R = [], G = [], B = []; for (let i = 0; i < dd.length; i += 4) { R.push(dd[i]); G.push(dd[i + 1]); B.push(dd[i + 2]); } return [med(R), med(G), med(B)]; };
    const cl = patch(P[205] || P[50]), cr = patch(P[425] || P[280]);
    const cheek = [0, 1, 2].map(j => (cl[j] + cr[j]) / 2);
    // pelle = chiara e poco satura; capelli = saturi (rame, biondo) o scuri. Peso 0..1 con passaggio morbido
    const skinW = k => {
      const r = d[k], g = d[k + 1], b = d[k + 2], mx2 = Math.max(r, g, b), mn = Math.min(r, g, b), sat = mx2 ? (mx2 - mn) / mx2 : 0, l = .299 * r + .587 * g + .114 * b;
      const sS = 1 - Math.max(0, Math.min(1, (sat - 0.40) / 0.12)), sL = Math.max(0, Math.min(1, (l - 85) / 35));
      return (r >= g * 0.98 && g >= b * 0.9) ? sS * sL : 0;
    };
    const R = [], G = [], B = [];
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const k = (y * w + x) * 4; if (md[k + 3] > 200 && skinW(k) > .9) { R.push(d[k]); G.push(d[k + 1]); B.push(d[k + 2]); } }
    if (R.length < 150) return;
    const cur = [med(R), med(G), med(B)];
    // la fronte è di norma poco più chiara delle guance (+3%)
    const gl = Math.max(.78, Math.min(1.08, (.299 * cheek[0] + .587 * cheek[1] + .114 * cheek[2]) * 1.03 / Math.max(1, .299 * cur[0] + .587 * cur[1] + .114 * cur[2])));
    const g = [0, 1, 2].map(j => { const gj = Math.max(.7, Math.min(1.08, cheek[j] * 1.03 / Math.max(1, cur[j]))); return gl + (gj - gl) * 0.5; }); // luce piena, colore a metà: niente dominanti arancioni
    if (g.every(v => v > .97)) return;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const k = (y * w + x) * 4, a = md[k + 3] / 255; if (a <= 0) continue;
      const w2 = a * skinW(k); if (w2 <= 0) continue;
      for (let j = 0; j < 3; j++) d[k + j] = Math.max(0, Math.min(255, d[k + j] + (d[k + j] * g[j] - d[k + j]) * w2));
    }
    ox.putImageData(img, xL, yT);
  }
  async function keepIdentity(file, base, beardPreset, keepCut) {
    const ai = await fileToCanvas(file, MAX_BIG);
    const det = await E.detect(ai, status), aiPts = E.toPixels(det.landmarks, ai.width, ai.height);
    const P = base.pts, W = base.src.width, H = base.src.height, T = fitAffine(aiPts, P);
    const warped = newCanvas(W, H), wx = warped.getContext('2d');
    wx.drawImage(base.src, 0, 0); // eventuali bordi scoperti restano quelli originali
    wx.setTransform(T[0][0], T[1][0], T[0][1], T[1][1], T[0][2], T[1][2]); wx.drawImage(ai, 0, 0); wx.setTransform(1, 0, 0, 1, 0, 0);
    const fw = Math.hypot(P[454].x - P[234].x, P[454].y - P[234].y), cx = (P[454].x + P[234].x) / 2;
    // tagli corti (rasato, pixie, sfumature) scoprono la fronte per scelta: l'attaccatura originale non vale
    if (HAIRLINE_FIX && !beardPreset && !keepCut) { try { lowerHairline(warped, base.src, P, fw); } catch (e) { console.warn('attaccatura', e); } }
    const out = newCanvas(W, H), o = out.getContext('2d'); o.drawImage(base.src, 0, 0);
    if (beardPreset) {
      // zona barba: sotto il naso, guance basse, mandibola e collo (di più per la barba lunga)
      const drop = fw * (/long|chest/i.test(beardPreset.en || '') ? 1.1 : 0.22);
      const top = [132, 207, 64, 2, 294, 427, 361].map(i => P[i]);
      const jaw = [288, 397, 365, 379, 378, 400, 377, 152, 148, 176, 149, 150, 136, 172, 58].map(i => ({ x: cx + (P[i].x - cx) * 0.99, y: P[i].y + drop * Math.max(0, 1 - Math.abs(P[i].x - cx) / (fw * 0.75)) }));
      const area = cut(warped, featherPoly(W, H, top.concat(jaw), fw * 0.022));
      // per la rasatura si prende tutta la zona: la differenza con la barba corta è troppo lieve
      o.drawImage(/clean-shaven/i.test(beardPreset.en || '') ? addGrain(area, base.src, P, fw) : cut(onlyChanged(warped, base.src, fw), area), 0, 0);
      // la bocca resta quella originale; il bordo alto è un po' abbassato perché i baffi possano coprirlo
      const my = (P[13].y + P[14].y) / 2;
      const lips = [61, 185, 40, 39, 37, 0, 267, 269, 270, 409, 291].map(i => ({ x: P[i].x, y: P[i].y + (my - P[i].y) * 0.25 }))
        .concat([375, 321, 405, 314, 17, 84, 181, 91, 146].map(i => P[i]));
      o.drawImage(cut(base.src, featherPoly(W, H, lips, fw * 0.008)), 0, 0);
      return out;
    }
    // capelli: dall'AI solo l'area intorno alla testa, poi si rimette il viso originale
    const x0 = cx - fw * 1.5, x1 = cx + fw * 1.5, y0 = P[10].y - fw * 1.2, y1 = P[152].y + fw * 1.4;
    o.drawImage(cut(warped, featherPoly(W, H, [{ x: x0, y: y0 }, { x: x1, y: y0 }, { x: x1, y: y1 }, { x: x0, y: y1 }], fw * 0.08)), 0, 0);
    const c = P[4];
    const brows = [70, 63, 105, 66, 107, 9, 336, 296, 334, 293, 300].map(i => P[i]);
    const low = [356, 454, 323, 361, 288, 397, 365, 379, 378, 400, 377, 152, 148, 176, 149, 150, 136, 172, 58, 132, 93, 234, 127].map(i => ({ x: c.x + (P[i].x - c.x) * 0.9, y: c.y + (P[i].y - c.y) * 0.98 }));
    o.drawImage(cut(base.src, featherPoly(W, H, brows.concat(low), fw * 0.035)), 0, 0);
    try { matchForeheadTone(out, base.src, P, fw); } catch (e) { console.warn('tono fronte', e); }
    return out;
  }

  /* Applica taglio capelli via Gemini Image (proxy condiviso o chiave personale) */
  async function applyHaircutViaAI() {
    const H = S.hair || {};
    // una cosa alla volta: nella scheda Barba solo la barba, altrove solo i capelli
    const onBeard = H.tab === 'barba' && personaNow() !== 'donna';
    const preset = onBeard ? null : findPreset(H.selectedId);
    const beard = onBeard ? findPreset(H.beardId) : null;
    if (!preset && !beard && (onBeard || H.mode !== 'tinta')) {
      status('Scegli prima un taglio o una tinta.');
      toast('Scegli un taglio prima di applicare');
      return;
    }
    if (!S.src) {
      status('Carica prima una foto.');
      return;
    }
    if (S.hairState === 'preview' && S.hairBase) hairRestore(true); // il nuovo taglio parte dalla foto originale, non dal precedente
    let key = '';
    try {
      const inp = document.getElementById('apiKeyInput');
      key = (inp && inp.value.trim())
        || (typeof state !== 'undefined' && state.apiKey)
        || localStorage.getItem('wardrobe_mvp_api_key')
        || localStorage.getItem('stylista_api_key')
        || '';
    } catch (e) {}
    const allow = document.getElementById('allowAiTransfer');
    if (allow && !allow.checked) {
      status('Nelle Impostazioni attiva «Consenti invio alle AI».');
      toast('Attiva invio alle AI nelle Impostazioni');
      return;
    }

    // il colore si manda all'AI solo con «Tinta» attiva (con «Mio colore» restano i capelli originali)
    const useTint = !onBeard && H.mode === 'tinta' && !!H.color;
    const colorName = useTint ? ((HAIR_COLORS.find(x => x[1].toLowerCase() === H.color.toLowerCase()) || [''])[0] || hexName(H.color)) : '';
    const styleParts = [];
    if (preset) {
      styleParts.push(preset.en || preset.name);
    }
    let prompt = 'Edit this photo of a real person. Change ONLY the ' + (beard ? 'facial hair (beard and moustache)' : 'hair on the head') + '. ';
    if (styleParts.length) prompt += 'New hairstyle: ' + styleParts.join(', ') + '. ';
    if (beard) prompt += 'New facial hair: ' + (beard.en || beard.name) + '. Use the same color as the natural hair. Keep the hair exactly as in the original photo. ';
    else prompt += 'Do not add, remove or change any beard or moustache. ';
    const amtPct = Math.round(H.amt || 60);
    if (colorName) {
      // Sotto il 60% il colore finale è una via di mezzo tra i capelli naturali e lo swatch: lo si calcola e lo si dà all'AI come colore esatto
      // (prima si chiedeva una «tinta leggera» e, vietando di schiarire, con un biondo su capelli scuri l'AI inventava rosa/salmone).
      let goal = H.color, nat = '';
      if (amtPct < 60) {
        nat = naturalHair();
        if (nat) { const a = hexRGB(nat), b = hexRGB(H.color), f = amtPct / 100; goal = '#' + a.map((v, i) => Math.round(v + (b[i] - v) * f).toString(16).padStart(2, '0')).join(''); }
      }
      const gl = l => { const q = hexRGB(l); return (0.2126 * q[0] + 0.7152 * q[1] + 0.0722 * q[2]) / 255; };
      if (nat) prompt += 'Final hair color: ' + colorName + ' at ' + amtPct + '% intensity, i.e. the natural hair color shifted ' + amtPct + '% toward the target. The result must be exactly ' + goal + ' (RGB ' + hexRGB(goal).join(', ') + '), ' + hairColorDesc(goal) + ' ';
      else prompt += 'Hair color: ' + colorName + ', exactly ' + H.color + ' (RGB ' + hexRGB(H.color).join(', ') + '), ' + hairColorDesc(H.color) + ' ';
      prompt += 'Apply it ONLY to hair strands and scalp, never to skin. Do not shift its hue' + (nat && gl(goal) < gl(nat) ? '' : ' and do not add a pink or red cast') + '. Dye the whole hair evenly from roots to ends. ';
    }
    else if (!beard && naturalHair()) {
      const nat = naturalHair();
      prompt += 'Keep the natural hair color of the original photo: ' + natShade(nat)[2] + ', about ' + nat + ' (RGB ' + hexRGB(nat).join(', ') + '). Do not dye, lighten or darken it. ';
    }
    else if (preset && preset.color) {
      const cn = (HAIR_COLORS.find(x => x[1].toLowerCase() === preset.color.toLowerCase()) || ['', ''])[0];
      if (cn) prompt += 'Hair color: ' + cn + '. ';
    }
    // la frangia copre la fronte per scelta: il divieto assoluto la contraddirebbe
    const en = beard ? '' : String((preset && preset.en) || '').replace(/\bno (fringe|bangs)\b/gi, '');
    const fringe = /fringe|bangs|across the forehead/i.test(en);
    prompt += 'Keep the exact same face, identity, skin tone, eyes, expression, makeup, body, clothing, pose, background and lighting. '
      + 'CRITICAL: keep the natural hairline EXACTLY where it is in the original photo; never raise it (do not expose more forehead) and never lower it. The amount of forehead visible must match the original. '
      + (fringe ? 'Only the fringe described above may fall over the forehead; never tint the skin. '
                : 'Keep the forehead and temple skin free of hair and color. ')
      + 'Photorealistic hair with visible strand texture. No text, logos, extra people, face morphing or beauty filter. '
      + 'Return one edited photorealistic image.';

    status('Applico «' + ((preset || beard || {}).name || 'solo colore') + '»' + (colorName ? ' · ' + colorName + ' ' + amtPct + '%' : '') + ' con AI… fino a un minuto.');
    toast('Generazione taglio in corso…');
    S.busy = true;
    try {
      const input = beard ? faceCrop(S.src, S.pts, /long|chest/i.test(beard.en || "")) : S.src;
      const c = document.createElement('canvas');
      const maxSide = 1280;
      const sc = Math.min(1, maxSide / Math.max(input.width, input.height));
      c.width = Math.round(input.width * sc);
      c.height = Math.round(input.height * sc);
      c.getContext('2d').drawImage(input, 0, 0, c.width, c.height);
      const dataUrl = c.toDataURL('image/jpeg', 0.9);
      const b64 = dataUrl.split(',')[1];
      // copia ≤512 px per i motori gratuiti (Cloudflare FLUX.2 accetta immagini fino a 512x512)
      const sc2 = Math.min(1, 500 / Math.max(input.width, input.height));
      const c2 = document.createElement('canvas');
      c2.width = Math.max(2, Math.round(input.width * sc2));
      c2.height = Math.max(2, Math.round(input.height * sc2));
      c2.getContext('2d').drawImage(input, 0, 0, c2.width, c2.height);
      const b64Small = c2.toDataURL('image/jpeg', 0.9).split(',')[1];

      const preferred = (localStorage.getItem('stylista_tryon_model') || '').trim();
      const modelsToTry = [
        preferred,
        'gemini-3.1-flash-image',
        'gemini-3.1-flash-image-preview',
        'gemini-2.5-flash-image',
        'gemini-3-pro-image-preview'
      ].filter((m, i, a) => m && a.indexOf(m) === i);

      let out = null, lastErr = null, usedModel = '';

      // Proxy Cloudflare Worker (stesso protocollo dello Studio)
      const tryProxy = async () => {
        const cfg = window.STYLISTA_CONFIG || {};
        const proxyUrl = String(cfg.proxyUrl || '').trim();
        if (!proxyUrl) return null;
        status('Invio al proxy Stylista…');
        const token = String(cfg.token || '').trim();
        const headers = { 'Content-Type': 'application/json' };
        // Header come in app.js → proxyJson
        if (token) headers['X-Stylista-Token'] = token;
        try {
          let uid = localStorage.getItem('stylista_uid');
          if (!uid) {
            uid = ((crypto.randomUUID && crypto.randomUUID()) || (Date.now().toString(36) + Math.random().toString(36).slice(2))).replace(/[^A-Za-z0-9_-]/g, '');
            localStorage.setItem('stylista_uid', uid);
          }
          if (uid) headers['X-Stylista-User'] = uid;
        } catch (e) {}
        const res = await fetch(proxyUrl, {
          method: 'POST',
          headers,
          body: JSON.stringify({
            provider: 'gemini-image',
            prompt: prompt,
            images: [b64],
            imagesSmall: [b64Small],
            model: modelsToTry[0] || 'gemini-2.5-flash-image'
          })
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          throw new Error(data.error || data.message || ('Proxy HTTP ' + res.status));
        }
        if (data.image && data.image.data) {
          return { mime: data.image.mime || 'image/png', data: data.image.data, model: 'proxy' };
        }
        throw new Error("Il proxy non ha restituito un\u2019immagine");
      };

      // Chiave Gemini personale (fallback)
      const tryKey = async () => {
        if (!key) return null;
        for (const m of modelsToTry) {
          try {
            status('Provo ' + m + '…');
            const body = {
              contents: [{ role: 'user', parts: [
                { text: prompt },
                { inlineData: { mimeType: 'image/jpeg', data: b64 } }
              ] }],
              generationConfig: { responseModalities: ['TEXT', 'IMAGE'] }
            };
            const res = await fetch('https://generativelanguage.googleapis.com/v1beta/models/' + encodeURIComponent(m) + ':generateContent', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key },
              body: JSON.stringify(body)
            });
            const data = await res.json().catch(() => ({}));
            if (!res.ok) throw new Error((data.error && data.error.message) || ('HTTP ' + res.status));
            const cand = data.candidates && data.candidates[0];
            if (!cand) throw new Error('Nessun risultato');
            if (cand.finishReason && /SAFETY|BLOCK/i.test(String(cand.finishReason))) {
              throw new Error('Bloccato dal filtro sicurezza');
            }
            const ps = (cand.content && cand.content.parts) || [];
            const im = ps.find(p => p.inlineData || p.inline_data);
            if (im) {
              const v = im.inlineData || im.inline_data;
              return { mime: v.mimeType || v.mime_type || 'image/png', data: v.data, model: m };
            }
            throw new Error('Nessuna immagine restituita');
          } catch (e) {
            lastErr = e;
            if (/not found|404|not supported|no longer/i.test((e && e.message) || '')) continue;
          }
        }
        return null;
      };

      // Priorità: proxy Cloudflare (accesso ufficiale) → poi chiave personale
      try {
        out = await tryProxy();
      } catch (e) {
        lastErr = e;
        out = null;
      }
      if (!out) {
        try {
          out = await tryKey();
        } catch (e) {
          lastErr = e;
          out = null;
        }
      }
      if (!out) {
        const detail = (lastErr && lastErr.message) ? lastErr.message : 'proxy o modelli immagine non disponibili';
        throw new Error(detail);
      }
      usedModel = out.model || '';

      const resultUrl = 'data:' + out.mime + ';base64,' + out.data;
      const blob = await (await fetch(resultUrl)).blob();
      const file = new File([blob], 'haircut.jpg', { type: out.mime || 'image/jpeg' });
      const keepHair = JSON.parse(JSON.stringify(H));
      const base = hairSnapshot(), keepLook = S.look, keepStrength = S.strength, keepAdjust = S.adjust;
      status('Ricompongo sulla tua foto…');
      // sui colori chiari (simili alla pelle) i ritocchi locali lasciano un bordo giallo su fronte e tempie: si tiene il risultato dell'AI
      const lightTint = !!colorName && !beard && (hexRGB(H.color)[0] * 0.2126 + hexRGB(H.color)[1] * 0.7152 + hexRGB(H.color)[2] * 0.0722) / 255 > 0.45;
      let merged;
      try { merged = await keepIdentity(file, base, beard, lightTint || !!(preset && preset.g && (preset.g.m || preset.g.len === 'ear'))); }
      catch (e) { console.warn('ricomposizione', e); status('L\u2019immagine generata non mostra un viso riconoscibile: premi di nuovo per riprovare.'); toast('Modifica non applicata'); return; }
      window.dispatchEvent(new Event('stylista:reveal'));
      S.src = merged; S.prev = scaledCopy(merged, base.k); S.an = E.analyze(merged, base.pts);
      S.hairBase = base; S.hairState = 'preview'; S.hairApplied = ((beard || preset) || {}).id || null;
      S.look = keepLook; S.strength = keepStrength; S.adjust = keepAdjust;
      if (S.hair) {
        S.hair.selectedId = keepHair.selectedId;
        S.hair.beardId = keepHair.beardId;
        S.hair.tab = keepHair.tab;
        S.hair.mode = keepHair.mode;
        S.hair.color = keepHair.color;
        S.hair.amt = keepHair.amt;
        // con «Tinta» il colore esatto si riapplica in locale sopra il taglio dell'AI (che sbaglia le tonalità); altrimenti è già nell'immagine
        S.hair.post = !!(colorName && !beard); // anche le tinte chiare: la correzione locale ha la protezione di pelle e viso (skinGuard)
        S.hair.baked = !S.hair.post;
      }
      status('Anteprima' + (preset || beard ? ': ' + (preset || beard).name : '') + (colorName ? ' · ' + colorName : '') + '. Accetta il taglio o torna alla foto originale.');
      toast('Anteprima taglio pronta');
      try { drawBefore(); schedule(); } catch (e) {}
      try { renderControls(); } catch (e) {}
    } catch (e) {
      const msg = (e && e.message) ? e.message : 'errore';
      // Messaggio chiaro e azionabile
      let tip = 'Controlla Impostazioni: chiave Gemini con modelli immagine, oppure proxy attivo.';
      if (/Nessun motore immagine/i.test(msg)) tip = 'Nel Worker servono OPENROUTER_API_KEY e/o il binding Workers AI «AI» (vedi intestazione di stylista-proxy-worker.js).';
      else if (/API key|API_KEY|invalid|permission|403/i.test(msg)) tip = 'Chiave Gemini non valida o senza accesso ai modelli immagine. Aggiornala in Impostazioni.';
      else if (/quota|rate|429/i.test(msg)) tip = 'Quota Gemini esaurita. Riprova più tardi o usa un altro account.';
      else if (/not found|404/i.test(msg)) tip = 'Modello immagine non disponibile su questo account. Serve un modello tipo gemini-2.5-flash-image.';
      status('Taglio AI non riuscito: ' + msg.slice(0, 320) + '. ' + tip);
      toast('Errore taglio AI — vedi messaggio sopra');
    } finally {
      S.busy = false;
    }
  }

  function renderGlasses(box) {
    const G = window.StylistaGlasses, g = S.glasses || (S.glasses = { style: null, frame: 'nero', tint: 'chiare', size: 0, dy: 0 });
    box.appendChild(row('mk-ctl-head', el('b', '', 'Occhiali'), el('span', 'sub', 'Importa una foto della montatura e adattala.')));
    if (!G) { box.appendChild(el('p', 'sub', 'Modulo occhiali non disponibile.')); return; }
    if (!G._hook) { G._hook = true; G.onChange(() => { try { if (S.cat === 'glasses') renderControls(); schedule(); } catch (e) { } }); }
    const isImg = typeof g.style === 'string' && g.style.indexOf('img:') === 0, curId = isImg ? g.style.slice(4) : null;
    /* --- Modelli reali --- */
    box.appendChild(el('div', 'mk-gl-lab', 'Le tue montature'));
    const strip0 = el('div', 'mk-looks mk-gl-styles');
    const imp = el('label', 'mk-look mk-gl-import', '<span>+ Importa foto</span>'); const fi = document.createElement('input'); fi.type = 'file'; fi.accept = 'image/*'; fi.multiple = true; fi.hidden = true; imp.appendChild(fi);
    fi.addEventListener('change', async () => {
      const files = Array.from(fi.files || []); fi.value = ''; let last = null;
      for (const f of files) { try { status('Importo ' + f.name + '…'); last = await G.importFile(f); } catch (e) { status(String(e && e.message || e)); toast('Foto non utilizzabile'); } }
      if (last) { change(() => { g.style = 'img:' + last.id; if (G.autoFit && S.pts) { const af = G.autoFit(S.pts, g.style); g.size = af.size; g.dy = af.dy; g._auto = true; } }); status('Montatura importata e regolata sul viso.'); renderControls(); }
    });
    strip0.appendChild(imp);
    const none = el('button', 'mk-look mk-gl-none' + (!g.style ? ' on' : ''), '<span>Nessuno</span>'); none.type = 'button';
    none.addEventListener('click', () => { change(() => { g.style = null; }); renderControls(); }); strip0.appendChild(none);
    G.models.forEach(m => {
      if (!G.hasModel(m.id)) return;
      const b = el('div', 'mk-look mk-gl-model' + (curId === m.id ? ' on' : '')); b.setAttribute('role', 'button'); b.tabIndex = 0;
      const cv = document.createElement('canvas'); G.modelThumb(cv, m.id); b.appendChild(cv); b.appendChild(el('span', '', esc(m.name)));
      const del = el('button', 'mk-gl-del', '×'); del.type = 'button'; del.setAttribute('aria-label', 'Elimina ' + m.name);
      del.addEventListener('click', ev => { ev.stopPropagation(); if (!confirm('Eliminare «' + m.name + '» dai tuoi modelli?')) return; if (curId === m.id) change(() => { g.style = null; }); G.removeModel(m.id); });
      b.appendChild(del);
      const pick = () => { change(() => { g.style = 'img:' + m.id; if (G.autoFit && S.pts) { const af = G.autoFit(S.pts, g.style); g.size = af.size; g.dy = af.dy; g._auto = true; } }); renderControls(); };
      b.addEventListener('click', pick); b.addEventListener('keydown', ev => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); pick(); } });
      strip0.appendChild(b);
    });
    box.appendChild(strip0);
    if (!G.models.length) box.appendChild(el('p', 'sub', 'Foto frontale su fondo chiaro: togliamo lo sfondo e la mettiamo sul viso (resta sul dispositivo).'));
    const cm = curId && G.models.filter(m => m.id === curId)[0];
    if (cm && !cm.cut) {
      const w = el('label', 'mk-gl-sl', '<span>Pulizia sfondo</span>'); const i = document.createElement('input'); i.type = 'range'; i.min = 15; i.max = 130; i.value = cm.tol;
      i.addEventListener('input', () => { G.setTol(cm.id, +i.value); schedule(); }); w.appendChild(i); box.appendChild(w);
    }
    if (g.style) {
      const sl = (label, key, min, max) => {
        const w = el('label', 'mk-gl-sl', '<span>' + esc(label) + '</span>'); const i = document.createElement('input'); i.type = 'range'; i.min = min; i.max = max; i.value = g[key] || 0;
        i.addEventListener('pointerdown', beginDrag); i.addEventListener('input', () => { g[key] = +i.value; g._auto = false; schedule(); }); i.addEventListener('change', endDrag); w.appendChild(i); box.appendChild(w);
      };
      const autoBtn = el('button', 'secondary mk-small', 'Adatta'); autoBtn.type = 'button';
      autoBtn.addEventListener('click', () => { if (!G.autoFit || !S.pts) return; change(() => { const af = G.autoFit(S.pts, g.style); g.size = af.size; g.dy = af.dy; g._auto = true; }); renderControls(); });
      box.appendChild(autoBtn);
      sl('Larghezza', 'size', -20, 45); sl('Su/giù', 'dy', -20, 25);
    }
    /* --- Montature disegnate (alternativa) --- */
    const dt = document.createElement('details'); dt.className = 'mk-gl-drawn'; dt.open = !!g.style && !isImg;
    dt.appendChild(el('summary', '', 'Forme base'));
    const shape = S.pts ? G.faceShape(S.pts) : 'ovale', rec = G.recommend(shape);
    dt.appendChild(el('p', 'sub mk-gl-tip', 'Viso ' + esc(shape) + ' (stima indicativa). ' + esc(G.SHAPE_TIP[shape] || '')));
    const strip = el('div', 'mk-looks mk-gl-styles');
    G.STYLES.forEach(st => {
      const b = el('button', 'mk-look' + (g.style === st.id ? ' on' : ''), ''); b.type = 'button';
      const cv = document.createElement('canvas'); G.thumb(cv, st.id, g.frame, g.tint); b.appendChild(cv);
      b.appendChild(el('span', '', esc(st.name) + (rec.indexOf(st.id) >= 0 ? ' \u2605' : '')));
      b.addEventListener('click', () => { change(() => { g.style = st.id; if (G.autoFit && S.pts) { const af = G.autoFit(S.pts, st.id); g.size = af.size; g.dy = af.dy; g._auto = true; } }); renderControls(); }); strip.appendChild(b);
    });
    dt.appendChild(strip);
    dt.appendChild(el('p', 'sub', '\u2605 = consigliati per la forma del tuo viso'));
    const sw = (label, items, key, css) => {
      dt.appendChild(el('div', 'mk-gl-lab', esc(label)));
      const r = el('div', 'mk-gl-sw');
      items.forEach(it => {
        const b = el('button', 'mk-gl-dot' + (g[key] === it[0] ? ' on' : ''), ''); b.type = 'button'; b.title = it[1]; b.setAttribute('aria-label', it[1]); b.setAttribute('aria-pressed', g[key] === it[0] ? 'true' : 'false');
        b.style.background = css(it);
        b.addEventListener('click', () => { change(() => { g[key] = it[0]; }); renderControls(); }); r.appendChild(b);
      });
      dt.appendChild(r);
    };
    const FC = { tort: 'linear-gradient(135deg,#8a5524,#2a1608 55%,#d69640)', gold: 'linear-gradient(135deg,#f6e4a2,#b8912e)', silver: 'linear-gradient(135deg,#f2f4f6,#8a9098)', clear: 'repeating-linear-gradient(45deg,#e8edf2 0 4px,#fff 4px 8px)' };
    sw('Colore montatura', G.FRAMES, 'frame', it => FC[it[2]] || it[2]);
    sw('Lenti', G.TINTS, 'tint', it => it[3] === 'grad' ? 'linear-gradient(#333,#ddd)' : it[3] === 'mirror' ? 'linear-gradient(135deg,#96c8eb,#c8aadc)' : (it[2] || '#e6eef5'));
    box.appendChild(dt);
  }
  /* consiglio per tutti i giorni: forma del viso stimata dai punti, un taglio corto, uno medio e uno lungo */
  const DAILY = {
    ovale: ['proporzioni equilibrate: puoi tenere linee morbide senza correggere nulla', ['c19', 'm10', 'l12']],
    tondo: ['serve slanciare: ciocche davanti più lunghe del mento o riga laterale', ['c20', 'm15', 'l14']],
    allungato: ['serve accorciare otticamente: frangia e volume ai lati', ['c21', 'm10', 'l13']],
    quadrato: ['mascella decisa: scalature e ciuffo la ammorbidiscono', ['c19', 'm11', 'l13']],
    cuore: ['fronte più ampia del mento: volume all’altezza della mascella', ['c12', 'm10', 'l14']]
  };
  function faceForm(pts) {
    const gap = (a, b) => Math.hypot(pts[a].x - pts[b].x, pts[a].y - pts[b].y);
    const cheek = Math.max(1, gap(234, 454)), len = gap(10, 152) / cheek, jaw = gap(172, 397) / cheek, fore = gap(54, 284) / cheek;
    if (len > 1.32) return 'allungato';
    if (jaw > 0.86 && len < 1.22) return len < 1.1 && jaw < 0.9 ? 'tondo' : 'quadrato';
    if (jaw < 0.77 && fore / jaw > 1.12) return 'cuore';
    return len < 1.1 ? 'tondo' : 'ovale';
  }
  function renderAdvice(box, H) {
    const pts = (S.hairBase || S).pts, src = (S.hairBase || S).src, cat = window.StylistaHairCatalog;
    if (!pts || !src || !cat || personaNow() === 'uomo') return;
    const form = src._formPick || faceForm(pts), tip = DAILY[form];
    const d = el('section', 'mk-advice');
    d.appendChild(el('b', '', 'Per tutti i giorni ti consiglio'));
    d.appendChild(el('p', 'sub', 'Viso ' + form + ' (stima): ' + tip[0] + '.'));
    const list = el('div', 'mk-advice-list');
    tip[1].forEach((id, i) => {
      const pr = cat.byId[id]; if (!pr) return;
      const b = el('button', 'mk-advice-card' + (H.selectedId === id ? ' on' : ''), cat.thumb(pr) + '<span>' + esc(pr.name || pr.it || id) + '</span><small>' + ['Corto', 'Medio', 'Lungo'][i] + '</small>');
      b.type = 'button'; b.addEventListener('click', () => { H.selectedId = id; renderControls(); });
      list.appendChild(b);
    });
    d.appendChild(list);
    const alt = el('details', '', '<summary>Il mio viso ha un’altra forma</summary>');
    const chips = el('div', 'mk-pills');
    Object.keys(DAILY).forEach(k => { const b = el('button', 'mk-pill' + (k === form ? ' on' : ''), k); b.type = 'button'; b.addEventListener('click', () => { src._formPick = k; renderControls(); }); chips.appendChild(b); });
    alt.appendChild(chips); d.appendChild(alt); box.appendChild(d);
  }
  function renderHair(box) {
    const H = S.hair || (S.hair = { mode: 'mine', tab: 'stili', selectedId: null, color: '#4a2f20', amt: 60, variant: 0 });
    if (!HAIR_PRESETS[H.tab]) { let per = ''; try { per = localStorage.getItem('stylista_persona') || ''; } catch (e) {} H.tab = per === 'uomo' ? 'uomo' : (HAIR_TABS[0] && HAIR_TABS[0].id) || 'stili'; }
    box.appendChild(row('mk-ctl-head', el('b', '', 'Capelli'), el('span', 'sub', 'Taglio → colore (opzionale) → Applica AI')));

    renderAdvice(box, H);
    const modeRow = el('div', 'mk-pills mk-hair-mode');
    [['mine', 'Mio colore'], ['tinta', 'Tinta']].forEach(([id, label]) => {
      const b = el('button', 'mk-pill' + (H.mode === id ? ' on' : ''), label);
      b.type = 'button';
      b.setAttribute('aria-pressed', H.mode === id ? 'true' : 'false');
      b.addEventListener('click', () => { H.mode = id; if (id === 'tinta') H.baked = false; renderControls(); schedule(); });
      modeRow.appendChild(b);
    });
    box.appendChild(modeRow);
    const nat = H.mode === 'mine' ? naturalHair() : '';
    if (nat) {
      const base = (S.hairBase || S).src, shade = natShade(nat);
      const line = el('p', 'mk-nat', (base._natPick ? 'Colore scelto: ' : 'Colore rilevato: ') + shade[0]);
      const dot = el('i', ''); dot.style.background = nat; line.prepend(dot);
      box.appendChild(line);
      const fix = el('div', 'mk-natfix');
      NAT_SHADES.forEach(n => {
        const b = el('button', 'mk-sw' + (n === shade ? ' on' : ''), ''); b.type = 'button'; b.style.background = n[1]; b.title = n[0];
        b.setAttribute('aria-label', 'Il mio colore è ' + n[0]); b.setAttribute('aria-pressed', n === shade ? 'true' : 'false');
        b.addEventListener('click', () => { base._natPick = n[1]; renderControls(); });
        fix.appendChild(b);
      });
      box.appendChild(el('p', 'sub', 'Non è il tuo? Tocca quello giusto.'));
      box.appendChild(fix);
    }

    const per = personaNow();
    if (per === 'uomo') H.gender = 'm'; else if (per === 'donna') H.gender = 'f';
    else if (!H.gender) H.gender = MALE_TABS.includes(H.tab) ? 'm' : 'f';
    { const sp = findPreset(H.selectedId); if (sp && (H.gender === 'm') !== MALE_TABS.includes(sp.tab)) H.selectedId = null; }
    if (H.gender !== 'm') H.beardId = null;
    const genRow = el('div', 'mk-pills mk-hair-gender');
    [['f', 'Femminile'], ['m', 'Maschile']].forEach(([gid, glabel]) => {
      const gb = el('button', 'mk-pill' + (H.gender === gid ? ' on' : ''), glabel);
      gb.type = 'button'; gb.setAttribute('aria-pressed', H.gender === gid ? 'true' : 'false');
      gb.addEventListener('click', () => { H.gender = gid; H.tab = gid === 'm' ? 'uomo' : ((HAIR_TABS.find(t => !MALE_TABS.includes(t.id)) || {}).id || 'lunghi'); renderControls(); });
      genRow.appendChild(gb);
    });
    if (!per) box.appendChild(genRow); // con il profilo scelto (donna/uomo) non serve il selettore
    if (H.gender === 'm' && !MALE_TABS.includes(H.tab)) H.tab = 'uomo';
    if (H.gender === 'f' && MALE_TABS.includes(H.tab)) H.tab = (HAIR_TABS.find(t => !MALE_TABS.includes(t.id)) || {}).id || 'lunghi';
    const tabRow = el('div', 'mk-pills mk-hair-tabs');
    HAIR_TABS.filter(t => H.gender === 'm' ? MALE_TABS.includes(t.id) : !MALE_TABS.includes(t.id)).forEach(t => {
      const b = el('button', 'mk-pill' + (H.tab === t.id ? ' on' : ''), t.label);
      b.type = 'button';
      b.setAttribute('aria-pressed', H.tab === t.id ? 'true' : 'false');
      b.addEventListener('click', () => { H.tab = t.id; renderControls(); });
      tabRow.appendChild(b);
    });
    if (tabRow.children.length > 1) box.appendChild(tabRow);

    const presets = HAIR_PRESETS[H.tab] || [];
    const strip = el('div', 'mk-looks mk-hair-presets');
    // dimensione delle miniature: 2, 3 o 4 per riga (si ricorda la scelta)
    let hcCols = 3; try { const v = parseInt(localStorage.getItem('stylista_hair_cols'), 10); if (v >= 2 && v <= 4) hcCols = v; } catch (e) {}
    strip.style.setProperty('--hc-cols', hcCols);
    const sizeRow = el('div', 'mk-hair-cols'); sizeRow.appendChild(el('span', '', 'Miniature'));
    [2, 3, 4].forEach(n => {
      const sb = el('button', n === hcCols ? 'on' : '', n === 2 ? 'Grandi' : n === 3 ? 'Medie' : 'Piccole'); sb.type = 'button';
      sb.setAttribute('aria-pressed', n === hcCols ? 'true' : 'false');
      sb.addEventListener('click', () => {
        try { localStorage.setItem('stylista_hair_cols', String(n)); } catch (e) {}
        strip.style.setProperty('--hc-cols', n);
        sizeRow.querySelectorAll('button').forEach(x => { const on = x === sb; x.classList.toggle('on', on); x.setAttribute('aria-pressed', on ? 'true' : 'false'); });
      });
      sizeRow.appendChild(sb);
    });
    box.appendChild(sizeRow);
    const selKey = H.tab === 'barba' ? 'beardId' : 'selectedId';
    presets.forEach(p => {
      const on = H[selKey] === p.id;
      const card = el('button', 'mk-look' + (on ? ' on' : ''));
      card.type = 'button';
      card.setAttribute('aria-pressed', on ? 'true' : 'false');
      card.innerHTML = (HC ? '<span class="hc-th">' + HC.thumb(p) + '</span>' : '') + (p.isNew ? '<span class="hc-new">Nuovo</span>' : '') + '<b>' + esc(p.name) + '</b><small>' + esc(p.desc) + '</small>' + (on ? '<span class="mk-hair-check" aria-hidden="true">'+(window.stylistaIcon?window.stylistaIcon('check',14):'')+'</span>' : '');
      card.title = p.name + ' — ' + p.desc;
      card.addEventListener('click', () => {
        // cambio taglio durante l'anteprima: la foto (con il suo colore) resta com'è finché non premi «Applica»; l'AI riparte comunque dall'originale
        H[selKey] = p.id; H.variant = 0;
        status(p.name + ' — premi Applica taglio AI');
        renderControls(); schedule();
      });
      strip.appendChild(card);
    });
    box.appendChild(strip);

    const sumEl = el('p', 'mk-colorname mk-hair-sum', '');
    const updSum = () => {
      const sp = H.tab === 'barba' ? findPreset(H.beardId) : findPreset(H.selectedId);
      const hc = HAIR_COLORS.find(x => x[1].toLowerCase() === (H.color || '').toLowerCase());
      sumEl.innerHTML = 'Si applica: <b>' + esc(sp ? sp.name : 'nessun taglio') + '</b> · ' + (H.mode === 'tinta' ? '<b>' + esc(hc ? hc[0] : hexName(H.color || '#000000')) + ' ' + (H.amt || 60) + '%</b>' : 'colore originale');
    };
    updSum();
    if (H.mode === 'tinta') {
      if (!H.fam) { const cf = HAIR_FAMILIES.find(f => f.colors.some(c => c[1].toLowerCase() === (H.color || '').toLowerCase())); H.fam = cf ? cf.id : 'neri'; }
      box.appendChild(pills(HAIR_FAMILIES.map(f => [f.id, f.label]), H.fam, id => { H.fam = id; renderControls(); }, 'mk-pills mk-hair-fam'));
      const r = el('div', 'mk-sw-row mk-sw-wrap');
      (HAIR_FAMILIES.find(f => f.id === H.fam) || HAIR_FAMILIES[0]).colors.forEach(([n, h]) => {
        r.appendChild(swatch(h, n, (H.color || '').toLowerCase() === h.toLowerCase(), () => {
          H.color = h; H.baked = false; renderControls(); schedule();
        }, 'matte'));
      });
      box.appendChild(r); { const hc = HAIR_COLORS.find(x => x[1].toLowerCase() === (H.color || '').toLowerCase()); box.appendChild(el('p', 'mk-colorname', 'Colore capelli: <b>' + esc(hc ? hc[0] : hexName(H.color || '#000000')) + '</b>')); }
      const w = el('label', 'mk-range', '<span>Intensità</span>');
      const i = el('input'); i.type = 'range'; i.min = 20; i.max = 90; i.value = H.amt || 60;
      const v = el('b', '', (H.amt || 60) + '%');
      i.addEventListener('input', () => { H.amt = +i.value; v.textContent = H.amt + '%'; updSum(); schedule(); });
      w.appendChild(i); w.appendChild(v); box.appendChild(w);
    }

    box.appendChild(sumEl);
    const actions = el('div', 'mk-hair-actions');
    const preview = S.hairState === 'preview' && !!S.hairBase;
    const stale = preview && (S.hairApplied || null) !== (H[selKey] || null); // scelto un altro taglio: l'anteprima mostrata è del precedente
    const ok = el('button', (preview && !stale ? 'secondary' : 'primary') + ' mk-small', preview && !stale ? 'Rigenera' : (personaNow() === 'uomo' ? 'Applica con AI' : 'Applica taglio AI'));
    ok.type = 'button';
    ok.addEventListener('click', async () => {
      if (!(H.tab === 'barba' ? H.beardId : H.selectedId) && !(H.tab !== 'barba' && H.mode === 'tinta')) { status('Scegli uno stile.'); toast('Scegli uno stile'); return; }
      pushUndo(snap());
      try { S.look._hair = JSON.parse(JSON.stringify(H)); } catch (e) {}
      if (H.mode === 'tinta') schedule();
      await applyHaircutViaAI();
    });
    if (preview) {
      const acc = el('button', 'primary mk-small', 'Accetta taglio'); acc.type = 'button'; acc.id = 'mkHairAccept';
      acc.addEventListener('click', hairAccept);
      const rev = el('button', 'secondary mk-small', 'Foto originale'); rev.type = 'button'; rev.id = 'mkHairRevert';
      rev.addEventListener('click', () => hairRestore(false));
      if (!stale) actions.appendChild(acc);
      actions.appendChild(rev);
    }
    actions.appendChild(ok);
    if (H.selectedId || H.beardId || H.mode === 'tinta' || preview) box.appendChild(actions);
    const note = el('p', 'sub', (H.gender === 'm' ? 'Taglio e barba si applicano uno alla volta: accetta il primo, poi scegli il secondo. ' : '') + 'La tinta locale è solo anteprima.'); note.style.cssText = 'white-space:normal;overflow:visible;flex:none;width:100%';
    box.appendChild(note);
  }

  const isNewLook = id => { const l = E.LOOKS.find(x => x.id === id); return !!(l && l.isNew); };
  function renderLooks(box) {
    const rec = E.recommend(S.an, Object.assign({ season: seasonNow() }, currentCode()));
    const strip = el('div', 'mk-looks');
    const card = (id, name, mood, dots, fn, extra) => {
      const isOn = S.activeLookId === id;
      const b = el('button', 'mk-look' + (extra ? ' ' + extra : '') + (isOn ? ' on' : ''), '<span class="mk-look-dots">' + dots + '</span>' + (isNewLook(id) ? '<span class="hc-new">Nuovo</span>' : '') + '<b>' + esc(name) + '</b><small>' + esc(mood) + '</small>');
      b.type = 'button'; b.setAttribute('aria-pressed', isOn ? 'true' : 'false');
      b.addEventListener('click', () => { S.activeLookId = id; fn(); renderControls(); });
      return b;
    };
    strip.appendChild(card('rec', 'Consigliato per te', rec.label, lookDots(rec.look), () => { applyLook(rec.look, 1); toast('Look consigliato applicato. Colori e finish elencati nel riepilogo.'); }, 'is-rec'));
    const LCATS = ['Tutti', 'Giorno', 'Sera', 'Occhi', 'Labbra', 'Tendenze'];
    if (!S.lookCat) S.lookCat = 'Tutti';
    E.LOOKS.filter(l => S.lookCat === 'Tutti' || l.cat === S.lookCat).forEach(l => strip.appendChild(card(l.id, l.name, l.mood, lookDots(l.look), () => applyLook(l.look, 1))));
    box.appendChild(row('mk-ctl-head', el('b', '', 'Look'), el('span', 'sub', E.LOOKS.length + ' look · poi ritocca da Pelle → Occhi → Labbra → Capelli.')));
    box.appendChild(pills(LCATS.map(c => [c, c]), S.lookCat, id => { S.lookCat = id; renderControls(); }, 'mk-pills mk-look-cats'));
    box.appendChild(strip);
    // Elenco colori e materiali del look attivo / consigliato
    const activeLook = (S.activeLookId === 'rec' ? rec.look : (E.LOOKS.find(x => x.id === S.activeLookId) || {}).look) || rec.look;
    const recipe = buildRecipeList(activeLook || S.look);
    box.appendChild(el('div', 'mk-recipe-box', '<h4>Colori e materiali usati</h4>' + recipe));
    try { if (window.StylistaMakeupShop) { const bx = window.StylistaMakeupShop.box(activeLook || S.look); const dd = el('details', 'mk-buy'); dd.appendChild(el('summary', '', 'Dove comprare i prodotti di questo look')); dd.appendChild(bx); box.appendChild(dd); } } catch (e) { /* facoltativo */ }
    box.appendChild(el('p', 'sub mk-rec-reason', esc(rec.reason)));
    const saved = loadSaved();
    if (saved.length) {
      box.appendChild(el('b', 'mk-mini', 'I tuoi look'));
      const s2 = el('div', 'mk-looks');
      saved.forEach(x => { const b = card(x.id || x.name, x.name, new Date(x.date).toLocaleDateString('it-IT'), lookDots(x.look), () => { S.activeLookId = x.id || x.name; applyLook(x.look, x.strength); }); const d = el('span', 'mk-look-del', '×'); d.setAttribute('role', 'button'); d.setAttribute('aria-label', 'Elimina ' + x.name); d.addEventListener('click', ev => { ev.stopPropagation(); storeSaved(loadSaved().filter(y => y.id !== x.id)); renderControls(); }); b.appendChild(d); s2.appendChild(b); });
      box.appendChild(s2);
    }
    const clear = el('button', 'secondary mk-small', 'Togli tutto il trucco'); clear.type = 'button'; clear.addEventListener('click', () => { change(() => { S.look = E.defaultLook(); S.strength = 1; S.activeLookId = null; S.adjust = {}; if (S.look.paint) S.look.paint.strokes = []; }); renderControls(); paintSlider(); toast('Tutti i trucchi rimossi, anche i consigliati.'); }); box.appendChild(clear);
  }

  /* --- Pittura su viso --- */
  function renderPaint(box) {
    box.appendChild(row('mk-ctl-head', el('b', '', 'Pittura su viso'), el('span', 'sub', esc(HINT.paint))));
    const r = el('div', 'mk-sw-row'); r.appendChild(el('span', 'mk-sw-label', 'Colore'));
    E.SW.paint.forEach(([n, h]) => r.appendChild(swatch(h, n, !S.eraser && (S.brush.color || '#e02727') === h, () => { S.brush.color = h; S.eraser = false; renderControls(); }, 'satin'))); box.appendChild(r); if (!S.eraser) box.appendChild(cname(S.brush.color || '#e02727'));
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
    [['lips', 'Labbra'], ['blush', 'Guance'], ['shadow', 'Palpebre'], ['brows', 'Sopracciglia']].forEach(([k, n]) => { if (r.colors[k]) sw.appendChild(swatch(r.colors[k].hex, n + ' · ' + hexName(r.colors[k].hex), false, () => { }, 'satin')); });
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
      const c = U.centroid(pts, E.GROUPS[g]), b = el('button', 'mk-handle' + (g === S.selGroup ? ' on' : '')); b.type = 'button'; b.style.left = clamp(c.x / S.W * 100, 3, 97) + '%'; b.style.top = clamp(c.y / S.H * 100, 3, 97) + '%'; b.setAttribute('aria-label', 'Sposta ' + GROUP_NAMES[g]); b.dataset.g = g;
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
    const lv = (a) => a >= 66 ? 'intenso' : a >= 34 ? 'medio' : 'leggero';
    if (l.base && l.base.amt > 0) lines.push('<li><b>Base</b> · ' + hx(l.base.tone || l.base.color) + '</li>');
    if (l.concealer && l.concealer.amt > 0) lines.push('<li><b>Correttore</b> · ' + lv(l.concealer.amt) + '</li>');
    if (l.contour && l.contour.amt > 0) lines.push('<li><b>Contorno</b> · ' + hx(l.contour.color) + '</li>');
    if (l.highlight && l.highlight.amt > 0) lines.push('<li><b>In evidenza</b> · ' + hx(l.highlight.color) + '</li>');
    if (l.blush && l.blush.amt > 0) lines.push('<li><b>Blush</b> · ' + hx(l.blush.color) + '</li>');
    if (l.lips && l.lips.amt > 0) lines.push('<li><b>Labbra</b> · ' + hx(l.lips.color) + (l.lips.mode !== 'solid' ? ' + ' + hx(l.lips.color2) : '') + ' · finish ' + fin(l.lips.finish) + '</li>');
    if (l.shadow && l.shadow.amt > 0) lines.push('<li><b>Ombretto</b> · ' + hx(l.shadow.color) + (l.shadow.mode !== 'solid' ? ' + ' + hx(l.shadow.color2) : '') + ' · finish ' + fin(l.shadow.finish) + '</li>');
    if (l.liner && l.liner.amt > 0) lines.push('<li><b>Matita occhi</b> · ' + hx(l.liner.color) + '</li>');
    if (l.lashes && l.lashes.amt > 0) lines.push('<li><b>Ciglia</b> · ' + lv(l.lashes.amt) + '</li>');
    if (l.brows && l.brows.amt > 0) lines.push('<li><b>Sopracciglia</b> · ' + hx(l.brows.color) + '</li>');
    if (l.eyeColor && l.eyeColor.amt > 0) lines.push('<li><b>Colore occhi</b> · ' + hx(l.eyeColor.color) + '</li>');
    return lines.length ? '<ul class="mk-notes mk-recipe-list">' + lines.join('') + '</ul>' : '<p class="sub">Nessun prodotto attivo.</p>';
  }

  function summaryHtml() {
    const l = scaledLook();
    const c = currentCode();
    return '<h4>Colori e materiali usati</h4>' + buildRecipeList(l) +
      (l.paint && l.paint.strokes && l.paint.strokes.length ? '<p class="sub">Pittura: ' + l.paint.strokes.length + ' tratti</p>' : '') +
      '<p class="sub">Forza del look ' + Math.round(S.strength * 100) + '% · adattamento ' + (S.autoAdapt ? 'attivo' : 'disattivato') + (S.an ? ' (' + S.an.shape + ', contrasto ' + S.an.contrastLevel + ')' : '') + '.</p>' + (c.label ? '<p class="sub">Occasione indicata: ' + esc(c.label) + '.</p>' : '');
  }
  const HELP_HTML = '<h4>Come si usa</h4><ul class="mk-notes"><li><b>Look</b>: un tocco applica un trucco completo; il cursore verticale ne regola la forza.</li><li><b>Categorie</b>: scegli un distretto in basso, poi colore, finish e intensità (cursore verticale).</li><li><b>Zoom</b>: pizzica con due dita o doppio tocco sulla foto per ingrandire e vedere meglio il trucco; trascina per spostarti, doppio tocco di nuovo per tornare a 1×.</li><li><b>Prima</b>: tocca il cerchio per vedere l\u2019originale, tienilo premuto per confrontare al volo, oppure usa il confronto diviso.</li><li><b>Togli tutto</b>: nel pannello Look, «Togli tutto il trucco» rimuove anche i look consigliati.</li><li><b>Annulla/Ripeti</b>: tornano indietro anche di più modifiche.</li><li><b>Ritocca i punti</b>: sposta labbra, occhi e sopracciglia se il rilevamento è impreciso.</li><li><b>Salva</b>: esporta la foto in PNG alla massima definizione.</li></ul>';

  /* ---------- Collegamenti ---------- */
  function wire() {
    $('mkFileInput').addEventListener('change', e => { openPhoto(e.target.files && e.target.files[0]); e.target.value = ''; });
    $('mkCamInput').addEventListener('change', e => { openPhoto(e.target.files && e.target.files[0]); e.target.value = ''; });
    $('mkChangeInput').addEventListener('change', e => { openPhoto(e.target.files && e.target.files[0]); e.target.value = ''; });
    // Foto del profilo (IndexedDB / localStorage): un solo pulsante, stessa logica della homepage
    (function () {
      const add = async () => {
        try {
          const box = $('mkFileInput') && $('mkFileInput').closest('.mk-empty-actions');
          if (!box) return;
          let b = box.querySelector('.mk-use-profile');
          const ok = await hasProfilePhoto();
          if (!ok) {
            if (b) b.remove();
            return;
          }
          if (b) return; // già presente
          b = document.createElement('button');
          b.type = 'button';
          b.className = 'secondary mk-file mk-use-profile';
          b.textContent = 'Usa la foto del profilo';
          b.addEventListener('click', () => openProfilePhoto());
          box.appendChild(b);
        } catch (e) { /* ok */ }
      };
      setTimeout(add, 400);
      window.addEventListener('stylista:profile-face', add);
      document.addEventListener('wardrobe:navigate', () => setTimeout(add, 200));
    })();
    $('mkBack').addEventListener('click', () => requestClose(false));
    window.addEventListener('popstate', () => { const ed = $('mkEditor'); if (ed && !ed.hidden) { S._edHist = false; requestClose(true); } });
    $('mkUndo').addEventListener('click', doUndo); $('mkRedo').addEventListener('click', doRedo); $('mkSave').addEventListener('click', exportPNG);
    $('mkFav').addEventListener('click', toggleFav);
    $('mkHelp').addEventListener('click', () => sheet(HELP_HTML)); $('mkNotes').addEventListener('click', () => sheet(summaryHtml()));
    $('mkSplitBtn').addEventListener('click', () => { S.split = !S.split; applySplit(); });
    $('mkAdjust').addEventListener('click', () => { S.adjusting = !S.adjusting; $('mkHandles').hidden = !S.adjusting; if (S.adjusting) placeHandles(); renderControls(); refreshTop(); });
    $('mkCollapse').addEventListener('click', () => { S.collapsed = !S.collapsed; $('mkControls').hidden = S.collapsed; $('mkCollapse').setAttribute('aria-expanded', S.collapsed ? 'false' : 'true'); $('mkCollapse').classList.toggle('flip', S.collapsed); $('mkEditor').classList.toggle('mk-collapsed', S.collapsed); });
    // Menu "Altro" (⋯)
    (function () {
      const btn = $('mkMoreBtn'), menu = $('mkMoreMenu'), wrap = $('mkMoreWrap');
      if (!btn || !menu) return;
      const close = () => { menu.hidden = true; btn.setAttribute('aria-expanded', 'false'); };
      const open = () => { menu.hidden = false; btn.setAttribute('aria-expanded', 'true'); };
      btn.addEventListener('click', e => { e.stopPropagation(); menu.hidden ? open() : close(); });
      menu.addEventListener('click', e => { if (e.target.closest('.mk-more-item')) close(); });
      document.addEventListener('click', e => { if (wrap && !wrap.contains(e.target)) close(); });
      document.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
    })();
    // Prima: tocco = inverte; pressione prolungata = mostra l'originale finché tieni premuto
    const bb = $('mkBeforeBtn'); let ht = 0;
    const syncOrigUI = () => {
      const on = !!(S.showOrig || S.hold);
      bb.classList.toggle('on', !!S.showOrig);
      const badge = $('mkOrigBadge');
      if (badge) badge.hidden = !on;
      const box = $('mkStageBox');
      if (box) box.classList.toggle('mk-showing-orig', on);
    };
    bb.addEventListener('pointerdown', ev => {
      ev.preventDefault();
      ht = setTimeout(() => { S.hold = true; syncOrigUI(); renderPreview(); }, 220);
    });
    const rel = () => {
      clearTimeout(ht);
      if (S.hold) {
        S.hold = false; syncOrigUI(); renderPreview();
      } else if (ht) {
        S.showOrig = !S.showOrig; syncOrigUI(); renderPreview();
      }
      ht = 0;
    };
    bb.addEventListener('pointerup', rel);
    bb.addEventListener('pointercancel', () => {
      clearTimeout(ht); ht = 0;
      if (S.hold) { S.hold = false; syncOrigUI(); renderPreview(); }
    });
    // divisore del confronto
    const sp = $('mkSplit'); let drag = false; const mv = ev => { const r = $('mkStage').getBoundingClientRect(); S.splitPos = clamp((ev.clientX - r.left) / r.width, 0.03, 0.97); applySplit(); };
    sp.addEventListener('pointerdown', ev => { drag = true; sp.setPointerCapture(ev.pointerId); ev.preventDefault(); }); sp.addEventListener('pointermove', ev => { if (drag) mv(ev); }); sp.addEventListener('pointerup', () => { drag = false; }); sp.addEventListener('pointercancel', () => { drag = false; });
    wireSlider(); wirePaint(); wireZoom();
  }

  function wireZoom() {
    const st = $('mkStage');
    if (!st || st._zoomWired) return;
    st._zoomWired = true;
    let pointers = new Map();
    let lastDist = 0, lastMid = null, lastTap = 0, lastTapX = 0, lastTapY = 0;
    let panning = false, lastPan = null;

    const getMid = () => {
      const pts = [...pointers.values()];
      if (pts.length < 2) return null;
      return { x: (pts[0].x + pts[1].x) / 2, y: (pts[0].y + pts[1].y) / 2 };
    };
    const getDist = () => {
      const pts = [...pointers.values()];
      if (pts.length < 2) return 0;
      return Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
    };

    st.addEventListener('pointerdown', ev => {
      if (ev.target.closest('.mk-vs, .mk-before, .mk-split, .mk-handles')) return;
      if (S.adjusting || resolveTool(S.cat) === 'paint') return;
      pointers.set(ev.pointerId, { x: ev.clientX, y: ev.clientY });
      try { st.setPointerCapture(ev.pointerId); } catch (e) {}
      if (pointers.size === 2) {
        lastDist = getDist();
        lastMid = getMid();
        panning = false;
        lastPan = null;
      } else if (pointers.size === 1 && S.zoom > 1.01) {
        panning = true;
        lastPan = { x: ev.clientX, y: ev.clientY };
      }
    });

    st.addEventListener('pointermove', ev => {
      if (!pointers.has(ev.pointerId)) return;
      const prevPt = pointers.get(ev.pointerId);
      pointers.set(ev.pointerId, { x: ev.clientX, y: ev.clientY });
      if (pointers.size === 2) {
        const d = getDist(), mid = getMid();
        if (lastDist > 0 && d > 0) {
          const factor = d / lastDist;
          const r = st.getBoundingClientRect();
          setZoom(S.zoom * factor, mid.x - r.left, mid.y - r.top);
        }
        lastDist = d;
        lastMid = mid;
        ev.preventDefault();
      } else if (panning && pointers.size === 1 && S.zoom > 1.01 && lastPan) {
        S.panX += ev.clientX - lastPan.x;
        S.panY += ev.clientY - lastPan.y;
        lastPan = { x: ev.clientX, y: ev.clientY };
        clampPan();
        applyViewTransform();
        ev.preventDefault();
      }
    });

    const endPtr = ev => {
      pointers.delete(ev.pointerId);
      if (pointers.size < 2) { lastDist = 0; lastMid = null; }
      if (pointers.size === 0) { panning = false; lastPan = null; }
      else if (pointers.size === 1 && S.zoom > 1.01) {
        panning = true;
        const p = [...pointers.values()][0];
        lastPan = { x: p.x, y: p.y };
      }
    };
    st.addEventListener('pointerup', endPtr);
    st.addEventListener('pointercancel', endPtr);

    // Double-tap to zoom 2x / reset
    st.addEventListener('pointerup', ev => {
      if (ev.target.closest('.mk-vs, .mk-before, .mk-split, .mk-handles')) return;
      if (S.adjusting || resolveTool(S.cat) === 'paint') return;
      if (pointers.size > 0) return;
      const now = Date.now();
      const r = st.getBoundingClientRect();
      const x = ev.clientX - r.left, y = ev.clientY - r.top;
      if (now - lastTap < 320 && Math.hypot(x - lastTapX, y - lastTapY) < 40) {
        if (S.zoom > 1.2) resetZoom();
        else setZoom(2.2, x, y);
        lastTap = 0;
      } else {
        lastTap = now; lastTapX = x; lastTapY = y;
      }
    });

    // Mouse wheel zoom (desktop)
    st.addEventListener('wheel', ev => {
      if (S.adjusting || resolveTool(S.cat) === 'paint') return;
      ev.preventDefault();
      const r = st.getBoundingClientRect();
      const factor = ev.deltaY < 0 ? 1.12 : 0.9;
      setZoom(S.zoom * factor, ev.clientX - r.left, ev.clientY - r.top);
    }, { passive: false });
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
  document.addEventListener('wardrobe:navigate', syncPersona);
  window.addEventListener('stylista:persona', syncPersona);
  /* foto viso del profilo: priorità IndexedDB (profile_face) → localStorage → file input Profilo */
  const FACE_KEY = 'stylista-face-photo';
  const savedFaceLS = () => { try { return localStorage.getItem(FACE_KEY); } catch (e) { return null; } };
  const pickedFace = () => { const i = document.getElementById('profileFaceInput'); return i && i.files && i.files[0]; };
  async function getProfileFaceDataUrl() {
    // 1) IndexedDB (onboarding / salvataggio profilo)
    try {
      const A = window.StylistaAPI;
      if (A && A.getImageFromIDB) {
        const d = await A.getImageFromIDB('profile_face');
        if (d) return d;
      }
    } catch (e) { /* ok */ }
    // 2) localStorage (casella «Conserva questa foto…»)
    const ls = savedFaceLS();
    if (ls) return ls;
    return null;
  }
  async function hasProfilePhoto() {
    if (pickedFace()) return true;
    return !!(await getProfileFaceDataUrl());
  }
  async function openProfilePhoto() {
    try {
      const file = pickedFace();
      if (file) { openPhoto(file); return; }
      const data = await getProfileFaceDataUrl();
      if (data) {
        const bl = await (await fetch(data)).blob();
        openPhoto(new File([bl], 'profilo.jpg', { type: bl.type || 'image/jpeg' }));
        return;
      }
      toast('Nessuna foto del volto nel profilo. Caricala dalla sezione Profilo (e attiva «Conserva questa foto su questo dispositivo»).');
    } catch (e) {
      console.warn('openProfilePhoto', e);
      toast('Non riesco a caricare la foto del profilo.');
    }
  }
  async function keepFace() {
    const box = document.getElementById('keepFacePhoto'), file = pickedFace();
    try {
      if (box && !box.checked) {
        localStorage.removeItem(FACE_KEY);
      } else if (file) {
        const c = await fileToCanvas(file, 1280);
        const url = c.toDataURL('image/jpeg', 0.86);
        localStorage.setItem(FACE_KEY, url);
        // tieni allineato anche IndexedDB così il pulsante esistente e la homepage la trovano
        try {
          const A = window.StylistaAPI;
          if (A && A.saveImageToIDB) await A.saveImageToIDB('profile_face', url);
          window.dispatchEvent(new Event('stylista:profile-face'));
        } catch (e2) { /* ok */ }
      }
    } catch (e) { console.warn('foto profilo non conservata', e); }
  }
  document.addEventListener('change', e => { if (e.target && (e.target.id === 'profileFaceInput' || e.target.id === 'keepFacePhoto')) keepFace(); });
  function chooseSource() {
    let d = $('mkSource');
    if (!d) {
      d = document.createElement('dialog'); d.id = 'mkSource'; d.className = 'mk-source'; d.setAttribute('aria-labelledby', 'mkSourceTitle');
      d.innerHTML = '<h3 id="mkSourceTitle">Prova capelli e trucco</h3><p>Da quale foto vuoi partire? Meglio di fronte e ben illuminata.</p>'
        + '<button type="button" class="primary" data-src="cam">Scatta una foto</button>'
        + '<button type="button" class="secondary" data-src="gallery">Scegli dalla galleria</button>'
        + '<button type="button" class="secondary" data-src="profile">Usa la foto del profilo</button>'
        + '<button type="button" class="secondary" data-src="last">Usa l\u2019ultima foto</button>'
        + '<button type="button" class="secondary" data-src="">Annulla</button>';
      document.body.appendChild(d);
      d.addEventListener('click', e => {
        const b = e.target.closest('[data-src]'); if (!b && e.target !== d) return;
        const v = b ? b.dataset.src : ''; d.close(); if (!v) return;
        S.wantHair = true;
        if (v === 'last') openPhoto(S.lastFile);
        else if (v === 'profile') openProfilePhoto();
        else $(v === 'cam' ? 'mkCamInput' : 'mkFileInput').click(); // nel gesto dell'utente
      });
    }
    d.querySelector('[data-src="last"]').hidden = !S.lastFile;
    // mostra «Usa la foto del profilo» solo se esiste davvero una foto (IDB / localStorage / input)
    const profBtn = d.querySelector('[data-src="profile"]');
    if (profBtn) {
      profBtn.hidden = true;
      hasProfilePhoto().then(ok => { profBtn.hidden = !ok; });
    }
    if (!d.open) d.showModal();
  }
  // pulsante «Look»: editor sui capelli con la foto della sessione, altrimenti fotocamera
  window.addEventListener('click', ev => {
    const a = ev.target.closest && ev.target.closest('.look-hero');
    if (!a || !$('mkEditor')) return;
    const tab = document.querySelector('[data-mktab="photo"]'); if (tab) tab.click();
    if (S.src) selectCat('hair');
    else chooseSource(); // scelta esplicita: fotocamera, galleria o ultima foto
  }, true); // in cattura: il router ferma la propagazione
  window.StylistaMakeupStudio = { state: S, openPhoto, applyLook, exportPNG, _postTint: postTint }; // _postTint: solo per tests/hair-skin.py
})();
