/* Stylista · Suggerimento Acquisti (consulente antispreco prima, personal shopper poi)
   Specifica: "Modulo Suggerimento Acquisti".
   Principi: modalità «Solo il mio armadio» sempre predefinita · l'acquisto è l'extrema ratio, solo per una reale lacuna
   rispetto al codice di abbigliamento · nessun link o prodotto: solo specifiche di ricerca · filtro anti-doppi · lista «Da comprare». */
(function () {
  'use strict';
  const S = window.StylistaStandards, D = window.StylistaDressCode;
  const norm = S.norm;
  const LS_KEY = 'stylista_wishlist_v1';
  const MODE_KEY = 'stylista_shopping_mode'; // l'interruttore ora viene ricordato tra le sessioni
  const st = () => (typeof state !== 'undefined' ? state : { wardrobe: [], profile: null });
  const persona = () => (document.body.dataset.persona || (st().profile && st().profile.gender) || 'uomo') === 'donna' ? 'donna' : 'uomo';
  let on = false; // «Solo il mio armadio» è l'impostazione predefinita e non viene ricordata: si attiva solo su richiesta

  /* ---------- Fasce cromatiche (per il filtro anti-doppi) ---------- */
  const FAMILIES = [
    ['nero', /nero|ebano|carbone/], ['grigio scuro', /antracite|grigio scuro|piombo/], ['grigio', /grigio|perla|tortora freddo|argento|gray|grey/],
    ['bianco', /bianco|latte|gesso|panna|avorio|crema|ecru|ivory/], ['beige', /beige|sabbia|cammello|camel|nocciola|tortora/], ['marrone', /marrone|moro|cioccolato|cognac|tabacco|caffe/],
    ['blu scuro', /navy|notte|blu scuro|marine|petrolio|ottanio/], ['azzurro', /azzurro|celeste|avio|polvere|sky/], ['blu', /blu|cobalto|royal|elettrico|denim|jeans/],
    ['verde', /verde|oliva|kaki|khaki|bosco|salvia|smeraldo|menta/], ['rosso', /rosso|bordeaux|borgogna|ciliegia|amaranto|granata|vino/], ['rosa', /rosa|cipria|fucsia|magenta|corallo|pesca|salmone/],
    ['giallo', /giallo|senape|ocra|arancio|terracotta|ruggine|mostarda/], ['viola', /viola|lavanda|lilla|prugna|malva/]
  ];
  function colorFamily(name) {
    const t = norm(name);
    if (!t) return '';
    for (const [k, re] of FAMILIES) if (re.test(t)) return k;
    return '';
  }

  /* ---------- Capi che valgono per ciascun ruolo ---------- */
  const N = it => norm(it.sub_category), F = it => Number(it.formality) || 3, C = it => it.category;
  const fam = it => { const l = S.match(it.sub_category); return l ? l.family : ''; };
  const M = {
    smoking:      { leaf: 'Smoking / tight', test: it => /smoking|tight|frac/.test(N(it)) },
    eveningDress: { leaf: 'Abito da sera', test: it => /abito da sera/.test(N(it)) },
    suit:         { leaf: 'Abito completo (2 o 3 pezzi)', test: it => C(it) === 'full_body' && /abito completo|tailleur|completo/.test(N(it)) },
    spezzato:     { leaf: 'Abito spezzato', test: it => /spezzato/.test(N(it)) },
    blazer:       { leaf: 'Blazer (strutturato o destrutturato)', test: it => C(it) === 'outerwear' && /blazer|giacca/.test(N(it)) },
    dressPants:   { leaf: 'Pantalone sartoriale / elegante (con o senza pinces)', test: it => C(it) === 'bottom' && /sartoriale|elegante/.test(N(it)) },
    chino:        { leaf: 'Chino', test: it => C(it) === 'bottom' && /chino/.test(N(it)) },
    skirtMidi:    { leaf: 'Gonna midi', test: it => C(it) === 'bottom' && /gonna (midi|lunga)|plissettata/.test(N(it)) },
    tubino:       { leaf: 'Tubino', test: it => /tubino/.test(N(it)) && C(it) === 'full_body' },
    jumpsuit:     { leaf: 'Tuta intera (jumpsuit)', test: it => /jumpsuit|tuta intera/.test(N(it)) },
    shirtFormal:  { leaf: 'Camicia classica formale (popeline, twill)', test: it => C(it) === 'top' && F(it) >= 4 && /camicia|camicetta|blusa/.test(N(it)) },
    shirtBiz:     { leaf: 'Camicia Oxford (button-down)', test: it => C(it) === 'top' && F(it) >= 3 && /camicia|blusa|camicetta|polo|maglione|dolcevita|lupetto|cardigan|oxford/.test(N(it)) },
    topBasic:     { leaf: 'Polo a manica corta o lunga', test: it => C(it) === 'top' },
    bottomSmart:  { leaf: 'Chino', test: it => C(it) === 'bottom' },
    shoesOxford:  { leaf: 'Stringate (Oxford, Derby)', test: it => C(it) === 'shoes' && /stringate|monk|fibbi|oxford|derby/.test(N(it)) },
    shoesFormal:  { leaf: 'Mocassini (Loafers, driving shoes)', test: it => C(it) === 'shoes' && (fam(it) === 'Smart e Formali' || /chelsea/.test(N(it))) },
    shoesHeels:   { leaf: 'Décolleté', test: it => C(it) === 'shoes' && /decollete|slingback/.test(N(it)) },
    shoesBiz:     { leaf: 'Mocassini (Loafers, driving shoes)', test: it => C(it) === 'shoes' && F(it) >= 3 && (fam(it) === 'Smart e Formali' || /chelsea|chukka|polacchin/.test(N(it))) },
    shoesSmart:   { leaf: 'Mocassini (Loafers, driving shoes)', test: it => C(it) === 'shoes' },
    tie:          { leaf: 'Cravatta', test: it => /cravatta/.test(N(it)) },
    bowtie:       { leaf: 'Papillon', test: it => /papillon/.test(N(it)) },
    rainOuter:    { leaf: 'Impermeabile (mackintosh)', test: it => C(it) === 'outerwear' && /impermeabile|mackintosh|cerata|k way|antipioggia|trench/.test(N(it)) },
    outerWarm:    { leaf: 'Cappotto monopetto o doppiopetto', test: (it, ctx) => C(it) === 'outerwear' && (Number(it.warmth_level) || 3) >= Math.max(1, (ctx.level || 4) - 1) }
  };

  /* ---------- Requisiti per codice (dalla Guida ai Codici di Abbigliamento) ---------- */
  // priority 1 = indispensabile · 2 = consigliato · 3 = dettaglio. alts = alternative valide (ogni alternativa = capi diversi, tutti necessari)
  function requirements(det, per, ctx) {
    const R = [], r = (id, label, priority, alts, why) => R.push({ id, label, priority, alts, why });
    const id = det.id, men = per === 'uomo';
    if (id === 'white_tie') {
      if (men) {
        r('base', 'Frac', 1, [['smoking']], 'frac nero con code e gilet bianco in piqué');
        r('shirt', 'Camicia bianca da sera', 1, [['shirtFormal']], 'camicia bianca con collo diplomatico e polsini doppi con gemelli');
        r('shoes', 'Scarpe da gran sera', 1, [['shoesOxford']], 'stringate in vernice nera');
        r('bow', 'Papillon bianco', 3, [['bowtie']], 'papillon bianco in piqué annodato a mano');
      } else {
        r('base', 'Abito lungo da gran sera', 1, [['eveningDress']], 'abito lungo fino a terra in tessuti preziosi (seta, raso, velluto, organza)');
        r('shoes', 'Scarpe da sera', 1, [['shoesHeels']], 'tacco alto elegante');
      }
    } else if (id === 'black_tie') {
      if (men) {
        r('base', 'Smoking', 1, det.flags.optional ? [['smoking'], ['suit']] : [['smoking']], 'smoking nero o blu notte con revers a lancia o sciallati');
        r('shirt', 'Camicia da smoking', 1, [['shirtFormal']], 'camicia bianca con sparato plissettato o in piqué');
        r('shoes', 'Scarpe da gran sera', 1, [['shoesOxford']], 'calzature in vernice nera o vitello lucidato a specchio');
        r('bow', 'Papillon nero', 3, [['bowtie']], 'papillon nero in seta');
      } else {
        r('base', 'Abito lungo o da sera', 1, [['eveningDress'], ['smoking']], 'abito lungo o da sera molto raffinato, oppure smoking femminile sartoriale');
        r('shoes', 'Scarpe da sera', 1, [['shoesHeels']], 'tacchi alti o sandali gioiello da sera');
      }
    } else if (id === 'formal') {
      if (men) {
        r('base', 'Abito intero', 1, [['suit'], ['blazer', 'dressPants']], 'abito intero blu scuro o grigio antracite in lana pettinata');
        r('shirt', 'Camicia bianca o azzurra', 1, [['shirtFormal']], 'camicia bianca o azzurra con polsini');
        r('shoes', 'Stringate', 1, [['shoesOxford']], 'stringate Oxford o Derby nere o testa di moro');
        r('tie', 'Cravatta', 3, [['tie']], 'cravatta in seta sobria');
      } else {
        r('base', 'Tailleur o abito', 1, [['suit'], ['tubino'], ['blazer', 'dressPants'], ['blazer', 'skirtMidi']], 'tailleur pantalone o con gonna al ginocchio, oppure abito a tubino o svasato con giacca');
        r('shoes', 'Décolleté', 1, [['shoesHeels'], ['shoesFormal']], 'décolleté chiuse con tacco medio (4–7 cm)');
      }
    } else if (id === 'cocktail') {
      if (men) {
        r('base', 'Abito sartoriale', 1, [['suit'], ['spezzato'], ['blazer', 'dressPants'], ['blazer', 'chino']], 'abito sartoriale blu, grigio medio o nei toni stagionali');
        r('shirt', 'Camicia', 1, [['shirtFormal']], 'camicia con cravatta leggera o primo bottone slacciato');
        r('shoes', 'Derby o mocassini', 1, [['shoesFormal'], ['shoesOxford']], 'Derby o mocassini in pelle liscia o scamosciata');
      } else {
        r('base', 'Abito cocktail', 1, [['tubino'], ['jumpsuit'], ['eveningDress'], ['suit'], ['blazer', 'dressPants']], 'abito al ginocchio o midi di taglio ricercato, jumpsuit o completo giacca-pantalone fluido');
        r('shoes', 'Scarpe eleganti', 1, [['shoesHeels'], ['shoesFormal']], 'sandali con tacco, slingback o décolleté');
      }
    } else if (id === 'business_casual') {
      if (men) {
        r('top', 'Camicia', 1, [['shirtBiz']], 'camicia Oxford, popeline o twill');
        r('bottom', 'Pantaloni', 1, [['dressPants'], ['chino']], 'pantaloni sartoriali o chino ben stirati (niente denim)');
        r('shoes', 'Scarpe', 1, [['shoesBiz']], 'Derby, mocassini o Chelsea in pelle');
      } else {
        r('base', 'Blusa e pantaloni o gonna', 1, [['shirtBiz', 'dressPants'], ['shirtBiz', 'skirtMidi'], ['tubino'], ['suit']], 'blusa o camicia con pantaloni a sigaretta/palazzo o gonna midi');
        r('shoes', 'Scarpe', 1, [['shoesBiz']], 'mocassini, ballerine a punta, slingback o décolleté con tacco basso');
      }
      r('blazer', 'Blazer', 2, [['blazer'], ['suit']], 'blazer sartoriale o giacca in lana, flanella o cotone strutturato');
    } else if (id === 'smart_casual') {
      r('top', 'Parte superiore', 1, [['topBasic']], men ? 'polo in maglia fine, camicia button-down o t-shirt pesante' : 'top in maglia, camicia in lino o blusa morbida');
      r('bottom', 'Parte inferiore', 1, [['bottomSmart'], ['skirtMidi'], ['tubino'], ['jumpsuit']], men ? 'chino, velluto a coste o jeans scuri senza strappi' : 'jeans puliti, pantaloni fluidi o gonna midi');
      r('shoes', 'Scarpe', 1, [['shoesSmart']], 'mocassini, polacchine o sneaker minimaliste in pelle');
    }
    // Freddo: capospalla adatto (consigliato, mai indispensabile)
    if (ctx.level && ctx.level >= 4 && !['casual', 'sport'].includes(id)) r('outer', 'Capospalla caldo', 2, [['outerWarm']], 'livello termico ' + ctx.level + '/5: serve un capospalla adeguato');
    return R;
  }

  /* ---------- Colori, materiali, termini di ricerca ---------- */
  const SEASON = {
    neutral: { inverno: 'blu notte', estate: 'grigio antracite chiaro', autunno: 'blu petrolio', primavera: 'blu navy luminoso' },
    white: { inverno: 'bianco ottico', estate: 'bianco latte', autunno: 'bianco panna', primavera: 'avorio' },
    accent: { inverno: 'borgogna', estate: 'azzurro polvere', autunno: 'verde bosco', primavera: 'blu navy luminoso' },
    dress: { inverno: 'rosso ciliegia', estate: 'blu avio', autunno: 'verde bosco', primavera: 'turchese' },
    cocktail: { inverno: 'rosso ciliegia', estate: 'rosa cipria', autunno: 'terracotta', primavera: 'corallo' },
    shoe: { inverno: 'nero', estate: 'nero', autunno: 'testa di moro', primavera: 'testa di moro' }
  };
  const pick = (map, ctx, dflt) => (ctx.season && map[ctx.season]) || dflt;
  const light = ctx => ctx.level && ctx.level <= 2;
  const SUGG = {
    smoking:      { term: ctx => ctx.det.id === 'white_tie' ? 'Frac' : 'Smoking revers a lancia', color: ctx => ctx.det.id === 'white_tie' || ctx.season === 'inverno' || !ctx.season ? 'nero' : 'blu notte', material: () => 'lana pettinata' },
    eveningDress: { term: () => 'Abito lungo da sera', color: ctx => pick(SEASON.dress, ctx, 'nero'), material: ctx => ctx.det.id === 'white_tie' ? 'seta o raso' : (light(ctx) ? 'chiffon' : 'crêpe o velluto') },
    suit:         { term: ctx => ctx.per === 'donna' ? 'Tailleur pantalone' : 'Abito completo monopetto', color: ctx => pick(SEASON.neutral, ctx, 'blu navy'), material: ctx => light(ctx) ? 'lino e lana leggera' : 'lana pettinata' },
    spezzato:     { term: () => 'Abito spezzato giacca e pantalone', color: ctx => pick(SEASON.neutral, ctx, 'blu navy'), material: ctx => light(ctx) ? 'lino e lana' : 'lana' },
    blazer:       { term: ctx => ctx.per === 'donna' ? 'Blazer sartoriale' : 'Blazer monopetto', color: ctx => pick(SEASON.neutral, ctx, 'blu navy'), material: ctx => light(ctx) ? 'lino' : 'lana' },
    dressPants:   { term: ctx => ctx.per === 'donna' ? 'Pantaloni a sigaretta' : 'Pantaloni sartoriali', color: () => 'grigio antracite', material: ctx => light(ctx) ? 'lana fresca' : 'lana' },
    chino:        { term: () => 'Pantaloni chino', color: ctx => pick({ inverno: 'grigio antracite', estate: 'grigio perla', autunno: 'beige caldo', primavera: 'beige caldo' }, ctx, 'beige'), material: () => 'cotone' },
    skirtMidi:    { term: () => 'Gonna midi', color: ctx => pick(SEASON.neutral, ctx, 'blu navy'), material: () => 'crêpe' },
    tubino:       { term: ctx => ctx.det.id === 'cocktail' ? 'Abito cocktail al ginocchio' : 'Abito tubino', color: ctx => ctx.det.id === 'cocktail' ? pick(SEASON.cocktail, ctx, 'blu notte') : pick(SEASON.neutral, ctx, 'blu navy'), material: () => 'crêpe' },
    jumpsuit:     { term: () => 'Jumpsuit elegante', color: ctx => pick(SEASON.cocktail, ctx, 'nero'), material: () => 'crêpe di seta' },
    shirtFormal:  { term: ctx => ctx.per === 'donna' ? 'Camicetta in seta' : (ctx.det.id === 'white_tie' ? 'Camicia collo diplomatico' : 'Camicia classica polsini doppi'), color: ctx => pick(SEASON.white, ctx, 'bianco'), material: () => 'popeline di cotone' },
    shirtBiz:     { term: ctx => ctx.per === 'donna' ? 'Blusa' : 'Camicia Oxford button-down', color: ctx => pick(SEASON.white, ctx, 'bianco'), material: () => 'cotone Oxford' },
    topBasic:     { term: ctx => ctx.per === 'donna' ? 'Top in maglia' : 'Polo in maglia fine', color: ctx => pick(SEASON.neutral, ctx, 'blu navy'), material: () => 'cotone' },
    bottomSmart:  { term: () => 'Pantaloni chino', color: () => 'beige', material: () => 'cotone' },
    shoesOxford:  { term: ctx => ['white_tie', 'black_tie'].includes(ctx.det.id) ? 'Scarpe stringate vernice' : 'Scarpe stringate Oxford', color: ctx => ['white_tie', 'black_tie'].includes(ctx.det.id) ? 'nero' : pick(SEASON.shoe, ctx, 'nero'), material: ctx => ['white_tie', 'black_tie'].includes(ctx.det.id) ? 'vernice' : 'pelle liscia' },
    shoesFormal:  { term: ctx => ctx.per === 'donna' ? 'Scarpe décolleté' : 'Mocassini in pelle', color: ctx => pick(SEASON.shoe, ctx, 'nero'), material: () => 'pelle' },
    shoesHeels:   { term: () => 'Décolleté tacco', color: ctx => pick(SEASON.shoe, ctx, 'nero'), material: () => 'pelle' },
    shoesBiz:     { term: ctx => ctx.per === 'donna' ? 'Mocassini' : 'Derby in pelle', color: ctx => pick(SEASON.shoe, ctx, 'testa di moro'), material: () => 'pelle' },
    shoesSmart:   { term: () => 'Mocassini scamosciati', color: () => 'testa di moro', material: () => 'camoscio' },
    tie:          { term: () => 'Cravatta', color: ctx => pick(SEASON.accent, ctx, 'blu notte'), material: () => 'seta' },
    bowtie:       { term: ctx => ctx.det.id === 'white_tie' ? 'Papillon bianco' : 'Papillon', color: ctx => ctx.det.id === 'white_tie' ? 'bianco' : 'nero', material: ctx => ctx.det.id === 'white_tie' ? 'piqué di cotone' : 'seta' },
    rainOuter:    { term: () => 'Impermeabile', color: ctx => pick(SEASON.neutral, ctx, 'blu navy'), material: () => 'tessuto tecnico impermeabile' },
    outerWarm:    { term: ctx => (ctx.level >= 5 ? 'Piumino' : (['white_tie', 'black_tie', 'formal', 'cocktail'].includes(ctx.det.id) ? 'Cappotto monopetto' : 'Trench imbottito')), color: ctx => pick(SEASON.neutral, ctx, 'blu navy'), material: ctx => ctx.level >= 5 ? 'imbottitura leggera' : 'lana' }
  };

  function buildMissing(matcherId, req, ctx) {
    const leafInfo = S.leafByLabel(M[matcherId].leaf);
    const g = SUGG[matcherId];
    const color = g.color(ctx), material = g.material(ctx);
    const query = [g.term(ctx), color, material, ctx.per].filter(Boolean).join(' ').replace(/\s+/g, ' ').trim();
    const mac = S.macroOf(leafInfo.macro);
    return {
      category: mac.label, macro_category: leafInfo.macro, sub_category: leafInfo.label, sub_family: leafInfo.family,
      color, material,
      style_reason: ctx.det.label + ': serve ' + req.label.toLowerCase() + ' (' + req.why + '). Nel tuo armadio non c\u2019è nessun capo adatto.',
      search_query: query, slot: req.id, priority: req.priority, code: ctx.det.id
    };
  }

  /* ---------- Contesto e analisi delle lacune ---------- */
  const usable = it => !['wash', 'unavailable'].includes(it.availability);
  function makeCtx(det, opts) {
    opts = opts || {};
    const s = st();
    return { det, per: persona(), season: D.seasonOf(s.profile), level: opts.level != null ? opts.level : (window.__stylistaWeatherLevel || null) };
  }
  // Mappa dei chip dell'outfit del giorno sui codici della Guida
  const CHIP_CODE = { cerimonia: 'cerimonia', sera: 'cocktail', lavoro: 'business casual', giorno: 'smart casual', casuale: 'smart casual', casual: 'casual', sport: 'sport' };
  function detectFrom(text, chip) {
    const typed = String(text || '').trim();
    if (typed) { const d = D.detect(typed); if (d.known) return d; }
    if (chip && CHIP_CODE[chip]) return D.detect(CHIP_CODE[chip]);
    return D.detect(typed || 'smart casual');
  }
  function analyze(det, opts) {
    opts = opts || {};
    const ctx = makeCtx(det, opts);
    const owned = (opts.wardrobe || st().wardrobe || []).filter(it => usable(it) && !(it._e && it._e.excluded));
    const out = { det, per: ctx.per, season: ctx.season, gaps: [], optional: [], complete: true, skipped: false };
    if (['casual', 'sport'].includes(det.id)) { out.skipped = true; return out; } // mai acquisti per i codici informali
    const have = id => owned.some(it => D.itemFits(it, det) && M[id].test(it, ctx));
    requirements(det, ctx.per, ctx).forEach(req => {
      const scored = req.alts.map(alt => ({ alt, missing: alt.filter(id => !have(id)) })).sort((a, b) => a.missing.length - b.missing.length);
      if (!scored.length || scored[0].missing.length === 0) return;
      const mi = buildMissing(scored[0].missing[0], req, ctx);
      (req.priority === 1 ? out.gaps : out.optional).push(mi);
    });
    out.complete = out.gaps.length === 0;
    return out;
  }

  /* ---------- Anti-doppi ---------- */
  function resolveLeaf(mi) {
    return S.leafByLabel(mi.sub_category || '') || S.match(mi.sub_category || '') || S.match((mi.category || '') + ' ' + (mi.search_query || '')) || null;
  }
  // Esiste già un capo della stessa categoria (voce) e della stessa fascia cromatica?
  function findEquivalent(mi) {
    const leaf = resolveLeaf(mi);
    if (!leaf) return null;
    const wanted = colorFamily(mi.color);
    return (st().wardrobe || []).find(it => {
      const l = S.match(it.sub_category);
      if (!l || l.label !== leaf.label) return false;
      const cf = colorFamily(it.primary_color);
      return !wanted || !cf || cf === wanted;
    }) || null;
  }

  /* ---------- Normalizzazione di missing_item (anche se prodotto dall'AI) ---------- */
  const URL_RE = /\bhttps?:\/\/\S+|\bwww\.\S+/gi;
  const STORE_RE = /\b(zalando|amazon|vinted|ebay|zara|asos|shein|farfetch|ovs|h&m|decathlon|temu)\b/gi;
  const clean = (v, n) => String(v == null ? '' : v).replace(URL_RE, '').replace(STORE_RE, '').replace(/\s+/g, ' ').trim().slice(0, n || 120);
  function sanitize(raw) {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
    const mi = { category: clean(raw.category, 80), sub_category: clean(raw.sub_category, 90), color: clean(raw.color, 40), material: clean(raw.material, 50), style_reason: clean(raw.style_reason, 240), search_query: clean(raw.search_query, 120) };
    if (/[A-Za-z]{2,}\d{3,}|\b\d{6,}\b/.test(mi.search_query)) mi.search_query = ''; // niente codici articolo
    const leaf = resolveLeaf(mi);
    if (!leaf) return null;
    mi.sub_category = leaf.label; mi.sub_family = leaf.family; mi.macro_category = leaf.macro; mi.category = S.macroOf(leaf.macro).label;
    if (!mi.search_query) mi.search_query = [leaf.label.replace(/\s*\(.*?\)/g, ''), mi.color, mi.material, persona()].filter(Boolean).join(' ');
    return mi;
  }
  // Un missing_item dell'AI è ammesso solo se corrisponde a una lacuna verificata dall'app
  function acceptAi(mi, occasion) {
    if (!on || !mi) return { ok: false, reason: 'off' };
    const det = D.detect(occasion || '');
    const an = analyze(det);
    const hit = an.gaps.concat(an.optional).find(g => g.sub_category === mi.sub_category) || an.gaps.find(g => g.macro_category === mi.macro_category);
    if (!hit) return { ok: false, reason: 'nessuna lacuna verificata' };
    mi.slot = hit.slot; mi.priority = hit.priority; mi.code = det.id;
    return { ok: true };
  }

  /* ---------- Lista «Da comprare» ---------- */
  function loadWL() { try { const v = JSON.parse(localStorage.getItem(LS_KEY) || '[]'); return Array.isArray(v) ? v : []; } catch (e) { return []; } }
  function saveWL(list) { try { localStorage.setItem(LS_KEY, JSON.stringify(list)); } catch (e) { toast('Impossibile salvare la lista: spazio del browser pieno.'); } renderWishlist(); }
  const newId = () => 'w' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  function addWish(mi, meta) {
    const list = loadWL(), cf = colorFamily(mi.color);
    const dup = list.find(w => w.status === 'open' && w.sub_category === mi.sub_category && colorFamily(w.color) === cf);
    if (dup) return { entry: dup, duplicate: true };
    const entry = { id: newId(), createdAt: new Date().toISOString(), status: 'open', category: mi.category, macro_category: mi.macro_category, sub_family: mi.sub_family || '', sub_category: mi.sub_category, color: mi.color, material: mi.material, style_reason: mi.style_reason, search_query: mi.search_query, occasion: clean((meta && meta.occasion) || '', 80), code: (meta && meta.code) || mi.code || '' };
    list.unshift(entry); saveWL(list);
    return { entry, duplicate: false };
  }
  function setStatus(id, status) { const list = loadWL(); const w = list.find(x => x.id === id); if (!w) return; w.status = status; if (status === 'done') w.doneAt = new Date().toISOString(); else delete w.doneAt; saveWL(list); }
  function removeWish(id) { saveWL(loadWL().filter(w => w.id !== id)); }
  function importList(arr) {
    if (!Array.isArray(arr)) return 0;
    const list = loadWL(), ids = new Set(list.map(w => w.id)); let n = 0;
    arr.forEach(w => { if (w && typeof w === 'object' && w.id && !ids.has(w.id) && w.sub_category) { list.push({ id: String(w.id), createdAt: w.createdAt || new Date().toISOString(), status: w.status === 'done' ? 'done' : 'open', category: clean(w.category, 80), macro_category: w.macro_category || '', sub_family: clean(w.sub_family, 80), sub_category: clean(w.sub_category, 90), color: clean(w.color, 40), material: clean(w.material, 50), style_reason: clean(w.style_reason, 240), search_query: clean(w.search_query, 120), occasion: clean(w.occasion, 80), code: w.code || '' }); n++; } });
    if (n) saveWL(list);
    return n;
  }

  /* ---------- Ricerca esterna: solo query, nessun link a prodotti ---------- */
  const SEARCH = [
    ['Google Shopping', q => 'https://www.google.com/search?tbm=shop&q=' + encodeURIComponent(q)],
    ['Vinted', q => 'https://www.vinted.it/catalog?search_text=' + encodeURIComponent(q)],
    ['Zalando', q => 'https://www.zalando.it/catalogo/?q=' + encodeURIComponent(q)]
  ];

  /* ---------- Interfaccia ---------- */
  const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text !== undefined) n.textContent = text; return n; };
  function toast(msg) {
    let t = document.getElementById('shoppingToast');
    if (!t) { t = el('div', 'shopping-toast'); t.id = 'shoppingToast'; t.setAttribute('role', 'status'); document.body.appendChild(t); }
    t.textContent = msg; t.classList.add('show'); clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('show'), 3200);
  }
  function searchLinks(q) {
    const row = el('div', 'wish-links');
    SEARCH.forEach(([name, mk]) => { const a = el('a', 'wish-link', name); a.href = mk(q); a.target = '_blank'; a.rel = 'noopener noreferrer'; row.appendChild(a); });
    const copy = el('button', 'wish-link wish-copy', 'Copia ricerca'); copy.type = 'button';
    copy.addEventListener('click', async () => { try { await navigator.clipboard.writeText(q); toast('Ricerca copiata.'); } catch (e) { toast('Copia non riuscita: seleziona il testo.'); } });
    row.appendChild(copy);
    return row;
  }
  function chips(mi) {
    const row = el('div', 'wish-chips');
    [mi.color, mi.material, mi.sub_family].filter(Boolean).forEach(t => row.appendChild(el('span', 'badge', t)));
    return row;
  }
  // Scheda di un suggerimento. kind: 'gap' (lacuna reale) | 'optional' (consigliato)
  function renderMissingCard(mi, opts) {
    opts = opts || {};
    const card = el('article', 'gap-card' + (opts.kind === 'optional' ? ' is-optional' : ''));
    card.appendChild(el('span', 'gap-kicker', opts.kind === 'optional' ? 'Per completare il look' : 'Lacuna nel tuo armadio'));
    card.appendChild(el('h4', 'gap-title', mi.sub_category));
    card.appendChild(chips(mi));
    const own = findEquivalent(mi); // filtro anti-doppi
    if (own) {
      card.classList.add('is-owned');
      card.appendChild(el('p', 'gap-owned', 'Hai già «' + (own.sub_category || 'un capo simile') + '» in ' + (own.primary_color || 'un colore simile') + (usable(own) ? '' : ' (ora non disponibile)') + ': non serve comprarlo. Se non ti sembra adatto, controlla formalità e colore nella scheda del capo.'));
      return card;
    }
    if (mi.style_reason) card.appendChild(el('p', 'gap-reason', mi.style_reason));
    const q = el('p', 'gap-query'); q.appendChild(el('span', 'gap-query-label', 'Cerca: ')); q.appendChild(el('em', '', mi.search_query)); card.appendChild(q);
    const actions = el('div', 'gap-actions');
    const add = el('button', 'secondary gap-add', 'Aggiungi a «Da comprare»'); add.type = 'button';
    add.addEventListener('click', () => { const r = addWish(mi, { occasion: opts.occasion, code: mi.code }); add.disabled = true; add.textContent = r.duplicate ? 'Già in lista' : 'In lista'; toast(r.duplicate ? 'Questa voce è già in «Da comprare».' : 'Aggiunto a «Da comprare».'); });
    actions.appendChild(add); card.appendChild(actions);
    card.appendChild(searchLinks(mi.search_query));
    return card;
  }
  // Riepilogo delle lacune per un'occasione (usato in Home e sopra i risultati AI)
  // Lacune calcolate dal motore outfit. Il messaggio «cosa manca» si vede sempre; le schede con la specifica di ricerca solo con «Personal shopper».
  function renderEngineGaps(rep, label, occasion) {
    const gaps = (rep && rep.gaps) || [], opt = (rep && rep.optional) || [];
    if (!gaps.length && !opt.length) return null;
    const box = el('section', 'gap-box'); box.setAttribute('aria-label', 'Cosa ti manca');
    box.appendChild(el('div', 'gap-head')).appendChild(el('span', 'ui-kicker', on ? 'Personal shopper' : 'Cosa ti manca'));
    if (gaps.length) box.appendChild(el('h3', 'gap-heading', 'Cosa manca per «' + (label || 'questa occasione') + '»'));
    if (on) {
      if (gaps.length) box.appendChild(el('p', 'sub', 'Prima ho cercato tra i tuoi capi: questi sono i pezzi che non hai.'));
      gaps.slice(0, 3).forEach(g => box.appendChild(renderMissingCard(g, { kind: 'gap', occasion })));
      if (opt.length) { const d = el('details', 'gap-optional'); d.appendChild(el('summary', '', 'Per completare il look (facoltativo)')); opt.slice(0, 2).forEach(g => d.appendChild(renderMissingCard(g, { kind: 'optional', occasion }))); box.appendChild(d); }
      return box;
    }
    const ul = el('ul', 'gap-list');
    gaps.slice(0, 4).forEach(g => ul.appendChild(el('li', '', g.sub_category + (g.style_reason ? ' — ' + String(g.style_reason).split(' (')[0] : ''))));
    opt.slice(0, 2).forEach(g => ul.appendChild(el('li', 'is-optional', g.sub_category + ' (facoltativo)')));
    box.appendChild(ul);
    const btn = el('button', 'secondary gap-reveal', 'Mostra cosa cercare'); btn.type = 'button';
    btn.addEventListener('click', () => { setOn(true); const nb = renderEngineGaps(rep, label, occasion); if (nb && box.parentNode) box.replaceWith(nb); });
    box.appendChild(btn);
    return box;
  }

  function renderGapSummary(det, opts) {
    opts = opts || {};
    const an = opts.analysis || analyze(det, opts);
    const box = el('section', 'gap-box');
    box.setAttribute('aria-label', 'Suggerimenti d\u2019acquisto');
    const head = el('div', 'gap-head');
    head.appendChild(el('span', 'ui-kicker', 'Personal shopper'));
    box.appendChild(head);
    if (an.skipped) { box.appendChild(el('p', 'sub gap-none', 'Per un\u2019occasione ' + det.label + ' non propongo acquisti: usa i capi che hai.')); return box; }
    if (an.complete && !an.optional.length) { box.appendChild(el('p', 'sub gap-none', 'Per «' + det.label + '» il tuo armadio è completo: nessun acquisto necessario.')); return box; }
    if (an.complete) box.appendChild(el('p', 'sub gap-none', 'Per «' + det.label + '» hai già tutto l\u2019indispensabile.'));
    else { box.appendChild(el('h3', 'gap-heading', 'Cosa manca per «' + det.label + '»')); box.appendChild(el('p', 'sub', 'Prima ho cercato tra i tuoi capi: questi sono i pezzi indispensabili che non hai.')); }
    an.gaps.slice(0, 3).forEach(g => box.appendChild(renderMissingCard(g, { kind: 'gap', occasion: opts.occasion })));
    if (an.optional.length) {
      const d = el('details', 'gap-optional'); d.appendChild(el('summary', '', 'Per completare il look (facoltativo)'));
      an.optional.slice(0, 2).forEach(g => d.appendChild(renderMissingCard(g, { kind: 'optional', occasion: opts.occasion })));
      box.appendChild(d);
    }
    return box;
  }

  /* --- Outfit del giorno --- */
  function dailyContext() { return (window.stylistaDailyContext && window.stylistaDailyContext()) || { text: '', chip: '' }; }
  // Ridisegno solo se il contenuto cambia: l'outfit del giorno si aggiorna a ogni focus/blur del campo occasione
  // e sostituire il riquadro tra pressione e rilascio farebbe perdere il tocco sui pulsanti.
  let lastSig = '';
  function refreshDaily(force) {
    const host = document.getElementById('dailyGapBox'); if (!host) return;
    const de = window.__stylistaDailyEngine;
    if (de && de.gaps) { const gb = renderEngineGaps(de.gaps, de.ctx && de.ctx.label, de.ctx && de.ctx.label); host.replaceChildren(...(gb ? [gb] : [])); lastSig = ''; return; }
    if (!on) { if (host.children.length) host.replaceChildren(); lastSig = ''; return; }
    const c = dailyContext(); const det = detectFrom(c.text, c.chip);
    const an = analyze(det);
    const sig = JSON.stringify([det.id, an.skipped, an.gaps.concat(an.optional).map(g => g.sub_category + '|' + g.color + '|' + (findEquivalent(g) ? 1 : 0)), c.text]);
    if (!force && sig === lastSig && host.children.length) return;
    lastSig = sig;
    host.replaceChildren(renderGapSummary(det, { occasion: c.text || det.label, analysis: an }));
  }

  /* --- Interruttore --- */
  function setOn(v) {
    on = !!v;
    const t = document.getElementById('shoppingModeToggle'); if (t) t.checked = on;
    const hint = document.getElementById('shoppingModeHint');
    if (hint) hint.textContent = on ? 'Personal shopper attivo: propongo un acquisto solo se, dopo aver cercato tra i tuoi capi, manca un pezzo indispensabile per il codice richiesto.' : 'Modalità «Solo il mio armadio»: uso soltanto i capi che possiedi, nessun suggerimento d\u2019acquisto.';
    document.documentElement.dataset.shopping = on ? 'on' : 'off';
    lastSig = '';
    refreshDaily(true);
  }

  /* --- Pannello «Da comprare» --- */
  function wishItem(w) {
    const a = el('article', 'wish-item' + (w.status === 'done' ? ' is-done' : ''));
    a.appendChild(el('h4', 'gap-title', w.sub_category));
    a.appendChild(chips(w));
    const meta = [w.occasion, w.code && D.CODES[w.code] ? D.CODES[w.code].label : ''].filter(Boolean).join(' · ');
    if (meta) a.appendChild(el('p', 'sub wish-meta', meta));
    if (w.style_reason) a.appendChild(el('p', 'gap-reason', w.style_reason));
    const q = el('p', 'gap-query'); q.appendChild(el('span', 'gap-query-label', 'Cerca: ')); q.appendChild(el('em', '', w.search_query)); a.appendChild(q);
    if (w.status !== 'done') a.appendChild(searchLinks(w.search_query));
    const act = el('div', 'gap-actions');
    if (w.status === 'done') {
      const re = el('button', 'secondary', 'Rimetti in lista'); re.type = 'button'; re.addEventListener('click', () => setStatus(w.id, 'open')); act.appendChild(re);
    } else {
      const done = el('button', 'secondary', 'L\u2019ho comprato'); done.type = 'button'; done.addEventListener('click', () => { setStatus(w.id, 'done'); toast('Voce archiviata.'); }); act.appendChild(done);
    }
    const del = el('button', 'danger', 'Rimuovi'); del.type = 'button'; del.addEventListener('click', () => removeWish(w.id)); act.appendChild(del);
    a.appendChild(act);
    return a;
  }
  function renderWishlist() {
    const card = document.getElementById('wishlistCard'); if (!card) return;
    const list = loadWL(), open = list.filter(w => w.status !== 'done'), done = list.filter(w => w.status === 'done');
    const count = document.getElementById('wishlistCount'); if (count) count.textContent = open.length;
    const body = document.getElementById('wishlistBody'); body.replaceChildren();
    if (!open.length) body.appendChild(el('p', 'sub', 'Nessuna voce. Qui finiscono solo gli acquisti che scegli tu: per vederne i suggerimenti attiva «Includi suggerimenti d\u2019acquisto» in «Cosa mi metto?».'));
    open.forEach(w => body.appendChild(wishItem(w)));
    if (done.length) {
      const d = el('details', 'wish-done'); d.appendChild(el('summary', '', 'Archiviate (' + done.length + ')'));
      done.forEach(w => d.appendChild(wishItem(w))); body.appendChild(d);
    }
  }
  function buildWishlistPanel() {
    const panel = document.getElementById('panel-outfit'); if (!panel || document.getElementById('wishlistGroup')) return;
    const group = el('details', 'settings-group'); group.id = 'wishlistGroup'; group.open = true;
    group.appendChild(el('summary', '', 'Da comprare'));
    const card = el('div', 'card'); card.id = 'wishlistCard'; card.style.marginTop = '14px';
    const h = el('h2'); h.append('In lista ('); const c = el('span'); c.id = 'wishlistCount'; c.textContent = '0'; h.append(c, ')'); card.appendChild(h);
    card.appendChild(el('p', 'sub', 'Specifiche di ricerca, non prodotti: scegli tu dove cercare. Le ricerche si aprono solo quando le tocchi.'));
    const body = el('div'); body.id = 'wishlistBody'; card.appendChild(body); group.appendChild(card);
    const first = panel.querySelector('details.settings-group');
    if (first) first.insertAdjacentElement('afterend', group); else panel.appendChild(group);
    renderWishlist();
  }

  /* --- Nuovo capo reale → chiude il ciclo con la lista --- */
  const queue = [];
  function matchesWish(w, item) {
    if (w.status === 'done') return false;
    const leaf = S.match(item.sub_category);
    if (!leaf || leaf.label !== w.sub_category) return false;
    const a = colorFamily(item.primary_color), b = colorFamily(w.color);
    return !a || !b || a === b;
  }
  function onItemAdded(item) {
    try {
      if (!item) return;
      S.enrich(item, item);
      const hit = loadWL().find(w => matchesWish(w, item));
      if (hit) { queue.push({ w: hit, item }); if (queue.length === 1) showMatch(); }
    } catch (e) { console.warn('Controllo lista «Da comprare»', e); }
  }
  function showMatch() {
    const cur = queue[0]; if (!cur) return;
    const old = document.getElementById('wishPrompt'); if (old) old.remove();
    const box = el('div', 'wish-prompt'); box.id = 'wishPrompt'; box.setAttribute('role', 'alertdialog'); box.setAttribute('aria-label', 'Voce di «Da comprare» soddisfatta');
    box.appendChild(el('p', 'wish-prompt-text', 'Hai aggiunto «' + cur.item.sub_category + '» (' + (cur.item.primary_color || '—') + ') e in «Da comprare» c\u2019era «' + cur.w.sub_category + '» (' + cur.w.color + '). Archivio la voce?'));
    const row = el('div', 'gap-actions');
    const yes = el('button', 'primary', 'Archivia'); yes.type = 'button';
    const no = el('button', 'secondary', 'Tieni in lista'); no.type = 'button';
    const next = () => { box.remove(); queue.shift(); if (queue.length) showMatch(); };
    yes.addEventListener('click', () => { setStatus(cur.w.id, 'done'); toast('Voce archiviata: ciclo chiuso.'); next(); });
    no.addEventListener('click', next);
    row.append(yes, no); box.appendChild(row); document.body.appendChild(box);
  }

  /* ---------- Testi per le AI ---------- */
  function promptFor(occasion) {
    if (!on) return 'MODALITÀ «SOLO IL MIO ARMADIO»: proponi esclusivamente capi presenti nell\u2019elenco. NON suggerire acquisti, negozi o prodotti e NON compilare missing_item. Se manca un capo adatto, in missing_items_note descrivi la lacuna in modo neutro (es. «nessuna calzatura formale disponibile»), senza consigliare di comprare.';
    const det = D.detect(occasion || ''), an = analyze(det);
    const gapList = an.gaps.length ? an.gaps.map((g, i) => (i + 1) + ') ' + g.sub_category + ' (' + g.color + ', ' + g.material + ')').join('; ') : 'nessuna';
    return 'MODALITÀ PERSONAL SHOPPER (attivata dall\u2019utente): prima esplora combinazioni creative con i capi già posseduti. Compila missing_item solo se esiste una reale lacuna funzionale rispetto al codice di abbigliamento, per UNA sola categoria; altrimenti missing_item = null.\n'
      + 'Lacune verificate dall\u2019app: ' + gapList + '. Usa missing_item SOLO per una di queste' + (an.gaps.length ? '' : ' (elenco vuoto: missing_item deve essere null)') + '.\n'
      + 'missing_item = { category (macro-categoria della Guida alla Catalogazione), sub_category (voce esatta dell\u2019elenco), color (palette stagionale se nota), material, style_reason (una frase: perché serve), search_query (specifica tecnica di ricerca, es. «Blazer doppiopetto lino beige taglio morbido») }. '
      + 'Vietato indicare marche, negozi, prezzi, URL o codici articolo. Non suggerire ciò che esiste già nell\u2019armadio (stessa categoria e fascia cromatica).';
  }
  const schemaObj = () => ({ type: 'OBJECT', properties: { category: { type: 'STRING' }, sub_category: { type: 'STRING' }, color: { type: 'STRING' }, material: { type: 'STRING' }, style_reason: { type: 'STRING' }, search_query: { type: 'STRING' } }, required: ['category', 'color', 'material', 'style_reason', 'search_query'] });
  const chatRule = () => on
    ? 'Personal shopper attivo: proponi un acquisto solo per una reale lacuna rispetto al codice di abbigliamento, come specifica di ricerca (categoria, colore, materiale, taglio); mai prezzi, negozi, link o codici articolo; controlla prima che non esista già un capo equivalente nell\u2019armadio.'
    : 'Modalità «Solo il mio armadio»: non proporre acquisti, salvo richiesta esplicita dell\u2019utente; in quel caso presentali come idee non presenti nell\u2019armadio, senza prezzi, negozi, link o codici articolo.';

  /* ---------- Avvio ---------- */
  function init() {
    const t = document.getElementById('shoppingModeToggle');
    let saved = false; try { saved = localStorage.getItem(MODE_KEY) === '1'; } catch (e) {}
    if (t && !t.dataset.bound) { t.dataset.bound = '1'; t.checked = saved; t.addEventListener('change', () => { setOn(t.checked); try { localStorage.setItem(MODE_KEY, t.checked ? '1' : '0'); } catch (e) {} }); }
    buildWishlistPanel(); setOn(saved);
  }
  document.addEventListener('stylista:daily-rendered', () => refreshDaily());
  document.addEventListener('wardrobe:navigate', () => { buildWishlistPanel(); });
  init();

  window.stylistaShoppingEnabled = () => on;
  window.stylistaRenderEngineGaps = renderEngineGaps;
  window.stylistaShoppingPrompt = promptFor;
  window.stylistaMissingItemSchema = schemaObj;
  window.stylistaShoppingChatRule = chatRule;
  window.stylistaOnItemAdded = onItemAdded;
  window.stylistaSanitizeMissingItem = sanitize;
  window.stylistaRenderMissingItem = (mi, occasion) => {
    const ok = acceptAi(mi, occasion);
    return ok.ok ? renderMissingCard(mi, { kind: (mi.priority || 1) === 1 ? 'gap' : 'optional', occasion }) : null;
  };
  window.stylistaRenderGapSummary = (occasion) => on ? renderGapSummary(D.detect(occasion || 'smart casual'), { occasion }) : null;
  window.StylistaShopping = { analyze, buildMissing, findEquivalent, sanitize, acceptAi, colorFamily, addWish, loadWL, setStatus, removeWish, importList, exportList: loadWL, onItemAdded, setOn, isOn: () => on, requirements, searchUrls: q => SEARCH.map(([n, f]) => [n, f(q)]) };
})();
