/* Stylista · Motore outfit v1
   Sostituisce la scelta "a punteggi morbidi" con:
   1. normalizzazione dei capi (la sottocategoria è il riferimento; i numeri dell'AI incoerenti vengono corretti)
   2. vincoli RIGIDI (codice di abbigliamento, meteo, genere del profilo): un capo non adatto non entra mai
   3. punteggio di insieme: formalità, colori a coppie + armocromia, calore in clo, meteo, rotazione
   4. validatore/riparatore per qualsiasi outfit proposto da altri generatori (AI inclusa)
   5. report delle lacune: se manca un capo essenziale lo dice, invece di ripiegare in silenzio.
   Funziona in browser (window.StylistaOutfitEngine) e in Node per i test (vedi tests/). */
(function () {
  'use strict';
  const root = typeof window !== 'undefined' ? window : globalThis;
  const S = () => root.StylistaStandards;
  const D = () => root.StylistaDressCode;
  const SH = () => root.StylistaShopping;
  const norm = s => (S() ? S().norm(s) : String(s == null ? '' : s).toLowerCase());
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const LOG_KEY = 'stylista_outfit_log_v1';

  /* ---------------------------------------------------------------- colori */
  // [regex, famiglia, tinta, saturazione, luminosità, tipo]  tipo: N neutro · W marrone/caldo · M tenue · C cromatico
  const COLORS = [
    [/non rilevato|sconosciut|unknown|^n d$/, null],
    [/nero|black|ebano|carbone/, 'nero', 0, 0, .08, 'N'],
    [/antracite|grigio scuro|dark gr[ae]y|piombo|charcoal/, 'grigio scuro', 0, 0, .25, 'N'],
    [/grigio|gr[ae]y|perla|argento|silver|tortora freddo/, 'grigio', 0, 0, .55, 'N'],
    [/bianco|white|latte|panna|avorio|ivory|crema|cream|ecru|gesso/, 'bianco', 40, .2, .95, 'N'],
    [/beige|sabbia|sand|cammello|camel|nocciola|tortora|stone|naturale/, 'beige', 35, .3, .72, 'N'],
    [/navy|blu notte|blu scuro|dark blue|midnight|marine/, 'navy', 222, .5, .2, 'N'],
    [/denim|jeans/, 'denim', 212, .4, .42, 'M'],
    [/azzurro|celeste|light blue|sky|polvere|avio/, 'azzurro', 205, .6, .75, 'M'],
    [/blu|blue|cobalto|royal|elettrico/, 'blu', 220, .7, .45, 'C'],
    [/testa di moro|cioccolato|marrone|brown|moro|cognac|tabacco|caffe|mattone/, 'marrone', 25, .5, .3, 'W'],
    [/oliva|olive|kaki|khaki|militare|bosco|verde scuro|forest/, 'verde scuro', 90, .35, .3, 'M'],
    [/salvia|menta|sage|mint/, 'verde chiaro', 140, .25, .7, 'M'],
    [/verde|green|smeraldo|lime|pistacchio/, 'verde', 135, .6, .4, 'C'],
    [/bordeaux|borgogna|burgundy|vino|amaranto|granata|prugna|plum/, 'bordeaux', 345, .6, .25, 'C'],
    [/rosso|red|ciliegia|scarlatto/, 'rosso', 0, .8, .45, 'C'],
    [/rosa|pink|cipria|fucsia|magenta|corallo|pesca|salmone/, 'rosa', 345, .6, .75, 'C'],
    [/arancio|orange|terracotta|ruggine|rame/, 'arancio', 22, .85, .5, 'C'],
    [/giallo|yellow|senape|mostarda|ocra|girasole/, 'giallo', 50, .9, .58, 'C'],
    [/viola|purple|lavanda|lavender|lilla|malva|glicine/, 'viola', 270, .45, .7, 'C'],
    [/turchese|teal|petrolio|ottanio|acqua|aqua/, 'turchese', 180, .6, .4, 'C']
  ];
  function colorInfo(name, subCat) {
    const t = norm(name);
    if (!t) return null;
    for (const row of COLORS) {
      if (row[0].test(t)) {
        if (row[1] === null) return null;
        let c = { family: row[1], h: row[2], s: row[3], l: row[4], kind: row[5] };
        if (c.family === 'blu' && /jeans|denim/.test(norm(subCat))) c = { family: 'denim', h: 212, s: .4, l: .42, kind: 'M' };
        return c;
      }
    }
    return null;
  }
  const hueDiff = (a, b) => { const d = Math.abs(a - b) % 360; return d > 180 ? 360 - d : d; };
  function pairHarmony(a, b) {
    if (!a || !b) return .7;
    const f = [a.family, b.family].sort().join('+');
    if (f === 'marrone+nero') return .4;
    if (f === 'navy+nero') return .55;
    if (f === 'grigio scuro+marrone') return .6;
    if (a.kind === 'N' || b.kind === 'N') return 1;
    if (a.kind === 'W' || b.kind === 'W') {
      const o = a.kind === 'W' ? b : a;
      if (o.kind === 'W') return .9;
      if (o.family === 'denim' || o.family === 'azzurro' || o.family === 'blu' || o.family === 'verde scuro') return .85;
      return .6;
    }
    const d = hueDiff(a.h, b.h);
    let h = d <= 25 ? .9 : d <= 60 ? .72 : d <= 110 ? .42 : d <= 150 ? .5 : .75;
    if (a.kind === 'C' && b.kind === 'C' && a.s > .6 && b.s > .6) h *= .75;
    if (a.kind === 'M' && b.kind === 'M') h = Math.max(h, .72);
    return h;
  }

  /* ---------------------------------------------------------------- regole sui capi */
  const WATER_RE = /impermeabile|rain|k-way|antipioggia|gore-tex|cerata|mackintosh|trench/;
  const WIND_RE = /antivento|softshell|k-way|windbreaker|giacca a vento/;
  const OPEN_SHOE_RE = /sandal|infradit|ciabatt|espadrill|slider|ballerin/;
  const SUEDE_RE = /camoscio|suede|tela/;
  const WARM_SHOE_RE = /stival|chelsea|anfibi|trekking|doposci|polacchin|chukka|scarponc/;
  const SHORT_RE = /pantaloncin|shorts?|bermuda|canotta|smanicato|crop/;
  const HEAVY_RE = /piumino|cappotto|parka|montone|shearling|giaccone|pelliccia/;
  const SPORT_RE = /running|palestra|training|trekking|calcetto|tennis|tuta|hoodie|felpa con|pile|jogger|leggings|k-way/;
  const WOMEN_ONLY_RE = /tubino|gonna|decollete|ballerin|slingback|reggiseno|collant|abito da sera|jumpsuit|tailleur|abito (svasato|cocktail|midi|lungo)/;
  const UNCLASSIFIED_RE = /capo da foto|^$|sconosciuto|non classificato/;

  const CLO = { // categoria → clo per livello di calore 1..5 (ISO 9920, valori indicativi per capo singolo)
    top: [.06, .12, .22, .32, .42], knit: [.12, .2, .3, .4, .52], bottom: [.06, .15, .25, .32, .4],
    outer: [.15, .2, .3, .45, .65], full: [.2, .28, .4, .5, .6], shoes: [.02, .03, .04, .06, .1], hat: [.01, .02, .03, .05, .08], acc: [0, .01, .02, .04, .06]
  };
  function slotOf(item, leaf) {
    let cat = item.category || (leaf && leaf.category) || '';
    const inf = root.stylistaInferCategory && root.stylistaInferCategory(String(item.sub_category || ''));
    if (inf === 'full_body' || inf === 'hat') cat = inf;
    if (cat === 'top') return leaf && leaf.macro === 'knit' ? 'knit' : 'top';
    return ({ bottom: 'bottom', outerwear: 'outer', full_body: 'full', shoes: 'shoes', hat: 'hat', accessories: 'acc', intimo: 'skip' })[cat] || 'skip';
  }
  // Stessa priorità del modulo codici (dresscode.persona): scelta persona dell'app → genere del profilo → uomo.
  // Il testo ricavato dalla foto NON conta: può contraddire la scelta dell'utente.
  function genderOf(profile) {
    const body = root.document && root.document.body;
    const dp = norm(body && body.dataset && body.dataset.persona);
    const v = dp || norm(profile && profile.gender);
    return v === 'donna' ? 'donna' : 'uomo';
  }

  /* Capo → capo "effettivo": copia con i numeri corretti + metadati per il motore */
  function canon(raw, profile) {
    const st = S();
    const it = Object.assign({}, raw);
    const locks = raw.locks || {};
    const fixes = [];
    const leaf = st.leafByLabel(raw.sub_category) || st.match(raw.sub_category);
    const sub = norm(raw.sub_category);
    let excluded = null;
    if (leaf) {
      [['formality', leaf.formality], ['warmth_level', leaf.warmth]].forEach(([field, std]) => {
        const cur = Number(raw[field]);
        if (locks[field]) return;
        if (!Number.isFinite(cur) || Math.abs(cur - std) >= 2) {
          fixes.push({ field, from: Number.isFinite(cur) ? cur : null, to: std, why: '«' + leaf.label + '» ha di norma ' + (field === 'formality' ? 'formalità ' : 'calore ') + std + '/5 e il valore salvato (' + (Number.isFinite(cur) ? cur : 'n/d') + ') è incoerente' });
          it[field] = std;
        }
      });
      if (!raw.layering_role) it.layering_role = leaf.layering;
    } else if (UNCLASSIFIED_RE.test(sub) || !st.match(raw.sub_category)) {
      excluded = 'unclassified';
    }
    it.formality = clamp(Math.round(Number(it.formality) || 3), 1, 5);
    it.warmth_level = clamp(Math.round(Number(it.warmth_level) || 3), 1, 5);
    const slot = slotOf(it, leaf);
    if (slot === 'skip') excluded = excluded || 'skip';
    if (!excluded && genderOf(profile) === 'uomo' && WOMEN_ONLY_RE.test(sub) && !raw.force_include) excluded = 'gender';
    if (raw.force_exclude) excluded = 'user';
    if (raw.force_include && excluded !== 'skip') excluded = null;
    const w = it.warmth_level;
    let clo = (CLO[slot] || CLO.acc)[w - 1];
    if (/piumino/.test(sub)) clo = .85; else if (/cappotto|montone|shearling/.test(sub)) clo = .7; else if (SHORT_RE.test(sub) && slot === 'bottom') clo = .06;
    it._e = {
      slot, leaf, clo, excluded, fixes,
      color: colorInfo(raw.primary_color, raw.sub_category),
      water: slot === 'outer' && (WATER_RE.test(sub) || (raw.fiber === 'sintetica_tecnica' && /parka|giacca|giubbotto|k way/.test(sub))) || (slot === 'shoes' && /stival|trekking|gore|gomma|chelsea|anfibi/.test(sub)),
      wind: WIND_RE.test(sub) || (slot === 'outer' && raw.fiber === 'sintetica_tecnica'),
      openShoe: slot === 'shoes' && OPEN_SHOE_RE.test(sub),
      suede: slot === 'shoes' && SUEDE_RE.test(sub),
      warmShoe: slot === 'shoes' && WARM_SHOE_RE.test(sub),
      sporty: SPORT_RE.test(sub) || (leaf && /Sportiv|Tecnic/.test(leaf.family || '')),
      short: SHORT_RE.test(sub), heavy: HEAVY_RE.test(sub),
      wMax: leaf ? Math.max(w, leaf.warmth) : w // per i vincoli sul caldo conta il valore più alto tra tag salvato e standard
    };
    return it;
  }
  function effectiveWardrobe(wardrobe, profile) {
    if (!S()) return wardrobe || [];
    return (wardrobe || []).map(it => canon(it, profile));
  }

  /* ---------------------------------------------------------------- contesto */
  const CHIP_CODE = { cerimonia: 'cerimonia', sera: 'cocktail', lavoro: 'business casual', giorno: 'smart casual', casuale: 'smart casual', casual: 'casual', sport: 'sport' };
  function detFor(text, chips) {
    const d = D();
    const typed = String(text || '').trim();
    if (typed) { const x = d.detect(typed); if (x.known) return x; }
    const keys = Array.isArray(chips) ? chips : String(chips || '').split('+').filter(Boolean);
    if (keys.includes('cerimonia')) return d.detect(keys.includes('sera') ? 'cerimonia di sera' : 'cerimonia di giorno');
    for (const k of keys) if (CHIP_CODE[k]) return d.detect(CHIP_CODE[k] + (k === 'sera' ? ' serata' : ''));
    return d.detect(typed || 'casual', { fallback: 'casual' });
  }
  function targetClo(feels) { return clamp(1.85 - 0.052 * feels, .35, 2.1); }
  const totalClo = items => +(0.835 * items.reduce((s, i) => s + (i._e ? i._e.clo : 0.2), 0) + 0.161).toFixed(2);
  function wxFlags(wx) {
    wx = wx || {};
    const f = Number.isFinite(wx.avgFeels) ? wx.avgFeels : null;
    return { feels: f, rain: !!wx.rain, windy: !!wx.windy, cold: f != null && f < 12, hot: f != null && f >= 26, swing: (wx.maxFeels != null && wx.minFeels != null) ? wx.maxFeels - wx.minFeels : 0, raw: wx };
  }
  function makeCtx(opts) {
    const profile = opts.profile || (root.state && root.state.profile) || {};
    const det = opts.det || detFor(opts.occasion, opts.chips);
    return { det, wx: wxFlags(opts.wx), profile, gender: genderOf(profile), season: D().seasonOf(profile) };
  }

  /* ---------------------------------------------------------------- vincoli rigidi */
  // Restituisce null se il capo è ammesso, altrimenti il motivo (testo).
  function blocked(it, ctx, relaxed) {
    const e = it._e, det = ctx.det, wx = ctx.wx;
    if (e.excluded) return 'escluso (' + e.excluded + ')';
    if (it.availability === 'wash' || it.availability === 'unavailable') return 'non disponibile';
    if (['skip'].includes(e.slot)) return 'categoria non usata';
    if (e.slot !== 'acc') {
      if (relaxed) {
        if (det.target >= 3 && root.stylistaHardCasual && root.stylistaHardCasual(it)) return 'capo sportivo/casalingo non adatto a ' + det.label;
        if (it.formality < det.floor - (e.slot === 'shoes' ? 2 : 1)) return 'formalità troppo bassa';
        if (!det.flags.evening && det.id !== 'white_tie' && det.id !== 'black_tie' && /smoking|tight|abito da sera|papillon/.test(norm(it.sub_category))) return 'capo da gran sera';
      } else if (!D().itemFits(it, det)) return 'non adatto a ' + det.label;
      if (det.id === 'sport' && !(e.sporty || it.formality <= 2)) return 'non sportivo';
    }
    if (wx.rain && e.openShoe) return 'scarpa aperta con la pioggia';
    if (wx.rain && e.suede && det.id !== 'white_tie') return 'camoscio/tela con la pioggia';
    if (wx.cold && (e.short || e.openShoe)) return 'troppo leggero per il freddo';
    if (wx.hot && e.slot === 'outer' && e.heavy) return 'troppo pesante per il caldo';
    // Caldo: capi da "inverno" (5) già da 20°C, da "mezza stagione fredda" (4) da 24°C, strati esterni/maglie/capi interi di livello 3 da 28°C
    if (wx.feels != null && !['shoes', 'acc', 'hat'].includes(e.slot)) {
      const hotNo = (wx.feels >= 20 && e.wMax >= 5) || (wx.feels >= 24 && e.wMax >= 4) || (wx.feels >= 28 && ['full', 'knit', 'outer'].includes(e.slot) && e.wMax >= 3);
      if (hotNo) return 'troppo caldo per ' + Math.round(wx.feels) + '°C';
    }
    return null;
  }

  /* ---------------------------------------------------------------- punteggio */
  const CORE = ['top', 'knit', 'bottom', 'outer', 'full', 'shoes'];
  function loadLog() { try { const v = JSON.parse(root.localStorage.getItem(LOG_KEY) || '[]'); return Array.isArray(v) ? v : []; } catch (e) { return []; } }
  function recencyMap(log) {
    const m = new Map(); const recent = (log || []).slice(-6).reverse();
    recent.forEach((entry, k) => (entry.ids || []).forEach(id => m.set(id, (m.get(id) || 0) + Math.pow(.6, k))));
    return m;
  }
  function formalityFit(items, det) {
    const core = items.filter(i => i._e.slot !== 'acc' && i._e.slot !== 'hat');
    if (!core.length) return .5;
    let s = 0, w = 0;
    core.forEach(i => {
      const d = Math.abs(i.formality - det.target);
      let v = d <= .5 ? 1 : d <= 1 ? .85 : d <= 1.5 ? .6 : d <= 2 ? .35 : .1;
      if (det.ceiling && i.formality > det.ceiling) v *= .6;
      const wt = i._e.slot === 'outer' ? .5 : 1;
      s += v * wt; w += wt;
    });
    return s / w;
  }
  function coherence(items) {
    const core = items.filter(i => !['acc', 'hat'].includes(i._e.slot));
    const fs = core.map(i => i.formality);
    const spread = Math.max(...fs) - Math.min(...fs);
    let v = spread > 1 ? 1 - Math.min(1, (spread - 1) * .35) : 1;
    if (core.some(i => i._e.sporty) && core.some(i => i.formality >= 4)) v -= .4;
    return clamp(v, 0, 1);
  }
  const PAIR_W = { 'top|bottom': 1, 'knit|bottom': 1, 'top|outer': 1, 'knit|outer': .8, 'bottom|shoes': .8, 'top|shoes': .5, 'outer|shoes': .5, 'bottom|outer': .7, 'full|outer': 1, 'full|shoes': .8, 'top|knit': .8 };
  function colorHarmony(items) {
    let s = 0, w = 0;
    for (let i = 0; i < items.length; i++) for (let j = i + 1; j < items.length; j++) {
      const a = items[i], b = items[j];
      const wt = PAIR_W[a._e.slot + '|' + b._e.slot] || PAIR_W[b._e.slot + '|' + a._e.slot] || 0;
      if (!wt) continue;
      s += pairHarmony(a._e.color, b._e.color) * wt; w += wt;
    }
    let v = w ? s / w : .8;
    const chromatic = items.filter(i => i._e.color && i._e.color.kind === 'C' && !['shoes', 'acc', 'hat'].includes(i._e.slot)).length;
    if (chromatic >= 3) v *= .8;
    return v;
  }
  function cfit(i, ctx) {
    if (!ctx._cf) ctx._cf = new Map();
    const k = String(i.id);
    if (!ctx._cf.has(k)) ctx._cf.set(k, D().colorFit(i.primary_color, ctx.season));
    return ctx._cf.get(k);
  }
  function personalFit(items, ctx) {
    const near = items.filter(i => ['top', 'knit', 'outer', 'full'].includes(i._e.slot));
    let c = .7;
    if (ctx.season && near.length) c = near.reduce((s, i) => s + cfit(i, ctx), 0) / near.length;
    const bs = items.map(i => Number(i.body_suitability_score)).filter(Number.isFinite);
    const b = bs.length ? bs.reduce((a, x) => a + x, 0) / bs.length / 10 : .6;
    return .6 * c + .4 * b;
  }
  function thermalAndWeather(items, ctx) {
    const wx = ctx.wx; let thermal = .75, weather = .75; const notes = [];
    const total = totalClo(items), hasOuter = items.some(i => i._e.slot === 'outer');
    if (wx.feels != null) {
      const diff = total - targetClo(wx.feels);
      thermal = clamp(1 - Math.abs(diff) / .8, 0, 1);
      if (diff < -.35) notes.push(Math.round(wx.feels) + '°C percepiti: look un po\' leggero, porta uno strato in più');
      if (diff > .45) notes.push(Math.round(wx.feels) + '°C percepiti: look un po\' pesante, scegli tessuti più leggeri');
    }
    if (wx.rain) {
      const wo = items.some(i => i._e.slot === 'outer' && i._e.water);
      weather = wo ? 1 : hasOuter ? .6 : .35;
      if (!wo) notes.push('pioggia: nessun capospalla impermeabile, porta un ombrello');
      const sh = items.find(i => i._e.slot === 'shoes');
      if (sh && sh._e.water) weather = Math.min(1, weather + .1);
    }
    if (wx.windy && items.some(i => i._e.wind)) weather = Math.min(1, weather + .15);
    if (wx.hot && hasOuter) weather -= .3;
    if (wx.swing >= 7 && hasOuter) weather = Math.min(1, weather + .1);
    return { thermal, weather: clamp(weather, 0, 1), total, notes };
  }
  function scoreSet(items, ctx, rec) {
    const det = ctx.det;
    const f = formalityFit(items, det), c = colorHarmony(items), co = coherence(items), p = personalFit(items, ctx), tw = thermalAndWeather(items, ctx);
    let s = 100 * (.30 * f + .22 * c + .10 * co + .10 * p + .18 * tw.thermal + .10 * tw.weather);
    if (['formal', 'cocktail', 'business_casual'].includes(det.id) && items.some(i => i._e.slot === 'outer' && i.formality >= 3)) s += 4;
    if (det.id !== 'sport' && items.some(i => i._e.sporty)) s -= 12; // capi sportivi ammessi nel casual, ma mai in testa
    let rp = 0;
    if (rec && rec.size) { const core = items.filter(i => CORE.includes(i._e.slot)); rp = Math.min(26, 20 * core.reduce((a, i) => a + (rec.get(String(i.id)) || 0), 0) / Math.max(1, core.length)); }
    return { score: clamp(s - rp, 0, 100), parts: { formalita: f, colori: c, coerenza: co, personale: p, termico: tw.thermal, meteo: tw.weather }, total: tw.total, notes: tw.notes, rotation: rp };
  }

  /* ---------------------------------------------------------------- generazione */
  function buildPools(wardrobe, ctx, relaxed) {
    const pools = { top: [], knit: [], bottom: [], outer: [], full: [], shoes: [], hat: [], acc: [] };
    const reasons = [];
    wardrobe.forEach(it => {
      const why = blocked(it, ctx, relaxed);
      if (why) { reasons.push({ id: it.id, name: it.sub_category, why }); return; }
      if (pools[it._e.slot]) pools[it._e.slot].push(it);
    });
    return { pools: prune(pools, ctx), reasons };
  }
  // Tiene i capi migliori per categoria: l'enumerazione resta veloce anche con guardaroba grandi (telefono)
  function prune(pools, ctx) {
    const rec = recencyMap(loadLog());
    const solo = i => formalityFit([i], ctx.det) * .5 + (ctx.season && ['top', 'knit', 'outer', 'full'].includes(i._e.slot) ? cfit(i, ctx) * .25 : .15) + (Number(i.body_suitability_score) || 6) / 10 * .15 - Math.min(.3, (rec.get(String(i.id)) || 0) * .2);
    const lim = { top: 8, knit: 6, bottom: 8, outer: 6, full: 6, shoes: 6, hat: 4, acc: 6 };
    Object.keys(pools).forEach(k => { if (pools[k].length > lim[k]) pools[k] = pools[k].slice().sort((a, b) => solo(b) - solo(a)).slice(0, lim[k]); });
    return pools;
  }
  function enumerate(pools, ctx, rec) {
    const out = [];
    const upper = [];
    pools.top.forEach(t => upper.push([t]));
    pools.knit.forEach(k => upper.push([k]));
    pools.top.forEach(t => pools.knit.forEach(k => upper.push([t, k])));
    const outers = [null].concat(pools.outer.slice(0, 6));
    const push = parts => { const items = parts.filter(Boolean); out.push({ items, sc: scoreSet(items, ctx, rec) }); };
    if (pools.shoes.length) {
      for (const sh of pools.shoes) {
        for (const o of outers) {
          for (const u of upper) for (const b of pools.bottom) push([...u, b, o, sh]);
          for (const fu of pools.full) push([fu, o, sh]);
        }
      }
    }
    return out;
  }
  function addExtras(items, pools, ctx) {
    const out = items.slice(); const wx = ctx.wx, det = ctx.det;
    const formalCode = det.floor >= 4;
    if (pools.hat.length && !formalCode && ((wx.feels != null && wx.feels < 6) || det.id === 'sport')) {
      const h = pools.hat.slice().sort((a, b) => (b.warmth_level - a.warmth_level))[0]; if (h && (wx.feels == null || h.warmth_level >= 3 || det.id === 'sport')) out.push(h);
    }
    if (wx.feels != null && wx.feels <= 8) {
      pools.acc.filter(a => /sciarpa|guant|scaldacollo/.test(norm(a.sub_category))).slice(0, 2).forEach(a => out.push(a));
    }
    return out;
  }
  const overlap = (a, b) => { const ids = new Set(a.map(i => String(i.id))); return b.filter(i => ids.has(String(i.id))).length / Math.max(a.length, b.length); };
  function pick(cands, n, ctx, relaxed) {
    const sorted = cands.slice().sort((a, b) => b.sc.score - a.sc.score).slice(0, 400);
    const valid = [];
    for (const c of sorted) {
      const rep = validate(c.items, ctx, relaxed);
      if (relaxed || !rep.hard.length) { valid.push(Object.assign({}, c, { rep })); if (valid.length >= 60) break; }
    }
    const chosen = [];
    while (chosen.length < n && valid.length) {
      let bi = 0, bv = -1e9;
      valid.forEach((x, i) => {
        const pen = chosen.length ? 16 * Math.max(...chosen.map(ch => overlap(ch.items, x.items))) : 0;
        const v = x.sc.score - pen;
        if (v > bv) { bv = v; bi = i; }
      });
      chosen.push(valid.splice(bi, 1)[0]);
    }
    return chosen;
  }

  /* ---------------------------------------------------------------- validazione */
  function validate(items, ctx, relaxed) {
    const hard = [], soft = [];
    const list = (items || []).filter(Boolean);
    const det = ctx.det, wx = ctx.wx;
    const by = s => list.filter(i => i._e.slot === s);
    if (!by('shoes').length) hard.push('Mancano le scarpe.');
    if (by('shoes').length > 1) hard.push('Più di un paio di scarpe.');
    if (by('bottom').length > 1) hard.push('Più di un pantalone/gonna.');
    if (!by('full').length && !by('top').length && !by('knit').length) hard.push('Manca la parte superiore.');
    if (!by('full').length && !by('bottom').length) hard.push('Manca la parte inferiore.');
    if (by('full').length && (by('bottom').length || by('top').length)) hard.push('Un capo intero non va abbinato a top o bottom.');
    if (!relaxed) list.forEach(it => { const why = blocked(it, ctx, false); if (why && !it._e.excluded) hard.push(it.sub_category + ': ' + why + '.'); else if (it._e.excluded) hard.push(it.sub_category + ': ' + (it._e.excluded === 'gender' ? 'incoerente con il profilo' : 'non classificato') + '.'); });
    try {
      const r = D().check(list.map(i => i), det);
      (r.issues || []).forEach(i => (i.level === 'hard' ? (relaxed ? soft : hard) : soft).push(i.text));
    } catch (e) { /* check opzionale */ }
    if (wx.feels != null) { const tw = thermalAndWeather(list, ctx); tw.notes.forEach(n => soft.push(n.charAt(0).toUpperCase() + n.slice(1) + '.')); }
    return { hard: [...new Set(hard)], soft: [...new Set(soft)] };
  }

  /* ---------------------------------------------------------------- lacune */
  function gapReport(wardrobe, ctx, best) {
    const out = { gaps: [], optional: [], text: [] };
    const sh = SH();
    try {
      if (sh && sh.analyze) {
        const an = sh.analyze(ctx.det, { level: ctx.wx.feels != null ? D().thermalForTemp(ctx.wx.feels) : null, wardrobe });
        if (!an.skipped) { out.gaps.push(...an.gaps); out.optional.push(...an.optional); }
      }
    } catch (e) { /* modulo acquisti non disponibile */ }
    if (ctx.wx.feels != null && ctx.wx.feels <= 10 && sh && sh.buildMissing) {
      const tw = best ? thermalAndWeather(best.items, ctx) : null;
      const under = !best || (tw && totalClo(best.items) < targetClo(ctx.wx.feels) - .4);
      if (under && !out.gaps.concat(out.optional).some(g => /Cappotto|Piumino|Trench|Parka/.test(g.sub_category))) {
        try { const mi = sh.buildMissing('outerWarm', { id: 'outer', label: 'Capospalla caldo', priority: 1, why: 'a ' + Math.round(ctx.wx.feels) + '°C i capi che hai non bastano a coprirti' }, { det: ctx.det, per: ctx.gender, season: ctx.season, level: D().thermalForTemp(ctx.wx.feels) }); out.gaps.push(mi); } catch (e) {}
      }
    }
    if (ctx.wx.rain && sh && sh.buildMissing && !wardrobe.some(i => i._e && i._e.slot === 'outer' && i._e.water && !i._e.excluded)) {
      try { const mi = sh.buildMissing('rainOuter', { id: 'rain', label: 'Capospalla impermeabile', priority: 2, why: 'con la pioggia nessun tuo capospalla ti ripara' }, { det: ctx.det, per: ctx.gender, season: ctx.season, level: null }); out.optional.push(mi); } catch (e) {}
    }
    out.text = out.gaps.map(g => g.sub_category);
    return out;
  }

  /* ---------------------------------------------------------------- API: generate */
  function describe(items, sc, ctx) {
    const det = ctx.det, bits = [];
    const fs = items.filter(i => !['acc', 'hat'].includes(i._e.slot)).map(i => i.formality);
    bits.push('Formalità ' + Math.min(...fs) + (Math.max(...fs) !== Math.min(...fs) ? '–' + Math.max(...fs) : '') + '/5 per «' + det.label + '» (richiesto ' + det.floor + (det.ceiling > det.floor ? '–' + det.ceiling : '') + ')');
    const cols = items.filter(i => i._e.color && !['acc', 'hat'].includes(i._e.slot)).map(i => i._e.color.family);
    if (cols.length > 1) bits.push('colori ' + [...new Set(cols)].join(' + ') + (sc.parts.colori >= .85 ? ' armonici' : sc.parts.colori >= .65 ? ' accettabili' : ' da verificare'));
    if (ctx.wx.feels != null) bits.push(Math.round(ctx.wx.feels) + '°C percepiti: '+(Math.abs(sc.total-targetClo(ctx.wx.feels))<=.35?'calore giusto':sc.total<targetClo(ctx.wx.feels)?'un po\' leggero':'un po\' caldo'));
    return bits.join(' · ') + '.';
  }
  function generate(opts) {
    opts = opts || {};
    const profile = opts.profile || (root.state && root.state.profile) || {};
    const ctx = makeCtx(Object.assign({}, opts, { profile }));
    const wardrobe = opts.effective ? opts.wardrobe : effectiveWardrobe(opts.wardrobe, profile);
    const rec = recencyMap(opts.log || loadLog());
    let { pools, reasons } = buildPools(wardrobe, ctx, false);
    let cands = enumerate(pools, ctx, rec);
    let compromise = false, chosen = [];
    if (cands.length) chosen = pick(cands, opts.n || 3, ctx, false);
    if (!chosen.length) {
      const rb = buildPools(wardrobe, ctx, true); pools = rb.pools; reasons = reasons.concat(rb.reasons);
      cands = enumerate(rb.pools, ctx, rec);
      chosen = cands.length ? pick(cands, 1, ctx, true) : [];
      compromise = chosen.length > 0;
    }
    const outfits = chosen.map((c, i) => {
      const items = addExtras(c.items, pools, ctx).sort((a, b) => CORE.concat(['hat', 'acc']).indexOf(a._e.slot) - CORE.concat(['hat', 'acc']).indexOf(b._e.slot));
      const rep = c.rep || validate(items, ctx, compromise);
      let warnings = rep.soft.slice();
      if (compromise) {
        const low = items.filter(x => !['acc', 'hat'].includes(x._e.slot) && x.formality < ctx.det.floor).map(x => x.sub_category);
        warnings = warnings.filter(w => !/troppo informale/.test(w));
        if (low.length) warnings.unshift('Sotto la formalità richiesta (' + ctx.det.floor + '/5): ' + low.join(', ') + '.');
        warnings.unshift('Soluzione di ripiego: nel tuo armadio non ci sono capi pienamente adatti a «' + ctx.det.label + '».');
      }
      return {
        title: compromise ? 'Ripiego' : (i === 0 ? 'Proposta migliore' : 'Alternativa ' + i),
        item_ids: items.map(x => x.id), rationale: describe(items, c.sc, ctx),
        layering_and_shift_note: warnings.join(' '), score: Math.round(c.sc.score * 10) / 10,
        source: 'Motore Stylista (vincoli rigidi + colori + clo)', compromise, warnings, parts: c.sc.parts
      };
    });
    const best = chosen[0] || null;
    const gaps = gapReport(wardrobe, ctx, best);
    const fixes = wardrobe.filter(i => i._e.fixes.length).map(i => ({ id: i.id, name: i.sub_category, color: i.primary_color, fixes: i._e.fixes }));
    const excluded = wardrobe.filter(i => i._e.excluded && i._e.excluded !== 'skip').map(i => ({ id: i.id, name: i.sub_category, why: i._e.excluded }));
    const diag = [];
    if (norm(profile.summary).match(/\buomo\b/) && genderOf(profile) === 'donna') diag.push('Il profilo ha genere «donna» ma la descrizione dalla foto parla di un uomo: controlla il Profilo (cambia i requisiti dei codici di abbigliamento).');
    if (!outfits.length) diag.push('Nessun outfit possibile con i capi disponibili per «' + ctx.det.label + '».');
    return { outfits, gaps, fixes, excluded, diagnostics: diag, ctx: { det: ctx.det.id, label: ctx.det.label, feels: ctx.wx.feels, rain: ctx.wx.rain }, compromise, blockedReasons: reasons };
  }

  /* ---------------------------------------------------------------- API: vet (valida e ripara outfit esterni) */
  function bestReplacement(items, bad, pools, ctx, rec) {
    const slot = bad._e.slot;
    const rest = items.filter(i => i !== bad);
    const cand = (pools[slot] || []).filter(c => !items.some(i => String(i.id) === String(c.id)));
    let best = null;
    cand.forEach(c => { const v = scoreSet(rest.concat(c), ctx, rec).score; if (!best || v > best.v) best = { v, c }; });
    return best && best.c;
  }
  function repairItems(items, ctx, wardrobe, rec) {
    let cur = items.slice();
    const { pools } = buildPools(wardrobe, ctx, false);
    const notes = [];
    for (let pass = 0; pass < 4; pass++) {
      const rep = validate(cur, ctx, false);
      if (!rep.hard.length) return { items: cur, notes, ok: true, rep };
      let changed = false;
      const offenders = cur.filter(it => blocked(it, ctx, false) || rep.hard.some(h => h.indexOf(it.sub_category) === 0));
      for (const bad of offenders) {
        const repl = bestReplacement(cur, bad, pools, ctx, rec);
        if (repl) { cur = cur.map(i => (i === bad ? repl : i)); notes.push('«' + bad.sub_category + '» sostituito con «' + repl.sub_category + '»'); changed = true; }
        else if (['outer', 'hat', 'acc', 'knit', 'full'].includes(bad._e.slot)) { cur = cur.filter(i => i !== bad); notes.push('«' + bad.sub_category + '» rimosso (non adatto)'); changed = true; }
      }
      const has = s => cur.some(i => i._e.slot === s);
      if (!has('shoes') && pools.shoes.length) { const s = bestReplacement(cur.concat([{ _e: { slot: 'shoes' } }]), { _e: { slot: 'shoes' } }, pools, ctx, rec); if (s) { cur.push(s); notes.push('aggiunte le scarpe «' + s.sub_category + '»'); changed = true; } }
      if (!has('full') && !has('bottom') && pools.bottom.length) { const b = bestReplacement(cur.concat([{ _e: { slot: 'bottom' } }]), { _e: { slot: 'bottom' } }, pools, ctx, rec); if (b) { cur.push(b); notes.push('aggiunto «' + b.sub_category + '»'); changed = true; } }
      if (!has('full') && !has('top') && !has('knit') && pools.top.length) { const t = bestReplacement(cur.concat([{ _e: { slot: 'top' } }]), { _e: { slot: 'top' } }, pools, ctx, rec); if (t) { cur.push(t); notes.push('aggiunto «' + t.sub_category + '»'); changed = true; } }
      if (!changed) break;
    }
    const rep = validate(cur, ctx, false);
    return { items: cur, notes, ok: !rep.hard.length, rep };
  }
  /* outfits: [{item_ids,...}] di qualunque origine; ritorna {outfits, dropped, repaired} */
  function vet(outfits, opts) {
    opts = opts || {};
    const profile = opts.profile || (root.state && root.state.profile) || {};
    const ctx = makeCtx(Object.assign({}, opts, { profile }));
    const wardrobe = effectiveWardrobe(opts.wardrobe, profile);
    const byId = new Map(wardrobe.map(i => [String(i.id), i]));
    const rec = recencyMap(opts.log || loadLog());
    const out = [], dropped = [];
    (outfits || []).forEach(o => {
      const items = (o.item_ids || []).map(id => byId.get(String(id))).filter(Boolean);
      if (!items.length) { dropped.push({ title: o.title, why: 'nessun capo valido' }); return; }
      const r = repairItems(items, ctx, wardrobe, rec);
      if (!r.ok) { dropped.push({ title: o.title, why: r.rep.hard.join(' ') }); return; }
      const copy = Object.assign({}, o, { item_ids: r.items.map(i => i.id) });
      if (r.notes.length) { copy.repaired = r.notes; copy.layering_and_shift_note = ('Corretto automaticamente: ' + r.notes.join('; ') + '. ' + (o.layering_and_shift_note || '')).trim(); }
      const soft = r.rep.soft.filter(s => (copy.layering_and_shift_note || '').indexOf(s) < 0);
      if (soft.length) copy.layering_and_shift_note = ((copy.layering_and_shift_note || '') + ' ' + soft.join(' ')).trim();
      out.push(copy);
    });
    return { outfits: out, dropped, ctx: { det: ctx.det.id, label: ctx.det.label } };
  }
  function logShown(outfits) {
    try {
      const log = loadLog();
      (outfits || []).slice(0, 2).forEach(o => log.push({ t: Date.now(), ids: (o.item_ids || []).map(String) }));
      root.localStorage.setItem(LOG_KEY, JSON.stringify(log.slice(-12)));
    } catch (e) { /* storage non disponibile */ }
  }

  root.StylistaOutfitEngine = { generate, vet, effectiveWardrobe, canon, validate, logShown, detFor, targetClo, totalClo, pairHarmony, colorInfo, genderOf, makeCtx, blocked, _internal: { scoreSet, buildPools, loadLog } };
})();
