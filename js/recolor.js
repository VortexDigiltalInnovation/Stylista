/* Stylista · ricolorazione locale di un capo («E se fosse…»)
   1) trova lo sfondo dai bordi della foto e lo esclude (riempimento dai bordi: i buchi dentro il capo restano capo);
   2) lavora in CIE Lab: mantiene luci, ombre e pieghe del capo (L rispetto alla media del capo)
      e sostituisce tinta e saturazione con quelle del colore scelto.
   Prima si mescolava il colore col vecchio colore e si scalava per la luminosità: un beige diventava solo più scuro. */
(function (root) {
  'use strict';

  const LIN = new Float32Array(256);
  for (let i = 0; i < 256; i++) { const c = i / 255; LIN[i] = c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); }

  function rgb2lab(r, g, b, out) {
    const R = LIN[r], G = LIN[g], B = LIN[b];
    let x = (R * 0.4124564 + G * 0.3575761 + B * 0.1804375) / 0.95047;
    let y = R * 0.2126729 + G * 0.7151522 + B * 0.0721750;
    let z = (R * 0.0193339 + G * 0.1191920 + B * 0.9503041) / 1.08883;
    const f = t => t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116;
    x = f(x); y = f(y); z = f(z);
    out[0] = 116 * y - 16; out[1] = 500 * (x - y); out[2] = 200 * (y - z);
  }

  function lab2rgb(L, a, b, out) {
    const fy = (L + 16) / 116, fx = fy + a / 500, fz = fy - b / 200;
    const inv = t => { const t3 = t * t * t; return t3 > 0.008856 ? t3 : (t - 16 / 116) / 7.787; };
    const x = inv(fx) * 0.95047, y = inv(fy), z = inv(fz) * 1.08883;
    let R = x * 3.2404542 + y * -1.5371385 + z * -0.4985314;
    let G = x * -0.9692660 + y * 1.8760108 + z * 0.0415560;
    let B = x * 0.0556434 + y * -0.2040259 + z * 1.0572252;
    const enc = c => { c = c < 0 ? 0 : c > 1 ? 1 : c; return Math.round(255 * (c <= 0.0031308 ? 12.92 * c : 1.055 * Math.pow(c, 1 / 2.4) - 0.055)); };
    out[0] = enc(R); out[1] = enc(G); out[2] = enc(B);
  }

  function hexRGB(hex) {
    let h = String(hex || '').replace('#', '');
    if (h.length === 3) h = h.split('').map(c => c + c).join('');
    return [parseInt(h.slice(0, 2), 16) || 0, parseInt(h.slice(2, 4), 16) || 0, parseInt(h.slice(4, 6), 16) || 0];
  }

  /* Modifica imageData.data sul posto. Restituisce { garment: quota di pixel capo (0–1), masked: true se lo sfondo è stato escluso }. */
  function recolorImageData(imageData, hex, opts) {
    const o = opts || {};
    const W = imageData.width, H = imageData.height, d = imageData.data, N = W * H;
    const tol = o.bgTolerance || 14;          // scala per sfumare il bordo del capo
    const contrast = o.contrast == null ? 0.85 : o.contrast;
    const ext = o.weights && o.weights.length === N ? o.weights : null;
    const lab = new Float32Array(N * 3), tmp = [0, 0, 0];
    for (let p = 0, i = 0; p < N; p++, i += 4) {
      rgb2lab(d[i], d[i + 1], d[i + 2], tmp);
      lab[p * 3] = tmp[0]; lab[p * 3 + 1] = tmp[1]; lab[p * 3 + 2] = tmp[2];
    }

    // colore dello sfondo = mediana dei pixel opachi sul bordo
    const edge = [];
    const pushEdge = p => { if (d[p * 4 + 3] >= 20) edge.push(p); };
    for (let x = 0; x < W; x++) { pushEdge(x); pushEdge((H - 1) * W + x); }
    for (let y = 1; y < H - 1; y++) { pushEdge(y * W); pushEdge(y * W + W - 1); }
    const med = ch => { const v = edge.map(p => lab[p * 3 + ch]).sort((a, b) => a - b); return v.length ? v[v.length >> 1] : 0; };
    const bg = edge.length ? [med(0), med(1), med(2)] : null;
    const dE = p => { const dl = lab[p * 3] - bg[0], da = lab[p * 3 + 1] - bg[1], db = lab[p * 3 + 2] - bg[2]; return Math.sqrt(dl * dl + da * da + db * db); };

    // 1 = sfondo (trasparente o raggiunto dal bordo con colore simile)
    const isBg = new Uint8Array(N);
    for (let p = 0; p < N; p++) if (d[p * 4 + 3] < 20) isBg[p] = 1;
    if (bg) {
      // lo sfondo si propaga dal bordo per pixel quasi identici al vicino (regge sfondi sfumati e ombre morbide);
      // il capo, con un contorno netto, ferma la propagazione. `far` evita di inglobare colori lontanissimi dallo sfondo.
      const far = o.bgFar || 16, step = o.bgStep || 5;
      const stack = new Int32Array(N); let sp = 0;
      const seed = p => { if (!isBg[p] && dE(p) < tol) { isBg[p] = 1; stack[sp++] = p; } };
      const grow = (p, q) => {
        if (isBg[q] || d[q * 4 + 3] < 20) return;
        const dl = lab[p * 3] - lab[q * 3], da = lab[p * 3 + 1] - lab[q * 3 + 1], db = lab[p * 3 + 2] - lab[q * 3 + 2];
        if (dl * dl + da * da + db * db < step * step && dE(q) < far) { isBg[q] = 1; stack[sp++] = q; }
      };
      for (let x = 0; x < W; x++) { seed(x); seed((H - 1) * W + x); }
      for (let y = 0; y < H; y++) { seed(y * W); seed(y * W + W - 1); }
      while (sp) {
        const p = stack[--sp], x = p % W, y = (p / W) | 0;
        if (x > 0) grow(p, p - 1); if (x < W - 1) grow(p, p + 1);
        if (y > 0) grow(p, p - W); if (y < H - 1) grow(p, p + W);
      }
    }
    let nBg = 0; for (let p = 0; p < N; p++) nBg += isBg[p];
    const opaque = (() => { let n = 0; for (let p = 0; p < N; p++) if (d[p * 4 + 3] >= 20) n++; return n; })();
    let nGar = N - nBg;
    // maschera inattendibile (sfondo troppo simile al capo o foto senza sfondo uniforme): si ricolora tutto il visibile
    const masked = nGar > N * 0.04 && nGar < opaque * 0.985;
    if (!masked) { for (let p = 0; p < N; p++) isBg[p] = d[p * 4 + 3] < 20 ? 1 : 0; nGar = opaque; }

    // peso per pixel: 1 nel capo, bordo sfumato dove tocca lo sfondo
    const wgt = new Float32Array(N);
    for (let p = 0; p < N; p++) {
      if (isBg[p]) continue;
      let w = 1;
      if (masked) {
        const x = p % W, y = (p / W) | 0;
        const nearBg = (x > 0 && isBg[p - 1]) || (x < W - 1 && isBg[p + 1]) || (y > 0 && isBg[p - W]) || (y < H - 1 && isBg[p + W]);
        if (nearBg) w = Math.min(1, Math.max(0.2, (dE(p) - tol * 0.5) / (tol * 1.2)));
      }
      wgt[p] = w;
    }

    if (ext) { nGar = 0; for (let p = 0; p < N; p++) { wgt[p] = d[p * 4 + 3] < 20 ? 0 : ext[p]; if (wgt[p] > 0.5) nGar++; } }

    // luminosità media del capo
    let sum = 0, cnt = 0;
    for (let p = 0; p < N; p++) if (wgt[p] > 0.9) { sum += lab[p * 3]; cnt++; }
    if (!cnt) return { garment: 0, masked };
    const Lmean = sum / cnt;

    const [tr, tg, tb] = hexRGB(hex);
    const T = [0, 0, 0]; rgb2lab(tr, tg, tb, T);
    const out = [0, 0, 0];
    for (let p = 0, i = 0; p < N; p++, i += 4) {
      const w = wgt[p]; if (!w) continue;
      const dL = lab[p * 3] - Lmean;
      let L = T[0] + dL * contrast;
      L = L < 2 ? 2 : L > 98 ? 98 : L;
      const chroma = Math.max(0.55, 1 - 0.35 * Math.abs(L - T[0]) / 50); // ai due estremi di luminosità il colore perde un po' di saturazione
      lab2rgb(L, T[1] * chroma, T[2] * chroma, out);
      d[i] = Math.round(d[i] * (1 - w) + out[0] * w);
      d[i + 1] = Math.round(d[i + 1] * (1 - w) + out[1] * w);
      d[i + 2] = Math.round(d[i + 2] * (1 - w) + out[2] * w);
    }
    return { garment: nGar / N, masked: !!ext || masked };
  }

  const api = { recolorImageData, rgb2lab, lab2rgb, hexRGB };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.StylistaRecolor = api;
})(typeof window !== 'undefined' ? window : globalThis);
