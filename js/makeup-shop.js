/* Stylista · «Dove comprare» per il trucco
   Dato il look scelto (colori e finish) costruisce la lista prodotti con ricerche mirate.
   Nessun prezzo, nessun link di affiliazione: solo ricerche. */
(function () {
  'use strict';
  var KEY = 'stylista_makeup_tier';
  var NAMES = [
    ['nude rosato', '#c9958a'], ['nude beige', '#d8b8a0'], ['nude caramello', '#b88a70'], ['rosa antico', '#c28a96'], ['rosa cipria', '#e0aab0'],
    ['rosa confetto', '#e8a0b8'], ['rosa caldo', '#e0788f'], ['fucsia', '#d1307f'], ['corallo', '#e8705a'], ['pesca', '#f0a48a'], ['albicocca', '#e99a80'],
    ['terracotta', '#b8604a'], ['mattone', '#9a4a3a'], ['rosso classico', '#c8202f'], ['rosso scuro', '#8a1a2a'], ['bordeaux', '#6a1a30'], ['bacca', '#8a1f48'],
    ['prugna', '#6b2a50'], ['malva', '#a07a98'], ['lilla', '#b8a0d0'], ['viola', '#7a4a90'], ['marrone cioccolato', '#5a3a2c'], ['marrone', '#7a5a48'],
    ['taupe', '#9a8478'], ['champagne', '#e2c9a0'], ['oro', '#c9a45a'], ['bronzo', '#a87a4a'], ['rame', '#b8703a'], ['beige', '#e0cdb8'], ['grigio fumo', '#6a6a72'],
    ['nero', '#15110f'], ['blu notte', '#2d3a66'], ['blu cobalto', '#1f3fa8'], ['azzurro', '#a8d0f0'], ['verde oliva', '#6b6b3a'], ['verde smeraldo', '#1d7a54']
  ];
  function rgb(h) { h = String(h || '#000').replace('#', ''); if (h.length === 3) h = h.replace(/./g, function (c) { return c + c; }); var n = parseInt(h, 16) || 0; return [n >> 16 & 255, n >> 8 & 255, n & 255]; }
  function nameOf(hex) {
    var c = rgb(hex), best = NAMES[0][0], bd = 1e9;
    NAMES.forEach(function (n) { var d = rgb(n[1]); var s = (c[0] - d[0]) * (c[0] - d[0]) * 2 + (c[1] - d[1]) * (c[1] - d[1]) * 4 + (c[2] - d[2]) * (c[2] - d[2]) * 3; if (s < bd) { bd = s; best = n[0]; } });
    return best;
  }
  var FIN = { sheer: 'velato', matte: 'matte', gloss: 'gloss', satin: 'satinato', shimmer: 'shimmer' };
  var LASH = { natural: 'mascara naturale', volume: 'mascara volumizzante', long: 'mascara allungante', dramatic: 'mascara drammatico', doll: 'mascara effetto bambola' };
  var STORES = {
    essenziale: { label: 'Accessibile', hint: 'Marchi di fascia accessibile, farmacia e grande distribuzione.', site: 'site:kikocosmetics.com OR site:wyconcosmetics.com OR site:essence.eu OR site:catrice.eu OR site:acquaesapone.it' },
    medio: { label: 'Profumeria', hint: 'Profumerie multimarca e store online.', site: 'site:sephora.it OR site:douglas.it OR site:notino.it' },
    professionale: { label: 'Professionale', hint: 'Marchi da make-up artist.', site: 'site:maccosmetics.it OR site:narscosmetics.it OR site:charlottetilbury.com OR site:hourglasscosmetics.com' }
  };
  function items(look) {
    var o = [], l = look || {}, g = function (k) { return l[k] || { amt: 0 }; };
    if (g('base').amt > 0) o.push(['Base', g('base').amt > 50 ? 'fondotinta media copertura' : 'BB cream o fondotinta leggero', 'fondotinta ' + (g('base').amt > 50 ? 'media copertura' : 'leggero effetto naturale')]);
    if (g('concealer').amt > 0) o.push(['Correttore', 'correttore illuminante', 'correttore viso occhi']);
    if (g('contour').amt > 20) o.push(['Contouring', 'terra o contour ' + nameOf(g('contour').color || '#9a6b50'), 'contouring ' + (g('contour').amt > 40 ? 'terra bronzer' : 'crema')]);
    if (g('highlight').amt > 25) o.push(['Illuminante', 'illuminante ' + nameOf(g('highlight').color || '#f3dcc0'), 'illuminante ' + nameOf(g('highlight').color || '#f3dcc0')]);
    if (g('blush').amt > 0) o.push(['Blush', 'blush ' + nameOf(g('blush').color), 'blush ' + nameOf(g('blush').color)]);
    if (g('shadow').amt > 0) {
      var s = g('shadow'), n1 = nameOf(s.color), n2 = s.color2 && (s.mode === 'two' || s.mode === 'gradient') ? nameOf(s.color2) : '';
      o.push(['Ombretto', 'ombretto ' + n1 + (n2 && n2 !== n1 ? ' e ' + n2 : '') + ' ' + (FIN[s.finish] || ''), 'palette ombretti ' + n1 + (n2 && n2 !== n1 ? ' ' + n2 : '') + ' ' + (FIN[s.finish] || '')]);
    }
    if (g('liner').amt > 0) { var ls = g('liner'); o.push(['Eyeliner', 'eyeliner ' + nameOf(ls.color || '#15110f') + (ls.style === 'winged' || ls.style === 'thin' ? ' liquido punta fine' : ls.style === 'smoky' ? ' matita kajal' : ''), 'eyeliner ' + nameOf(ls.color || '#15110f') + (ls.style === 'smoky' ? ' kajal' : ' liquido')]); }
    if (g('lashes').amt > 0) o.push(['Mascara', LASH[g('lashes').style] || 'mascara', LASH[g('lashes').style] || 'mascara']);
    if (g('brows').amt > 0) o.push(['Sopracciglia', 'gel o matita ' + nameOf(g('brows').color || '#4a2f20'), 'matita sopracciglia ' + nameOf(g('brows').color || '#4a2f20')]);
    if (g('lips').amt > 0) { var lp = g('lips'), ln = nameOf(lp.color); o.push(['Labbra', 'rossetto ' + ln + ' ' + (FIN[lp.finish] || ''), 'rossetto ' + ln + ' ' + (FIN[lp.finish] || '')]); }
    return o;
  }
  function esc(t) { return String(t).replace(/[<>&"]/g, function (c) { return { '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;' }[c]; }); }
  function url(kind, q, tier) {
    q = encodeURIComponent(q);
    if (kind === 'shop') return 'https://www.google.com/search?tbm=shop&q=' + q;
    if (kind === 'amazon') return 'https://www.amazon.it/s?k=' + q;
    return 'https://www.google.com/search?q=' + q + '+' + encodeURIComponent('(' + STORES[tier].site + ')');
  }
  function tierNow() { try { var t = localStorage.getItem(KEY); if (STORES[t]) return t; } catch (e) {} return 'medio'; }
  var CAT_LABEL = {
    lips: 'Rossetto', shadow: 'Ombretto', blush: 'Blush', liner: 'Eyeliner', lashes: 'Mascara',
    brows: 'Sopracciglia', base: 'Base', concealer: 'Correttore', contour: 'Contour', highlight: 'Illuminante'
  };
  /** Una sola categoria (es. lips, shadow) → riga prodotto + link */
  function itemForCat(cat, look) {
    var l = look || {}, g = function (k) { return l[k] || { amt: 0 }; };
    if (cat === 'lips') {
      var lp = g('lips'), ln = nameOf(lp.color || '#c8202f');
      return ['Labbra', 'rossetto ' + ln + ' ' + (FIN[lp.finish] || 'satinato'), 'rossetto ' + ln + ' ' + (FIN[lp.finish] || '')];
    }
    if (cat === 'shadow') {
      var s = g('shadow'), n1 = nameOf(s.color || '#8a7566');
      var n2 = s.color2 && (s.mode === 'two' || s.mode === 'gradient') ? nameOf(s.color2) : '';
      return ['Ombretto', 'ombretto ' + n1 + (n2 && n2 !== n1 ? ' e ' + n2 : '') + ' ' + (FIN[s.finish] || ''), 'palette ombretti ' + n1 + (n2 ? ' ' + n2 : '') + ' ' + (FIN[s.finish] || '')];
    }
    if (cat === 'blush') return ['Blush', 'blush ' + nameOf(g('blush').color || '#c9959a'), 'blush ' + nameOf(g('blush').color || '#c9959a')];
    if (cat === 'liner') {
      var ls = g('liner');
      return ['Eyeliner', 'eyeliner ' + nameOf(ls.color || '#15110f'), 'eyeliner ' + nameOf(ls.color || '#15110f') + (ls.style === 'smoky' ? ' kajal' : ' liquido')];
    }
    if (cat === 'lashes') return ['Mascara', LASH[g('lashes').style] || 'mascara', LASH[g('lashes').style] || 'mascara volumizzante'];
    if (cat === 'brows') return ['Sopracciglia', 'matita o gel ' + nameOf(g('brows').color || '#4a2f20'), 'matita sopracciglia ' + nameOf(g('brows').color || '#4a2f20')];
    if (cat === 'base') return ['Base', 'fondotinta', 'fondotinta ' + (g('base').amt > 50 ? 'media copertura' : 'leggero')];
    if (cat === 'concealer') return ['Correttore', 'correttore', 'correttore viso occhi'];
    if (cat === 'contour') return ['Contour', 'terra contour ' + nameOf(g('contour').color || '#9a6b50'), 'contour bronzer ' + nameOf(g('contour').color || '#9a6b50')];
    if (cat === 'highlight') return ['Illuminante', 'illuminante ' + nameOf(g('highlight').color || '#f3dcc0'), 'illuminante ' + nameOf(g('highlight').color || '#f3dcc0')];
    return null;
  }
  function renderList(wrap, list, onTier) {
    var tier = tierNow();
    if (!list.length) { wrap.hidden = true; return; }
    wrap.hidden = false;
    var h = '<div class="mk-pills mks-tiers" role="group" aria-label="Fascia">' +
      Object.keys(STORES).map(function (k) {
        return '<button type="button" class="mk-pill' + (k === tier ? ' on' : '') + '" data-tier="' + k + '" aria-pressed="' + (k === tier) + '">' + STORES[k].label + '</button>';
      }).join('') +
      '</div><p class="sub mks-hint">' + esc(STORES[tier].hint) + ' Solo ricerche, senza prezzi né affiliazioni.</p><ul class="mks-list">';
    list.forEach(function (r) {
      h += '<li><div><b>' + esc(r[0]) + '</b><span>' + esc(r[1]) + '</span></div><div class="mks-links">' +
        '<a href="' + url('store', r[2], tier) + '" target="_blank" rel="noopener">Negozi</a>' +
        '<a href="' + url('shop', r[2], tier) + '" target="_blank" rel="noopener">Shopping</a>' +
        '<a href="' + url('amazon', r[2], tier) + '" target="_blank" rel="noopener">Amazon</a></div></li>';
    });
    wrap.innerHTML = h + '</ul>';
    wrap.addEventListener('click', function (e) {
      var b = e.target.closest && e.target.closest('[data-tier]'); if (!b) return;
      try { localStorage.setItem(KEY, b.dataset.tier); } catch (x) {}
      if (onTier) onTier();
    });
  }
  function box(look) {
    var wrap = document.createElement('div'); wrap.className = 'mks';
    var list = items(look);
    if (!list.length) { wrap.hidden = true; return wrap; }
    var title = document.createElement('h4'); title.textContent = 'Dove comprare';
    wrap.appendChild(title);
    var body = document.createElement('div'); wrap.appendChild(body);
    function paint() { body.innerHTML = ''; var w = document.createElement('div'); body.appendChild(w); renderList(w, items(look), function () { paint(); }); }
    paint();
    return wrap;
  }
  /** Pannello compatto per un solo trucco (rossetto, ombretto, …) */
  function productBox(cat, look) {
    var wrap = document.createElement('div'); wrap.className = 'mks mks-one';
    var row = itemForCat(cat, look);
    if (!row) { wrap.hidden = true; return wrap; }
    var title = document.createElement('h4');
    title.textContent = 'Dove comprare · ' + (CAT_LABEL[cat] || row[0]);
    wrap.appendChild(title);
    var body = document.createElement('div'); wrap.appendChild(body);
    function paint() {
      body.innerHTML = '';
      var w = document.createElement('div'); body.appendChild(w);
      renderList(w, [itemForCat(cat, look)], function () { paint(); });
    }
    paint();
    return wrap;
  }
  window.StylistaMakeupShop = { box: box, productBox: productBox, items: items, itemForCat: itemForCat, nameOf: nameOf };
})();
