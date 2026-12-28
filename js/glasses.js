/* Stylista · prova occhiali
   Disegna la montatura sopra la foto usando i landmark del viso (pupille, inclinazione, larghezza).
   Montature disegnate dal codice: nessuna immagine di marchi, nessun dato inviato. */
(function () {
  'use strict';
  // dimensioni lente (w,h) in unità di distanza pupillare; t = spessore montatura
  var STYLES = [
    { id: 'square', name: 'Geometrici', w: .9, h: .74, t: .08, shapes: ['rotondo', 'ovale'] },
    { id: 'oversize', name: 'Oversize', w: .92, h: .8, t: .1, shapes: ['lungo', 'ovale', 'cuore', 'quadrato'] },
    { id: 'rect', name: 'Rettangolari', w: .92, h: .68, t: .08, shapes: ['rotondo', 'cuore'] },
    { id: 'cat', name: 'Cat-eye sottile', w: .9, h: .66, t: .06, shapes: ['quadrato', 'cuore'] },
    { id: 'butterfly', name: 'Farfalla', w: .96, h: .8, t: .08, shapes: ['quadrato', 'ovale'] }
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
  var SHAPE_TIP = { rotondo: 'Montature con angoli (rettangolari, quadrate, cat-eye) allungano e definiscono.', quadrato: 'Forme morbide (tondi, aviator) ammorbidiscono la mascella.', lungo: 'Montature alte e larghe (oversize, tondi) accorciano otticamente il viso.', cuore: 'Montature più larghe in basso (aviator, tondi, cat-eye leggeri) bilanciano la fronte.', ovale: 'Il tuo viso porta quasi ogni forma: scegli in base allo stile.' };
  function recommend(shape) { return STYLES.filter(function (s) { return s.shapes.indexOf(shape) >= 0; }).map(function (s) { return s.id; }); }

  /* ---------- montature fotografiche (assets/glasses, licenza MIT) ---------- */
  var FILES = { square: 'square', oversize: 'oversize', rect: 'rect', cat: 'cat', butterfly: 'butterfly' };
  var PHOTO = {}, TORT = new Image(), waiting = [];
  function redraw() { waiting.splice(0).forEach(function (w) { thumb.apply(null, w); }); }
  TORT.onload = redraw; TORT.src = 'assets/glasses/tortoise.webp';
  Object.keys(FILES).forEach(function (id) {
    var p = PHOTO[id] = { img: new Image(), mask: new Image(), n: 0, col: {} };
    var done = function () { if (++p.n === 2) { measure(p); redraw(); } };
    p.img.onload = p.mask.onload = done;
    p.img.src = 'assets/glasses/' + FILES[id] + '.webp'; p.mask.src = 'assets/glasses/' + FILES[id] + '-lens.webp';
  });
  function canvasOf(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
  function measure(p) {   // altezza delle lenti (per la linea degli occhi) e punto di attacco delle aste
    var W = p.img.naturalWidth, H = p.img.naturalHeight, c = canvasOf(W, H), x = c.getContext('2d');
    x.drawImage(p.mask, 0, 0); var m = x.getImageData(0, 0, W, H).data, top = H, bot = 0, i;
    for (i = 3; i < m.length; i += 4) if (m[i] > 128) { var y = (i / 4 / W) | 0; if (y < top) top = y; if (y > bot) bot = y; }
    p.eye = top + .43 * (bot - top);
    x.clearRect(0, 0, W, H); x.drawImage(p.img, 0, 0); var d = x.getImageData(3, 0, 4, H).data;
    for (i = 3; i < d.length; i += 4) if (d[i] > 128) { p.hinge = ((i / 16) | 0) + 6; break; }
    p.hinge = p.hinge || p.eye;
    p.lugs = [];
    p.ready = true;
  }
  function meanLight(img) {
    var c = canvasOf(90, 40), x = c.getContext('2d'); x.drawImage(img, 0, 0, 90, 40); var d = x.getImageData(0, 0, 90, 40).data, s = 0, n = 0;
    for (var i = 0; i < d.length; i += 4) if (d[i + 3] > 128) { s += .299 * d[i] + .587 * d[i + 1] + .114 * d[i + 2]; n++; }
    return s / (n || 1);
  }
  // ricolora la foto conservandone luci e ombre
  function recolor(p, key) {
    if (p.col[key]) return p.col[key];
    if (key === '#141414' || key === byId(FRAMES, 'nero')[2]) { if (p.dark === undefined) p.dark = meanLight(p.img) < 70; if (p.dark) return p.img; }   // il nero della foto resta quello originale
    var W = p.img.naturalWidth, H = p.img.naturalHeight, c = canvasOf(W, H), x = c.getContext('2d');
    if (key === 'tort') { x.fillStyle = TORT.complete && TORT.naturalWidth ? x.createPattern(TORT, 'repeat') : '#6f3f17'; }
    else if (key === 'gold' || key === 'silver') x.fillStyle = frameFill(x, key, p.eye - 190, p.eye + 190);
    else x.fillStyle = key === 'clear' ? '#e8eef4' : key;
    x.fillRect(0, 0, W, H); var col = x.getImageData(0, 0, W, H).data;
    x.clearRect(0, 0, W, H); x.drawImage(p.img, 0, 0);
    p.lugs.forEach(function (l) { if (!l) return; x.strokeStyle = '#2a2624'; x.lineCap = 'round'; x.lineWidth = l.w; x.beginPath(); x.moveTo(l.x, l.y0); x.lineTo(l.x + (l.x < W / 2 ? 2 : -2), l.y1); x.stroke(); });
    var src = x.getImageData(0, 0, W, H), d = src.data, i, sum = 0, n = 0;
    for (i = 0; i < d.length; i += 4) if (d[i + 3] > 128) { sum += .299 * d[i] + .587 * d[i + 1] + .114 * d[i + 2]; n++; }
    var mean = sum / (n || 1);
    for (i = 0; i < d.length; i += 4) {
      if (!d[i + 3]) continue;
      var L = .299 * d[i] + .587 * d[i + 1] + .114 * d[i + 2], sh = Math.max(.6, Math.min(1.25, .55 + .45 * L / mean)), hi = Math.max(0, L - mean) * .6;
      for (var k = 0; k < 3; k++) d[i + k] = col[i + k] * sh + hi;
      if (key === 'clear') d[i + 3] *= .55;
    }
    x.putImageData(src, 0, 0);
    if (key !== 'tort' || TORT.naturalWidth) p.col[key] = c;
    return c;
  }
  function drawPhoto(ctx, p, key, tn, k, env, sxL, sxR) {
    var W = p.img.naturalWidth, H = p.img.naturalHeight, frame = recolor(p, key), lens = canvasOf(W, H), x = lens.getContext('2d');
    var g = x.createLinearGradient(0, p.eye - 130, 0, p.eye + 160), add = function (l) { l.forEach(function (s) { g.addColorStop(s[0], s[1]); }); x.fillStyle = g; };
    if (tn[3] === 'grad') add([[0, 'rgba(24,24,28,.82)'], [.5, 'rgba(40,36,38,.45)'], [1, 'rgba(60,50,45,.06)']]);
    else if (tn[3] === 'mirror') add([[0, 'rgba(190,230,250,.92)'], [.45, 'rgba(70,115,170,.82)'], [1, 'rgba(205,165,215,.78)']]);
    else if (tn[2]) { x.fillStyle = tn[2]; x.globalAlpha = Math.min(1, tn[3] * 1.1); }
    else add([[0, 'rgba(205,230,225,.10)'], [1, 'rgba(200,195,240,.05)']]);
    x.fillRect(0, 0, W, H); x.globalAlpha = 1;
    x.globalCompositeOperation = 'source-atop';
    var r = x.createLinearGradient(W * .2, p.eye - 150, W * .55, p.eye + 120), al = (.08 + .14 * env.lum) * (tn[3] ? 1.3 : .7);
    r.addColorStop(0, 'rgba(255,255,255,0)'); r.addColorStop(.45, 'rgba(255,255,255,' + al.toFixed(3) + ')'); r.addColorStop(.6, 'rgba(255,255,255,0)'); x.fillStyle = r; x.fillRect(0, 0, W, H);
    x.globalCompositeOperation = 'destination-in'; x.drawImage(p.mask, 0, 0);
    var half = function (img, side, sx) { var sw = W / 2, left = side < 0 ? 0 : sw - 1; ctx.drawImage(img, left, 0, sw + 1, H, (side < 0 ? -sw : -1) * sx * k, -p.eye * k, (sw + 1) * sx * k, H * k); };
    [[-1, sxL], [1, sxR]].forEach(function (s) { half(lens, s[0], s[1]); });
    ctx.save(); ctx.shadowColor = 'rgba(20,10,5,' + (.2 + .2 * env.lum).toFixed(3) + ')'; ctx.shadowBlur = Math.abs(ctx.getTransform().a) * .035; ctx.shadowOffsetY = Math.abs(ctx.getTransform().a) * .025;
    [[-1, sxL], [1, sxR]].forEach(function (s) { half(frame, s[0], s[1]); });
    ctx.restore();
  }

  /* ---------- geometria: lente come poligono (origine al centro, lato esterno = +x) ---------- */
  var SHAPES = {   // partenza + curve di Bézier in unità di semiassi
    panto: [[-1, -.2], [-.98, -.82, -.45, -1, .15, -1], [.72, -1, 1.02, -.72, 1, -.18], [.97, .55, .52, 1, -.02, 1], [-.62, 1, -1, .45, -1, -.2]],
    cat: [[-1, -.5], [-.55, -.88, .35, -.86, 1.08, -1.14], [1.1, -.45, .92, .5, .42, .88], [-.05, 1.12, -.72, 1, -.9, .48], [-.99, .2, -1.04, -.3, -1, -.5]],
    butterfly: [[-1, -.55], [-.72, -.98, .45, -1.08, 1.05, -.84], [1.16, -.3, .98, .55, .48, .92], [0, 1.18, -.66, .98, -.88, .46], [-1.02, .12, -1.05, -.3, -1, -.55]],
    aviator: [[-.98, -.55], [-.86, -.98, -.2, -.96, .3, -.95], [.82, -.93, 1.04, -.7, 1, -.25], [.94, .38, .45, .96, -.12, 1.02], [-.58, 1.06, -.82, .42, -.93, .02], [-1, -.18, -1.03, -.38, -.98, -.55]],
    browline: [[-1, -.62], [-.75, -.98, .65, -1.04, 1.02, -.8], [1.06, .05, .86, .86, .08, .98], [-.62, 1.05, -1, .55, -1, -.62]]
  };
  var SUPER = { round: [2, 2], square: [4.2, 3.6], rect: [4.6, 3.4], oversize: [3, 2.7], rimless: [3.6, 2.8] };
  function lensPts(id, w, h) {
    var a = w / 2, b = h / 2, P = [], i, k;
    if (id === 'hex') {
      var V = [[-.56, -1], [.56, -1], [1.02, -.12], [.6, 1], [-.6, 1], [-1.02, -.12]];
      for (i = 0; i < 6; i++) {
        var p = V[(i + 5) % 6], q = V[i], r = V[(i + 1) % 6], s = [q[0] + (p[0] - q[0]) * .14, q[1] + (p[1] - q[1]) * .14], e = [q[0] + (r[0] - q[0]) * .14, q[1] + (r[1] - q[1]) * .14];
        for (k = 0; k <= 8; k++) { var t = k / 8, u = 1 - t; P.push([a * (u * u * s[0] + 2 * u * t * q[0] + t * t * e[0]), b * (u * u * s[1] + 2 * u * t * q[1] + t * t * e[1])]); }
        for (k = 1; k < 8; k++) { var nx2 = V[(i + 1) % 6], e2 = [nx2[0] + (q[0] - nx2[0]) * .14, nx2[1] + (q[1] - nx2[1]) * .14]; P.push([a * (e[0] + (e2[0] - e[0]) * k / 8), b * (e[1] + (e2[1] - e[1]) * k / 8)]); }
      }
    } else if (SHAPES[id]) {
      var S = SHAPES[id], c = S[0];
      for (i = 1; i < S.length; i++) {
        var g = S[i];
        for (k = 0; k < 24; k++) { var t2 = k / 24, m = 1 - t2, A = m * m * m, B = 3 * m * m * t2, C = 3 * m * t2 * t2, D = t2 * t2 * t2; P.push([a * (A * c[0] + B * g[0] + C * g[2] + D * g[4]), b * (A * c[1] + B * g[1] + C * g[3] + D * g[5])]); }
        c = [g[4], g[5]];
      }
    } else {
      var n = SUPER[id] || [3, 3];
      for (i = 0; i < 96; i++) { var th = i / 96 * Math.PI * 2, cs = Math.cos(th), sn = Math.sin(th); P.push([a * Math.sign(cs) * Math.pow(Math.abs(cs), 2 / n[0]), b * Math.sign(sn) * Math.pow(Math.abs(sn), 2 / n[1])]); }
    }
    return P;
  }
  function trace(c, P) { c.moveTo(P[0][0], P[0][1]); for (var i = 1; i < P.length; i++) c.lineTo(P[i][0], P[i][1]); c.closePath(); }
  // contorno esterno della montatura: spessore diverso sopra, sotto, ai lati e al musetto (tutti i contorni girano in senso orario)
  function outerPts(P, w, h, T) {
    var a = w / 2, b = h / 2, n = P.length;
    return P.map(function (p, i) {
      var q = P[(i + n - 1) % n], r = P[(i + 1) % n], dx = r[0] - q[0], dy = r[1] - q[1], l = Math.hypot(dx, dy) || 1, nx = dy / l, ny = -dx / l;
      var u = p[0] / a, v = p[1] / b, up = Math.max(0, -v), dn = Math.max(0, v);
      var th = T.side + (T.top - T.side) * up * up + (T.bot - T.side) * dn * dn + T.end * Math.exp(-((u - 1) * (u - 1) + (v + .75) * (v + .75)) * 7);
      return [p[0] + nx * th, p[1] + ny * th];
    });
  }
  var tortPat = null;
  function tortoise(ctx) {
    if (tortPat) return tortPat;
    var c = document.createElement('canvas'); c.width = c.height = 192; var x = c.getContext('2d');
    x.fillStyle = '#6f3f17'; x.fillRect(0, 0, 192, 192); var seed = 7; var rnd = function () { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    var COL = ['rgba(28,13,5,', 'rgba(28,13,5,', 'rgba(205,138,52,', 'rgba(150,82,28,'];
    for (var i = 0; i < 90; i++) {
      var px = rnd() * 192, py = rnd() * 192, r = 7 + rnd() * 20, col = COL[(rnd() * 4) | 0];
      var g = x.createRadialGradient(px, py, 0, px, py, r); g.addColorStop(0, col + '.95)'); g.addColorStop(.55, col + '.7)'); g.addColorStop(1, col + '0)');
      x.fillStyle = g; x.fillRect(px - r, py - r, r * 2, r * 2);
    }
    tortPat = ctx.createPattern(c, 'repeat');
    if (tortPat.setTransform) tortPat.setTransform(new DOMMatrix([.0042, 0, 0, .0042, 0, 0]));   // le coordinate sono in distanze pupillari
    return tortPat;
  }
  function frameFill(ctx, key, y0, y1) {
    if (key === 'tort') return tortoise(ctx);
    var g = ctx.createLinearGradient(0, y0, 0, y1), add = function (l) { l.forEach(function (s) { g.addColorStop(s[0], s[1]); }); return g; };
    if (key === 'gold') return add([[0, '#8d6a22'], [.12, '#fff3c4'], [.3, '#c79c3c'], [.55, '#7c5a18'], [.8, '#efd584'], [1, '#8a6a20']]);
    if (key === 'silver') return add([[0, '#6f757c'], [.12, '#ffffff'], [.3, '#b9c0c7'], [.55, '#656b73'], [.8, '#e6eaee'], [1, '#777d85']]);
    if (key === 'clear') return 'rgba(232,238,244,.42)';
    return add([[0, shade(key, .2)], [.35, key], [1, shade(key, -.25)]]);   // acetato: più chiaro sopra, più profondo sotto
  }
  function shade(hex, k) { var n = parseInt(String(hex).slice(1), 16), f = function (v) { return Math.round(k > 0 ? v + (255 - v) * k : v * (1 + k)); }; return '#' + [n >> 16 & 255, n >> 8 & 255, n & 255].map(function (v) { return ('0' + f(v).toString(16)).slice(-2); }).join(''); }

  /* ---------- luce della scena: campiono guance e fronte per adattare ombre, riflessi e colore della montatura ---------- */
  var ENV = { lum: .6, dir: 0, rgb: [255, 255, 255] }, SNAP = null, SNAPC = null;
  function sampleEnv(ctx, pts) {
    var env = { lum: .6, dir: 0, rgb: [255, 255, 255] };
    try {
      var cv = ctx.canvas, W = cv.width, H = cv.height, fw = dist(pts[234], pts[454]) || 100, r = Math.max(4, fw * .05);
      var patch = function (p) {
        if (!p) return null;
        var x = Math.max(0, Math.round(p.x - r)), y = Math.max(0, Math.round(p.y - r)), w = Math.min(W - x, Math.round(2 * r)), h = Math.min(H - y, Math.round(2 * r));
        if (w < 2 || h < 2) return null;
        var d = ctx.getImageData(x, y, w, h).data, R = 0, G = 0, B = 0, n = 0;
        for (var i = 0; i < d.length; i += 8) { R += d[i]; G += d[i + 1]; B += d[i + 2]; n++; }
        return n ? [R / n, G / n, B / n] : null;
      };
      var cl = patch(pts[205]), cr = patch(pts[425]), fh = patch(pts[151] || pts[10]);
      env.skin = [cl || cr, cr || cl];
      var L = function (c) { return c ? (.299 * c[0] + .587 * c[1] + .114 * c[2]) / 255 : null; };
      var ll = L(cl), lr = L(cr), lf = L(fh), arr = [ll, lr, lf].filter(function (v) { return v != null; });
      if (arr.length) env.lum = Math.max(.15, Math.min(1, arr.reduce(function (q, v) { return q + v; }, 0) / arr.length));
      if (ll != null && lr != null) env.dir = Math.max(-1, Math.min(1, (lr - ll) / ((lr + ll) || 1) * 3));
      var cs = [cl, cr, fh].filter(Boolean);
      if (cs.length) { var m = [0, 1, 2].map(function (k) { return cs.reduce(function (q, c) { return q + c[k]; }, 0) / cs.length; }), mx = Math.max(m[0], m[1], m[2]) || 1; env.rgb = m.map(function (v) { return Math.round(v / mx * 255); }); }
    } catch (e) { }
    return env;
  }
  function snapshot(ctx) {
    try {
      var cv = ctx.canvas; if (!SNAPC) SNAPC = document.createElement('canvas');
      if (SNAPC.width !== cv.width || SNAPC.height !== cv.height) { SNAPC.width = cv.width; SNAPC.height = cv.height; }
      var sc = SNAPC.getContext('2d'); sc.setTransform(1, 0, 0, 1, 0, 0); sc.globalCompositeOperation = 'source-over'; sc.clearRect(0, 0, SNAPC.width, SNAPC.height); sc.drawImage(cv, 0, 0);
      return SNAPC;
    } catch (e) { return null; }
  }
  function solidOf(key, fill) { if (key === 'tort') return '#4a2c12'; if (key === 'gold') return '#b8912e'; if (key === 'silver') return '#9aa0a8'; if (key === 'clear') return '#dfe6ec'; return typeof fill === 'string' && fill.charAt(0) === '#' ? fill : '#222222'; }
  function hexA(hex, a) { var h = String(hex).replace('#', ''); if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2]; var n = parseInt(h, 16) || 0; return 'rgba(' + (n >> 16 & 255) + ',' + (n >> 8 & 255) + ',' + (n & 255) + ',' + a + ')'; }

  /* ---------- disegno ---------- */
  // spessori per forma (in distanze pupillari): acetato pieno o filo di metallo
  var RIM = {
    round: [.062, .05, .045, .03], panto: [.09, .055, .045, .045], square: [.11, .075, .065, .045], rect: [.085, .062, .052, .04],
    oversize: [.125, .095, .08, .05], cat: [.105, .055, .042, .055], butterfly: [.105, .065, .05, .045], hex: [.055, .045, .042, .025],
    browline: [.14, .024, .02, .06], aviator: [.028, .026, .024, .012]
  };
  // o: {style, frame, tint, size, dy}; unit = distanza pupillare in pixel; cx,cy centro ponte; ang rotazione; sxL,sxR scala prospettica
  function drawGlasses(ctx, st, o, cx, cy, unit, ang, sxL, sxR, ears) {
    var env = ENV, f = byId(FRAMES, o.frame), tn = byId(TINTS, o.tint), key = f[2];
    var sz = 1 + (o.size || 0) / 100, w = st.w * sz, h = st.h * sz;
    var spacing = st.single ? 0 : .55 * sz, lum = env.lum;
    var metalKey = key === 'gold' || key === 'silver', rimless = st.id === 'rimless', shield = !!st.single;
    var wire = !shield && (metalKey || st.id === 'aviator' || rimless);
    var R = RIM[st.id] || [.03, .03, .03, 0];
    var T = wire && st.id !== 'browline' ? { top: .027, side: .025, bot: .023, end: .012 } : { top: R[0], side: R[1], bot: R[2], end: R[3] };
    var sdx = -env.dir * .035, shA = (.18 + .24 * lum).toFixed(3);                  // ombra: cade dal lato opposto alla luce
    var dk = .62 + .38 * Math.min(1, lum * 1.25), scene = 'rgb(' + Math.round(env.rgb[0] * dk) + ',' + Math.round(env.rgb[1] * dk) + ',' + Math.round(env.rgb[2] * dk) + ')';
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(ang); ctx.scale(unit, unit); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    var fill = frameFill(ctx, key, -h / 2 - T.top, h / 2 + T.bot), solid = solidOf(key, key.charAt(0) === '#' ? key : '');
    var trim = metalKey ? fill : (rimless || st.id === 'aviator' || shield ? frameFill(ctx, 'silver', -h / 2, h / 2) : fill);   // minuteria e filo sottile
    if (rimless && !metalKey) solid = '#9aa0a8';
    var cast = function (near) { ctx.shadowColor = 'rgba(15,8,4,' + (near ? (shA * 1.25).toFixed(3) : shA) + ')'; ctx.shadowBlur = (near ? .016 : .08) * unit; ctx.shadowOffsetX = sdx * unit * (near ? .3 : 1); ctx.shadowOffsetY = (near ? .012 : .048) * unit; };
    var flat = function () { ctx.shadowColor = 'transparent'; ctx.shadowBlur = 0; ctx.shadowOffsetX = ctx.shadowOffsetY = 0; };
    var line = function (path, width, style) { ctx.lineWidth = width; ctx.strokeStyle = style; ctx.beginPath(); path(); ctx.stroke(); };
    var sides = shield ? [0] : [-1, 1];

    var ph = PHOTO[st.id], pk = 0;
    if (ph && ph.ready) { pk = 2.08 * sz / ph.img.naturalWidth; hx = 1.02 * sz; hy = (ph.hinge - ph.eye) * pk; wire = false; T.side = .06; }

    // aste: partono dal musetto, si assottigliano e sfumano dietro l'orecchio
    var hx = spacing + w / 2 + (shield ? -.01 : T.side * .6), hy = -h * (shield ? .22 : .27);
    if (ears) [-1, 1].forEach(function (s) {
      var e = ears[s < 0 ? 0 : 1], x0 = s * hx; if (!e || s * (e.x - x0) < .03) return;
      var t0 = wire ? .026 : Math.max(.05, T.side * .95), t1 = t0 * .55, mx = (x0 + e.x) / 2, my = Math.min(hy, e.y) - .015;
      var end = skinReach(ctx, env.skin && env.skin[s < 0 ? 0 : 1], x0, hy, mx, my, e.x, e.y);   // oltre questo punto ci sono capelli o orecchio
      var g = ctx.createLinearGradient(x0, 0, e.x, 0); g.addColorStop(0, hexA(solid, 1)); g.addColorStop(end * .7, hexA(solid, .9)); g.addColorStop(end, hexA(solid, 0));
      var arm = function () { ctx.moveTo(x0, hy - t0 / 2); ctx.quadraticCurveTo(mx, my - t1 / 2, e.x, e.y - t1 / 2); ctx.lineTo(e.x, e.y + t1 / 2); ctx.quadraticCurveTo(mx, my + t0 / 2, x0, hy + t0 / 2); ctx.closePath(); };
      ctx.save(); cast(false); ctx.fillStyle = g; ctx.beginPath(); arm(); ctx.fill(); flat();
      var sh = ctx.createLinearGradient(x0, 0, e.x, 0); sh.addColorStop(0, 'rgba(255,255,255,' + (.14 + .2 * lum).toFixed(3) + ')'); sh.addColorStop(end, 'rgba(255,255,255,0)');
      line(function () { ctx.moveTo(x0, hy - t0 * .22); ctx.quadraticCurveTo(mx, my - t1 * .2, e.x, e.y); }, t0 * .16, sh);
      ctx.restore();
    });

    if (pk) { drawPhoto(ctx, ph, key, tn, pk, env, sxL, sxR); ctx.restore(); return; }

    // naselli in silicone (solo montature a filo)
    if (wire) [-1, 1].forEach(function (s) {
      var x = s * Math.max(.085, spacing - w / 2 + .035), y = h * .08;
      ctx.save(); line(function () { ctx.moveTo(s * (spacing - w / 2 + .02), -h * .08); ctx.quadraticCurveTo(x - s * .05, -h * .04, x, y - .03); }, .011, trim);
      cast(true); ctx.fillStyle = 'rgba(235,238,242,.42)'; ctx.beginPath(); ctx.ellipse(x, y + .02, .026, .06, -s * .35, 0, 7); ctx.fill(); flat();
      line(function () { ctx.ellipse(x, y + .02, .026, .06, -s * .35, 3.6, 5); }, .006, 'rgba(255,255,255,.8)'); ctx.restore();
    });

    // ponte: filo (doppio per aviator e mascherina esclusa) oppure sella in acetato, con ponte a chiave per panto e tondi
    if (!shield) {
      var bx = spacing - w / 2 * .93;
      ctx.save(); cast(false);
      if (wire) {
        line(function () { ctx.moveTo(-bx, -h * .2); ctx.bezierCurveTo(-bx * .4, -h * .4, bx * .4, -h * .4, bx, -h * .2); }, .026, trim);
        if (st.id === 'aviator') line(function () { ctx.moveTo(-spacing + w * .12, -h / 2 - .015); ctx.quadraticCurveTo(0, -h / 2 - .045, spacing - w * .12, -h / 2 - .015); }, .026, trim);
      } else {
        var bt = Math.max(.05, T.top * .7), key1 = st.id === 'panto' || st.id === 'round', y0 = -h * .3;
        ctx.fillStyle = fill; ctx.beginPath(); ctx.moveTo(-bx - .03, y0 - bt / 2); ctx.quadraticCurveTo(0, y0 - bt * 1.15, bx + .03, y0 - bt / 2);
        ctx.lineTo(bx + .01, y0 + bt * (key1 ? 1.4 : .9));
        if (key1) { ctx.quadraticCurveTo(bx * .35, y0 + bt * .5, bx * .5, y0 + bt * .15); ctx.quadraticCurveTo(0, y0 - bt * .55, -bx * .5, y0 + bt * .15); ctx.quadraticCurveTo(-bx * .35, y0 + bt * .5, -bx - .01, y0 + bt * 1.4); }
        else ctx.quadraticCurveTo(0, y0 - bt * .2, -bx - .01, y0 + bt * .9);
        ctx.closePath(); ctx.fill();
      }
      ctx.restore();
    }

    sides.forEach(function (s) {
      ctx.save(); ctx.translate(s * spacing, 0); ctx.scale((s < 0 ? sxL : s > 0 ? sxR : 1) * (s < 0 ? -1 : 1), 1);
      var sg = (env.dir >= 0 ? 1 : -1) * (s < 0 ? -1 : 1);                          // lato da cui arriva il riflesso
      var P = shield ? shieldPts(w, h) : lensPts(st.id, w, h), O = outerPts(P, w, h, T);
      var m0 = null; try { m0 = ctx.getTransform(); } catch (e0) { }
      // lente
      ctx.save(); ctx.beginPath(); trace(ctx, P); ctx.clip();
      if (SNAP && m0) { ctx.save(); var kk = 1.035; ctx.setTransform(kk, 0, 0, kk, m0.e * (1 - kk), m0.f * (1 - kk)); ctx.globalAlpha = .92; ctx.drawImage(SNAP, 0, 0); ctx.restore(); }   // rifrazione
      var all = function (st2) { ctx.fillStyle = st2; ctx.fillRect(-w, -h, w * 2, h * 2); };
      var grad = function (x0, y0, x1, y1, stops) { var g = ctx.createLinearGradient(x0, y0, x1, y1); stops.forEach(function (p) { g.addColorStop(p[0], p[1]); }); return g; };
      if (tn[3] === 'grad') all(grad(0, -h / 2, 0, h / 2, [[0, 'rgba(24,24,28,.82)'], [.5, 'rgba(40,36,38,.45)'], [1, 'rgba(60,50,45,.05)']]));
      else if (tn[3] === 'mirror') all(grad(-w / 2, -h / 2, w / 3, h / 2, [[0, 'rgba(190,230,250,.92)'], [.45, 'rgba(70,115,170,.82)'], [.75, 'rgba(40,60,100,.8)'], [1, 'rgba(205,165,215,.78)']]));
      else if (tn[2]) { ctx.globalCompositeOperation = 'multiply'; ctx.globalAlpha = Math.min(1, tn[3] * 1.15); all(tn[2]); ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = tn[3] * .22; all(tn[2]); ctx.globalAlpha = 1; }
      else all(grad(-w / 2, -h / 2, w / 2, h / 2, [[0, 'rgba(190,230,215,.09)'], [.5, 'rgba(210,225,240,.03)'], [1, 'rgba(190,180,240,.09)']]));   // antiriflesso
      var soft = tn[3] ? 1 : .55;                                                   // sulle lenti chiare i riflessi restano discreti, gli occhi si devono vedere
      all(grad(-sg * w * .5, -h * .5, sg * w * .2, h * .35, [[0, 'rgba(255,255,255,' + ((.12 + .2 * lum) * soft).toFixed(3) + ')'], [.42, 'rgba(255,255,255,0)']]));
      ctx.save(); ctx.translate(-sg * w * .2, 0); ctx.rotate(.55 * sg);
      var band = function (x, bw, al) { ctx.fillStyle = grad(x, 0, x + bw, 0, [[0, 'rgba(255,255,255,0)'], [.5, 'rgba(255,255,255,' + (al * soft).toFixed(3) + ')'], [1, 'rgba(255,255,255,0)']]); ctx.fillRect(x, -h, bw, h * 2); };
      band(-w * .1, w * .16, .08 + .14 * lum); band(w * .1, w * .05, .06 + .1 * lum); ctx.restore();
      // spessore del vetro lungo il bordo
      line(function () { trace(ctx, P); }, .045, 'rgba(12,22,30,.14)');
      ctx.restore();

      // montatura
      if (shield) {
        cast(true); line(function () { trace(ctx, P); }, .016, 'rgba(70,75,85,.75)'); flat();
        ctx.fillStyle = fill; cast(false); ctx.beginPath(); ctx.moveTo(-w / 2, -h * .34); ctx.quadraticCurveTo(0, -h * .68, w / 2, -h * .34); ctx.lineTo(w * .49, -h * .2); ctx.quadraticCurveTo(0, -h * .47, -w * .49, -h * .2); ctx.closePath(); ctx.fill(); flat();
        line(function () { ctx.moveTo(-w * .46, -h * .37); ctx.quadraticCurveTo(0, -h * .64, w * .46, -h * .37); }, .012, 'rgba(255,255,255,' + (.2 + .3 * lum).toFixed(3) + ')');
      } else if (rimless) {
        cast(true); line(function () { trace(ctx, P); }, .009, 'rgba(120,128,140,.7)'); flat();
        line(function () { trace(ctx, P); }, .004, 'rgba(255,255,255,.55)');
        [-1, 1].forEach(function (d) { var x = d * w * .43, y = -h * .2; line(function () { ctx.moveTo(x, y); ctx.lineTo(d * w * .53, y); }, .022, trim); ctx.fillStyle = trim; ctx.beginPath(); ctx.arc(x, y, .018, 0, 7); ctx.fill(); line(function () { ctx.moveTo(x - .009, y); ctx.lineTo(x + .009, y); }, .005, 'rgba(0,0,0,.5)'); });
      } else {
        var ring = function () { ctx.beginPath(); trace(ctx, O); trace(ctx, P); };
        ctx.fillStyle = fill; cast(false); ring(); ctx.fill('evenodd'); cast(true); ring(); ctx.fill('evenodd'); flat();
        ctx.save(); ring(); ctx.clip('evenodd');
        var mm = Math.min(T.top, T.side);
        ctx.globalCompositeOperation = 'multiply'; line(function () { trace(ctx, O); }, mm * .55, 'rgba(0,0,0,.32)'); ctx.globalAlpha = .4; all(scene); ctx.globalAlpha = 1;
        ctx.globalCompositeOperation = 'screen';
        // lucido: una luce netta in alto, un riverbero in basso
        line(function () { trace(ctx, O.map(function (p) { return [p[0] - .002 * sg, p[1] + mm * .34]; })); }, mm * .26, grad(0, -h / 2 - T.top, 0, h * .05, [[0, 'rgba(255,255,255,' + (.28 + .4 * lum).toFixed(3) + ')'], [1, 'rgba(255,255,255,0)']]));
        line(function () { trace(ctx, O.map(function (p) { return [p[0], p[1] - mm * .3]; })); }, mm * .18, grad(0, h * .15, 0, h / 2 + T.bot, [[0, 'rgba(255,255,255,0)'], [1, 'rgba(255,255,255,' + (.08 + .16 * lum).toFixed(3) + ')']]));
        ctx.restore();
        line(function () { trace(ctx, P); }, .007, key === 'clear' ? 'rgba(120,135,150,.5)' : 'rgba(10,6,4,.45)');   // scanalatura della lente
        if (key === 'clear') { line(function () { trace(ctx, O); }, .008, 'rgba(255,255,255,.8)'); }
        if (st.id === 'browline') { ctx.save(); cast(true); line(function () { trace(ctx, outerPts(P, w, h, { top: 0, side: .008, bot: .008, end: 0 })); }, .018, trim); ctx.restore(); ring(); ctx.save(); ctx.beginPath(); ctx.rect(-w, -h, w * 2, h * .82); ctx.clip(); ring(); ctx.fillStyle = fill; ctx.fill('evenodd'); line(function () { ctx.moveTo(-w * .4, -h / 2 - T.top * .55); ctx.quadraticCurveTo(0, -h / 2 - T.top * .85, w * .44, -h / 2 - T.top * .4); }, .016, 'rgba(255,255,255,' + (.18 + .3 * lum).toFixed(3) + ')'); ctx.restore(); }
        // borchie sul musetto delle montature in acetato
        if (!wire) [0, .05].forEach(function (d) { var x = w / 2 + T.side * .35 - d, y = -h * .34 - d * .12; ctx.fillStyle = frameFill(ctx, 'silver', y - .014, y + .014); ctx.beginPath(); ctx.ellipse(x, y, .017, .011, -.3, 0, 7); ctx.fill(); });
      }
      ctx.restore();
    });
    ctx.restore();
  }
  // quanto dell'asta (0–1) resta sopra la pelle: si ferma dove il colore della foto non è più pelle
  function skinReach(ctx, skin, x0, y0, mx, my, x1, y1) {
    if (!SNAP || !skin) return 1;
    try {
      var M = ctx.getTransform(), sc = SNAP.getContext('2d'), ref = .299 * skin[0] + .587 * skin[1] + .114 * skin[2], miss = 0;
      for (var i = 2; i <= 20; i++) {
        var t = i / 20, u = 1 - t, x = u * u * x0 + 2 * u * t * mx + t * t * x1, y = u * u * y0 + 2 * u * t * my + t * t * y1;
        var d = sc.getImageData(Math.round(M.a * x + M.c * y + M.e) - 1, Math.round(M.b * x + M.d * y + M.f) - 1, 3, 3).data, c = [0, 0, 0];
        for (var k = 0; k < d.length; k += 4) { c[0] += d[k] / 9; c[1] += d[k + 1] / 9; c[2] += d[k + 2] / 9; }
        var L = .299 * c[0] + .587 * c[1] + .114 * c[2], g = Math.max(.75, Math.min(1.35, ref / (L || 1)));
        var other = L < ref * .55 || Math.hypot(c[0] * g - skin[0], c[1] * g - skin[1], c[2] * g - skin[2]) > 48;
        miss = other ? miss + 1 : 0;
        if (miss === 2) return Math.max(.15, t - .05);
      }
    } catch (e) { }
    return 1;
  }
  // ombra morbida ai lati del naso, dove la montatura appoggia
  function noseShadow(ctx, env, spacing, w, h) {
    ctx.save(); ctx.globalCompositeOperation = 'multiply';
    [-1, 1].forEach(function (s) {
      var x = s * Math.max(.1, spacing - w / 2 + .04) - env.dir * .025, y = h * .08 + .06;
      var a = Math.max(0, (.12 + .2 * env.lum) * (1 - s * env.dir * .5)).toFixed(3);
      ctx.save(); ctx.translate(x, y); ctx.scale(1, 1.9);
      var g = ctx.createRadialGradient(0, 0, 0, 0, 0, .075); g.addColorStop(0, 'rgba(90,50,35,' + a + ')'); g.addColorStop(1, 'rgba(90,50,35,0)');
      ctx.fillStyle = g; ctx.fillRect(-.08, -.08, .16, .16); ctx.restore();
    });
    ctx.restore();
  }
  // mascherina: lente unica con lo scavo per il naso
  function shieldPts(w, h) {
    var a = w / 2, b = h / 2, S = [[-1, -.55], [-.55, -1.05, .55, -1.05, 1, -.55], [1.06, .15, .85, .95, .45, .95], [.22, .95, .18, .28, 0, .28], [-.18, .28, -.22, .95, -.45, .95], [-.85, .95, -1.06, .15, -1, -.55]], P = [], c = S[0];
    for (var i = 1; i < S.length; i++) { var g = S[i]; for (var k = 0; k < 20; k++) { var t = k / 20, m = 1 - t; P.push([a * (m * m * m * c[0] + 3 * m * m * t * g[0] + 3 * m * t * t * g[2] + t * t * t * g[4]), b * (m * m * m * c[1] + 3 * m * m * t * g[1] + 3 * m * t * t * g[3] + t * t * t * g[5])]); } c = [g[4], g[5]]; }
    return P;
  }
  /**
   * Calcola grandezza e altezza sul naso dai landmark del viso.
   * Larghezza ideale ≈ 95% della larghezza zigomo (234–454); altezza allineata al ponte nasale.
   */
  function autoFit(pts, styleId) {
    var out = { size: 0, dy: 0 };
    try {
      if (!pts || pts.length < 468) return out;
      var a = pts[468] || mid(pts[33], pts[133]), b = pts[473] || mid(pts[263], pts[362]);
      if (!a || !b) return out;
      if (a.x > b.x) { var tmp = a; a = b; b = tmp; }
      var unit = dist(a, b); if (!unit || unit < 4) return out;
      var eL = pts[234], eR = pts[454];
      var faceW = (eL && eR) ? dist(eL, eR) : unit * 2.35;
      var isImg = String(styleId || '').indexOf('img:') === 0;
      if (isImg) {
        // Foto prodotto: montatura completa (lenti+ponte). Default più larga: ~ tempie.
        // applyModel: W = faceW * (1.12 + size/100)
        out.size = 8;
      } else {
        var st = styleOf(styleId);
        // larghezza totale montatura in unità IPD
        var baseSpan = (st && st.single) ? (st.w || 1.2) : ((st && st.w || 1) + 1.15);
        var target = faceW * 0.97;
        var sz = target / (unit * Math.max(0.5, baseSpan));
        out.size = Math.max(-20, Math.min(35, Math.round((sz - 1) * 100)));
      }
      // altezza: allinea al ponte / radice del naso
      var bridge = pts[6] || pts[168] || pts[1];
      if (bridge) {
        var midY = (a.y + b.y) / 2;
        var ang = Math.atan2(b.y - a.y, b.x - a.x);
        var nx = -Math.sin(ang), ny = Math.cos(ang);
        var along = ((bridge.x - (a.x + b.x) / 2) * nx + (bridge.y - midY) * ny) / unit;
        // default interno per foto: .02; per disegnate: .04
        var baseDy = isImg ? 0.02 : 0.04;
        var dyU = along - 0.015 - baseDy;
        out.dy = Math.max(-22, Math.min(28, Math.round(dyU * 100)));
      }
    } catch (e) { }
    return out;
  }
  function apply(ctx, pts, o) {
    if (!o || !o.style) return;
    if (String(o.style).indexOf('img:') === 0) return applyModel(ctx, pts, o, String(o.style).slice(4));
    var st = styleOf(o.style); if (!pts || !pts.length) return;
    var a = pts[468] || mid(pts[33], pts[133]), b = pts[473] || mid(pts[263], pts[362]);
    if (!a || !b) return;
    if (a.x > b.x) { var tmp = a; a = b; b = tmp; }
    var unit = dist(a, b); if (!unit || unit < 8) return;
    // se size/dy non sono stati impostati manualmente (auto), calcola dal viso
    var oo = o;
    if (o.auto !== false && (o.size == null || o._auto)) {
      var af = autoFit(pts, o.style);
      oo = Object.assign({}, o, { size: af.size, dy: af.dy, _auto: true });
    }
    ENV = sampleEnv(ctx, pts);
    var ang = Math.atan2(b.y - a.y, b.x - a.x), cx = (a.x + b.x) / 2, cy = (a.y + b.y) / 2;
    var dyU = ((oo.dy || 0) / 100) + .04;
    var nx = -Math.sin(ang), ny = Math.cos(ang);
    cx += nx * unit * dyU; cy += ny * unit * dyU;
    var k = 1 + (oo.size || 0) / 100;
    if (!st.single) { ctx.save(); ctx.translate(cx, cy); ctx.rotate(ang); ctx.scale(unit, unit); noseShadow(ctx, ENV, .55 * k, st.w * k, st.h * k); ctx.restore(); }
    SNAP = snapshot(ctx);
    var nose = pts[1] || { x: cx, y: cy }, eL = pts[234], eR = pts[454], sxL = 1, sxR = 1, ears = null;
    if (eL && eR) {
      var dl = dist(nose, eL), dr = dist(nose, eR), m = (dl + dr) / 2 || 1; sxL = Math.max(.9, Math.min(1.1, dl / m)); sxR = Math.max(.9, Math.min(1.1, dr / m));
      var toLocal = function (p) { var dx = p.x - cx, dy = p.y - cy; return { x: (dx * Math.cos(-ang) - dy * Math.sin(-ang)) / unit, y: (dx * Math.sin(-ang) + dy * Math.cos(-ang)) / unit }; };
      var lL = toLocal(eL), lR = toLocal(eR); ears = [{ x: lL.x * .98, y: lL.y - .05 }, { x: lR.x * .98, y: lR.y - .05 }];
    }
    drawGlasses(ctx, st, oo, cx, cy, unit, ang, sxL, sxR, ears);
  }

  /* ---------- Modelli reali: foto di montature importate dall'utente (restano sul dispositivo, in IndexedDB) ---------- */
  var MODELS = [], CACHE = {}, SRC = {}, listeners = [], DBN = 'stylista-glasses', readyP = null;
  function fire() { listeners.forEach(function (f) { try { f(); } catch (e) { } }); }
  function dbOpen() { return new Promise(function (res, rej) { if (!window.indexedDB) return rej(new Error('IndexedDB non disponibile')); var r = indexedDB.open(DBN, 1); r.onupgradeneeded = function () { r.result.createObjectStore('m', { keyPath: 'id' }); }; r.onsuccess = function () { res(r.result); }; r.onerror = function () { rej(r.error); }; }); }
  function dbDo(mode, fn) { return dbOpen().then(function (db) { return new Promise(function (res, rej) { var tx = db.transaction('m', mode), out = fn(tx.objectStore('m')); tx.oncomplete = function () { res(out && out.result); db.close(); }; tx.onerror = function () { rej(tx.error); }; }); }); }
  function loadImg(src) { return new Promise(function (res, rej) { var i = new Image(); i.onload = function () { res(i); }; i.onerror = function () { rej(new Error('Immagine non leggibile')); }; i.src = src; }); }
  // Toglie lo sfondo, pulisce i bordi frastagliati (morfologia + feather) e ritaglia la montatura
  function keyOut(srcC, tol, cut) {
    var w = srcC.width, h = srcC.height, c = document.createElement('canvas'); c.width = w; c.height = h;
    var x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(srcC, 0, 0);
    var im = x.getImageData(0, 0, w, h), d = im.data, i, n = w * h;
    if (!cut) {
      var rs = [], gs = [], bs = [], ring = Math.max(3, Math.round(Math.min(w, h) * .02));
      // Campiona solo i bordi esterni (più robusto di 1-2 px)
      for (var yy = 0; yy < h; yy++) for (var xx = 0; xx < w; xx++) {
        if (xx < ring || yy < ring || xx >= w - ring || yy >= h - ring) {
          var k = (yy * w + xx) * 4; rs.push(d[k]); gs.push(d[k + 1]); bs.push(d[k + 2]);
        }
      }
      var med = function (a) { a = a.slice().sort(function (p, q) { return p - q; }); return a[a.length >> 1]; };
      var br = med(rs), bg = med(gs), bb = med(bs);
      // Tolleranza più morbida ai bordi per evitare aloni
      var baseTol = Math.max(18, tol || 46);
      var f = Math.max(14, baseTol * 0.85);
      var alpha = new Float32Array(n);
      for (i = 0; i < n; i++) {
        var o = i * 4, dr = d[o] - br, dg = d[o + 1] - bg, dbv = d[o + 2] - bb;
        var dist = Math.sqrt(dr * dr + dg * dg + dbv * dbv);
        var a = (dist - baseTol) / f;
        a = a < 0 ? 0 : a > 1 ? 1 : a;
        // curve smoothstep: bordi meno “a scalino”
        a = a * a * (3 - 2 * a);
        alpha[i] = a;
        if (a > 0.02 && a < 0.98) {
          // unpremultiply residual background
          var inv = 1 / Math.max(0.08, a);
          d[o] = Math.max(0, Math.min(255, Math.round((d[o] - br * (1 - a)) * inv * a + br * (1 - a))));
          d[o + 1] = Math.max(0, Math.min(255, Math.round((d[o + 1] - bg * (1 - a)) * inv * a + bg * (1 - a))));
          d[o + 2] = Math.max(0, Math.min(255, Math.round((d[o + 2] - bb * (1 - a)) * inv * a + bb * (1 - a))));
        }
      }
      // Morfologia leggera sull’alpha: erode → dilate per togliere baffi e isolati
      var a2 = new Float32Array(n);
      var erode = function (src, dst, thr) {
        for (var y = 1; y < h - 1; y++) for (var x2 = 1; x2 < w - 1; x2++) {
          var idx = y * w + x2, m = src[idx];
          if (src[idx - 1] < m) m = src[idx - 1];
          if (src[idx + 1] < m) m = src[idx + 1];
          if (src[idx - w] < m) m = src[idx - w];
          if (src[idx + w] < m) m = src[idx + w];
          dst[idx] = m < thr ? 0 : src[idx];
        }
      };
      var dilate = function (src, dst) {
        for (var y = 1; y < h - 1; y++) for (var x2 = 1; x2 < w - 1; x2++) {
          var idx = y * w + x2, m = src[idx];
          if (src[idx - 1] > m) m = src[idx - 1];
          if (src[idx + 1] > m) m = src[idx + 1];
          if (src[idx - w] > m) m = src[idx - w];
          if (src[idx + w] > m) m = src[idx + w];
          dst[idx] = m;
        }
      };
      erode(alpha, a2, 0.18); dilate(a2, alpha); dilate(alpha, a2);
      // Feather 1px sui bordi dell’alpha
      for (i = 0; i < n; i++) {
        var aa = a2[i];
        if (aa > 0.02 && aa < 0.98) {
          // media locale soft
          var y = (i / w) | 0, x2 = i % w, s = aa, ctn = 1;
          if (x2 > 0) { s += a2[i - 1]; ctn++; }
          if (x2 < w - 1) { s += a2[i + 1]; ctn++; }
          if (y > 0) { s += a2[i - w]; ctn++; }
          if (y < h - 1) { s += a2[i + w]; ctn++; }
          aa = s / ctn;
        }
        d[i * 4 + 3] = Math.round(Math.max(0, Math.min(1, aa)) * 255);
      }
      // Rimuovi pixel isolati (rumore) e aloni quasi trasparenti
      for (i = 0; i < n; i++) {
        if (d[i * 4 + 3] < 18) { d[i * 4] = d[i * 4 + 1] = d[i * 4 + 2] = d[i * 4 + 3] = 0; continue; }
        if (d[i * 4 + 3] < 40) {
          var y3 = (i / w) | 0, x3 = i % w, neigh = 0;
          if (x3 > 0 && d[(i - 1) * 4 + 3] > 40) neigh++;
          if (x3 < w - 1 && d[(i + 1) * 4 + 3] > 40) neigh++;
          if (y3 > 0 && d[(i - w) * 4 + 3] > 40) neigh++;
          if (y3 < h - 1 && d[(i + w) * 4 + 3] > 40) neigh++;
          if (neigh < 2) d[i * 4] = d[i * 4 + 1] = d[i * 4 + 2] = d[i * 4 + 3] = 0;
        }
      }
      /* Ombre sotto le lenti / riflessi da foto prodotto:
         - zone chiare/grigie morbide sotto la montatura
         - blob chiari isolati non collegati a pixel scuri della montatura */
      var keep = new Uint8Array(n);
      for (i = 0; i < n; i++) {
        var aa0 = d[i * 4 + 3];
        if (aa0 < 30) continue;
        var r0 = d[i * 4], g0 = d[i * 4 + 1], b0 = d[i * 4 + 2];
        var lum = 0.299 * r0 + 0.587 * g0 + 0.114 * b0;
        var sat = Math.max(r0, g0, b0) - Math.min(r0, g0, b0);
        // struttura montatura: scura o colorata
        if (lum < 175 || sat > 28) keep[i] = 1;
      }
      // dilata “keep” (montatura solida) di 2 px per proteggere i bordi
      var keep2 = new Uint8Array(n);
      for (var pass = 0; pass < 2; pass++) {
        var srcK = pass ? keep2 : keep, dstK = pass ? keep : keep2;
        for (var yk = 1; yk < h - 1; yk++) for (var xk = 1; xk < w - 1; xk++) {
          var ik = yk * w + xk;
          if (srcK[ik] || srcK[ik - 1] || srcK[ik + 1] || srcK[ik - w] || srcK[ik + w]) dstK[ik] = 1;
        }
      }
      for (i = 0; i < n; i++) {
        if (d[i * 4 + 3] < 20) continue;
        var r1 = d[i * 4], g1 = d[i * 4 + 1], b1 = d[i * 4 + 2];
        var lum1 = 0.299 * r1 + 0.587 * g1 + 0.114 * b1;
        var sat1 = Math.max(r1, g1, b1) - Math.min(r1, g1, b1);
        // ombra soft / alone grigio-chiaro non parte della montatura
        var isSoftShadow = (lum1 > 140 && lum1 < 245 && sat1 < 22);
        var isBrightBlob = (lum1 >= 230 && sat1 < 18);
        if ((isSoftShadow || isBrightBlob) && !keep2[i] && !keep[i]) {
          d[i * 4 + 3] = 0; d[i * 4] = d[i * 4 + 1] = d[i * 4 + 2] = 0;
          continue;
        }
        // sotto la montatura: se il pixel è chiaro e sotto un pixel scuro tenuto, attenua/rimuovi
        var yi = (i / w) | 0;
        if (yi > 2 && (isSoftShadow || isBrightBlob)) {
          var above = i - w * 2;
          if (keep[above] && lum1 > 160) {
            d[i * 4 + 3] = 0; d[i * 4] = d[i * 4 + 1] = d[i * 4 + 2] = 0;
          }
        }
      }
      // seconda erode leggera su alpha residuo chiaro
      for (i = 0; i < n; i++) {
        if (d[i * 4 + 3] < 1) continue;
        var r2 = d[i * 4], g2 = d[i * 4 + 1], b2 = d[i * 4 + 2];
        var lum2 = 0.299 * r2 + 0.587 * g2 + 0.114 * b2;
        if (lum2 > 210 && (Math.max(r2, g2, b2) - Math.min(r2, g2, b2)) < 16 && !keep[i]) {
          d[i * 4 + 3] = 0; d[i * 4] = d[i * 4 + 1] = d[i * 4 + 2] = 0;
        }
      }
      x.putImageData(im, 0, 0);
    }
    var cols = new Uint32Array(w), rows = new Uint32Array(h);
    for (i = 0; i < n; i++) if (d[i * 4 + 3] > 40) { cols[i % w]++; rows[(i / w) | 0]++; }
    var tc = Math.max(2, h * .008), tr = Math.max(2, w * .008), x0 = 0, x1 = w - 1, y0 = 0, y1 = h - 1;
    while (x0 < x1 && cols[x0] < tc) x0++; while (x1 > x0 && cols[x1] < tc) x1--;
    while (y0 < y1 && rows[y0] < tr) y0++; while (y1 > y0 && rows[y1] < tr) y1--;
    // padding 2px per non tagliare il bordo feathered
    x0 = Math.max(0, x0 - 2); y0 = Math.max(0, y0 - 2); x1 = Math.min(w - 1, x1 + 2); y1 = Math.min(h - 1, y1 + 2);
    var cw = x1 - x0 + 1, ch = y1 - y0 + 1; if (cw < w * .06 || ch < h * .025) return null;
    var o2 = document.createElement('canvas'); o2.width = cw; o2.height = ch; o2.getContext('2d').drawImage(c, x0, y0, cw, ch, 0, 0, cw, ch); if (!cut) { try { restoreHoles(o2, srcC, x0, y0); } catch (eR) { } } try { cleanLensArms(o2); } catch (eC) { } try { cleanProductPhoto(o2); o2 = trimCanvas(o2); } catch (eD) { } return o2;
  }

  /* Foto prodotto: le stanghette si vedono in trasparenza dietro le lenti. Le riconosco (tratti scuri sottili, circondati da lente su entrambi i lati)
     e le ridipingo con il colore medio della lente vicina; la montatura spessa non viene toccata. */
  function morph(src, w, h, r, isMin) {
    var tmp = new Uint8Array(w * h), out = new Uint8Array(w * h), x, y, k, v;
    for (y = 0; y < h; y++) for (x = 0; x < w; x++) { v = isMin ? 1 : 0; for (k = -r; k <= r; k++) { var xx = x + k; if (xx < 0 || xx >= w) { if (isMin) { v = 0; break; } continue; } var q = src[y * w + xx]; if (isMin ? !q : q) { v = isMin ? 0 : 1; break; } } tmp[y * w + x] = v; }
    for (x = 0; x < w; x++) for (y = 0; y < h; y++) { v = isMin ? 1 : 0; for (k = -r; k <= r; k++) { var yy = y + k; if (yy < 0 || yy >= h) { if (isMin) { v = 0; break; } continue; } var q2 = tmp[yy * w + x]; if (isMin ? !q2 : q2) { v = isMin ? 0 : 1; break; } } out[y * w + x] = v; }
    return out;
  }
  function cleanLensArms(cv) {
    var w = cv.width, h = cv.height, n = w * h; if (n > 2200000) return;
    var cx = cv.getContext('2d', { willReadFrequently: true }), im = cx.getImageData(0, 0, w, h), d = im.data, i;
    var r = Math.max(2, Math.round(w * .012)), dark = new Uint8Array(n), lens = new Uint8Array(n);
    for (i = 0; i < n; i++) { var a = d[i * 4 + 3]; if (a < 150) continue; var l = .299 * d[i * 4] + .587 * d[i * 4 + 1] + .114 * d[i * 4 + 2]; if (l < 78) dark[i] = 1; else if (a > 200) lens[i] = 1; }
    var opened = morph(morph(dark, w, h, r, true), w, h, r, false), T = new Uint8Array(n), D = 2 * r + 2, cnt = 0, x, y;
    var L = function (xx, yy) { return xx >= 0 && yy >= 0 && xx < w && yy < h && lens[yy * w + xx]; };
    for (y = 0; y < h; y++) for (x = 0; x < w; x++) {
      i = y * w + x; if (!dark[i] || opened[i]) continue;
      if ((L(x - D, y) ? 1 : 0) + (L(x + D, y) ? 1 : 0) + (L(x, y - D) ? 1 : 0) + (L(x, y + D) ? 1 : 0) >= 3) { T[i] = 1; cnt++; }
    }
    if (cnt < 20) return;
    var T2 = new Uint8Array(T), k, j;
    for (var pass = 0; pass < 2; pass++) { var src = pass ? T2.slice() : T; for (y = 1; y < h - 1; y++) for (x = 1; x < w - 1; x++) { i = y * w + x; if (src[i]) continue; if ((src[i - 1] || src[i + 1] || src[i - w] || src[i + w]) && !opened[i] && d[i * 4 + 3] > 150) T2[i] = 1; } }
    var R = 3 * r, out = new Uint8ClampedArray(d);
    for (y = 0; y < h; y++) for (x = 0; x < w; x++) {
      i = y * w + x; if (!T2[i]) continue;
      var sr = 0, sg = 0, sb = 0, c = 0;
      for (var yy = Math.max(0, y - R); yy <= Math.min(h - 1, y + R); yy += 2) for (var xx = Math.max(0, x - R); xx <= Math.min(w - 1, x + R); xx += 2) { j = yy * w + xx; if (lens[j] && !T2[j]) { sr += d[j * 4]; sg += d[j * 4 + 1]; sb += d[j * 4 + 2]; c++; } }
      if (c > 4) { out[i * 4] = sr / c; out[i * 4 + 1] = sg / c; out[i * 4 + 2] = sb / c; }
    }
    im.data.set(out); cx.putImageData(im, 0, 0);
  }

  /* Pulizia foto prodotto (4.22.44): fuori dalla montatura restano i riflessi della foto (archi chiari sotto le lenti): si tolgono, e le lenti diventano appena trasparenti, così la montatura
     si fonde con il viso invece di sembrare un adesivo. */
  function edgeDist(op, w, h) {
    var n = w * h, dd = new Float32Array(n), i, x, y, v, INF = 1e6, R2 = 1.4142;
    for (y = 0; y < h; y++) for (x = 0; x < w; x++) { i = y * w + x; dd[i] = op[i] ? Math.min(x + 1, y + 1, w - x, h - y) : 0; }
    for (y = 0; y < h; y++) for (x = 0; x < w; x++) { i = y * w + x; if (!dd[i]) continue; v = dd[i];
      if (x > 0) v = Math.min(v, dd[i - 1] + 1); if (y > 0) { v = Math.min(v, dd[i - w] + 1); if (x > 0) v = Math.min(v, dd[i - w - 1] + R2); if (x < w - 1) v = Math.min(v, dd[i - w + 1] + R2); } dd[i] = v; }
    for (y = h - 1; y >= 0; y--) for (x = w - 1; x >= 0; x--) { i = y * w + x; if (!dd[i]) continue; v = dd[i];
      if (x < w - 1) v = Math.min(v, dd[i + 1] + 1); if (y < h - 1) { v = Math.min(v, dd[i + w] + 1); if (x < w - 1) v = Math.min(v, dd[i + w + 1] + R2); if (x > 0) v = Math.min(v, dd[i + w - 1] + R2); } dd[i] = v; }
    return dd;
  }
  function boxGrow(src, w, h, r) { return morph(src, w, h, r, false); }
  // erosione/dilatazione a finestra in cui il fuori-immagine non conta (la sagoma tocca i bordi del ritaglio: con morph() verrebbe mangiata)
  function morphEdge(src, w, h, r, isMin) {
    var tmp = new Uint8Array(w * h), out = new Uint8Array(w * h), x, y, k, v, q;
    for (y = 0; y < h; y++) for (x = 0; x < w; x++) { v = isMin ? 1 : 0; for (k = -r; k <= r; k++) { var xx = x + k; if (xx < 0 || xx >= w) continue; q = src[y * w + xx]; if (isMin ? !q : q) { v = isMin ? 0 : 1; break; } } tmp[y * w + x] = v; }
    for (x = 0; x < w; x++) for (y = 0; y < h; y++) { v = isMin ? 1 : 0; for (k = -r; k <= r; k++) { var yy = y + k; if (yy < 0 || yy >= h) continue; q = tmp[yy * w + x]; if (isMin ? !q : q) { v = isMin ? 0 : 1; break; } } out[y * w + x] = v; }
    return out;
  }
  // i riflessi chiari sulla montatura (borchie, lucido del bordo) il ritaglio li scambia per sfondo e lascia buchi: i buchi racchiusi dalla montatura si ripristinano dalla foto
  function restoreHoles(o2, srcC, x0, y0) {
    var w = o2.width, h = o2.height, n = w * h, cx = o2.getContext('2d', { willReadFrequently: true }), im = cx.getImageData(0, 0, w, h), d = im.data, i, x, y;
    var sd = srcC.getContext('2d', { willReadFrequently: true }).getImageData(x0, y0, w, h).data, S = new Uint8Array(n);
    for (i = 0; i < n; i++) if (d[i * 4 + 3] > 40) S[i] = 1;
    var G = boxGrow(S, w, h, 3), reach = new Uint8Array(n), st = [], push = function (j) { if (!reach[j] && !G[j]) { reach[j] = 1; st.push(j); } };
    for (x = 0; x < w; x++) { push(x); push((h - 1) * w + x); } for (y = 0; y < h; y++) { push(y * w); push(y * w + w - 1); }
    while (st.length) { var p = st.pop(), px = p % w; if (px > 0) push(p - 1); if (px < w - 1) push(p + 1); if (p >= w) push(p - w); if (p < n - w) push(p + w); }
    var near = boxGrow(reach, w, h, 4), cnt = 0;
    var bgc = [255, 255, 255]; try { var sw = srcC.width, sh = srcC.height, sdt = srcC.getContext('2d', { willReadFrequently: true }).getImageData(0, 0, sw, sh).data, rg = [[], [], []]; for (var bx = 0; bx < sw; bx += 3) for (var by = 0; by < sh; by += 3) if (bx < 4 || by < 4 || bx >= sw - 4 || by >= sh - 4) { var bk = (by * sw + bx) * 4; rg[0].push(sdt[bk]); rg[1].push(sdt[bk + 1]); rg[2].push(sdt[bk + 2]); } bgc = rg.map(function (a) { a.sort(function (p, q) { return p - q; }); return a[a.length >> 1] || 255; }); } catch (eB) { }
    var seen = new Uint8Array(n), nS = 0, lim; for (i = 0; i < n; i++) if (S[i]) nS++; lim = Math.max(40, nS * .004);   // solo buchi piccoli (borchie, lucido): quelli grandi, come lo spazio sotto una stanghetta ripiegata, sono sfondo vero
    for (i = 0; i < n; i++) {
      if (S[i] || near[i] || seen[i]) continue;
      var comp = [i], cs = [i]; seen[i] = 1;
      while (cs.length) { var q = cs.pop(), qx = q % w, nb = [qx > 0 ? q - 1 : -1, qx < w - 1 ? q + 1 : -1, q >= w ? q - w : -1, q < n - w ? q + w : -1]; for (var k = 0; k < 4; k++) { var j = nb[k]; if (j >= 0 && !S[j] && !near[j] && !seen[j]) { seen[j] = 1; cs.push(j); comp.push(j); } } }
      if (comp.length > lim) { for (var m2 = 0; m2 < comp.length; m2++) { var t2 = comp[m2], dr = sd[t2 * 4] - bgc[0], dg = sd[t2 * 4 + 1] - bgc[1], db = sd[t2 * 4 + 2] - bgc[2]; if (dr * dr + dg * dg + db * db > 2800) { d[t2 * 4] = sd[t2 * 4]; d[t2 * 4 + 1] = sd[t2 * 4 + 1]; d[t2 * 4 + 2] = sd[t2 * 4 + 2]; d[t2 * 4 + 3] = 255; cnt++; } } continue; }   // buco grande: si ripristina solo ciò che non è colore di sfondo (lente, bordo)
      if (comp.length <= lim) for (var m = 0; m < comp.length; m++) { var t = comp[m]; d[t * 4] = sd[t * 4]; d[t * 4 + 1] = sd[t * 4 + 1]; d[t * 4 + 2] = sd[t * 4 + 2]; d[t * 4 + 3] = 255; cnt++; }
    }
    if (cnt) cx.putImageData(im, 0, 0);
  }
  function cleanProductPhoto(cv) {
    var w = cv.width, h = cv.height, n = w * h; if (n > 2200000 || w < 40 || h < 20) return;
    var cx = cv.getContext('2d', { willReadFrequently: true }), im = cx.getImageData(0, 0, w, h), d = im.data, i, x, y;
    var lumOf = function (k) { return Math.round(.299 * d[k * 4] + .587 * d[k * 4 + 1] + .114 * d[k * 4 + 2]); };
    var S = new Uint8Array(n), nS = 0;
    for (i = 0; i < n; i++) if (d[i * 4 + 3] > 40) { S[i] = 1; nS++; }
    if (nS < n * .08) return;

    /* 1) sporgenze sottili (cerniere e stanghette che salgono sopra o escono di lato): apertura della sagoma. Il ponte, orizzontale e lungo, si salva con
       una seconda apertura orizzontale. Se l'apertura toglie troppo (montature sottili o senza lente) non si tocca nulla. */
    // si riempiono prima i buchi della sagoma (lenti già rese trasparenti dal ritaglio): senza, il bordo inferiore da solo sembrerebbe una sporgenza sottile
    var Sf = new Uint8Array(S), hr = new Uint8Array(n), hs = [], hp = function (j) { if (!hr[j] && !S[j]) { hr[j] = 1; hs.push(j); } }, nSf = 0;
    for (x = 0; x < w; x++) { hp(x); hp((h - 1) * w + x); } for (y = 0; y < h; y++) { hp(y * w); hp(y * w + w - 1); }
    while (hs.length) { var hq = hs.pop(), hx = hq % w; if (hx > 0) hp(hq - 1); if (hx < w - 1) hp(hq + 1); if (hq >= w) hp(hq - w); if (hq < n - w) hp(hq + w); }
    // si riempiono solo i buchi grandi (lenti svuotate dal ritaglio): quelli piccoli, come lo spazio sotto l'arco di una stanghetta ripiegata, restano vuoti
    var lab = new Uint8Array(n), bigHole = Math.max(60, nS * .03), sTop = h, sBot = 0;
    for (i = 0; i < n; i++) if (S[i]) { var yy9 = (i / w) | 0; if (yy9 < sTop) sTop = yy9; if (yy9 > sBot) sBot = yy9; }
    for (i = 0; i < n; i++) {
      if (S[i] || hr[i] || lab[i]) continue;
      var comp = [i], cst = [i]; lab[i] = 1;
      while (cst.length) { var cq = cst.pop(), cxq = cq % w, nb = [cxq > 0 ? cq - 1 : -1, cxq < w - 1 ? cq + 1 : -1, cq >= w ? cq - w : -1, cq < n - w ? cq + w : -1]; for (var nk = 0; nk < 4; nk++) { var nj = nb[nk]; if (nj >= 0 && !S[nj] && !hr[nj] && !lab[nj]) { lab[nj] = 1; cst.push(nj); comp.push(nj); } } }
      var cyS = 0; for (var cy2 = 0; cy2 < comp.length; cy2++) cyS += (comp[cy2] / w) | 0; cyS /= comp.length;
      if (comp.length >= bigHole && cyS >= sTop + (sBot - sTop) * .3) for (var ck = 0; ck < comp.length; ck++) Sf[comp[ck]] = 1;   // le lenti stanno in basso; lo spazio sotto un arco di stanghetta in alto no
    }
    for (i = 0; i < n; i++) if (Sf[i]) nSf++;
    var r1 = Math.max(4, Math.round(w * .06)), O1 = morphEdge(morphEdge(Sf, w, h, r1, true), w, h, r1, false), O = new Uint8Array(n), nO = 0, L = Math.round(w * .18);
    for (y = 0; y < h; y++) { x = 0; while (x < w) { if (!Sf[y * w + x]) { x++; continue; } var x0 = x; while (x < w && Sf[y * w + x]) x++; if (x - x0 >= L) for (var q = x0; q < x; q++) O[y * w + q] = 1; } }
    for (i = 0; i < n; i++) { if (O1[i]) O[i] = 1; if (O[i]) nO++; }
    if (nO >= nSf * .85) {
      var Od = boxGrow(O, w, h, 2);
      for (i = 0; i < n; i++) if (S[i] && !Od[i]) { d[i * 4 + 3] = 0; S[i] = 0; }
    }
    var op = new Uint8Array(n), lum = new Uint8Array(n), dark = new Uint8Array(n), nDark = 0, nOp = 0;
    for (i = 0; i < n; i++) { if (d[i * 4 + 3] < 200) continue; op[i] = 1; nOp++; lum[i] = lumOf(i); if (lum[i] < 105) { dark[i] = 1; nDark++; } }
    if (nOp < n * .08 || nDark < nOp * .05) { cx.putImageData(im, 0, 0); return; }

    /* 2) riflessi della foto: tutto ciò che è chiaro fuori dall'area racchiusa dalla montatura scura (anche semitrasparente) */
    var Fm = boxGrow(dark, w, h, 3), reach = new Uint8Array(n), st = [];
    var push = function (j) { if (!reach[j] && !Fm[j]) { reach[j] = 1; st.push(j); } };
    for (x = 0; x < w; x++) { push(x); push((h - 1) * w + x); } for (y = 0; y < h; y++) { push(y * w); push(y * w + w - 1); }
    while (st.length) { var p = st.pop(), px = p % w; if (px > 0) push(p - 1); if (px < w - 1) push(p + 1); if (p >= w) push(p - w); if (p < n - w) push(p + w); }
    for (i = 0; i < n; i++) {
      if (!reach[i] || d[i * 4 + 3] === 0) continue;
      if (d[i * 4 + 3] < 200 || lumOf(i) > 105) { d[i * 4 + 3] = 0; op[i] = 0; }
    }

    /* 3) stanghette viste attraverso le lenti. La lente è la zona chiara (non bordo) racchiusa dalla montatura: ha un contorno liscio e quasi convesso,
       la stanghetta le entra dentro come una rientranza. Una chiusura morfologica più larga della stanghetta riempie la rientranza, e quei pixel
       scuri si ridipingono con il colore tipico della lente su quella riga (la sfumatura verticale resta). Anche il logo sulla lente sparisce. */
    var dd = edgeDist(op, w, h), ddS = edgeDist(Sf, w, h), Lm = new Uint8Array(n), nLm = 0;
    for (i = 0; i < n; i++) if (op[i] && lum[i] >= 45 && ddS[i] > w * .02) { Lm[i] = 1; nLm++; }
    if (nLm > nOp * .08) {
      var ro = Math.max(2, Math.round(w * .012)), Lo = morph(morph(Lm, w, h, ro, true), w, h, ro, false);      // toglie fili chiari sottili (riflessi sul bordo)
      var Rc = Math.max(4, Math.round(w * .045)), Lc = morph(morph(Lo, w, h, Rc, false), w, h, Rc, true);       // chiusura
      var cxm = w / 2, med = [[], []];
      for (var hf = 0; hf < 2; hf++) for (y = 0; y < h; y++) {
        var rs = [], gs = [], bs = [];
        for (x = hf ? Math.ceil(cxm) : 0; x < (hf ? w : cxm); x++) { i = y * w + x; if (Lo[i]) { rs.push(d[i * 4]); gs.push(d[i * 4 + 1]); bs.push(d[i * 4 + 2]); } }
        if (rs.length < 5) { med[hf][y] = null; continue; }
        var mid = function (a) { a.sort(function (p, q) { return p - q; }); return a[a.length >> 1]; };
        med[hf][y] = [mid(rs), mid(gs), mid(bs)];
      }
      var nFill = 0, Pm = new Uint8Array(n);
      for (y = 0; y < h; y++) for (x = 0; x < w; x++) {
        i = y * w + x; if (!Lc[i] || Lo[i] || !op[i] || Math.abs(x - cxm) < w * .18) continue;   // fascia centrale (ponte tra le lenti) mai toccata
        var hh = x >= cxm ? 1 : 0, col = med[hh][y];
        for (var dy = 1; !col && dy <= 12; dy++) col = (y - dy >= 0 && med[hh][y - dy]) || (y + dy < h && med[hh][y + dy]) || null;
        if (!col) continue;
        d[i * 4] = col[0]; d[i * 4 + 1] = col[1]; d[i * 4 + 2] = col[2]; nFill++; Pm[i] = 1;
      }
      if (nFill) {   // il filo scuro antialiasing lungo il bordo della stanghetta: si allarga di 2 px, sempre dentro la lente chiusa
        var Pg = boxGrow(Pm, w, h, 2);
        for (y = 0; y < h; y++) for (x = 0; x < w; x++) {
          i = y * w + x; if (!Pg[i] || Pm[i] || !Lc[i] || !op[i] || Math.abs(x - cxm) < w * .18) continue;
          var hh2 = x >= cxm ? 1 : 0, col2 = med[hh2][y]; if (!col2) continue;
          d[i * 4] = col2[0]; d[i * 4 + 1] = col2[1]; d[i * 4 + 2] = col2[2];
        }
      }
    }

    /* 3b) riflessi del bordo interno: frammenti chiari incastrati tra pezzi scuri della montatura tornano scuri (chiusura morfologica dei pixel neri) */
    try {
      var Dk = new Uint8Array(n); for (i = 0; i < n; i++) if (op[i] && lumOf(i) < 60) Dk[i] = 1;
      var rg = Math.max(2, Math.round(w * .008)), Dc = morph(morph(Dk, w, h, rg, false), w, h, rg, true);
      for (i = 0; i < n; i++) if (op[i] && Dc[i] && !Dk[i] && lumOf(i) >= 60 && dd[i] < w * .03) { d[i * 4] = 24; d[i * 4 + 1] = 24; d[i * 4 + 2] = 26; }
    } catch (e3b) { }
    /* 4) lenti appena trasparenti: i toni chiari lasciano vedere occhi e pelle, il nero della montatura resta pieno */
    var M4 = w * .075;
    for (i = 0; i < n; i++) {
      if (!op[i]) continue;
      var wgt = Math.max(0, Math.min(1, (dd[i] - M4 * .6) / (M4 * .4))); if (!wgt) continue;
      var l2 = .299 * d[i * 4] + .587 * d[i * 4 + 1] + .114 * d[i * 4 + 2], lt = Math.max(0, Math.min(1, (l2 - 40) / 140));
      d[i * 4 + 3] = Math.round(d[i * 4 + 3] * (1 - wgt * (l2 > 38 ? .3 + .2 * lt : 0)));
    }
    /* 5) bordo morbido: la trasparenza dei pixel di contorno è la media dei vicini, così spariscono i gradini */
    var A = new Uint8Array(n); for (i = 0; i < n; i++) A[i] = d[i * 4 + 3];
    for (y = 1; y < h - 1; y++) for (x = 1; x < w - 1; x++) {
      i = y * w + x; var sum = 0, lo = 255, hi = 0;
      for (var oy = -w; oy <= w; oy += w) for (var ox = -1; ox <= 1; ox++) { var v = A[i + oy + ox]; sum += v; if (v < lo) lo = v; if (v > hi) hi = v; }
      if (hi - lo > 120) d[i * 4 + 3] = Math.round(sum / 9);
    }
    cx.putImageData(im, 0, 0);
  }
  // ritaglia di nuovo ai pixel visibili: tolte le sporgenze, il centro della montatura deve coincidere con il centro tra le pupille
  function trimCanvas(cv) {
    var w = cv.width, h = cv.height, d = cv.getContext('2d', { willReadFrequently: true }).getImageData(0, 0, w, h).data, x0 = w, x1 = -1, y0 = h, y1 = -1;
    for (var y = 0; y < h; y++) for (var x = 0; x < w; x++) if (d[(y * w + x) * 4 + 3] > 40) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    if (x1 < 0 || (x0 === 0 && y0 === 0 && x1 === w - 1 && y1 === h - 1)) return cv;
    var o = document.createElement('canvas'); o.width = x1 - x0 + 1; o.height = y1 - y0 + 1; o.getContext('2d').drawImage(cv, x0, y0, o.width, o.height, 0, 0, o.width, o.height); return o;
  }
  // La pulizia è pesante: il risultato si salva nella scheda del modello (versione CLEAN_V) e all'avvio si ricarica da lì invece di rielaborare la foto.
  var CLEAN_V = '4.37.0';
  function build(m) {
    return loadImg(m.src).then(function (img) {
      var sc = document.createElement('canvas'); sc.width = img.naturalWidth; sc.height = img.naturalHeight; sc.getContext('2d').drawImage(img, 0, 0); SRC[m.id] = sc;
      if (m.clean && m.cv === CLEAN_V) return loadImg(m.clean).then(function (ci) { var cc = document.createElement('canvas'); cc.width = ci.naturalWidth; cc.height = ci.naturalHeight; cc.getContext('2d').drawImage(ci, 0, 0); CACHE[m.id] = { c: cc }; }, function () { m.clean = null; var k0 = keyOut(sc, m.tol, m.cut); CACHE[m.id] = k0 ? { c: k0 } : null; });
      var k = keyOut(sc, m.tol, m.cut); CACHE[m.id] = k ? { c: k } : null;
      if (k) { try { m.clean = k.toDataURL('image/png'); m.cv = CLEAN_V; dbDo('readwrite', function (st) { return st.put(m); }).catch(function () { }); } catch (eK) { } }
    });
  }
  function ready() { if (!readyP) readyP = dbDo('readonly', function (st) { return st.getAll(); }).then(function (all) { MODELS = (all || []).sort(function (a, b) { return a.t - b.t; }); return Promise.all(MODELS.map(build)); }).then(function () { fire(); }, function () { }); return readyP; }
  function importFile(file) {
    var url = URL.createObjectURL(file);
    return loadImg(url).then(function (img) {
      var k = Math.min(1, 900 / Math.max(img.naturalWidth, img.naturalHeight)), c = document.createElement('canvas'); c.width = Math.max(1, Math.round(img.naturalWidth * k)); c.height = Math.max(1, Math.round(img.naturalHeight * k));
      var x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(url);
      var d = x.getImageData(0, 0, c.width, c.height).data, tr = 0, tot = 0, ring = Math.max(2, Math.round(Math.min(c.width, c.height) * .012));
      for (var yy = 0; yy < c.height; yy += 2) for (var xx = 0; xx < c.width; xx += 2) if (xx < ring || yy < ring || xx >= c.width - ring || yy >= c.height - ring) { tot++; if (d[(yy * c.width + xx) * 4 + 3] < 200) tr++; }
      var cut = tot > 0 && tr / tot > .5;
      var m = { id: 'g' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5), name: String(file.name || 'Montatura').replace(/\.[^.]+$/, '').slice(0, 24), src: cut ? c.toDataURL('image/png') : c.toDataURL('image/jpeg', .9), tol: cut ? 40 : 52, cut: cut, t: Date.now() };
      return build(m).then(function () { if (!CACHE[m.id]) throw new Error('Non trovo la montatura nella foto: usa una foto frontale su fondo uniforme.'); MODELS.push(m); fire(); return dbDo('readwrite', function (st) { return st.put(m); }).catch(function () { }).then(function () { return m; }); });
    });
  }
  function removeModel(id) { MODELS = MODELS.filter(function (m) { return m.id !== id; }); delete CACHE[id]; delete SRC[id]; fire(); return dbDo('readwrite', function (st) { return st.delete(id); }).catch(function () { }); }
  var tolT = 0;
  function setTol(id, tol) { var m = MODELS.filter(function (q) { return q.id === id; })[0]; if (!m || !SRC[id]) return; m.tol = tol; var k = keyOut(SRC[id], tol, m.cut); if (k) { CACHE[id] = { c: k }; try { m.clean = k.toDataURL('image/png'); m.cv = CLEAN_V; } catch (eT) { m.clean = null; } } clearTimeout(tolT); tolT = setTimeout(function () { dbDo('readwrite', function (st) { return st.put(m); }).catch(function () { }); }, 600); }
  function modelThumb(canvas, id) {
    var W = canvas.width = 150, H = canvas.height = 70, x = canvas.getContext('2d'); x.clearRect(0, 0, W, H); var e = CACHE[id]; if (!e) return;
    var k = Math.min((W - 10) / e.c.width, (H - 10) / e.c.height); x.drawImage(e.c, (W - e.c.width * k) / 2, (H - e.c.height * k) / 2, e.c.width * k, e.c.height * k);
  }
  // Motore prova occhiali on-device: MediaPipe landmarks → scala, roll, yaw leggero, ponte.
  // Stessa famiglia di pipeline usate dai try-on web (Face Landmarker + ancoraggio), senza Three.js.
  function applyModel(ctx, pts, o, id) {
    var e = CACHE[id]; if (!e || !pts || !pts.length) return;
    var a = pts[468] || mid(pts[33], pts[133]), b = pts[473] || mid(pts[263], pts[362]); if (!a || !b) return;
    if (a.x > b.x) { var t = a; a = b; b = t; }
    var unit = dist(a, b); if (!unit || unit < 8) return;
    var oo = o;
    if (o.auto !== false && (o.size == null || o._auto)) {
      var af = autoFit(pts, 'img:' + id);
      oo = Object.assign({}, o, { size: af.size, dy: af.dy, _auto: true });
    }
    var ang = Math.atan2(b.y - a.y, b.x - a.x);
    var cx = (a.x + b.x) / 2, cy = (a.y + b.y) / 2;
    var nx = -Math.sin(ang), ny = Math.cos(ang);
    var eL = pts[234], eR = pts[454], outL = pts[33], outR = pts[263];
    // Larghezza riferimento: tempie (234–454) e, se più affidabile, angoli occhi esterni
    var fw = (eL && eR) ? dist(eL, eR) : unit * 2.5;
    if (outL && outR) {
      var eyeOut = dist(outL, outR);
      // la montatura frontale supera di poco la distanza angoli occhi esterni
      fw = Math.max(fw, eyeOut * 1.28);
    }
    // Base ampia: le foto prodotto sono strette se scalate 1:1 sul faceW
    var scale = 1.12 + (oo.size || 0) / 100;
    var W = fw * scale;
    // limiti: almeno ~2.45 IPD, al massimo poco oltre le tempie
    W = Math.max(unit * 2.45, Math.min(fw * 1.32, W));
    var H = W * e.c.height / e.c.width;
    var dyU = (oo.dy || 0) / 100 + 0.012;
    cx += nx * unit * dyU; cy += ny * unit * dyU;
    // yaw da asimmetria naso–orecchie → leggera prospettiva
    var yaw = 0;
    try {
      var nose = pts[1] || pts[4];
      if (nose && eL && eR) {
        var dl = dist(nose, eL), dr = dist(nose, eR);
        yaw = Math.max(-0.35, Math.min(0.35, (dr - dl) / ((dl + dr) / 2 || 1) * 0.45));
      }
    } catch (eY) {}
    var sx = 1 - Math.abs(yaw) * 0.22, skew = yaw * 0.12;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(ang);
    ctx.transform(sx, 0, skew, 1, 0, 0);
    var env2 = sampleEnv(ctx, pts);
    var br = (.72 + .34 * env2.lum).toFixed(2), sat = (.9 + .1 * env2.lum).toFixed(2);
    ctx.save(); ctx.scale(unit, unit); noseShadow(ctx, env2, .55, .88, .7); ctx.restore();
    var done = false;
    try {
      /* livello a parte: i bordi nitidi della foto prodotto si ammorbidiscono come la foto del viso, poi ombre vere sul volto */
      var cw = ctx.canvas.width, ch = ctx.canvas.height, M = ctx.getTransform();
      if (!applyModel._L || applyModel._L.width !== cw || applyModel._L.height !== ch) { applyModel._L = document.createElement('canvas'); applyModel._L.width = cw; applyModel._L.height = ch; }
      var L = applyModel._L, lc = L.getContext('2d');
      lc.setTransform(1, 0, 0, 1, 0, 0); lc.globalCompositeOperation = 'source-over'; lc.globalAlpha = 1; lc.shadowColor = 'transparent'; lc.clearRect(0, 0, cw, ch);
      lc.setTransform(M); /* M include già traslazione, rotazione e prospettiva */
      lc.filter = 'blur(' + Math.max(.35, unit * .0065).toFixed(2) + 'px) brightness(' + br + ') saturate(' + sat + ')';
      lc.drawImage(e.c, -W / 2, -H / 2, W, H);
      lc.filter = 'none'; lc.setTransform(1, 0, 0, 1, 0, 0);
      /* riflesso morbido dall'alto (luce ambiente) e dominante di colore dell'ambiente, solo sopra i pixel della montatura */
      lc.globalCompositeOperation = 'source-atop';
      var gy = cy - H / 2, gr = lc.createLinearGradient(0, gy, 0, gy + H);
      gr.addColorStop(0, 'rgba(255,255,255,' + (.07 + .08 * env2.lum).toFixed(3) + ')'); gr.addColorStop(.55, 'rgba(255,255,255,0)'); gr.addColorStop(1, 'rgba(0,0,0,.10)');
      lc.fillStyle = gr; lc.fillRect(0, 0, cw, ch);
      lc.globalCompositeOperation = 'source-atop'; lc.globalAlpha = .08; lc.fillStyle = 'rgb(' + env2.rgb.join(',') + ')'; lc.fillRect(0, 0, cw, ch); lc.globalAlpha = 1;
      lc.globalCompositeOperation = 'source-over';
      ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
      var FAR = cw + 200, sa = (.14 + .2 * env2.lum);
      /* ombra ampia e morbida sul volto (verso il lato opposto alla luce) */
      ctx.shadowColor = 'rgba(20,12,8,' + sa.toFixed(3) + ')'; ctx.shadowBlur = unit * .09; ctx.shadowOffsetX = FAR - env2.dir * unit * .04; ctx.shadowOffsetY = unit * .055;
      ctx.drawImage(L, -FAR, 0);
      /* ombra di contatto stretta e scura, vicino alla montatura */
      ctx.shadowColor = 'rgba(15,8,4,' + (sa * 1.25).toFixed(3) + ')'; ctx.shadowBlur = unit * .02; ctx.shadowOffsetX = FAR - env2.dir * unit * .01; ctx.shadowOffsetY = unit * .012;
      ctx.drawImage(L, -FAR, 0);
      ctx.shadowColor = 'transparent'; ctx.shadowBlur = 0; ctx.shadowOffsetX = 0; ctx.shadowOffsetY = 0;
      ctx.drawImage(L, 0, 0);
      ctx.restore(); done = true;
    } catch (eL) { done = false; }
    if (!done) {
      ctx.shadowColor = 'rgba(20,12,8,' + (.14 + .2 * env2.lum).toFixed(3) + ')';
      ctx.shadowBlur = unit * 0.07; ctx.shadowOffsetX = -env2.dir * unit * 0.035; ctx.shadowOffsetY = unit * 0.04;
      try { ctx.filter = 'brightness(' + br + ') saturate(' + sat + ')'; } catch (eF) {}
      ctx.drawImage(e.c, -W / 2, -H / 2, W, H);
    }
    ctx.restore();
  }
  function mid(p, q) { return p && q ? { x: (p.x + q.x) / 2, y: (p.y + q.y) / 2 } : null; }
  /* miniatura di stile: frame su fondo neutro */
  function thumb(canvas, styleId, frame, tint) {
    var W = canvas.width = 150, H = canvas.height = 70, x = canvas.getContext('2d'); x.clearRect(0, 0, W, H);
    var st = styleOf(styleId), p = PHOTO[st.id]; if (p && !p.ready) waiting.push([canvas, styleId, frame, tint]); ENV = { lum: .6, dir: 0, rgb: [255, 255, 255] }; SNAP = null; drawGlasses(x, st, { frame: frame || 'nero', tint: tint || 'chiare', size: 0 }, W / 2, H / 2 + 2, 52, 0, 1, 1, null);
  }
  window.StylistaGlasses = { get models() { return MODELS; }, ready: ready, importFile: importFile, removeModel: removeModel, setTol: setTol, modelThumb: modelThumb, hasModel: function (id) { return !!CACHE[id]; }, onChange: function (f) { listeners.push(f); }, STYLES: STYLES, FRAMES: FRAMES, TINTS: TINTS, apply: apply, autoFit: autoFit, thumb: thumb, faceShape: faceShape, recommend: recommend, SHAPE_TIP: SHAPE_TIP, styleOf: styleOf };
  ready();
})();
