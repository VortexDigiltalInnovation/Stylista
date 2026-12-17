// Ricolorazione «E se fosse…»: il capo prende il colore scelto, lo sfondo resta com'è. Uso: node tests/recolor.mjs
import { createRequire } from 'node:module';
import assert from 'node:assert/strict';
const { recolorImageData, rgb2lab, hexRGB } = createRequire(import.meta.url)('../js/recolor.js');
const W = 120, H = 120, data = new Uint8ClampedArray(W * H * 4);
const BG = [235, 235, 240], GAR = [200, 168, 120]; // sfondo chiaro, capo beige con luci e ombre
for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
  const i = (y * W + x) * 4, inG = x > 30 && x < 90 && y > 20 && y < 100;
  const sh = inG ? 1 + 0.25 * Math.sin(x / 6) : 1;
  const c = inG ? GAR.map(v => Math.min(255, Math.round(v * sh))) : BG;
  data[i] = c[0]; data[i + 1] = c[1]; data[i + 2] = c[2]; data[i + 3] = 255;
}
const dE = (a, b) => { const A = [0, 0, 0], B = [0, 0, 0]; rgb2lab(...a, A); rgb2lab(...b, B); return Math.hypot(A[0] - B[0], A[1] - B[1], A[2] - B[2]); };
const px = (d, x, y) => { const i = (y * W + x) * 4; return [d[i], d[i + 1], d[i + 2]]; };
const meanGarment = d => { let s = [0, 0, 0], n = 0; for (let y = 30; y < 90; y++) for (let x = 40; x < 80; x++) { const p = px(d, x, y); s = s.map((v, k) => v + p[k]); n++; } return s.map(v => Math.round(v / n)); };

for (const hex of ['#1e3a5f', '#6e2a32', '#5c6b4a', '#f4f1ea']) {
  const copy = { width: W, height: H, data: new Uint8ClampedArray(data) };
  const r = recolorImageData(copy, hex);
  assert.ok(r.masked, 'sfondo riconosciuto');
  assert.deepEqual(px(copy.data, 3, 3), BG, 'lo sfondo non cambia (' + hex + ')');
  const d = dE(meanGarment(copy.data), hexRGB(hex));
  assert.ok(d < 14, 'il capo si avvicina a ' + hex + ' (ΔE ' + d.toFixed(1) + ')');
}
// vecchio algoritmo (mix 0,72 con scala di luminosità): da beige a navy restava lontano dal navy
const old = (() => { const [tr, tg, tb] = hexRGB('#1e3a5f'); const [r, g, b] = GAR, lum = .2126 * r + .7152 * g + .0722 * b, s = lum / 255, m = .72;
  return [r * (1 - m) + tr * s * m + tr * .12, g * (1 - m) + tg * s * m + tg * .12, b * (1 - m) + tb * s * m + tb * .12].map(Math.round); })();
console.log('vecchio: beige→navy dà', old, 'ΔE dal navy', dE(old, hexRGB('#1e3a5f')).toFixed(1));
console.log('recolor.js: OK');
