// node --test tests/unit.mjs
import test from 'node:test'; import assert from 'node:assert/strict';
import fs from 'node:fs'; import vm from 'node:vm';
const read = f => fs.readFileSync(new URL('../' + f, import.meta.url), 'utf8');
const version = JSON.parse(read('version.json')).version;
function loadSW(names) {
  const on = {}, deleted = [];
  vm.runInNewContext(read('sw.js'), { URL, Request, self: { location: { href: 'https://x.test/sw.js' }, addEventListener: (t, f) => on[t] = f, clients: { claim() {} } },
    caches: { keys: async () => names, delete: async n => deleted.push(n) } });
  return { on, deleted };
}
test('versione allineata', () => {
  assert.ok(read('sw.js').includes('-' + version + "'"));
  assert.ok(read('js/updates.js').includes("const VERSION = '" + version + "'"));
});
test('ogni file in CORE esiste', () => {
  for (const p of read('sw.js').match(/const CORE = \[([^\]]*)\]/)[1].match(/'[^']+'/g)) {
    const f = p.slice(1, -1).replace(/^\.\//, ''); if (f) assert.ok(fs.existsSync(new URL('../' + f, import.meta.url)), f);
  }
});
test('activate elimina solo le vecchie cache', async () => {
  const cur = read('sw.js').match(/const CACHE = '([^']+)'/)[1];
  const { on, deleted } = loadSW(['stylista-shell-old', cur, 'stylista-cdn-v1', 'altro']);
  let done; on.activate({ waitUntil: p => done = p }); await done;
  assert.deepEqual(deleted, ['stylista-shell-old']);
});
test('outfit: isolamento e scarpe obbligatorie', () => {
  globalThis.window = globalThis;
  globalThis.document = { readyState: 'loading', addEventListener() {}, getElementById: () => null, querySelector: () => null, querySelectorAll: () => [] };
  for (const f of ['standards', 'dresscode', 'outfit-engine']) vm.runInThisContext(read('js/' + f + '.js'));
  const E = globalThis.StylistaOutfitEngine;
  assert.ok(E.targetClo(0) > E.targetClo(25)); assert.equal(E.targetClo(60), 0.35); assert.equal(E.targetClo(-40), 2.1);
  assert.equal(E.totalClo([]), 0.16);
  assert.ok(E.validate([], E.makeCtx({ profile: {} })).hard.includes('Mancano le scarpe.'));
});
test('trucco: tutti i modelli di matita si disegnano', () => {
  const s = read('js/makeup-engine.js');
  const m = new Function(s.slice(s.indexOf('const LINER_STYLES'), s.indexOf('const LASH_STYLES')) + 'return {LINER_STYLES, drawLinerThumb}')();
  const nums = []; const ctx = new Proxy({}, { get: (t, k) => k in t ? t[k] : (...a) => nums.push(...a.filter(x => typeof x === 'number')) });
  for (const id in m.LINER_STYLES) m.drawLinerThumb({ getContext: () => ctx, width: 112, height: 64 }, id, '#000');
  assert.ok(nums.every(Number.isFinite));
});
const proxy = (await import('data:text/javascript,' + encodeURIComponent(read('stylista-proxy-worker.js')))).default;
const call = (env, body, headers = {}, method = 'POST') => proxy.fetch(new Request('https://p.test', { method, headers, body: method === 'POST' ? body : undefined }), env);
test('proxy: rifiuta richieste non valide', async () => {
  assert.equal((await call({}, null, {}, 'GET')).status, 405);
  assert.equal((await call({ ACCESS_TOKEN: 'a' }, '{}')).status, 401);
  assert.equal((await call({ ALLOWED_ORIGIN: 'https://ok.test' }, '{}', { Origin: 'https://no.test' })).status, 403);
  assert.equal((await call({}, 'null')).status, 400);
  assert.equal((await call({}, 'x')).status, 400);
});
test('proxy: errore del fornitore diventa 502 e non consuma quota', async () => {
  const old = globalThis.fetch; globalThis.fetch = async () => { throw new Error('giù'); };
  try {
    const r = await call({ GROQ_API_KEY: 'k' }, JSON.stringify({ provider: 'groq', prompt: 'ciao' }));
    assert.equal(r.status, 502); assert.equal((await r.json()).usage.used, 0);
  } finally { globalThis.fetch = old; }
});
test('index.html usa una sola versione', () => {
  const html = read('index.html');
  const vs = new Set([...html.matchAll(/\?v=(\d+\.\d+\.\d+)/g)].map(m => m[1]));
  assert.deepEqual([...vs], [version]);
  assert.ok(html.includes('Versione ' + version));
});
