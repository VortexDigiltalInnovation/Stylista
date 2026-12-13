/* Stylista · catalogo tagli e acconciature
   Nomi dal lessico dei cataloghi professionali italiani. Le miniature sono foto (assets/hair/thumb) con silhouette disegnate come ripiego; in origine erano disegni schematici
   generati dal codice (nessuna foto: funzionano offline e non hanno problemi di diritti). */
(function () {
  'use strict';
  var CX = 32;
  var HAIR = 'var(--hc-hair,#4b3a31)', SKIN = 'var(--hc-skin,#f3e6da)', CLOTH = 'var(--hc-cloth,#2b2b30)', LINE = 'var(--hc-line,#9a8c7c)';
  var LEN = { ear: 43, chin: 51, jaw: 55, shoulder: 63, chest: 71, waist: 77 };
  var f1 = function (n) { return (Math.round(n * 10) / 10); };

  /* ---------- bordi ondulati / ricci ---------- */
  function edge(x, ya, yb, side, wave) {
    if (!wave) return 'L' + x + ' ' + f1(yb);
    var curl = wave >= 3, n = Math.max(2, Math.round(Math.abs(yb - ya) / (curl ? 6 : 9))), step = (yb - ya) / n;
    var amp = [0, 1.6, 2.6, 3, 3.6][wave], d = '';
    for (var i = 0; i < n; i++) {
      var ym = ya + step * (i + 0.5), y1 = ya + step * (i + 1), out = curl ? side * amp * 2 : amp * (i % 2 ? -1 : 1) * 2;
      d += 'Q' + f1(x + out) + ' ' + f1(ym) + ' ' + x + ' ' + f1(y1);
    }
    return d;
  }
  function bottom(xr, xl, L, shape, lY) {
    switch (shape) {
      case 'v': return 'L' + CX + ' ' + (L + 6) + 'L' + xl + ' ' + lY;
      case 'u': return 'Q' + CX + ' ' + (L + 10) + ' ' + xl + ' ' + lY;
      case 'round': return 'Q' + CX + ' ' + (L + 5) + ' ' + xl + ' ' + lY;
      case 'a': return 'Q' + CX + ' ' + (L - 4) + ' ' + xl + ' ' + lY;
      case 'layers': {
        var d = '', n = 6, w = (xr - xl) / n;
        for (var i = 1; i <= n; i++) { var x = xr - w * i; d += 'L' + f1(x + w / 2) + ' ' + (L + (i % 2 ? -3 : 2)) + 'L' + f1(x) + ' ' + (L - 1); }
        return d;
      }
      default: return 'L' + xl + ' ' + lY;
    }
  }

  /* ---------- massa dei capelli dietro il viso ---------- */
  function backMass(g) {
    if (!g.len) return { back: '', front: '' };
    var L = LEN[g.len], vol = g.vol || 0, hw = 15 + vol, xl = CX - hw, xr = CX + hw, top = 11 - (g.top || 0) - vol * 0.6;
    var wave = g.wave || 0, shape = g.shape || 'flat';
    var rY = shape === 'a' ? L + 3 : (g.asym ? L - g.asym : L), lY = shape === 'a' ? L + 3 : (g.asym ? L + 3 : L);
    var d = 'M' + xl + ' 32C' + xl + ' 19 ' + (xl + 5) + ' ' + f1(top) + ' ' + CX + ' ' + f1(top) + 'C' + (xr - 5) + ' ' + f1(top) + ' ' + xr + ' 19 ' + xr + ' 32' +
      edge(xr, 32, rY, 1, wave) + bottom(xr, xl, L, shape, lY) + edge(xl, lY, 32, -1, wave) + 'Z';
    var back = '<path d="' + d + '" fill="' + HAIR + '"/>';
    var front = '';
    if (L >= 47) {
      var oyL = L, iyL = L, oyR = L, iyR = L;
      if (shape === 'v') { oyL = oyR = L - 3; iyL = iyR = L + 6; }
      else if (shape === 'u') { oyL = oyR = L - 2; iyL = iyR = L + 4; }
      else if (shape === 'a') { oyL = oyR = L + 3; iyL = iyR = L - 2; }
      else if (shape === 'round') { oyL = oyR = L - 2; iyL = iyR = L + 2; }
      if (g.asym) { oyR -= g.asym; iyR -= g.asym; }
      var pb = function (x0, y0, x1, y1) {
        if (shape === 'layers') {
          var t = '', n = 4;
          for (var i = 1; i <= n; i++) { var xx = x0 + (x1 - x0) * i / n, yy = y0 + (y1 - y0) * i / n; t += 'L' + f1(xx - (x1 - x0) / (n * 2)) + ' ' + f1(yy + (i % 2 ? 3 : -1)) + 'L' + f1(xx) + ' ' + f1(yy - 1); }
          return t;
        }
        if (shape === 'u') return 'Q' + f1((x0 + x1) / 2) + ' ' + f1(Math.max(y0, y1) + 4) + ' ' + x1 + ' ' + y1;
        return 'L' + x1 + ' ' + y1;
      };
      var lp = 'M' + (CX - 11.6) + ' 26L' + xl + ' 32' + edge(xl, 32, oyL, -1, wave) + pb(xl, oyL, CX - 8, iyL) + 'Q' + (CX - 11) + ' ' + f1((iyL + 40) / 2) + ' ' + (CX - 11.6) + ' 40Z';
      var rp = 'M' + (CX + 11.6) + ' 26L' + xr + ' 32' + edge(xr, 32, oyR, 1, wave) + pb(xr, oyR, CX + 8, iyR) + 'Q' + (CX + 11) + ' ' + f1((iyR + 40) / 2) + ' ' + (CX + 11.6) + ' 40Z';
      front = '<path d="' + lp + '" fill="' + HAIR + '"/><path d="' + rp + '" fill="' + HAIR + '"/>';
    }
    return { back: back, front: front };
  }

  /* ---------- calotta (riga / frangia), da R a L ---------- */
  function boundary(kind, hw) {
    var R = CX + hw, Lx = CX - hw;
    switch (kind) {
      case 'straight': return 'L' + R + ' 27Q' + CX + ' 30 ' + Lx + ' 27L' + Lx + ' 33';
      case 'thick': return 'L' + R + ' 29Q' + CX + ' 32 ' + Lx + ' 29L' + Lx + ' 33';
      case 'micro': return 'L' + R + ' 22Q' + CX + ' 24 ' + Lx + ' 22L' + Lx + ' 33';
      case 'curtain': return 'C' + (CX + 9) + ' 32 ' + (CX + 5) + ' 26 ' + (CX + 1) + ' 19L' + (CX - 1) + ' 19C' + (CX - 5) + ' 26 ' + (CX - 9) + ' 32 ' + Lx + ' 33';
      case 'side': return 'C' + R + ' 28 ' + (CX + 6) + ' 21 ' + (CX - 4) + ' 19C' + (CX - 9) + ' 20 ' + Lx + ' 26 ' + Lx + ' 33';
      case 'sweep': return 'L' + R + ' 30C' + (CX + 6) + ' 26 ' + (CX - 4) + ' 22 ' + Lx + ' 19L' + Lx + ' 33';
      case 'wispy': {
        var d = 'L' + R + ' 28', n = 7, w = (R - Lx) / n;
        for (var i = 1; i <= n; i++) d += 'L' + f1(R - w * i + w / 2) + ' ' + (i % 2 ? 31 : 27) + 'L' + f1(R - w * i) + ' 28';
        return d + 'L' + Lx + ' 33';
      }
      case 'birkin': {
        var e = 'L' + R + ' 30', m = 6, v = (R - Lx) / m;
        for (var j = 1; j <= m; j++) e += 'L' + f1(R - v * j + v / 2) + ' ' + (j % 2 ? 36 : 30) + 'L' + f1(R - v * j) + ' 31';
        return e + 'L' + Lx + ' 33';
      }
      case 'slick': return 'C' + (R - 1) + ' 24 ' + (CX + 6) + ' 17 ' + CX + ' 17C' + (CX - 6) + ' 17 ' + (Lx + 1) + ' 24 ' + Lx + ' 33';
      case 'high': return 'C' + (R - 1) + ' 22 ' + (CX + 6) + ' 15 ' + CX + ' 15C' + (CX - 6) + ' 15 ' + (Lx + 1) + ' 22 ' + Lx + ' 33';
      default: return 'C' + (R - 1) + ' 25 ' + (CX + 6) + ' 19 ' + CX + ' 20C' + (CX - 6) + ' 19 ' + (Lx + 1) + ' 25 ' + Lx + ' 33';
    }
  }
  function cap(g, kind, opts) {
    opts = opts || {};
    var vol = g.vol || 0, hw = opts.hw || (13 + vol * 0.6), top = (opts.top != null ? opts.top : 12) - (g.top || 0) - vol * 0.5;
    var L = CX - hw, R = CX + hw, d;
    var outer;
    if (opts.jag) {
      outer = 'M' + L + ' 34';
      for (var i = 1; i <= 12; i++) {
        var a = Math.PI - (Math.PI * i / 12), rr = i % 2 ? 1 : -1.6;
        outer += 'L' + f1(CX + (hw + 0.5 + rr) * Math.cos(a)) + ' ' + f1(34 - (34 - top + rr) * Math.sin(a));
      }
    } else if (opts.scallop) {
      outer = 'M' + L + ' 34';
      var n = 9;
      for (var k = 1; k <= n; k++) {
        var a2 = Math.PI - (Math.PI * k / n), am = Math.PI - (Math.PI * (k - 0.5) / n);
        outer += 'Q' + f1(CX + (hw + 4) * Math.cos(am)) + ' ' + f1(34 - (34 - top + 4) * Math.sin(am)) + ' ' + f1(CX + hw * Math.cos(a2)) + ' ' + f1(34 - (34 - top) * Math.sin(a2));
      }
    } else if (opts.flat) {
      outer = 'M' + L + ' 34L' + (L + 0.5) + ' ' + (top + 4) + 'L' + (L + 3) + ' ' + top + 'L' + (R - 3) + ' ' + top + 'L' + (R - 0.5) + ' ' + (top + 4) + 'L' + R + ' 34';
    } else if (opts.quiff) {
      outer = 'M' + L + ' 34C' + (L - 0.5) + ' ' + (top + 10) + ' ' + (L + 2) + ' ' + (top + 3) + ' ' + (CX - 2) + ' ' + (top + 1) + 'C' + (CX + 6) + ' ' + (top - 5) + ' ' + (R + 4) + ' ' + (top - 2) + ' ' + (R + 1) + ' ' + (top + 10) + 'L' + R + ' 34';
    } else {
      outer = 'M' + L + ' 34C' + (L - 0.5) + ' ' + f1(top + 9) + ' ' + (CX - 7) + ' ' + f1(top) + ' ' + CX + ' ' + f1(top) + 'C' + (CX + 7) + ' ' + f1(top) + ' ' + (R + 0.5) + ' ' + f1(top + 9) + ' ' + R + ' 34';
    }
    d = outer + boundary(kind || 'centre', hw) + 'Z';
    return '<path d="' + d + '" fill="' + HAIR + '"' + (opts.op ? ' opacity="' + opts.op + '"' : '') + '/>';
  }
  function sides(level, op) {
    var y = { low: 33, mid: 29, high: 25 }[level] || 31;
    var o = op || 0.4;
    return '<path d="M' + (CX - 12.6) + ' ' + y + 'Q' + (CX - 13.6) + ' ' + y + ' ' + (CX - 13.4) + ' 35L' + (CX - 12.8) + ' 41L' + (CX - 12) + ' 38L' + (CX - 11.8) + ' 33Z" fill="' + HAIR + '" opacity="' + o + '"/>' +
      '<path d="M' + (CX + 12.6) + ' ' + y + 'Q' + (CX + 13.6) + ' ' + y + ' ' + (CX + 13.4) + ' 35L' + (CX + 12.8) + ' 41L' + (CX + 12) + ' 38L' + (CX + 11.8) + ' 33Z" fill="' + HAIR + '" opacity="' + o + '"/>';
  }

  /* ---------- trecce, code, chignon ---------- */
  function chain(x0, y0, x1, y1, n, r) {
    var s = '';
    for (var i = 0; i < n; i++) {
      var t = n === 1 ? 0 : i / (n - 1), x = x0 + (x1 - x0) * t + (i % 2 ? 1.1 : -1.1), y = y0 + (y1 - y0) * t, rr = r * (1 - 0.35 * t);
      s += '<ellipse cx="' + f1(x) + '" cy="' + f1(y) + '" rx="' + f1(rr) + '" ry="' + f1(rr * 1.25) + '" fill="' + HAIR + '" stroke="' + SKIN + '" stroke-width=".5" stroke-opacity=".6"/>';
    }
    return s;
  }
  function fish(x0, y0, x1, y1) {
    var s = '<path d="M' + x0 + ' ' + y0 + 'L' + x1 + ' ' + y1 + '" stroke="' + HAIR + '" stroke-width="5" stroke-linecap="round" fill="none"/>';
    for (var i = 0; i < 6; i++) { var y = y0 + (y1 - y0) * i / 6 + 2, x = x0 + (x1 - x0) * i / 6; s += '<path d="M' + f1(x - 2.2) + ' ' + f1(y) + 'L' + f1(x) + ' ' + f1(y + 3) + 'L' + f1(x + 2.2) + ' ' + f1(y) + '" stroke="' + SKIN + '" stroke-opacity=".7" stroke-width=".7" fill="none"/>'; }
    return s;
  }
  function tie(x, y) { return '<circle cx="' + x + '" cy="' + y + '" r="1.7" fill="' + LINE + '"/>'; }
  function bun(x, y, r, mess) {
    var s = '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + HAIR + '"/>';
    if (mess) s += '<path d="M' + (x - r) + ' ' + y + 'q-3 -2 -4 -5M' + (x + r) + ' ' + (y - 2) + 'q3 -2 4 -6M' + x + ' ' + (y - r) + 'q1 -3 -1 -5" stroke="' + HAIR + '" stroke-width="1.4" fill="none" stroke-linecap="round"/>';
    return s;
  }
  function updo(g) {
    var u = g.up, before = '', after = '', kind = g.bound || 'slick';
    switch (u) {
      case 'pony-high': case 'pony-bang':
        before = '<path d="M' + (CX + 1) + ' 9C' + (CX + 12) + ' -5 ' + (CX + 28) + ' 4 ' + (CX + 25) + ' 25C' + (CX + 23) + ' 34 ' + (CX + 18) + ' 30 ' + (CX + 19) + ' 22C' + (CX + 19) + ' 13 ' + (CX + 11) + ' 11 ' + (CX + 1) + ' 14Z" fill="' + HAIR + '"/>'; after = tie(CX + 2, 11); if (u === 'pony-bang') kind = 'micro'; break;
      case 'pony-low':
        after = '<path d="M' + (CX + 7) + ' 47C' + (CX + 17) + ' 54 ' + (CX + 19) + ' 66 ' + (CX + 14) + ' 77C' + (CX + 9) + ' 70 ' + (CX + 7) + ' 60 ' + (CX + 5) + ' 52Z" fill="' + HAIR + '"/>' + tie(CX + 7, 46); break;
      case 'pony-side':
        after = '<path d="M' + (CX + 12) + ' 36C' + (CX + 24) + ' 44 ' + (CX + 25) + ' 62 ' + (CX + 17) + ' 76C' + (CX + 12) + ' 66 ' + (CX + 11) + ' 52 ' + (CX + 10) + ' 42Z" fill="' + HAIR + '"/>' + tie(CX + 12, 36); break;
      case 'bun-high': before = bun(CX, 6, 7); after = tie(CX, 12); break;
      case 'bun-mess': before = bun(CX, 5, 7.5, true); kind = 'high'; break;
      case 'bun-low': before = bun(CX + 14, 50, 5.5); after = ''; break;
      case 'bun-soft': before = bun(CX + 13, 49, 6); after = '<path d="M' + (CX - 11) + ' 30q-3 8 -1 15M' + (CX + 11) + ' 30q3 8 1 15" stroke="' + HAIR + '" stroke-width="1.8" fill="none" stroke-linecap="round"/>'; kind = 'centre'; break;
      case 'space-buns': before = bun(CX - 14, 8, 5.5) + bun(CX + 14, 8, 5.5); break;
      case 'twist': before = '<path d="M' + (CX + 9) + ' 12C' + (CX + 24) + ' 18 ' + (CX + 24) + ' 44 ' + (CX + 10) + ' 52" stroke="' + HAIR + '" stroke-width="8" stroke-linecap="round" fill="none"/><path d="M' + (CX + 14) + ' 20l4 3M' + (CX + 17) + ' 28l4 2M' + (CX + 18) + ' 36l4 0M' + (CX + 15) + ' 44l4 -2" stroke="' + SKIN + '" stroke-opacity=".5" stroke-width=".8"/>'; break;
      case 'braid-side': after = chain(CX + 12, 40, CX + 17, 76, 8, 3.4); before = ''; break;
      case 'braid-center': after = chain(CX, 60, CX, 77, 6, 3.2); break;
      case 'braid-fish': after = fish(CX + 12, 40, CX + 17, 76); break;
      case 'braid-two': after = chain(CX - 12, 40, CX - 16, 76, 8, 3.2) + chain(CX + 12, 40, CX + 16, 76, 8, 3.2); break;
      case 'braid-box': after = chain(CX - 10, 14, CX - 14, 62, 10, 3) + chain(CX + 10, 14, CX + 14, 62, 10, 3); kind = 'high'; break;
      case 'braid-crown': before = ''; after = '<path d="M' + (CX - 13) + ' 28C' + (CX - 14) + ' 6 ' + (CX + 14) + ' 6 ' + (CX + 13) + ' 28" stroke="' + HAIR + '" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M' + (CX - 13) + ' 28C' + (CX - 14) + ' 6 ' + (CX + 14) + ' 6 ' + (CX + 13) + ' 28" stroke="' + SKIN + '" stroke-opacity=".55" stroke-width="5" fill="none" stroke-dasharray="1.2 2.2"/>'; kind = 'slick'; break;
      case 'half-knot': before = ''; after = bun(CX, 7, 4); break;
      case 'half-pony': after = '<path d="M' + CX + ' 8C' + (CX - 7) + ' 4 ' + (CX - 7) + ' 16 ' + (CX - 3) + ' 20L' + (CX + 3) + ' 20C' + (CX + 7) + ' 16 ' + (CX + 7) + ' 4 ' + CX + ' 8Z" fill="' + HAIR + '"/>'; break;
      default: break;
    }
    return { before: before, after: after, kind: kind };
  }

  /* ---------- uomo ---------- */
  function men(g) {
    var m = g.m, c = '', pre = '', post = '';
    switch (m) {
      case 'buzz': c = cap(g, 'centre', { top: 14, hw: 12.6, op: 0.45 }); break;
      case 'crew': c = cap(g, 'micro', { top: 11, hw: 12.8, op: 0.9 }) + sides('mid', 0.35); break;
      case 'fade-low': c = cap(g, 'sweep', { top: 8 }) + sides('low'); break;
      case 'fade-mid': c = cap(g, 'sweep', { top: 8 }) + sides('mid'); break;
      case 'fade-high': c = cap(g, 'sweep', { top: 7, hw: 11.8 }) + sides('high', 0.5); break;
      case 'undercut': c = cap(g, 'side', { top: 5, hw: 11.4 }) + sides('high', 0.5); break;
      case 'pompadour': c = cap(g, 'sweep', { top: 4, quiff: true }) + sides('mid'); break;
      case 'quiff': c = cap(g, 'sweep', { top: 6, quiff: true }) + sides('low'); break;
      case 'slick': c = cap(g, 'slick', { top: 8 }) + sides('low', 0.3) + '<path d="M' + (CX - 8) + ' 16q8 -3 16 0M' + (CX - 9) + ' 20q9 -3 18 0" stroke="' + SKIN + '" stroke-opacity=".5" stroke-width=".7" fill="none"/>'; break;
      case 'sweep': c = cap(g, 'sweep', { top: 8 }) + sides('low', 0.3); break;
      case 'crop': c = cap(g, 'micro', { top: 10 }) + sides('mid'); break;
      case 'caesar': c = cap(g, 'straight', { top: 11, hw: 12.8, op: 0.92 }) + sides('low', 0.3); break;
      case 'texture': c = cap(g, 'wispy', { top: 8, jag: true }) + sides('mid'); break;
      case 'curly': c = cap(g, 'wispy', { top: 7, scallop: true }) + sides('mid'); break;
      case 'flat': c = cap(g, 'micro', { top: 7, flat: true }) + sides('mid'); break;
      case 'classic': c = cap(g, 'side', { top: 9 }) + sides('low', 0.3); break;
      case 'bun': pre = bun(CX, 5, 6); c = cap(g, 'slick', { top: 11 }) + sides('high', 0.4); break;
      case 'spiky': c = cap(g, 'wispy', { top: 5, jag: true }) + sides('low', 0.3); break;
      case 'mullet': { var bm = backMass({ len: 'shoulder', vol: -3, shape: 'layers' }); pre = bm.back; c = cap(g, 'wispy', { top: 8, jag: true }); break; }
      case 'afro': {
        var s = 'M' + (CX + 20) + ' 26', n = 14;
        for (var i = 1; i <= n; i++) {
          var a = (Math.PI * 2 * i) / n, am = (Math.PI * 2 * (i - 0.5)) / n;
          s += 'Q' + f1(CX + 25 * Math.cos(am)) + ' ' + f1(26 + 25 * Math.sin(am)) + ' ' + f1(CX + 20 * Math.cos(a)) + ' ' + f1(26 + 20 * Math.sin(a));
        }
        pre = '<path d="' + s + 'Z" fill="' + HAIR + '"/>'; c = cap(g, 'high', { top: 8, hw: 12.8 }); break;
      }
      default: c = cap(g, 'centre', { top: 10 });
    }
    return { pre: pre, cap: c, post: post };
  }

  /* ---------- barba e baffi (silhouette; foto in assets/hair/thumb/<id>.jpg se presenti) ---------- */
  var MOUTH = '<ellipse cx="32" cy="44.3" rx="4.8" ry="2.2" fill="' + SKIN + '"/><path d="M28.6 43.6Q32 45.6 35.4 43.6Q32 44.4 28.6 43.6Z" fill="#c4686f"/>';
  function bp(d, extra) { return '<path d="' + d + '" fill="' + HAIR + '"' + (extra || '') + '/>'; }
  function full(chin, b) {
    b = b || 0;
    return 'M' + f1(20.4 - b) + ' 30C' + f1(20.2 - b) + ' 40 ' + f1(24 - b * 0.2) + ' ' + (chin - 3) + ' 32 ' + chin +
      'C' + f1(40 + b * 0.2) + ' ' + (chin - 3) + ' ' + f1(43.8 + b) + ' 40 ' + f1(43.6 + b) + ' 30L42 30C41.6 35 40.5 38.5 38.6 40.5Q32 38.6 25.4 40.5C23.5 38.5 22.4 35 22 30Z';
  }
  var MUS = 'M25.6 41.6Q28.6 39.4 32 40.8Q35.4 39.4 38.4 41.6Q35.6 43 32 42Q28.4 43 25.6 41.6Z';
  var GOAT = 'M28.2 44.8Q32 46.6 35.8 44.8L36.6 48.2Q34.6 52.6 32 52.8Q29.4 52.6 27.4 48.2Z';
  var STRIP = 'M20.6 31Q20.4 44 32 51.6Q43.6 44 43.4 31L41.8 31Q41.6 42.6 32 49.2Q22.4 42.6 22.2 31Z';
  var PENCIL = '<path d="M26.6 41.2Q32 39.6 37.4 41.2" stroke="' + HAIR + '" stroke-width="1.1" fill="none" stroke-linecap="round"/>';
  function beard(b) {
    switch (b) {
      case 'stubble': return bp(full(51), ' opacity=".3"');
      case 'short': return bp(full(51.4)) + MOUTH;
      case 'medium': return bp(full(53.6, 0.6)) + MOUTH;
      case 'thick': return bp(full(55.4, 1.2)) + MOUTH;
      case 'long': return bp(full(64, 1.6)) + MOUTH;
      case 'goatee': return bp(GOAT);
      case 'vandyke': return bp(GOAT) + bp(MUS);
      case 'anchor': return bp('M28.2 44.8Q32 46.6 35.8 44.8L36.4 48Q34 54 32 54.6Q30 54 27.6 48Z') + bp('M21.2 31Q21.4 44 31.2 50.4L32 50.6L32.8 50.4Q42.6 44 42.8 31L42 31Q41.8 43 32 49.6Q22.2 43 22 31Z') + PENCIL;
      case 'chinstrap': return bp(STRIP);
      case 'balbo': return bp('M26.6 44.4Q32 46.4 37.4 44.4L38.4 48.6Q36 53.4 32 53.6Q28 53.4 25.6 48.6Z') + bp(MUS);
      case 'chops': return bp('M20.4 27L23.6 28Q24.8 36 25.6 41.2L22 41.4Q20.6 34 20.4 27Z') + bp('M43.6 27L40.4 28Q39.2 36 38.4 41.2L42 41.4Q43.4 34 43.6 27Z') + bp(MUS);
      case 'mustache': return bp(MUS);
      case 'handlebar': return bp('M23 39.2Q24.4 41.4 27 41.2Q29.5 39.8 32 41Q34.5 39.8 37 41.2Q39.6 41.4 41 39.2Q40 43.2 36.4 42.8Q34 42.4 32 42.2Q30 42.4 27.6 42.8Q24 43.2 23 39.2Z');
      case 'pencil': return PENCIL;
      case 'horseshoe': return bp('M26 40.6Q32 38.8 38 40.6L38.6 49.2L36.4 49.2L36 42.8Q32 42.2 28 42.8L27.6 49.2L25.4 49.2Z');
      case 'soul': return bp('M30.8 45.6Q32 46.4 33.2 45.6Q33.6 47.6 32 49Q30.4 47.6 30.8 45.6Z');
      default: return '';
    }
  }

  /* ---------- miniatura ---------- */
  function features() {
    return '<g class="hc-face">' +
      '<ellipse cx="26" cy="38" rx="3.2" ry="2" fill="#e9a79a" opacity=".35"/><ellipse cx="38" cy="38" rx="3.2" ry="2" fill="#e9a79a" opacity=".35"/>' +
      '<path d="M23 31.4Q26.5 29.8 30 31.2M34 31.2Q37.5 29.8 41 31.4" stroke="#4a3a31" stroke-width=".9" fill="none" stroke-linecap="round"/>' +
      '<ellipse cx="26.6" cy="34" rx="1.7" ry="1.05" fill="#fff"/><ellipse cx="37.4" cy="34" rx="1.7" ry="1.05" fill="#fff"/>' +
      '<circle cx="26.6" cy="34" r=".95" fill="#4a3426"/><circle cx="37.4" cy="34" r=".95" fill="#4a3426"/>' +
      '<path d="M32 35.5Q31 39 32.2 40.2" stroke="#c9a08c" stroke-width=".6" fill="none" stroke-linecap="round"/>' +
      '<path d="M28.6 43.6Q32 45.6 35.4 43.6Q32 44.4 28.6 43.6Z" fill="#c4686f"/>' +
      '</g>';
  }

  /* Miniature fotografiche (assets/hair/thumb/<id>.jpg) create dall'utente. Dove manca la foto resta la silhouette disegnata. */
  var PHOTOS = {};
  'b1 b2 b3 b4 b5 b6 b7 b8 b9 b10 b11 b12 b13 b14 b15 b16 b17 c1 c10 c11 c12 c13 c14 c15 c16 c17 c18 c19 c2 c20 c21 c22 c23 c3 c4 c5 c6 c7 c8 c9 f1 f2 f3 f4 f5 f6 f7 f8 l1 l10 l11 l12 l13 l14 l15 l16 l2 l3 l4 l5 l6 l7 l8 l9 m1 m10 m11 m12 m13 m14 m15 m2 m3 m4 m5 m6 m7 m8 m9 nc1 nc2 nc3 nc4 nc5 nc6 nc7 nc8 nf1 nf2 nf3 nf4 nl1 nl2 nl3 nl4 nl5 nl6 nm1 nm2 nm3 nm4 nm5 nm6 no1 no2 no3 no4 no5 no6 nr1 nr2 nr3 nr4 nr5 nr6 nr7 nr8 nu1 nu10 nu11 nu12 nu2 nu3 nu4 nu5 nu6 nu7 nu8 nu9 o1 o10 o11 o12 o13 o14 o15 o2 o3 o4 o5 o6 o7 o8 o9 r1 r10 r11 r12 r13 r14 r15 r16 r17 r18 r2 r3 r4 r5 r6 r7 r8 r9 u1 u10 u11 u12 u13 u14 u15 u16 u17 u18 u19 u2 u20 u21 u22 u23 u24 u25 u3 u4 u5 u6 u7 u8 u9'.split(' ').forEach(function (k) { PHOTOS[k] = 1; });
  function thumb(g, presetId) {
    var s = '<svg class="hc-svg" viewBox="0 -6 64 83" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">' +
      '<defs><linearGradient id="hcSheen" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".34"/><stop offset=".45" stop-color="#fff" stop-opacity=".04"/><stop offset="1" stop-color="#000" stop-opacity=".22"/></linearGradient>' +
      '<linearGradient id="hcSkin" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".25"/><stop offset="1" stop-color="#b07a58" stop-opacity=".22"/></linearGradient></defs>';
    var bm = { back: '', front: '' }, up = null, mn = null, hp = [];
    var H = function (x) { hp.push(x); return x; };
    if (g.m) {
      mn = men(g);
      s += H(mn.pre || '');
      if (g.len) bm = backMass(g);
      s += H(bm.back);
    } else if (g.up) {
      up = updo(g); if (g.len) bm = backMass(g);
      s += H(up.before) + H(bm.back);
    } else {
      bm = backMass(g);
      s += H(bm.back);
    }
    s += '<path d="M6 77Q8 61 27 58L37 58Q56 61 58 77Z" fill="' + CLOTH + '"/>';
    s += '<path d="M28 46L28 58Q32 62 36 58L36 46Z" fill="' + SKIN + '"/><path d="M28 50L28 58Q32 62 36 58L36 50Q32 54 28 50Z" fill="#000" opacity=".1"/>';
    s += '<ellipse cx="' + CX + '" cy="35" rx="12" ry="15" fill="' + SKIN + '" stroke="' + LINE + '" stroke-width=".4"/>';
    s += features();
    if (g.b) s += H(beard(g.b));
    if (g.m) {
      s += H(mn.cap) + H(g.len ? bm.front : '');
    } else if (g.up) {
      s += H(cap(g, up.kind, { top: 12, hw: 12.8 })) + H(bm.front) + H(up.after);
    } else {
      var kind = g.bang || (g.part === 's' ? 'side' : g.part === 'slick' ? 'slick' : 'centre');
      var jag = !!g.jag;
      s += H(cap(g, kind, { jag: jag, scallop: (g.wave >= 3) }));
      s += H(bm.front);
    }
    var tags = (hp.join('').match(/<(path|ellipse|circle|rect)[^>]*>/g) || []).filter(function (t) { return t.indexOf(HAIR) >= 0 && !/opacity/.test(t); });
    s += '<g class="hc-sheen">' + tags.join('').split(HAIR).join('url(#hcSheen)') + '</g>';
    return s + '</svg>';
  }

  /* ---------- catalogo ---------- */
  // [id, nome, descrizione breve, descrizione inglese per il motore AI, parametri disegno]
  var T = [
    { id: 'lunghi', label: 'Lunghi' }, { id: 'medi', label: 'Medi' }, { id: 'corti', label: 'Corti' }, { id: 'frange', label: 'Frange' },
    { id: 'raccolti', label: 'Raccolti' }, { id: 'onde', label: 'Onde e ricci' }, { id: 'uomo', label: 'Uomo' }, { id: 'barba', label: 'Barba e baffi' }
  ];
  var D = {
    lunghi: [
      ['l1', 'Lunghi lisci', 'Riga in mezzo', 'long straight sleek hair past the shoulders, center part', { len: 'chest', part: 'c' }],
      ['l2', 'Lunghi scalati', 'Strati leggeri', 'long layered hair with soft layers framing the face', { len: 'chest', part: 's', shape: 'layers', vol: 1, wave: 1 }],
      ['l3', 'Cascata', 'Scalato morbido', 'long cascading soft layers, voluminous blowout', { len: 'chest', part: 'c', shape: 'layers', vol: 2, wave: 1 }],
      ['l4', 'Taglio a V', 'Punte a V', 'long straight hair cut in a V shape at the ends', { len: 'chest', part: 'c', shape: 'v' }],
      ['l5', 'Taglio a U', 'Punte tonde', 'long hair cut in a rounded U shape at the ends', { len: 'chest', part: 'c', shape: 'u' }],
      ['l6', 'Lunghi, frangia a tendina', 'Frangia aperta', 'long hair with curtain bangs parted in the middle', { len: 'chest', bang: 'curtain' }],
      ['l7', 'Lunghi, frangia dritta', 'Frangia piena', 'long straight hair with full blunt straight bangs', { len: 'chest', bang: 'straight' }],
      ['l8', 'Lunghi mossi', 'Onde morbide', 'long hair with soft natural waves', { len: 'chest', part: 'c', wave: 2, vol: 1 }],
      ['l9', 'Cowgirl cut', 'Strati e tendina', 'cowgirl cut: long voluminous layers with curtain bangs', { len: 'chest', bang: 'curtain', shape: 'layers', vol: 2, wave: 1 }],
      ['l10', 'Jellyfish cut', 'Doppio strato', 'jellyfish cut: a rounded shorter upper layer over long thin lower layers', { len: 'chest', shape: 'layers', vol: 2, top: 1, bang: 'curtain' }],
      ['l11', 'Lunghissimi', 'Fino alla vita', 'very long straight hair reaching the waist', { len: 'waist', part: 'c' }],
      ['l12', 'Scalato frontale', 'Strati sul viso', 'long hair with face-framing layers and wispy front pieces', { len: 'chest', bang: 'wispy', shape: 'v', vol: 1 }],
      ['l13', 'Sfilato lungo', 'Punte leggere', 'long hair with thinned, feathered ends', { len: 'chest', part: 'c', shape: 'layers' }],
      ['l14', 'Lunghi, riga laterale', 'Riga di lato', 'long smooth hair with a deep side part', { len: 'chest', part: 's' }],
      ['l15', 'Butterfly cut', 'Volume anni 70', 'butterfly cut: long hair with short voluminous face-framing layers and airy blowout', { len: 'waist', bang: 'curtain', vol: 5, wave: 2, shape: 'layers' }],
      ['l16', 'Lunghi effetto seta', 'Lucidi, lisci', 'long glass-smooth glossy straight hair, center part', { len: 'chest', part: 'c', shape: 'flat' }]
    ],
    medi: [
      ['m1', 'Lisci medi', 'Sulle spalle', 'shoulder-length straight hair, center part', { len: 'shoulder', part: 'c', vol: -1 }],
      ['m2', 'Lob', 'Caschetto lungo', 'lob: long bob just above the shoulders, blunt ends', { len: 'jaw', part: 's' }],
      ['m3', 'Lob mosso', 'Onde leggere', 'wavy lob with soft beachy waves', { len: 'shoulder', part: 's', wave: 1 }],
      ['m4', 'Scalato medio', 'Strati morbidi', 'medium length layered cut with soft movement', { len: 'shoulder', part: 'c', shape: 'layers', vol: 1 }],
      ['m5', 'Shaggy', 'Scalato scomposto', 'shaggy layered cut with choppy layers and wispy bangs', { len: 'shoulder', bang: 'wispy', shape: 'layers', vol: 4, wave: 2, jag: true }],
      ['m6', 'Wolf cut', 'Strati selvaggi', 'wolf cut: heavily layered, shaggy, voluminous top with curtain bangs', { len: 'chest', bang: 'curtain', shape: 'layers', vol: 5, wave: 2, jag: true }],
      ['m7', 'Butterfly cut medio', 'Strati a farfalla', 'medium butterfly cut with airy face-framing layers', { len: 'shoulder', bang: 'curtain', shape: 'layers', vol: 2, wave: 1 }],
      ['m8', 'Mullet arruffato', 'Corto sopra, lungo dietro', 'soft feminine mullet: short choppy top with longer layered back', { len: 'shoulder', bang: 'wispy', shape: 'layers', vol: -1, top: 1, jag: true }],
      ['m9', 'Shag moderno', 'Texture e frangia', 'modern shag with textured layers and soft fringe', { len: 'shoulder', bang: 'curtain', shape: 'layers', vol: 2 }],
      ['m10', 'Medi, frangia a tendina', 'Lisci con tendina', 'shoulder-length hair with curtain bangs', { len: 'shoulder', bang: 'curtain' }],
      ['m11', 'Medi, ciuffo laterale', 'Frangia lunga', 'medium hair with a long side-swept fringe', { len: 'shoulder', bang: 'sweep' }],
      ['m12', 'Medio asimmetrico', 'Un lato più lungo', 'asymmetric medium cut, one side longer than the other', { len: 'shoulder', part: 's', asym: 6 }],
      ['m13', 'Butterfly bob', 'Bob scalato', 'butterfly bob: chin-to-shoulder bob with light airy layers', { len: 'jaw', bang: 'curtain', vol: 3, shape: 'layers', wave: 1 }],
      ['m14', 'Punte in dentro', 'Curva a C', 'shoulder-length hair with ends curled inward in a C shape', { len: 'shoulder', part: 'c', shape: 'round', vol: 1 }],
      ['m15', 'Scalato con riga laterale', 'Movimento', 'medium layered hair with a side part and movement', { len: 'shoulder', part: 's', shape: 'layers', vol: 1, wave: 1 }]
    ],
    corti: [
      ['c1', 'Pixie', 'Corto definito', 'classic pixie cut: very short, cropped sides and back, slightly longer top', { len: 'ear', vol: -3, part: 's', top: 2 }],
      ['c2', 'Pixie con ciuffo', 'Ciuffo lungo', 'pixie cut with a long swept fringe on top', { len: 'ear', vol: -2, bang: 'sweep' }],
      ['c3', 'Bixie', 'Ibrido bob-pixie', 'bixie cut: hybrid between a bob and a pixie, choppy layers', { len: 'ear', vol: 1, bang: 'wispy', shape: 'layers' }],
      ['c4', 'Shixie', 'Shag e pixie', 'shixie cut: short shaggy pixie with textured layers', { len: 'ear', vol: 2, bang: 'wispy', shape: 'layers', jag: true }],
      ['c5', 'Bob classico', 'Al mento', 'classic chin-length bob, one length, straight', { len: 'chin', part: 'c' }],
      ['c6', 'Blunt bob', 'Taglio netto', 'blunt bob: sharp, precise, one-length cut at the jawline', { len: 'jaw', part: 'c', shape: 'flat' }],
      ['c7', 'Bob asimmetrico', 'Lati diversi', 'asymmetric bob, one side noticeably longer', { len: 'chin', part: 's', asym: 6 }],
      ['c8', 'Bob scalato', 'Dietro scalato', 'stacked bob with graduated layers at the back', { len: 'chin', part: 's', vol: 1, shape: 'layers' }],
      ['c9', 'Caschetto a punta', 'A-line', 'A-line bob: longer in front, shorter at the back', { len: 'jaw', part: 'c', shape: 'a' }],
      ['c10', 'French bob', 'Caschetto alla francese', 'French bob: chin-length bob with short bangs', { len: 'chin', bang: 'micro', shape: 'flat' }],
      ['c11', 'Caschetto barocco', 'Volume e onde', 'baroque bob: voluminous wavy bob at chin length', { len: 'chin', part: 's', vol: 3, wave: 2 }],
      ['c12', 'Jawline bob', 'Alla mandibola', 'jawline bob: sharp bob ending exactly at the jaw', { len: 'jaw', part: 'c', shape: 'flat', vol: 1 }],
      ['c13', 'Razor bob', 'Sfilato a rasoio', 'razor-cut bob with soft textured, feathered ends', { len: 'jaw', part: 's', shape: 'layers' }],
      ['c14', 'Torn bob', 'Sfilacciato', 'torn bob: uneven, ragged choppy ends', { len: 'chin', bang: 'wispy', shape: 'layers', jag: true }],
      ['c15', 'Christy cut', 'Caschetto a scodella', 'Christy cut: rounded bowl-style bob with a straight fringe, 90s supermodel look', { len: 'chin', bang: 'straight', vol: 2, shape: 'round' }],
      ['c16', 'Cherub bob', 'Bob riccio', 'cherub bob: short curly rounded bob', { len: 'chin', part: 's', vol: 3, wave: 3 }],
      ['c17', 'Garçonne', 'Corto sbarazzino', 'garçonne cut: very short boyish cut with side part', { len: 'ear', vol: -3, part: 's' }],
      ['c18', 'Pixie rasato ai lati', 'Undercut donna', 'pixie with shaved undercut sides and longer top', { len: 'ear', vol: -4, top: 2, part: 's' }],
      ['c19', 'Soft bob', 'Bob voluminoso', 'soft voluminous bob with gentle movement', { len: 'chin', part: 's', vol: 2, wave: 1 }],
      ['c20', 'Bob lungo anteriore', 'Più lungo davanti', 'graduated bob, longer in the front', { len: 'jaw', part: 's', shape: 'a', vol: 1 }],
      ['c21', 'Caschetto con frangia', 'Frangia dritta', 'chin-length bob with full straight bangs', { len: 'chin', bang: 'straight' }],
      ['c22', 'Bob anni 90', 'Liscio e pieno', '90s style sleek bob with center part', { len: 'jaw', part: 'c', vol: 1 }],
      ['c23', 'Rasato', 'Buzz donna', 'very short buzz cut, clipper cut all over', { m: 'buzz' }]
    ],
    frange: [
      ['f1', 'Frangia dritta', 'Netta', 'keep the current hair length and add a full straight blunt fringe', { len: 'shoulder', bang: 'straight' }],
      ['f2', 'Frangia a tendina', 'Aperta al centro', 'keep the current hair length and add curtain bangs parted in the middle', { len: 'shoulder', bang: 'curtain' }],
      ['f3', 'Frangia laterale', 'Di lato', 'keep the current hair length and add a side-swept fringe', { len: 'shoulder', bang: 'side' }],
      ['f4', 'Frangia sfilata', 'Leggera', 'keep the current hair length and add a light wispy feathered fringe', { len: 'shoulder', bang: 'wispy' }],
      ['f5', 'Frangia Birkin', 'Lunga e sfilata', 'keep the current hair length and add a Birkin fringe: long, wispy, to the cheekbones', { len: 'shoulder', bang: 'birkin' }],
      ['f6', 'Micro frangia', 'Cortissima', 'keep the current hair length and add a very short micro fringe above the eyebrows', { len: 'shoulder', bang: 'micro' }],
      ['f7', 'Frangia piena', 'Folta', 'keep the current hair length and add a thick full fringe', { len: 'shoulder', bang: 'thick' }],
      ['f8', 'Frangia a ciuffo', 'Lunga di lato', 'keep the current hair length and add a long swept-over fringe', { len: 'shoulder', bang: 'sweep' }]
    ],
    raccolti: [
      ['r1', 'Coda alta', 'Ponytail', 'high sleek ponytail gathered tightly on top of the head, hair pulled smoothly back from the face and temples, no loose strands at the hairline', { up: 'pony-high' }],
      ['r2', 'Coda bassa', 'Sulla nuca', 'low sleek ponytail at the nape of the neck, all hair pulled back smoothly and tightly, clean hairline, no volume on top', { up: 'pony-low' }],
      ['r3', 'Coda laterale', 'Di lato', 'side ponytail gathered over one shoulder, hair smoothly pulled from the opposite side across the back of the head', { up: 'pony-side', bound: 'centre' }],
      ['r4', 'Coda con ciuffo', 'Con frangia', 'high ponytail on top of the head with a short soft fringe left out over the forehead', { up: 'pony-bang' }],
      ['r5', 'Chignon alto', 'Top knot', 'neat high top-knot bun on the crown, hair pulled tightly and smoothly upward from all sides, clean hairline', { up: 'bun-high' }],
      ['r6', 'Chignon basso', 'Elegante', 'elegant low chignon / bun at the nape of the neck, hair smoothly swept back, polished and formal, clean hairline', { up: 'bun-low' }],
      ['r7', 'Chignon spettinato', 'Messy bun', 'casual messy bun with soft volume and a few loose face-framing strands, still clearly gathered at the back', { up: 'bun-mess' }],
      ['r8', 'Due chignon', 'Space buns', 'two neat space buns (double buns) on the top of the head, one on each side, hair divided in the middle and pulled up tightly', { up: 'space-buns' }],
      ['r9', 'Mezzo raccolto', 'Half-up', 'half-up hairstyle: upper section of hair tied in a small knot or half-bun on top, lower hair left down and loose', { up: 'half-knot', len: 'chest', wave: 1, bound: 'centre' }],
      ['r10', 'Mezza coda', 'Metà raccolta', 'half ponytail: upper hair gathered into a ponytail at the back of the head while the lower half of the hair remains down', { up: 'half-pony', len: 'chest', bound: 'centre' }],
      ['r11', 'Treccia laterale', 'Sulla spalla', 'single neat side braid resting over one shoulder: all hair smoothly gathered from both sides and tightly woven into one classic three-strand braid that starts behind the ear and falls forward over the shoulder, clean hairline, no loose strands on the forehead, realistic interwoven braid texture', { up: 'braid-side', bound: 'centre' }],
      ['r12', 'Treccia francese', 'Centrale', 'classic French braid running down the center of the back of the head: hair tightly woven from the crown downward, incorporating strands progressively, ending in a regular braid, hairline clean and unchanged', { up: 'braid-center', bound: 'slick' }],
      ['r13', 'Spina di pesce', 'Treccia fishtail', 'fishtail braid over one shoulder: hair gathered to one side and woven in the distinctive flat fishtail pattern with many thin strands, resting on the shoulder, clean hairline', { up: 'braid-fish', bound: 'centre' }],
      ['r14', 'Due trecce', 'Ai lati', 'two neat pigtail braids, one on each side of the head, hair parted in the middle and tightly braided from the temples downward', { up: 'braid-two', bound: 'centre' }],
      ['r15', 'Treccia a corona', 'Intorno alla testa', 'crown braid: a braid that wraps around the head like a headband or halo, starting from one side and circling the crown, hairline clean, no forehead coverage', { up: 'braid-crown' }],
      ['r16', 'Trecce boxer', 'Due francesi', 'boxer braids: two tight French braids starting at the front hairline, one on each side of a center part, running straight back along the scalp and down, very tight and close to the head', { up: 'braid-box' }],
      ['r17', 'Banana', 'French twist', 'classic French twist / banana updo: hair swept up and twisted vertically at the back of the head into a smooth elegant roll, secured, clean hairline', { up: 'twist', bound: 'slick' }],
      ['r18', 'Raccolto morbido', 'Con ciuffi liberi', 'soft romantic low updo at the nape with a few loose face-framing strands and soft volume, elegant but not severe', { up: 'bun-soft' }]
    ],
    onde: [
      ['o1', 'Beach waves', 'Onde spiaggia', 'loose tousled beach waves, medium to long', { len: 'chest', part: 'c', wave: 2, vol: 1 }],
      ['o2', 'Onde soft', 'Morbide', 'soft smooth loose waves', { len: 'shoulder', part: 's', wave: 1, vol: 1 }],
      ['o3', 'Onde Hollywood', 'Lucide, laterali', 'glamorous old-Hollywood waves with a deep side part', { len: 'shoulder', part: 's', wave: 2, vol: 1 }],
      ['o4', 'Onde anni 20', 'Finger waves', 'sculpted finger waves, 1920s style short', { len: 'chin', part: 's', wave: 2 }],
      ['o5', 'Wet look', 'Liscio bagnato', 'sleek wet-look hair slicked back, glossy', { len: 'chest', part: 'slick' }],
      ['o6', 'Ricci definiti', 'Boccoli netti', 'defined curls, springy and well separated', { len: 'shoulder', part: 'c', wave: 3, vol: 3 }],
      ['o7', 'Ricci naturali', 'Volume pieno', 'natural voluminous curls', { len: 'shoulder', part: 'c', wave: 4, vol: 4 }],
      ['o8', 'Boccoli morbidi', 'Lunghi', 'long soft bouncy curls', { len: 'chest', part: 'c', wave: 3, vol: 2 }],
      ['o9', 'Spirali', 'Ricci a spirale', 'tight spiral curls', { len: 'shoulder', part: 'c', wave: 4, vol: 3 }],
      ['o10', 'Ricci corti', 'Al mento', 'short curly cut at chin length', { len: 'chin', part: 'c', wave: 3, vol: 3 }],
      ['o11', 'Ricci con frangia', 'Frangia riccia', 'curly hair with a curly fringe', { len: 'shoulder', bang: 'wispy', wave: 3, vol: 3 }],
      ['o12', 'Afro naturale', 'Voluminoso', 'natural afro, round voluminous coily hair', { m: 'afro', vol: 5 }],
      ['o13', 'Onde texturizzate', 'Textured waves', 'textured tousled waves with movement', { len: 'shoulder', part: 's', wave: 2, vol: 2, shape: 'layers' }],
      ['o14', 'Strati ondulati', 'Scalato mosso', 'wavy layers with soft movement', { len: 'chest', part: 'c', wave: 2, vol: 2, shape: 'layers' }],
      ['o15', 'Riccioli XXL', 'Maxi volume', 'extra-large voluminous curls', { len: 'chest', part: 'c', wave: 3, vol: 5 }]
    ],
    uomo: [
      ['u1', 'Taglio classico', 'Riga laterale', 'classic men\'s haircut, short tapered sides, neat side part', { m: 'classic' }],
      ['u2', 'Sfumato basso', 'Low fade', 'low fade: sides faded to the skin low near the ears, longer top', { m: 'fade-low' }],
      ['u3', 'Sfumato medio', 'Mid fade', 'mid fade: sides faded to the skin at mid height, longer top', { m: 'fade-mid' }],
      ['u4', 'Sfumato alto', 'High fade', 'high fade: sides faded to the skin high up, longer top', { m: 'fade-high' }],
      ['u5', 'Undercut', 'Lati rasati', 'undercut: shaved sides with a clearly longer top', { m: 'undercut' }],
      ['u6', 'Pompadour', 'Ciuffo alto', 'pompadour: high voluminous swept-up front with faded sides', { m: 'pompadour' }],
      ['u7', 'Quiff', 'Ciuffo morbido', 'quiff: textured upward-swept front, tapered sides', { m: 'quiff' }],
      ['u8', 'Pettinato indietro', 'Slick back', 'slicked-back hair, combed straight back', { m: 'slick' }],
      ['u9', 'Ciuffo laterale', 'Spostato di lato', 'side-swept hair with a defined part', { m: 'sweep' }],
      ['u10', 'French crop', 'Frangetta corta', 'French crop: short textured top with a short straight fringe, faded sides', { m: 'crop' }],
      ['u11', 'Caesar cut', 'Frangia dritta', 'Caesar cut: very short with a short straight fringe', { m: 'caesar' }],
      ['u12', 'Crew cut', 'Taglio militare', 'crew cut: short, tight on the sides, slightly longer on top', { m: 'crew' }],
      ['u13', 'Rasato', 'Buzz cut', 'buzz cut: clipper cut all over, very short', { m: 'buzz' }],
      ['u14', 'Textured crop', 'Spettinato', 'textured crop: choppy textured top, short faded sides', { m: 'texture' }],
      ['u15', 'Ricci con sfumato', 'Curly fade', 'curly top with faded sides', { m: 'curly' }],
      ['u16', 'Afro', 'Naturale', 'natural afro hair', { m: 'afro' }],
      ['u17', 'Capelli lunghi', 'Sulle spalle', 'long straight hair to the shoulders, center part', { len: 'shoulder', part: 'c' }],
      ['u18', 'Man bun', 'Chignon uomo', 'man bun: hair tied up in a bun on top, shaved or short sides', { m: 'bun' }],
      ['u19', 'Mullet', 'Corto sopra, lungo dietro', 'mullet: short top and sides with longer back', { m: 'mullet' }],
      ['u20', 'Riga laterale', 'Comb-over', 'comb-over with a sharp hard side part', { m: 'classic' }],
      ['u21', 'Mossi medi', 'Lunghezza media', 'medium-length wavy hair, tousled', { len: 'ear', part: 'c', wave: 2, vol: 3 }],
      ['u22', 'Surfer', 'Lunghi spettinati', 'surfer hair: medium-long tousled waves', { len: 'jaw', part: 'c', wave: 2, vol: 3 }],
      ['u23', 'Shaggy uomo', 'Scalato scompigliato', 'men\'s shaggy layered cut with a wispy fringe', { len: 'ear', bang: 'wispy', wave: 1, vol: 3 }],
      ['u24', 'Flat top', 'A spazzola', 'flat top: short upright hair cut flat on top, faded sides', { m: 'flat' }],
      ['u25', 'Ciuffo spettinato', 'Spiky', 'short spiky textured hair', { m: 'spiky' }]
    ],
    barba: [
      ['b1', 'Senza barba', 'Rasato', 'clean-shaven face, smooth bare skin with no beard and no moustache', { m: 'classic', b: 'none' }],
      ['b2', 'Barba di 3 giorni', 'Stubble', 'light even three-day stubble on the cheeks, jaw and chin', { m: 'classic', b: 'stubble' }],
      ['b3', 'Barba corta', 'Curata', 'short neatly groomed full beard with a clean cheek line', { m: 'classic', b: 'short' }],
      ['b4', 'Barba media', 'Piena', 'medium-length full beard with defined edges', { m: 'classic', b: 'medium' }],
      ['b5', 'Barba folta', 'Voluminosa', 'thick, dense full beard', { m: 'classic', b: 'thick' }],
      ['b6', 'Barba lunga', 'Sul petto', 'long full beard reaching the chest', { m: 'classic', b: 'long' }],
      ['b7', 'Pizzetto', 'Solo mento', 'goatee: hair on the chin only, clean-shaven cheeks and no moustache', { m: 'classic', b: 'goatee' }],
      ['b8', 'Van Dyke', 'Pizzetto e baffi', 'Van Dyke: goatee with a separate moustache and clean-shaven cheeks', { m: 'classic', b: 'vandyke' }],
      ['b9', 'Barba ad ancora', 'Anchor', 'anchor beard: pointed chin beard with a thin jawline strip and a pencil moustache', { m: 'classic', b: 'anchor' }],
      ['b10', 'Collare', 'Chinstrap', 'chinstrap beard: a thin beard along the jawline only', { m: 'classic', b: 'chinstrap' }],
      ['b11', 'Balbo', 'Mento staccato', 'balbo beard: a detached rounded chin beard with a moustache and clean cheeks', { m: 'classic', b: 'balbo' }],
      ['b12', 'Basette lunghe', 'Mutton chops', 'mutton chops: long thick sideburns with a moustache and a clean-shaven chin', { m: 'classic', b: 'chops' }],
      ['b13', 'Baffi all\'inglese', 'Classici', 'classic neatly trimmed moustache above the upper lip, clean-shaven chin and cheeks', { m: 'classic', b: 'mustache' }],
      ['b14', 'Baffi a manubrio', 'Handlebar', 'handlebar moustache with waxed upturned tips, clean-shaven chin and cheeks', { m: 'classic', b: 'handlebar' }],
      ['b15', 'Baffi sottili', 'Pencil', 'thin pencil moustache, clean-shaven chin and cheeks', { m: 'classic', b: 'pencil' }],
      ['b16', 'Baffi a ferro di cavallo', 'Horseshoe', 'horseshoe moustache with vertical legs down both sides of the mouth', { m: 'classic', b: 'horseshoe' }],
      ['b17', 'Soul patch', 'Sotto il labbro', 'soul patch: a small tuft of hair under the lower lip only', { m: 'classic', b: 'soul' }]
    ]
  };

  var presets = {}, byId = {};
  T.forEach(function (t) {
    presets[t.id] = (D[t.id] || []).map(function (r) {
      var p = { id: r[0], name: r[1], desc: r[2], en: r[3], g: r[4], tab: t.id };
      byId[p.id] = p; return p;
    });
  });
  function svgFor(id) { var p = byId[id]; return p ? thumb(p.g) : ''; }
  function thumbFor(p) {
    var id = p && p.id;
    if (id && PHOTOS[id]) return '<img class="hc-img" src="assets/hair/thumb/' + id + '.jpg" data-id="' + id + '" alt="" width="180" height="270" loading="lazy" decoding="async" draggable="false" onerror="this.onerror=null;this.outerHTML=window.StylistaHairCatalog.svg(this.dataset.id)">';
    return thumb((p && p.g) || p);
  }
  window.StylistaHairCatalog = { tabs: T, presets: presets, byId: byId, thumb: thumbFor, svg: svgFor, hasPhoto: function (id) { return !!PHOTOS[id]; } };
})();
