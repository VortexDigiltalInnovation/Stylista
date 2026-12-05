/* Stylista 3.9 · nome tecnico dei colori del trucco.
   Dato un colore esadecimale restituisce il nome cosmetico più vicino (distanza CIELAB), es. «Rosa antico», «Bordeaux», «Champagne». */
(function () {
  'use strict';
  const TABLE = [
    // Nude, beige, cipria
    ['Cipria', '#ead2c2'], ['Nude rosato', '#d9a99b'], ['Nude', '#c9857a'], ['Nude beige', '#d2a88a'], ['Beige', '#cdb08f'],
    ['Sabbia', '#a8806a'], ['Nocciola', '#9a6b50'], ['Cacao', '#7a4d3a'], ['Cioccolato', '#5b3a2e'], ['Moka', '#6a4636'],
    ['Taupe', '#8a7566'], ['Talpa', '#6e5a52'], ['Greige', '#9b9189'],
    // Rosa e pesca
    ['Rosa cipria', '#e8b4b8'], ['Rosa pallido', '#f2d7d9'], ['Rosa', '#e0788f'], ['Rosa antico', '#c26b7a'], ['Rosa confetto', '#f0a3b8'],
    ['Malva', '#a87b8c'], ['Mauve', '#9b6a85'], ['Rosa tea', '#d9958a'], ['Rosewood', '#9b4d5a'], ['Berry', '#a8476a'],
    ['Pesca', '#f0a48a'], ['Albicocca', '#f2c4a0'], ['Salmone', '#e9806e'], ['Corallo', '#e8695a'], ['Corallo vivo', '#f2574a'],
    ['Terracotta', '#c4684a'], ['Mattone', '#a8503a'], ['Ruggine', '#9a4a2a'],
    // Rossi e vini
    ['Rosso classico', '#c8202f'], ['Rosso papavero', '#e02a2a'], ['Rosso matte', '#9e1520'], ['Rosso mattone', '#8f2a24'],
    ['Bordeaux', '#7a1730'], ['Borgogna', '#6e1f2e'], ['Vinaccia', '#5c1a33'], ['Ciliegia', '#a0173a'],
    // Fucsia, viola, prugna
    ['Fucsia', '#d1307f'], ['Magenta', '#b8227a'], ['Lampone', '#b0305a'], ['Prugna', '#6b2a50'], ['Melanzana', '#3d2a35'],
    ['Viola', '#7a4fa0'], ['Lavanda', '#b9a6d3'], ['Lilla', '#c8a8d8'], ['Ametista', '#8a5aa8'],
    // Oro, bronzo, rame, champagne
    ['Champagne', '#e2c9a0'], ['Champagne chiaro', '#f3dcc0'], ['Oro', '#d4af37'], ['Oro chiaro', '#f0d19a'], ['Oro rosa', '#d8a38e'],
    ['Bronzo', '#a97c50'], ['Rame', '#b5693c'], ['Perla', '#f4efe8'], ['Avorio', '#f6ecd9'], ['Argento', '#b8b8bc'],
    // Verdi, blu, grigi
    ['Smeraldo', '#21675a'], ['Verde bosco', '#1f3a2e'], ['Verde', '#23b26b'], ['Oliva', '#6b6b3a'], ['Salvia', '#8a9a7a'],
    ['Blu notte', '#1b2447'], ['Blu', '#2b6ff2'], ['Blu cobalto', '#2d3a66'], ['Azzurro', '#7fb2d6'], ['Turchese', '#2aa6a6'],
    ['Grigio fumo', '#55545c'], ['Grigio', '#7b8794'], ['Antracite', '#4a4a50'], ['Nero', '#15110f'], ['Bianco', '#ffffff'],
    // Occhi / sopracciglia
    ['Marrone', '#6b4226'], ['Castano', '#4a2f20'], ['Castano chiaro', '#6e4a30'], ['Biondo cenere', '#9a7a54'], ['Ambra', '#b9772f'],
    ['Biondo', '#c8a878']
  ];

  const toLab = hex => {
    const m = /^#?([0-9a-f]{6})$/i.exec(String(hex || '').trim());
    if (!m) return null;
    const n = parseInt(m[1], 16);
    const lin = c => { c /= 255; return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); };
    const r = lin((n >> 16) & 255), g = lin((n >> 8) & 255), b = lin(n & 255);
    const x = (0.4124 * r + 0.3576 * g + 0.1805 * b) / 0.95047;
    const y = 0.2126 * r + 0.7152 * g + 0.0722 * b;
    const z = (0.0193 * r + 0.1192 * g + 0.9505 * b) / 1.08883;
    const f = t => t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116;
    return [116 * f(y) - 16, 500 * (f(x) - f(y)), 200 * (f(y) - f(z))];
  };
  const LAB = TABLE.map(([name, hex]) => ({ name, lab: toLab(hex) }));
  const cache = new Map();

  function colorName(hex) {
    const key = String(hex || '').toLowerCase();
    if (cache.has(key)) return cache.get(key);
    const lab = toLab(key);
    if (!lab) return '';
    let best = '', bestD = Infinity;
    for (const c of LAB) {
      const d = (c.lab[0] - lab[0]) ** 2 + (c.lab[1] - lab[1]) ** 2 + (c.lab[2] - lab[2]) ** 2;
      if (d < bestD) { bestD = d; best = c.name; }
    }
    cache.set(key, best);
    return best;
  }
  window.StylistaColorName = colorName;

  /* Specchio live: accanto a ogni selettore colore compare il nome tecnico, sempre aggiornato. */
  const IDS = ['makeupLip', 'makeupLipliner', 'makeupBlush', 'makeupEye', 'makeupLiner', 'makeupBrow', 'makeupHighlight', 'makeupGloss', 'makeupContour', 'makeupFoundation'];
  function attach() {
    const outs = [];
    IDS.forEach(id => {
      const input = document.getElementById(id);
      if (!input) return;
      const o = document.createElement('output');
      o.className = 'mk-cname'; o.setAttribute('for', id);
      input.insertAdjacentElement('afterend', o);
      outs.push([input, o]);
    });
    const refresh = () => outs.forEach(([i, o]) => { const n = colorName(i.value); if (o.textContent !== n) o.textContent = n; });
    outs.forEach(([i]) => i.addEventListener('input', refresh));
    refresh();
    setInterval(() => { if (!document.hidden && document.body.dataset.screen === 'makeup') refresh(); }, 400);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', attach); else attach();
  window.StylistaColorTable = TABLE;
})();
