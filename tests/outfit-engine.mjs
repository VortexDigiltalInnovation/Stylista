// node --test tests/outfit-engine.mjs
// Motore outfit v2: struttura, colori, fantasie, formalità, meteo, gusti, rotazione, riparazione, prestazioni.
import test from 'node:test'; import assert from 'node:assert/strict';
import fs from 'node:fs'; import vm from 'node:vm';

const read = f => fs.readFileSync(new URL('../js/' + f + '.js', import.meta.url), 'utf8');

function load({ persona = 'uomo', memory = null, storage = {} } = {}) {
  const g = { console, Date, Math, JSON, Map, Set, Number, String, Array, Object, RegExp, Error, isFinite };
  g.window = g; g.globalThis = g;
  g.document = { readyState: 'loading', addEventListener() {}, getElementById: () => null, querySelector: () => null, querySelectorAll: () => [], body: { dataset: { persona } } };
  g.localStorage = { getItem: k => (k in storage ? storage[k] : null), setItem: (k, v) => { storage[k] = String(v); } };
  g.state = { profile: {}, wardrobe: [], savedOutfits: [] };
  if (memory) g.StylistaMemory = memory;
  const ctx = vm.createContext(g);
  for (const f of ['standards', 'dresscode', 'outfit-engine']) vm.runInContext(read(f), ctx, { filename: f + '.js' });
  const S = g.StylistaStandards; let n = 0;
  const mk = (sub, color, extra = {}) => {
    const leaf = S.leafByLabel(sub) || S.match(sub);
    assert.ok(leaf, 'sottocategoria sconosciuta: ' + sub);
    return Object.assign({ id: 'i' + (++n), category: leaf.category, sub_category: leaf.label, primary_color: color, warmth_level: leaf.warmth, formality: leaf.formality, fit_cut: 'regular', fiber: leaf.fiber, layering_role: leaf.layering, body_suitability_score: 7, availability: 'available' }, extra);
  };
  return { g, E: g.StylistaOutfitEngine, D: g.StylistaDressCode, S, mk, storage };
}
const SUIT = 'Abito completo (2 o 3 pezzi)', SHIRT = 'Camicia classica formale (popeline, twill)', OXF = 'Camicia Oxford (button-down)', TROUSER = 'Pantalone sartoriale / elegante (con o senza pinces)';
const BLAZER = 'Blazer (strutturato o destrutturato)', DERBY = 'Stringate (Oxford, Derby)', LOAF = 'Mocassini (Loafers, driving shoes)', SNEAK = 'Sneakers basse', TEE = 'T-shirt girocollo';
const names = (o, W) => o.item_ids.map(id => W.find(i => i.id === id).sub_category);
const gen = (E, W, opts) => E.generate(Object.assign({ wardrobe: W, profile: { gender: 'uomo' }, wx: { avgFeels: 18 }, n: 3, log: [] }, opts));

