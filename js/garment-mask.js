/* Stylista · maschera dei soli vestiti nelle foto con una persona.
   MediaPipe «selfie multiclass» (sul dispositivo): 0 sfondo, 1 capelli, 2 pelle corpo, 3 pelle viso, 4 vestiti, 5 accessori.
   Senza persona (capo fotografato da solo) si resta al riconoscimento dello sfondo di recolor.js. */
(function (root) {
  'use strict';
  const VER = '0.10.14';
  const CDN = 'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@' + VER;
  const MODEL = 'https://storage.googleapis.com/mediapipe-models/image_segmenter/selfie_multiclass_256x256/float32/latest/selfie_multiclass_256x256.tflite';
  let segP = null;

  function load() {
    if (!segP) segP = (async () => {
      const api = await import(CDN + '/+esm');
      const files = await api.FilesetResolver.forVisionTasks(CDN + '/wasm');
      return api.ImageSegmenter.createFromOptions(files, {
        baseOptions: { modelAssetPath: MODEL, delegate: 'CPU' },
        runningMode: 'IMAGE', outputConfidenceMasks: true, outputCategoryMask: false
      });
    })().catch(e => { segP = null; throw e; });
    return segP;
  }

  /* masks: [Float32Array] per classe. Restituisce { person, weights, share }. */
  function fromClasses(masks) {
    const N = masks[4].length;
    let body = 0, face = 0, cloth = 0;
    const weights = new Float32Array(N);
    for (let p = 0; p < N; p++) {
      if (masks[2][p] > 0.5) body++;
      if (masks[3][p] > 0.5) face++;
      // rampa morbida: sotto 0,35 nulla, sopra 0,75 pieno
      const w = Math.min(1, Math.max(0, (masks[4][p] - 0.35) / 0.4));
      weights[p] = w;
      if (w > 0.5) cloth++;
    }
    return { person: face / N > 0.003 || body / N > 0.04, weights, share: cloth / N };
  }

  /* Limita la maschera a sopra/sotto la vita. waist in frazione dell'altezza. */
  function clipZone(weights, W, H, zone, waist) {
    if (zone !== 'top' && zone !== 'bottom') return weights;
    const out = new Float32Array(weights.length), line = waist * H, soft = Math.max(1, H * 0.008);
    for (let y = 0; y < H; y++) {
      const below = Math.min(1, Math.max(0, (y - line) / (2 * soft) + 0.5));
      const k = zone === 'bottom' ? below : 1 - below;
      for (let x = 0; x < W; x++) out[y * W + x] = weights[y * W + x] * k;
    }
    return out;
  }

  async function segment(canvas) {
    const seg = await load();
    const res = seg.segment(canvas);
    try {
      const m = res.confidenceMasks;
      if (!m || m.length < 5 || m[4].width !== canvas.width || m[4].height !== canvas.height) throw new Error('maschera non valida');
      return fromClasses(m.map(x => x.getAsFloat32Array()));
    } finally { try { res.close(); } catch (e) { } }
  }

  const api = { segment, fromClasses, clipZone };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.StylistaGarmentMask = api;
})(typeof window !== 'undefined' ? window : globalThis);
