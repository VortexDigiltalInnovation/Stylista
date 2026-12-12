// Ogni preset capelli deve avere la miniatura (assets/hair/thumb/<id>.jpg) o, in alternativa, i parametri per la silhouette di ripiego.
// Uso: node tests/hair-thumbs.mjs
import fs from 'node:fs';
const root = new URL('../', import.meta.url);
const rd = f => fs.readFileSync(new URL(f, root), 'utf8');
const ids = new Set();
for (const f of ['js/hair-catalog.js', 'js/catalog-plus.js']) for (const m of rd(f).matchAll(/\[\s*'((?:n?[lmcfro]|n?u|no|b)\d+)',\s*'/g)) ids.add(m[1]);
const files = new Set(fs.readdirSync(new URL('assets/hair/thumb/', root)).map(f => f.replace(/\.jpg$/, '')));
const listed = new Set((rd('js/hair-catalog.js').match(/'((?:[a-z]+\d+ )+[a-z]+\d+)'\.split\(' '\)/) || [, ''])[1].split(' '));
let bad = 0;
for (const id of files) if (!ids.has(id)) { console.log('NO  foto senza preset:', id); bad++; }
for (const id of files) if (!listed.has(id)) { console.log('NO  foto non elencata in hair-catalog.js:', id); bad++; }
for (const id of listed) if (!files.has(id)) { console.log('NO  elencata ma il file manca:', id); bad++; }
const senza = [...ids].filter(id => !files.has(id));
console.log(`${ids.size} preset, ${files.size} miniature, ${senza.length} con silhouette di ripiego`);
console.log('ripiego:', senza.join(' '));
process.exit(bad ? 1 : 0);