/* ------------------------------------------------------------------ struttura */
test('abito completo: camicia sotto, solo cappotto sopra, mai una seconda giacca', () => {
  const { E, mk } = load();
  const W = [mk(SUIT, 'blu navy'), mk(SHIRT, 'bianco'), mk(BLAZER, 'grigio'), mk('Trench', 'beige'), mk(DERBY, 'nero'), mk(TROUSER, 'grigio scuro'), mk('Cravatta', 'bordeaux')];
  const r = gen(E, W, { occasion: 'cerimonia di giorno', wx: { avgFeels: 9 }, n: 4 });
  assert.ok(r.outfits.length >= 2);
  r.outfits.forEach(o => {
    const items = names(o, W);
    if (items.includes(SUIT)) {
      assert.ok(items.some(n => /Camicia/.test(n)), 'abito senza camicia: ' + items);
      assert.ok(!items.includes(BLAZER), 'giacca sopra l\'abito: ' + items);
    }
  });
  assert.ok(r.outfits.some(o => names(o, W).includes(SUIT)), 'l\'abito completo deve poter essere proposto');
});
test('validate: abito + blazer è errore, abito + camicia no, abito + trench no', () => {
  const { E, mk } = load();
  const suit = mk(SUIT, 'blu navy'), shirt = mk(SHIRT, 'bianco'), bl = mk(BLAZER, 'grigio'), tr = mk('Trench', 'beige'), shoe = mk(DERBY, 'nero');
  const ctx = E.makeCtx({ profile: { gender: 'uomo' }, occasion: 'ufficio', wx: { avgFeels: 15 } });
  const eff = E.effectiveWardrobe([suit, shirt, bl, tr, shoe], { gender: 'uomo' });
  const by = id => eff.find(i => i.id === id);
  assert.ok(E.validate([by(suit.id), by(shirt.id), by(bl.id), by(shoe.id)], ctx).hard.some(h => /un'altra giacca/.test(h)));
  assert.equal((E.validate([by(suit.id), by(shirt.id), by(shoe.id)], ctx).hard.filter(h => /intero|giacca/.test(h))).length, 0);
  assert.equal((E.validate([by(suit.id), by(shirt.id), by(tr.id), by(shoe.id)], ctx).hard.filter(h => /giacca/.test(h))).length, 0);
});
test('donna: abito senza top sotto, cardigan sopra ammesso', () => {
  const { E, mk } = load({ persona: 'donna' });
  const dress = mk('Tubino', 'nero'), cardi = mk('Cardigan con bottoni', 'grigio'), tee = mk(TEE, 'bianco'), heel = mk('Décolleté', 'nero');
  const ctx = E.makeCtx({ profile: { gender: 'donna' }, occasion: 'cena', wx: { avgFeels: 14 } });
  const eff = E.effectiveWardrobe([dress, cardi, tee, heel], { gender: 'donna' });
  const by = id => eff.find(i => i.id === id);
  assert.ok(E.validate([by(dress.id), by(tee.id), by(heel.id)], ctx).hard.some(h => /abito intero/.test(h)));
  assert.equal((E.validate([by(dress.id), by(cardi.id), by(heel.id)], ctx).hard).length, 0);
});

/* ------------------------------------------------------------------ classificazione e vincoli */
test('standards.match: nomi generici non battono il capo specifico', () => {
  const { S } = load();
  assert.equal(S.match('Pantalone cargo').label, 'Cargo');
  assert.equal(S.match('Pantalone chino').label, 'Chino');
  assert.equal(S.match('Pantalone in lino').label, 'Chino');
  assert.equal(S.match('Pantalone').label, TROUSER);
  assert.equal(S.match('Camicia in flanella').label, 'Camicia casual / flanella');
  assert.equal(S.match('Giacca in velluto').label, BLAZER);
  assert.equal(S.match('Pantalone in velluto').label, 'Velluto a coste');
  assert.equal(S.match('Giacca di jeans').label, 'Giacca di jeans');
});
test('gilet in maglia non viene scartato dal freddo; pantaloncini sì', () => {
  const { E, mk } = load();
  const W = E.effectiveWardrobe([mk('Gilet in maglia (smanicato)', 'beige'), mk('Bermuda chino', 'beige'), mk('Sandali', 'marrone')], {});
  const ctx = E.makeCtx({ profile: {}, occasion: 'casual', wx: { avgFeels: 6 } });
  assert.equal(E.blocked(W[0], ctx, false), null);
  assert.match(E.blocked(W[1], ctx, false), /freddo/);
  assert.match(E.blocked(W[2], ctx, false), /freddo/);
});
test('pigiama, vestaglia e costume non compaiono fuori contesto', () => {
  const { E, mk } = load();
  const W = [mk('Pigiama', 'blu'), mk('Costume da bagno (boxer o slip)', 'blu'), mk(TEE, 'bianco'), mk('Jeans slim', 'denim'), mk(SNEAK, 'bianco')];
  const r = gen(E, W, { occasion: 'casual' });
  r.outfits.forEach(o => names(o, W).forEach(n => assert.ok(!/Pigiama|Costume/.test(n), n)));
  const home = E.effectiveWardrobe(W, {}), ctxHome = E.makeCtx({ profile: {}, occasion: 'serata in casa', wx: {} }), ctxSea = E.makeCtx({ profile: {}, occasion: 'giornata al mare', wx: {} });
  assert.equal(E.blocked(home[0], ctxHome, false), null);
  assert.equal(E.blocked(home[1], ctxSea, false), null);
});
test('sport: jeans e camicia esclusi, t-shirt e sneaker ammesse', () => {
  const { E, mk } = load();
  const W = E.effectiveWardrobe([mk('Jeans slim', 'denim'), mk(OXF, 'azzurro'), mk(TEE, 'nero'), mk('Pantaloncini sportivi / tecnici', 'nero'), mk('Scarpe da running', 'grigio')], {});
  const ctx = E.makeCtx({ profile: {}, occasion: 'corsa', wx: { avgFeels: 15 } });
  const ok = W.map(i => E.blocked(i, ctx, false) === null);
  assert.deepEqual(ok, [false, false, true, true, true]);
});

/* ------------------------------------------------------------------ coerenza di formalità */
test('coerenza: blazer+jeans+sneakers valido, pantalone elegante+sneakers no, bomber su abito no', () => {
  const { E, mk } = load();
  const eff = l => E.effectiveWardrobe(l, { gender: 'uomo' });
  const iconic = eff([mk(BLAZER, 'blu navy'), mk('Jeans slim', 'denim'), mk(SNEAK, 'bianco'), mk(TEE, 'bianco')]);
  const wrong = eff([mk(SHIRT, 'bianco'), mk(TROUSER, 'grigio scuro'), mk(SNEAK, 'bianco')]);
  const bomber = eff([mk(SHIRT, 'bianco'), mk(TROUSER, 'grigio scuro'), mk('Bomber', 'nero'), mk(DERBY, 'nero')]);
  const c = E._internal.coherence;
  assert.ok(c(iconic) >= .9, 'iconic ' + c(iconic));
  assert.ok(c(wrong) < .8, 'wrong ' + c(wrong));
  assert.ok(c(bomber) < .8, 'bomber ' + c(bomber));
  assert.ok(c(iconic) > c(wrong) + .15);
});

/* ------------------------------------------------------------------ colori */
test('colori: tavolozza estesa e ordine delle voci', () => {
  const { E } = load();
  const f = (c, s) => (E.colorInfo(c, s) || {}).family;
  assert.equal(f('blu petrolio'), 'turchese'); assert.equal(f('verde bottiglia'), 'verde scuro'); assert.equal(f('oro'), 'oro');
  assert.equal(f('rosso mattone'), 'terracotta'); assert.equal(f('grigio chiaro'), 'grigio chiaro'); assert.equal(f('denim scuro'), 'denim');
  assert.equal(f('blu', 'Jeans slim'), 'denim'); assert.equal(f('bianco/blu'), 'bianco'); assert.equal(E.colorInfo('bianco/blu').second, 'blu');
  assert.equal(f('multicolore'), undefined); assert.equal(f('n/d'), undefined);
  assert.ok(E.colorInfo('rosa chiaro').l > E.colorInfo('rosa').l - .001);
});
test('colori: nero+marrone e navy+nero pesano solo nei codici formali', () => {
  const { E } = load();
  const n = E.colorInfo('nero'), m = E.colorInfo('marrone'), nv = E.colorInfo('navy');
  assert.ok(E.pairHarmony(n, m, true) < E.pairHarmony(n, m, false));
  assert.ok(E.pairHarmony(nv, n, true) < E.pairHarmony(nv, n, false));
  assert.ok(E.pairHarmony(n, E.colorInfo('bianco'), true) >= .95);
});
test('colori: denim neutro, bordeaux+marrone ok, rosso+verde vivaci no, tonale ok', () => {
  const { E } = load(); const c = x => E.colorInfo(x);
  assert.ok(E.pairHarmony(c('denim'), c('rosso')) >= .95);
  assert.ok(E.pairHarmony(c('marrone'), c('bordeaux')) >= .85);
  assert.ok(E.pairHarmony(c('rosso'), c('verde')) < .6);
  assert.ok(E.pairHarmony(c('azzurro'), c('blu')) >= .85);
  assert.ok(E.pairHarmony(c('marrone'), c('fucsia')) < .65);
});
test('colori: regola dei tre colori e accento su base neutra', () => {
  const { E, mk } = load(); const eff = l => E.effectiveWardrobe(l, { gender: 'uomo' });
  const ctx = E.makeCtx({ profile: {}, occasion: 'casual', wx: {} });
  const accent = eff([mk(TEE, 'bianco'), mk('Chino', 'beige'), mk(SNEAK, 'bianco'), mk('Cardigan con bottoni', 'rosso')]);
  const busy = eff([mk(TEE, 'giallo'), mk('Chino', 'verde'), mk(SNEAK, 'rosso'), mk('Cardigan con bottoni', 'viola')]);
  assert.ok(E._internal.colorHarmony(accent, ctx) > E._internal.colorHarmony(busy, ctx) + .2);
});

/* ------------------------------------------------------------------ fantasie e proporzioni */
test('fantasie: una protagonista, mai due uguali o due vistose', () => {
  const { E, mk } = load(); const eff = l => E.effectiveWardrobe(l, { gender: 'uomo' });
  const det = E.makeCtx({ profile: {}, occasion: 'cena', wx: {} }).det;
  const P = E._internal.patternScore;
  const none = eff([mk(OXF, 'azzurro'), mk('Chino', 'beige')]);
  const one = eff([mk(OXF, 'azzurro a righe'), mk('Chino', 'beige')]);
  const sameType = eff([mk(OXF, 'azzurro a righe'), mk('Pantalone cinque tasche', 'grigio righe')]);
  const bold = eff([mk('Camicia in lino', 'fantasia floreale'), mk('Chino', 'animalier')]);
  const mixed = eff([mk(OXF, 'azzurro a righe'), mk('Camicia casual / flanella', 'rosso a quadri')]);
  assert.equal(P(none, det).v, 1); assert.equal(P(one, det).v, 1);
  assert.ok(P(sameType, det).v < .7); assert.ok(P(bold, det).v < .7);
  assert.ok(P(eff([mk(OXF, 'blu gessato'), mk('Pantalone cinque tasche', 'beige')]), det).v === 1);
  assert.ok(P(mixed, det).v >= .8 || /quadri|righe/.test(P(mixed, det).note || ''));
});
test('proporzioni: oversize su oversize penalizzato, volumi in contrasto premiati', () => {
  const { E, mk } = load(); const eff = l => E.effectiveWardrobe(l, { gender: 'uomo' });
  const det = E.makeCtx({ profile: {}, occasion: 'cena', wx: {} }).det;
  const both = eff([mk('Maglione girocollo', 'grigio', { fit_cut: 'oversize' }), mk('Jeans relaxed / loose', 'denim', { fit_cut: 'oversize' })]);
  const contrast = eff([mk('Maglione girocollo', 'grigio', { fit_cut: 'oversize' }), mk('Jeans slim', 'denim', { fit_cut: 'slim' })]);
  assert.ok(E._internal.proportions(contrast, det) > E._internal.proportions(both, det));
});

/* ------------------------------------------------------------------ meteo */
test('clo: sentirsi sotto-vestiti pesa più che essere sopra-vestiti', () => {
  const { E, mk } = load(); const eff = l => E.effectiveWardrobe(l, {});
  const ctxCold = E.makeCtx({ profile: {}, occasion: 'casual', wx: { avgFeels: 2 } });
  const light = eff([mk(TEE, 'bianco'), mk('Jeans slim', 'denim'), mk(SNEAK, 'bianco')]);
  const ctxMild = E.makeCtx({ profile: {}, occasion: 'casual', wx: { avgFeels: 25 } });
  const heavy = eff([mk('Maglione girocollo', 'grigio'), mk('Jeans slim', 'denim'), mk('Piumino (leggero / packable o pesante)', 'nero'), mk(SNEAK, 'bianco')]);
  const under = E._internal.thermalAndWeather(light, ctxCold).thermal, over = E._internal.thermalAndWeather(heavy, ctxMild).thermal;
  assert.ok(under < .5, 'under ' + under);
  assert.ok(E.totalClo(light) < E.targetClo(2)); assert.ok(E.totalClo(heavy) > E.targetClo(25));
});
test('freddo con canotta sola: penalizzato; con maglione sopra no', () => {
  const { E, mk } = load(); const eff = l => E.effectiveWardrobe(l, {});
  const ctx = E.makeCtx({ profile: {}, occasion: 'casual', wx: { avgFeels: 8 } });
  const a = eff([mk('Canotta / smanicato', 'bianco'), mk('Jeans slim', 'denim'), mk('Chelsea boots', 'marrone')]);
  const b = eff([mk('Canotta / smanicato', 'bianco'), mk('Maglione girocollo', 'grigio'), mk('Jeans slim', 'denim'), mk('Chelsea boots', 'marrone')]);
  assert.ok(E._internal.thermalAndWeather(a, ctx).notes.some(n => /Canotta/.test(n)));
  assert.ok(!E._internal.thermalAndWeather(b, ctx).notes.some(n => /Canotta/.test(n)));
});

/* ------------------------------------------------------------------ extra */
test('cintura in tinta con le scarpe, nessuna se stonerebbe; cravatta nei codici formali', () => {
  const { E, mk } = load();
  const base = [mk(SHIRT, 'bianco'), mk(TROUSER, 'grigio scuro'), mk(DERBY, 'marrone')];
  const belts = [mk('Cintura classica in pelle', 'nero'), mk('Cintura classica in pelle', 'marrone')];
  let W = base.concat(belts, [mk('Cravatta', 'blu navy')]);
  let r = gen(E, W, { occasion: 'riunione con clienti', n: 1 });
  let ids = names(r.outfits[0], W); const ob = r.outfits[0].item_ids.map(id => W.find(i => i.id === id));
  const belt = ob.find(i => /Cintura/.test(i.sub_category));
  assert.ok(belt && belt.primary_color === 'marrone', 'cintura marrone con scarpe marroni');
  W = base.concat([belts[0]]);
  r = gen(E, W, { occasion: 'riunione con clienti', n: 1 });
  assert.ok(!names(r.outfits[0], W).some(n => /Cintura/.test(n)), 'cintura nera con scarpe marroni: meglio nessuna');
  W = [mk(SUIT, 'blu navy'), mk(SHIRT, 'bianco'), mk(DERBY, 'nero'), mk('Cravatta', 'bordeaux'), mk('Papillon', 'nero')];
  r = gen(E, W, { occasion: 'cerimonia di giorno', n: 1 });
  assert.ok(names(r.outfits[0], W).includes('Cravatta') && !names(r.outfits[0], W).includes('Papillon'));
});
test('freddo: sciarpa e guanti scelti, in armonia', () => {
  const { E, mk } = load();
  const W = [mk(TEE, 'bianco'), mk('Maglione girocollo', 'grigio'), mk('Jeans slim', 'denim'), mk('Cappotto monopetto o doppiopetto', 'navy'), mk('Chelsea boots', 'nero'), mk('Sciarpa', 'grigio'), mk('Guanti in lana', 'nero')];
  const r = gen(E, W, { occasion: 'passeggiata', wx: { avgFeels: 2 }, n: 1 });
  const n = names(r.outfits[0], W);
  assert.ok(n.includes('Sciarpa') && n.includes('Guanti in lana'), n.join(' + '));
});

/* ------------------------------------------------------------------ gusti, rotazione, diversità */
test('gusti: la memoria di stile (rifiutati/accettati, colori amati) sposta la scelta', () => {
  const mk0 = load().mk;
  const A = mk0(TEE, 'bianco'), B = mk0(TEE, 'nero'), J = mk0('Jeans slim', 'denim'), SN = mk0(SNEAK, 'bianco');
  const W = [A, B, J, SN];
  const stats = { [A.id]: { timesAccepted: 0, timesRejected: 6 }, [B.id]: { timesAccepted: 6, timesRejected: 0 } };
  const memory = { getItemStats: id => stats[id] || null, getPreferences: () => ({ colorScore: {}, formalityBias: 0 }) };
  const withMem = load({ memory }), without = load();
  const best = (L, W2) => L.E.generate({ wardrobe: W2, profile: {}, occasion: 'casual', wx: { avgFeels: 18 }, n: 1, log: [] }).outfits[0].item_ids;
  assert.ok(best(withMem, W).includes(B.id) && !best(withMem, W).includes(A.id));
  assert.ok(without.E.generate({ wardrobe: W, profile: {}, occasion: 'casual', wx: { avgFeels: 18 }, n: 1, log: [] }).outfits.length === 1);
});
test('gusti: gli abbinamenti salvati/preferiti pesano; senza dati il punteggio è neutro', () => {
  const { E, mk } = load(); const eff = l => E.effectiveWardrobe(l, {});
  const t = mk(OXF, 'azzurro'), c1 = mk('Chino', 'beige'), c2 = mk('Chino', 'grigio'), sh = mk(LOAF, 'marrone');
  const ctx0 = E.makeCtx({ profile: {}, occasion: 'ufficio', wx: {}, saved: [] });
  const ctx1 = E.makeCtx({ profile: {}, occasion: 'ufficio', wx: {}, saved: [{ item_ids: [t.id, c2.id, sh.id], favorite: true }] });
  const e = eff([t, c1, c2, sh]); const pick = id => e.filter(i => [t.id, id, sh.id].includes(i.id));
  assert.equal(E._internal.userAffinity(pick(c2.id), ctx0).v, .5);
  assert.ok(E._internal.userAffinity(pick(c2.id), ctx1).v > E._internal.userAffinity(pick(c1.id), ctx1).v);
});
test('rotazione: i capi mostrati di recente scendono; il registro non si gonfia con rendering ripetuti', () => {
  const { E, mk, storage } = load();
  const W = [mk(TEE, 'bianco'), mk(TEE, 'grigio'), mk('Jeans slim', 'denim'), mk(SNEAK, 'bianco'), mk('Mocassini (Loafers, driving shoes)', 'marrone')];
  const first = E.generate({ wardrobe: W, profile: {}, occasion: 'casual', wx: { avgFeels: 18 }, n: 1, log: [] }).outfits[0];
  const log = [{ t: 1, ids: first.item_ids.map(String) }, { t: 2, ids: first.item_ids.map(String) }];
  const second = E.generate({ wardrobe: W, profile: {}, occasion: 'casual', wx: { avgFeels: 18 }, n: 1, log }).outfits[0];
  assert.notDeepEqual(second.item_ids, first.item_ids);
  E.logShown([first]); E.logShown([first]); E.logShown([first]);
  assert.equal(JSON.parse(storage.stylista_outfit_log_v1).length, 1);
});
test('diversità: le tre proposte cambiano almeno un capo principale', () => {
  const { E, mk } = load();
  const W = [mk(TEE, 'bianco'), mk(OXF, 'azzurro'), mk('Polo a manica corta o lunga', 'blu navy'), mk('Chino', 'beige'), mk('Jeans slim', 'denim'), mk(SNEAK, 'bianco'), mk(LOAF, 'marrone')];
  const r = gen(E, W, { occasion: 'cena con amici', n: 3 });
  assert.equal(r.outfits.length, 3);
  const key = o => o.item_ids.filter(id => /Camicia|T-shirt|Polo|Chino|Jeans/.test(W.find(i => i.id === id).sub_category)).sort().join();
  assert.equal(new Set(r.outfits.map(key)).size, 3);
});

/* ------------------------------------------------------------------ riparazione outfit esterni (AI) */
test('vet: un outfit AI con abito + blazer viene corretto o scartato, mai lasciato così', () => {
  const { E, mk } = load();
  const W = [mk(SUIT, 'blu navy'), mk(SHIRT, 'bianco'), mk(BLAZER, 'grigio'), mk('Cappotto monopetto o doppiopetto', 'navy'), mk(DERBY, 'nero')];
  const v = E.vet([{ title: 'AI', item_ids: [W[0].id, W[2].id, W[4].id] }], { wardrobe: W, profile: { gender: 'uomo' }, occasion: 'cerimonia di giorno', wx: { avgFeels: 8 }, log: [] });
  v.outfits.forEach(o => { const n = names(o, W); assert.ok(!(n.includes(SUIT) && n.includes(BLAZER)), n.join()); });
  assert.ok(v.outfits.length + v.dropped.length === 1);
});

/* ------------------------------------------------------------------ diagnosi e prestazioni */
test('senza scarpe adatte: nessun outfit e spiegazione chiara', () => {
  const { E, mk } = load();
  const W = [mk(TEE, 'bianco'), mk('Jeans slim', 'denim'), mk('Sandali', 'marrone')];
  const r = gen(E, W, { occasion: 'casual', wx: { avgFeels: 4 } });
  assert.equal(r.outfits.length, 0);
  assert.ok(r.diagnostics.some(d => /scarpe/.test(d)), r.diagnostics.join(' | '));
});
test('prestazioni: 70 capi, 3 proposte entro 2,5 s (CPU di sviluppo; il telefono è più lento)', () => {
  const { E, mk } = load();
  const subs = [[TEE, 6], [OXF, 4], ['Polo a manica corta o lunga', 4], ['Maglione girocollo', 5], ['Cardigan con bottoni', 3], ['Chino', 4], ['Jeans slim', 4], [TROUSER, 2], [BLAZER, 3], ['Trench', 2], ['Cappotto monopetto o doppiopetto', 2], [SNEAK, 3], [LOAF, 2], [DERBY, 2], ['Chelsea boots', 2], [SUIT, 2]];
  const cols = ['bianco', 'nero', 'blu navy', 'grigio', 'beige', 'azzurro', 'marrone', 'bordeaux', 'verde scuro', 'denim'];
  const W = []; let k = 0;
  subs.forEach(([s, n]) => { for (let i = 0; i < n; i++) W.push(mk(s, cols[(k++) % cols.length])); });
  const t0 = Date.now();
  const r = gen(E, W, { occasion: 'ufficio', wx: { avgFeels: 12, minFeels: 8, maxFeels: 16 } });
  const dt = Date.now() - t0;
  assert.equal(r.outfits.length, 3);
  assert.ok(dt < 2500, 'tempo ' + dt + ' ms con ' + W.length + ' capi');
});
test('determinismo: stessi dati, stesso risultato', () => {
  const { E, mk } = load();
  const W = [mk(TEE, 'bianco'), mk(OXF, 'azzurro'), mk('Chino', 'beige'), mk('Jeans slim', 'denim'), mk(SNEAK, 'bianco'), mk(LOAF, 'marrone')];
  const a = gen(E, W, { occasion: 'cena' }), b = gen(E, W, { occasion: 'cena' });
  assert.deepEqual(a.outfits.map(o => o.item_ids), b.outfits.map(o => o.item_ids));
});

/* ------------------------------------------------------------------ sera + casual a -1 °C (segnalazione utente) */
test('chip «sera + casual» = serata informale, non cocktail', () => {
  const { E } = load();
  assert.equal(E.detFor('', ['sera', 'casual']).id, 'casual');
  assert.equal(E.detFor('', ['casual', 'sera']).id, 'casual');
  assert.equal(E.detFor('', ['sera']).id, 'cocktail');
  assert.equal(E.detFor('', ['sport', 'casual']).id, 'sport');
  assert.equal(E.detFor('', ['cerimonia', 'casual']).id, 'formal');
});
test('un vestitino scambiato per «Abito spezzato» torna vestito (mai camicia sotto)', () => {
  const { S, g } = load();
  const out = S.enrich({ sub_category: 'Abito spezzato', category: 'full_body', primary_color: 'black' }, { sub_category: 'Abito spezzato', suitability_note: 'Vestito corto aderente in velluto con schiena scoperta' });
  assert.equal(out.sub_category, 'Abito da sera');
  assert.equal(out.primary_color, 'nero');
  const ok = S.enrich({ sub_category: 'Abito spezzato', category: 'full_body', primary_color: 'grigio' }, { sub_category: 'Abito spezzato', suitability_note: 'Giacca e pantaloni in tessuti diversi' });
  assert.equal(ok.sub_category, 'Abito spezzato');
});
test('lo smoking letto come blazer torna smoking; colori inglesi in italiano', () => {
  const { S } = load();
  const a = S.enrich({ sub_category: 'Blazer (strutturato o destrutturato)', category: 'outerwear', primary_color: 'black' }, { sub_category: 'Blazer (strutturato o destrutturato)', suitability_note: 'Smoking nero con papillon' });
  assert.equal(a.sub_category, 'Smoking / tight'); assert.equal(a.category, 'full_body'); assert.equal(a.formality, 5);
  const b = S.enrich({ sub_category: 'Blazer (strutturato o destrutturato)', category: 'outerwear', primary_color: 'navy blue' }, { suitability_note: 'Non è uno smoking, giacca da giorno' });
  assert.equal(b.sub_category, 'Blazer (strutturato o destrutturato)'); assert.equal(b.primary_color, 'blu navy');
  assert.equal(S.enrich({ sub_category: 'Chino', category: 'bottom', primary_color: 'dark grey' }, {}).primary_color, 'grigio scuro');
});
test('-1 °C, sera casual: mai un vestitino leggero; esce un outfit caldo', () => {
  const { E, mk } = load({ persona: 'donna' });
  const dress = mk('Tubino', 'nero'), shirt = mk(OXF, 'azzurro'), coat = mk('Cappotto monopetto o doppiopetto', 'grigio scuro'), boots = mk('Chelsea boots', 'nero');
  const knit = mk('Maglione girocollo', 'grigio', { warmth_level: 4 }), jeans = mk('Jeans slim', 'denim');
  const W = [dress, shirt, coat, boots, knit, jeans];
  const r = E.generate({ wardrobe: W, profile: { gender: 'donna' }, chips: ['sera', 'casual'], wx: { avgFeels: -1 }, n: 3, log: [] });
  assert.ok(r.outfits.length >= 1, r.diagnostics.join('|'));
  assert.equal(r.ctx.det, 'casual');
  r.outfits.forEach(o => { const n = names(o, W); assert.ok(n.includes('Cappotto monopetto o doppiopetto'), n.join()); assert.ok(!(n.includes('Tubino') && n.some(x => /Camicia/.test(x))), 'camicia sotto il vestito: ' + n); });
  assert.ok(!names(r.outfits[0], W).includes('Tubino'), 'il primo outfit a -1 non deve essere un vestitino: ' + names(r.outfits[0], W));
  r.outfits.forEach(o => { assert.ok(!/fuori stagione/.test(o.layering_and_shift_note), o.layering_and_shift_note); assert.ok(!/Cappotto[^.]*più formale/.test(o.layering_and_shift_note), o.layering_and_shift_note); });
  const only = E.generate({ wardrobe: [dress, shirt, coat, boots], profile: { gender: 'donna' }, chips: ['sera', 'casual'], wx: { avgFeels: -1 }, n: 3, log: [] });
  only.outfits.forEach(o => { const n = names(o, [dress, shirt, coat, boots]); assert.ok(!(n.includes('Tubino') && n.some(x => /Camicia/.test(x))), n.join()); });
});
