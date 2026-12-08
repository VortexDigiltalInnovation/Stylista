/* Stylista · prova occhiali
   Disegna la montatura sopra la foto usando i landmark del viso (pupille, inclinazione, larghezza).
   Montature disegnate dal codice: nessuna immagine di marchi, nessun dato inviato. */
(function () {
  'use strict';
  // dimensioni lente (w,h) in unità di distanza pupillare; t = spessore montatura
  var STYLES = [
    { id: 'round', name: 'Tondi', w: .88, h: .88, t: .055, shapes: ['quadrato', 'lungo', 'cuore'] },
    { id: 'panto', name: 'Panto', w: .92, h: .78, t: .065, shapes: ['quadrato', 'ovale'] },
    { id: 'square', name: 'Quadrati', w: .88, h: .78, t: .085, shapes: ['rotondo', 'ovale'] },
    { id: 'rect', name: 'Rettangolari', w: .94, h: .62, t: .07, shapes: ['rotondo', 'ovale'] },
    { id: 'oversize', name: 'Oversize', w: 1.0, h: .92, t: .1, shapes: ['lungo', 'ovale', 'cuore'] },
    { id: 'cat', name: 'Cat-eye', w: .94, h: .74, t: .085, shapes: ['rotondo', 'ovale', 'cuore'] },
    { id: 'butterfly', name: 'Farfalla', w: 1.0, h: .84, t: .095, shapes: ['quadrato', 'ovale'] },
    { id: 'aviator', name: 'Aviator', w: .98, h: .9, t: .035, shapes: ['cuore', 'ovale', 'quadrato'] },
    { id: 'browline', name: 'Browline', w: .9, h: .7, t: .05, shapes: ['rotondo', 'ovale'] },
    { id: 'hex', name: 'Esagonali', w: .88, h: .78, t: .05, shapes: ['rotondo', 'ovale'] },
    { id: 'rimless', name: 'Senza montatura', w: .9, h: .74, t: .012, shapes: ['ovale', 'quadrato', 'rotondo'] },
    { id: 'shield', name: 'Mascherina', w: 1.12, h: .62, t: .0, shapes: ['ovale', 'lungo'], single: true }
  ];
  var FRAMES = [
    ['nero', 'Nero', '#15110f'], ['tartaruga', 'Tartaruga', 'tort'], ['oro', 'Oro', 'gold'], ['argento', 'Argento', 'silver'],
    ['havana', 'Havana chiaro', '#a8743a'], ['rosso', 'Rosso', '#a81f2a'], ['navy', 'Blu navy', '#1c2a58'], ['verde', 'Verde bosco', '#254a34'],
    ['rosa', 'Rosa', '#d98aa4'], ['trasp', 'Trasparente', 'clear'], ['avorio', 'Avorio', '#efe6d4'], ['bordeaux', 'Bordeaux', '#5a1228']
  ];
  var TINTS = [
    ['chiare', 'Chiare', null, 0], ['grigio', 'Grigio', '#2a2a2e', .62], ['marrone', 'Marrone', '#4a3022', .6], ['verde', 'Verde G15', '#2e4a34', .62],
    ['blu', 'Blu', '#1f3a78', .5], ['rosa', 'Rosa', '#d98aa4', .4], ['giallo', 'Giallo', '#e8c64a', .35], ['sfumate', 'Sfumate', '#2a2a2e', 'grad'], ['specchio', 'Specchio', '#8fb8d8', 'mirror']
  ];
  var byId = function (arr, id) { for (var i = 0; i < arr.length; i++) if (arr[i][0] === id) return arr[i]; return arr[0]; };
  var styleOf = function (id) { for (var i = 0; i < STYLES.length; i++) if (STYLES[i].id === id) return STYLES[i]; return STYLES[0]; };

  /* ---------- forma del viso (indicativa) ---------- */
  function dist(a, b) { return Math.hypot(a.x - b.x, a.y - b.y); }
  function faceShape(pts) {
    try {
      var W = dist(pts[234], pts[454]), J = dist(pts[172], pts[397]), F = dist(pts[54], pts[284]), Hh = dist(pts[10], pts[152]);
      var r = Hh / W, jr = J / W, fr = F / W;
      if (r > 1.42) return 'lungo';
      if (r < 1.22) return jr > .8 ? 'quadrato' : 'rotondo';
      if (fr > jr * 1.25) return 'cuore';
      return 'ovale';
    } catch (e) { return 'ovale'; }
  }
  var SHAPE_TIP = { rotondo: 'Montature con angoli (rettangolari, quadrate, cat-eye) allungano e definiscono.', quadrato: 'Forme morbide (tondi, panto, aviator) ammorbidiscono la mascella.', lungo: 'Montature alte e larghe (oversize, tondi) accorciano otticamente il viso.', cuore: 'Montature più larghe in basso (aviator, tondi, cat-eye leggeri) bilanciano la fronte.', ovale: 'Il tuo viso porta quasi ogni forma: scegli in base allo stile.' };
  function recommend(shape) { return STYLES.filter(function (s) { return s.shapes.indexOf(shape) >= 0; }).map(function (s) { return s.id; }); }

  /* ---------- tracciati lente (origine al centro, lato esterno = +x) ---------- */
  function rr(c, x, y, w, h, r) { r = Math.min(r, w / 2, h / 2); c.moveTo(x + r, y); c.lineTo(x + w - r, y); c.quadraticCurveTo(x + w, y, x + w, y + r); c.lineTo(x + w, y + h - r); c.quadraticCurveTo(x + w, y + h, x + w - r, y + h); c.lineTo(x + r, y + h); c.quadraticCurveTo(x, y + h, x, y + h - r); c.lineTo(x, y + r); c.quadraticCurveTo(x, y, x + r, y); }
  function lensPath(c, id, w, h) {
    var a = w / 2, b = h / 2; c.beginPath();
    switch (id) {
      case 'round': c.ellipse(0, 0, a, b, 0, 0, 7); break;
      case 'panto': c.moveTo(-a, -b * .1); c.bezierCurveTo(-a, -b * .95, -a * .3, -b, a * .3, -b); c.bezierCurveTo(a * .95, -b, a, -b * .4, a, b * .05); c.bezierCurveTo(a, b * .8, a * .4, b, 0, b); c.bezierCurveTo(-a * .7, b, -a, b * .6, -a, -b * .1); break;
      case 'square': rr(c, -a, -b, w, h, h * .16); break;
      case 'rect': rr(c, -a, -b, w, h, h * .14); break;
      case 'oversize': rr(c, -a, -b, w, h, h * .3); break;
      case 'cat': c.moveTo(-a, -b * .55); c.bezierCurveTo(-a * .4, -b * .85, a * .5, -b * 1.0, a * 1.06, -b * 1.12); c.bezierCurveTo(a * 1.06, -b * .3, a * .9, b * .5, a * .35, b * .95); c.bezierCurveTo(-a * .2, b * 1.08, -a * .95, b * .75, -a, b * .1); c.closePath(); break;
      case 'butterfly': c.moveTo(-a, -b * .5); c.bezierCurveTo(-a * .3, -b * .95, a * .6, -b * 1.05, a * 1.04, -b * .8); c.bezierCurveTo(a * 1.08, -b * .1, a * .9, b * .7, a * .3, b); c.bezierCurveTo(-a * .4, b * 1.1, -a * 1.0, b * .7, -a, b * .05); c.closePath(); break;
      case 'aviator': c.moveTo(-a, -b * .35); c.bezierCurveTo(-a, -b * .95, a, -b * 1.0, a, -b * .3); c.bezierCurveTo(a, b * .35, a * .35, b * 1.0, -a * .15, b * .98); c.bezierCurveTo(-a * .75, b * .95, -a, b * .35, -a, -b * .35); break;
      case 'browline': c.moveTo(-a, -b); c.lineTo(a, -b); c.lineTo(a, b * .3); c.bezierCurveTo(a, b * .85, a * .5, b, 0, b); c.bezierCurveTo(-a * .6, b, -a, b * .8, -a, b * .3); c.closePath(); break;
      case 'hex': c.moveTo(-a * .55, -b); c.lineTo(a * .55, -b); c.lineTo(a, -b * .1); c.lineTo(a * .6, b); c.lineTo(-a * .6, b); c.lineTo(-a, -b * .1); c.closePath(); break;
      case 'rimless': rr(c, -a, -b, w, h, h * .38); break;
      default: rr(c, -a, -b, w, h, h * .2);
    }
  }
  var tortPat = null;
  function tortoise(ctx) {
    if (tortPat) return tortPat;
    var c = document.createElement('canvas'); c.width = c.height = 72; var x = c.getContext('2d');
    x.fillStyle = '#8a5524'; x.fillRect(0, 0, 72, 72); var seed = 7; var rnd = function () { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    for (var i = 0; i < 26; i++) { x.fillStyle = rnd() > .45 ? 'rgba(34,18,8,.78)' : 'rgba(214,150,64,.7)'; x.beginPath(); x.ellipse(rnd() * 72, rnd() * 72, 4 + rnd() * 10, 3 + rnd() * 6, rnd() * 3, 0, 7); x.fill(); }
    tortPat = ctx.createPattern(c, 'repeat'); return tortPat;
  }
  function frameFill(ctx, key, y0, y1) {
    if (key === 'tort') return tortoise(ctx);
    if (key === 'gold' || key === 'silver') { var g = ctx.createLinearGradient(0, y0, 0, y1); if (key === 'gold') { g.addColorStop(0, '#f6e4a2'); g.addColorStop(.5, '#c9a03c'); g.addColorStop(1, '#8a6a1c'); } else { g.addColorStop(0, '#f2f4f6'); g.addColorStop(.5, '#b4bac0'); g.addColorStop(1, '#7a8088'); } return g; }
    if (key === 'clear') return 'rgba(236,240,244,.55)';
    return key;
  }

  /* ---------- disegno ---------- */
  // o: {style, frame, tint, size, dy}; unit = distanza pupillare in pixel; cx,cy centro ponte; ang rotazione; sxL,sxR scala prospettica
  function drawGlasses(ctx, st, o, cx, cy, unit, ang, sxL, sxR, ears) {
    var f = byId(FRAMES, o.frame), tn = byId(TINTS, o.tint), key = f[2];
    var sz = 1 + (o.size || 0) / 100, w = st.w * sz, h = st.h * sz, t = st.t * (key === 'clear' ? 1.15 : 1);
    var spacing = st.single ? 0 : .55 * sz;
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(ang); ctx.scale(unit, unit);
    var lw = t, fill = frameFill(ctx, key, -h / 2, h / 2);
    var sides = st.single ? [0] : [-1, 1];
    // aste verso le orecchie
    if (ears && t > 0) {
      ctx.save(); ctx.lineCap = 'round'; ctx.strokeStyle = typeof fill === 'string' ? fill : (key === 'tort' ? '#4a2c12' : fill); ctx.globalAlpha = .9; ctx.lineWidth = Math.max(.02, t * .75);
      [-1, 1].forEach(function (s) { var e = ears[s < 0 ? 0 : 1]; if (!e) return; ctx.beginPath(); ctx.moveTo(s * (spacing + w / 2 * (st.single ? .5 : 1)) , -h * .12); ctx.lineTo(e.x, e.y); ctx.stroke(); });
      ctx.restore();
    }
    // ponte
    if (!st.single && t > 0) {
      ctx.save(); ctx.lineWidth = Math.max(.02, t * 1.05); ctx.strokeStyle = typeof fill === 'string' ? fill : (key === 'tort' ? '#4a2c12' : fill); ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(-(spacing - w / 2) + .01, -h * .2); ctx.quadraticCurveTo(0, -h * .42, (spacing - w / 2) - .01, -h * .2); ctx.stroke(); ctx.restore();
    }
    sides.forEach(function (s) {
      ctx.save(); ctx.translate(s * spacing, 0); ctx.scale((s < 0 ? sxL : s > 0 ? sxR : 1) * (s < 0 ? -1 : 1), 1);
      var W2 = st.single ? w : w; lensPath(ctx, st.id, W2, h);
      // lente
      ctx.save(); ctx.clip();
      if (tn[2] || tn[3]) {
        if (tn[3] === 'grad') { var g = ctx.createLinearGradient(0, -h / 2, 0, h / 2); g.addColorStop(0, 'rgba(30,30,34,.7)'); g.addColorStop(1, 'rgba(30,30,34,.05)'); ctx.fillStyle = g; }
        else if (tn[3] === 'mirror') { var g2 = ctx.createLinearGradient(-w / 2, -h / 2, w / 2, h / 2); g2.addColorStop(0, 'rgba(150,200,235,.7)'); g2.addColorStop(.5, 'rgba(90,130,175,.55)'); g2.addColorStop(1, 'rgba(200,170,220,.6)'); ctx.fillStyle = g2; }
        else { ctx.globalAlpha = tn[3]; ctx.fillStyle = tn[2]; }
        ctx.fillRect(-w, -h, w * 2, h * 2); ctx.globalAlpha = 1;
      } else { ctx.fillStyle = 'rgba(190,215,235,.10)'; ctx.fillRect(-w, -h, w * 2, h * 2); }
      var gl = ctx.createLinearGradient(-w / 2, -h / 2, w * .1, h / 2); gl.addColorStop(0, 'rgba(255,255,255,.34)'); gl.addColorStop(.35, 'rgba(255,255,255,.08)'); gl.addColorStop(.36, 'rgba(255,255,255,0)'); ctx.fillStyle = gl; ctx.fillRect(-w, -h, w * 2, h * 2);
      ctx.restore();
      // montatura
      if (t > 0) {
        ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.28)'; ctx.shadowBlur = .05 * 100 / 100 * unit; ctx.shadowOffsetY = .03 * unit;
        ctx.lineJoin = 'round'; ctx.lineWidth = lw; ctx.strokeStyle = fill; lensPath(ctx, st.id, w, h); ctx.stroke();
        ctx.restore();
        if (st.id === 'browline') { ctx.save(); ctx.fillStyle = fill; ctx.beginPath(); ctx.moveTo(-w / 2 - lw / 2, -h / 2 - lw * .9); ctx.lineTo(w / 2 + lw / 2, -h / 2 - lw * .9); ctx.lineTo(w / 2 + lw / 2, -h * .18); ctx.lineTo(-w / 2 - lw / 2, -h * .18); ctx.closePath(); ctx.fill(); ctx.restore(); }
        if (key === 'clear') { ctx.save(); ctx.lineWidth = lw * .25; ctx.strokeStyle = 'rgba(255,255,255,.7)'; lensPath(ctx, st.id, w - lw * .5, h - lw * .5); ctx.stroke(); ctx.restore(); }
      } else { ctx.save(); ctx.lineWidth = .012; ctx.strokeStyle = 'rgba(120,120,130,.6)'; lensPath(ctx, st.id, w, h); ctx.stroke(); ctx.restore(); }
      ctx.restore();
    });
    ctx.restore();
  }
  function apply(ctx, pts, o) {
    if (!o || !o.style) return;
    var st = styleOf(o.style); if (!pts || !pts.length) return;
    var a = pts[468] || mid(pts[33], pts[133]), b = pts[473] || mid(pts[263], pts[362]);
    if (!a || !b) return;
    if (a.x > b.x) { var tmp = a; a = b; b = tmp; }
    var unit = dist(a, b); if (!unit || unit < 8) return;
    var ang = Math.atan2(b.y - a.y, b.x - a.x), cx = (a.x + b.x) / 2, cy = (a.y + b.y) / 2;
    var dyU = ((o.dy || 0) / 100) + .04;
    var nx = -Math.sin(ang), ny = Math.cos(ang);
    cx += nx * unit * dyU; cy += ny * unit * dyU;
    var nose = pts[1] || { x: cx, y: cy }, eL = pts[234], eR = pts[454], sxL = 1, sxR = 1, ears = null;
    if (eL && eR) {
      var dl = dist(nose, eL), dr = dist(nose, eR), m = (dl + dr) / 2 || 1; sxL = Math.max(.9, Math.min(1.1, dl / m)); sxR = Math.max(.9, Math.min(1.1, dr / m));
      var toLocal = function (p) { var dx = p.x - cx, dy = p.y - cy; return { x: (dx * Math.cos(-ang) - dy * Math.sin(-ang)) / unit, y: (dx * Math.sin(-ang) + dy * Math.cos(-ang)) / unit }; };
      var lL = toLocal(eL), lR = toLocal(eR); ears = [{ x: lL.x * .98, y: lL.y - .05 }, { x: lR.x * .98, y: lR.y - .05 }];
    }
    drawGlasses(ctx, st, o, cx, cy, unit, ang, sxL, sxR, ears);
  }
  function mid(p, q) { return p && q ? { x: (p.x + q.x) / 2, y: (p.y + q.y) / 2 } : null; }
  /* miniatura di stile: frame su fondo neutro */
  function thumb(canvas, styleId, frame, tint) {
    var W = canvas.width = 150, H = canvas.height = 70, x = canvas.getContext('2d'); x.clearRect(0, 0, W, H);
    var st = styleOf(styleId); drawGlasses(x, st, { frame: frame || 'nero', tint: tint || 'chiare', size: 0 }, W / 2, H / 2 + 2, 52, 0, 1, 1, null);
  }
  window.StylistaGlasses = { STYLES: STYLES, FRAMES: FRAMES, TINTS: TINTS, apply: apply, thumb: thumb, faceShape: faceShape, recommend: recommend, SHAPE_TIP: SHAPE_TIP, styleOf: styleOf };
})();
