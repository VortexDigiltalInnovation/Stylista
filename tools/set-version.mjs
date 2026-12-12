// Unica fonte della versione: version.json.
// Uso:  node tools/set-version.mjs 4.19.0   (oppure senza argomento per riallineare tutto a version.json)
// Aggiorna version.json, i ?v= in index.html, la cache di sw.js, updates.js e le immagini in js/app.js.
import fs from 'node:fs';
import { createHash } from 'node:crypto';
const root = new URL('../', import.meta.url);
const rd = f => fs.readFileSync(new URL(f, root), 'utf8'), wr = (f, s) => fs.writeFileSync(new URL(f, root), s);
const meta = JSON.parse(rd('version.json'));
const v = process.argv[2] || meta.version;
if (!/^\d+\.\d+\.\d+$/.test(v)) { console.error('Versione non valida: ' + v); process.exit(1); }
const old = meta.version, changed = v !== old;
const esc = x => x.replace(/\./g, '\\.');
meta.version = v; wr('version.json', JSON.stringify(meta));
wr('index.html', rd('index.html').replace(/\?v=\d+\.\d+\.\d+/g, '?v=' + v).replace(new RegExp('(^|[^\\d.])' + esc(old) + '(?![\\d])', 'g'), '$1' + v));
wr('sw.js', rd('sw.js').replace(/const CACHE = 'stylista-shell-v(\d+)-[\d.]+';/, (m, n) => `const CACHE = 'stylista-shell-v${changed ? +n + 1 : n}-${v}';`));
const dir = new URL('assets/hair/thumb/', root), hash = createHash('sha256');
for (const f of fs.readdirSync(dir).sort()) hash.update(f).update(fs.readFileSync(new URL(f, dir)));
wr('sw.js', rd('sw.js').replace(/'stylista-hair-thumbs-[0-9a-f]+'/, `'stylista-hair-thumbs-${hash.digest('hex').slice(0, 10)}'`));
wr('js/updates.js', rd('js/updates.js').replace(/const VERSION = '[\d.]+';/, `const VERSION = '${v}';`));
wr('js/app.js', rd('js/app.js').replace(/'v=\d+\.\d+\.\d+'/g, `'v=${v}'`));
console.log('Versione ' + v + ' applicata.');
