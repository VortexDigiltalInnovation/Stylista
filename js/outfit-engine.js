/* Stylista · Motore outfit v2
   v1: normalizzazione capi, vincoli RIGIDI (codice di abbigliamento, meteo, genere), punteggio di insieme, validatore/riparatore, lacune.
   v2 (rivisto, corretto e potenziato):
   - struttura dell'outfit: l'abito completo si porta con camicia/maglia fine e, sopra, solo un cappotto (mai una seconda giacca); abiti e tute restano interi;
   - colori: tavolozza più ricca (petrolio, bottiglia, mattone, oro…), regola dei tre colori, accento su base neutra, tonale, denim come neutro,
     nero+marrone e navy+nero giudicati in base al contesto (rigidi solo nei codici formali);
   - fantasie (righe, quadri, pois, floreali…): una sola protagonista, scale diverse, mai due della stessa famiglia;
   - formalità per coppie: blazer+jeans+sneakers è smart casual valido; pantalone elegante+sneakers no; capospalla sportivo su abito no;
   - proporzioni dalla vestibilità (oversize su oversize penalizzato, volumi in contrasto premiati);
   - meteo/clo asimmetrico (sentirsi sotto-vestiti pesa più dell'essere sopra-vestiti), fibre fuori stagione, strati rimovibili con forte escursione;
   - extra scelti per armonia: cintura in tinta con le scarpe, cravatta/papillon nei codici formali, sciarpa e guanti col freddo;
   - personalizzazione: usa la memoria di stile (accettati/rifiutati, colori amati, capi poco usati) e gli outfit salvati/preferiti;
   - correzioni: gilet in maglia non più scartato col freddo, pigiama/costume mai proposti fuori contesto, «sport» senza jeans/camicie,
     diversità delle alternative misurata sui capi principali, registro rotazione senza duplicati.
   Funziona in browser (window.StylistaOutfitEngine) e in Node per i test (vedi tests/outfit-engine.mjs). */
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
  // [regex, famiglia, tinta, saturazione, luminosità, tipo]  tipo: N neutro · W terra/caldo · M tenue/metallo · C cromatico
  // L'ordine conta: le voci specifiche (petrolio, verde acqua, rosso mattone…) stanno PRIMA di quelle generiche (blu, verde, rosso).
  const COLORS = [
    [/non rilevato|sconosciut|unknown|^n d$|multicolor|multi colore|colori vari|misto/, null],
    [/\boro\b|dorat|gold|ottone|bronzo/, 'oro', 45, .6, .55, 'M'],
    [/argento|silver/, 'argento', 0, 0, .7, 'N'],
    [/nero|black|ebano|carbone/, 'nero', 0, 0, .08, 'N'],
    [/antracite|grigio scuro|dark gr[ae]y|piombo|charcoal/, 'grigio scuro', 0, 0, .25, 'N'],
    [/grigio chiaro|grigio perla|light gr[ae]y|perla|tortora freddo/, 'grigio chiaro', 0, 0, .75, 'N'],
    [/grigio|gr[ae]y|melange/, 'grigio', 0, 0, .55, 'N'],
    [/bianco|white|latte|panna|avorio|ivory|crema|cream|ecru|gesso|off white/, 'bianco', 40, .15, .95, 'N'],
    [/beige|sabbia|sand|cammello|camel|nocciola|tortora|stone|naturale|talpa|greige/, 'beige', 35, .3, .72, 'N'],
    [/navy|blu notte|blu scuro|dark blue|midnight|marine|^notte$/, 'navy', 222, .5, .2, 'N'],
    [/denim scuro|jeans scuro|raw denim|indaco|indigo/, 'denim', 215, .4, .27, 'N'],
    [/denim chiaro|jeans chiaro|stone wash|delave|lavaggio chiaro/, 'denim', 208, .35, .62, 'N'],
    [/denim|jeans/, 'denim', 212, .4, .42, 'N'],
    [/petrolio|ottanio|teal/, 'turchese', 185, .55, .33, 'C'],
    [/azzurro|celeste|light blue|sky|polvere|avio|carta da zucchero|baby blue/, 'azzurro', 205, .6, .75, 'M'],
    [/blu|blue|cobalto|royal|elettrico|bluette/, 'blu', 220, .7, .45, 'C'],
    [/turchese|acqua|aqua|tiffany|menta acqua/, 'turchese', 180, .6, .55, 'C'],
    [/mattone|terracotta|ruggine|rame|bruciato|cotto/, 'terracotta', 16, .6, .42, 'W'],
    [/testa di moro|cioccolato|marrone|brown|moro|cognac|tabacco|caffe|cuoio|castagna/, 'marrone', 25, .5, .3, 'W'],
    [/senape|mostarda|ocra|curry/, 'senape', 45, .75, .45, 'W'],
    [/oliva|olive|kaki|khaki|militare|muschio/, 'verde scuro', 80, .35, .32, 'M'],
    [/verde bottiglia|verde inglese|bosco|verde scuro|forest|verde foresta/, 'verde scuro', 150, .45, .26, 'M'],
    [/salvia|menta|sage|mint|pistacchio|verde chiaro|verde acqua/, 'verde chiaro', 140, .25, .7, 'M'],
    [/verde|green|smeraldo|lime|acido/, 'verde', 135, .6, .4, 'C'],
    [/bordeaux|borgogna|burgundy|vino|amaranto|granata|prugna|plum/, 'bordeaux', 345, .6, .25, 'C'],
    [/fucsia|magenta/, 'fucsia', 320, .85, .5, 'C'],
    [/rosso|red|ciliegia|scarlatto|carminio/, 'rosso', 0, .8, .45, 'C'],
    [/corallo|pesca|salmone|albicocca/, 'corallo', 12, .65, .68, 'C'],
    [/rosa antico|cipria|nude|blush|rosa chiaro|rosa pastello/, 'rosa', 345, .4, .8, 'M'],
    [/rosa|pink/, 'rosa', 345, .6, .75, 'C'],
    [/arancio|orange|zucca/, 'arancio', 22, .85, .5, 'C'],
    [/giallo|yellow|girasole|limone/, 'giallo', 52, .9, .6, 'C'],
    [/lavanda|lilla|malva|glicine/, 'viola', 270, .4, .75, 'M'],
    [/viola|purple|melanzana/, 'viola', 280, .5, .4, 'C']
  ];
  const LIGHT_RE = /chiar|pastell|polvere|tenue|soft|baby/, DARK_RE = /scur|profond|fondo/, VIVID_RE = /acces|vivid|fluo|neon|brillant/;
  function colorOne(t, subCat) {
    if (!t) return null;
    for (const row of COLORS) {
      if (!row[0].test(t)) continue;
      if (row[1] === null) return null;
      let family = row[1], h = row[2], s = row[3], l = row[4], kind = row[5];
      if (family === 'blu' && /jeans|denim/.test(norm(subCat))) { family = 'denim'; h = 212; s = .4; l = .42; kind = 'N'; }
      if (LIGHT_RE.test(t)) { l = Math.min(.92, l + .14); s *= .85; }
      if (DARK_RE.test(t)) l = Math.max(.1, l - .12);
      if (VIVID_RE.test(t)) s = Math.min(1, s + .12);
      if (kind === 'C' && s < .45) kind = 'M';
      return { family, h, s, l, kind, key: family + '/' + Math.round(l * 10) };
    }
    return null;
  }
  function colorInfo(name, subCat) {
    const raw = String(name == null ? '' : name).toLowerCase();
    if (!raw.trim()) return null;
    // «bianco/blu», «nero e oro»: il primo colore nominato è quello principale, il secondo resta come informazione
    const parts = raw.split(/\s*(?:[\/,+&]| e | con | - )\s*/).filter(Boolean);
    let first = null, second = null;
    for (const part of (parts.length ? parts : [raw])) {
      const c = colorOne(norm(part), subCat);
      if (!c) continue;
      if (!first) first = c; else if (c.family !== first.family) { second = c; break; }
    }
    if (!first) return null;
    first.second = second ? second.family : null;
    return first;
  }
  const hueDiff = (a, b) => { const d = Math.abs(a - b) % 360; return d > 180 ? 360 - d : d; };
  const PH_CACHE = new Map();
  /* Armonia di una coppia di colori 0..1. strict = codice formale (floor ≥ 4): nero+marrone e navy+nero pesano di più. */
  function pairHarmony(a, b, strict) {
    if (!a || !b) return .72;
    const ck = a.key + '~' + b.key + '~' + (strict ? 1 : 0);
    const hit = PH_CACHE.get(ck); if (hit != null) return hit;
    const v = clamp(pairHarmonyRaw(a, b, !!strict), 0, 1);
    if (PH_CACHE.size > 4000) PH_CACHE.clear();
    PH_CACHE.set(ck, v);
    return v;
  }
  function pairHarmonyRaw(a, b, strict) {
    const fa = a.family, fb = b.family, key = [fa, fb].sort().join('+');
    const dl = Math.abs(a.l - b.l);
    if (key === 'marrone+nero') return strict ? .4 : .62;
    if (key === 'navy+nero') return strict ? .55 : .7;
    if (key === 'grigio scuro+marrone') return .6;
    if (key === 'denim+navy') return .85;                 // blu su blu: classico ma facile da sbagliare
    if (fa === fb) {
      if (fa === 'denim') return dl < .15 ? .78 : .95;    // denim su denim: solo con contrasto di lavaggio
      if (a.kind === 'N') return dl < .08 && fa !== 'nero' && fa !== 'bianco' ? .9 : 1;
      return dl >= .15 ? .95 : .86;                       // tonale: meglio con luminosità diverse
    }
    if (fa === 'oro' || fb === 'oro') return a.kind === 'N' || b.kind === 'N' ? 1 : .88;
    if (a.kind === 'N' || b.kind === 'N') {
      if (a.kind === 'N' && b.kind === 'N') {
        const warm = x => x.family === 'beige', cool = x => /grigio|argento/.test(x.family);
        return (warm(a) && cool(b)) || (warm(b) && cool(a)) ? .9 : 1; // beige + grigio: ok ma non perfetto
      }
      return 1;                                           // neutro + colore: la base sicura (accento su base neutra)
    }
    if (a.kind === 'W' || b.kind === 'W') {
      const w = a.kind === 'W' ? a : b, o = a.kind === 'W' ? b : a;
      if (o.kind === 'W') return .88;
      if (/azzurro|blu|verde scuro|verde chiaro/.test(o.family)) return .9;
      if (o.family === 'bordeaux') return .85;            // bordeaux + marroni scuri: classico autunnale
      if (o.family === 'verde') return .75;
      if (/arancio|giallo|corallo/.test(o.family)) return .72;
      return .58;                                         // viola, rosa, fucsia, turchese, rosso contro i toni terra
    }
    const d = hueDiff(a.h, b.h);
    let h = d <= 20 ? .92 : d <= 45 ? .82 : d <= 75 ? .55 : d <= 105 ? .42 : d <= 150 ? .52 : .76;
    if ((a.s < .55 && b.s < .55) || (a.kind === 'M' && b.kind === 'M')) h = Math.max(h, d <= 150 ? .72 : .8); // toni tenui: quasi tutto sta bene
    if (a.s > .7 && b.s > .7) h *= .8;                     // due colori vivaci si fanno la guerra
    if (dl >= .3) h = Math.min(1, h * 1.06); else if (dl < .08 && d > 45) h *= .92;
    return h;
  }

  /* ---------------------------------------------------------------- fantasie */
  // [regex, famiglia, "forza" 0..1]: la forza è quanto la fantasia si nota
  const PATTERNS = [
    [/gessat|pinstripe/, 'righe', .25],
    [/righe|rigat|stripe|marinier|bretone/, 'righe', .45],
    [/pied de poule|principe di galles|\bgalles\b|spigat|houndstooth|\bglen\b/, 'quadri', .3],
    [/vichy|gingham/, 'quadri', .45],
    [/quadri|quadrett|scozzese|tartan|\bcheck\b|plaid|madras|windowpane/, 'quadri', .6],
    [/pois|puntin|\bdots?\b/, 'pois', .5],
    [/floreal|fiori|flower|floral/, 'floreale', .85],
    [/animalier|leopard|zebrat|maculat|pitone|snake/, 'animalier', .95],
    [/mimetic|camouflage|\bcamo\b/, 'camo', .8],
    [/paisley|jacquard|damascat|geometric|etnic|batik|tie dye/, 'fantasia', .75],
    [/stampat|stampa|\blogo\b|scritta|grafic|\bprint\b|fantasia/, 'grafica', .8]
  ];
  function inferPattern(raw) {
    const t = norm([raw.pattern, raw.primary_color, raw.sub_category].filter(Boolean).join(' '));
    for (const [re, type, bold] of PATTERNS) if (re.test(t)) return { type, bold };
    return null;
  }

  /* ---------------------------------------------------------------- regole sui capi */
  const WATER_RE = /impermeabile|rain|k-way|antipioggia|gore-tex|cerata|mackintosh|trench/;
  const WIND_RE = /antivento|softshell|k-way|windbreaker|giacca a vento/;
  const OPEN_SHOE_RE = /sandal|infradit|ciabatt|espadrill|slider/;
  const LIGHT_SHOE_RE = /ballerin|slingback/;
  const SUEDE_RE = /camoscio|suede|tela/;
  const WARM_SHOE_RE = /stival|chelsea|anfibi|trekking|doposci|polacchin|chukka|scarponc/;
  const SHORT_RE = /pantaloncin|shorts?|bermuda|costume/;            // solo per i bottom: canotta e gilet si valutano come strato, non come capo da escludere
  const HEAVY_RE = /piumino|cappotto|parka|montone|shearling|giaccone|pelliccia/;
  const SPORT_RE = /running|palestra|training|trekking|calcetto|tennis|tuta|hoodie|felpa con|pile|jogger|leggings|k-way/;
  const WOMEN_ONLY_RE = /tubino|gonna|decollete|ballerin|slingback|reggiseno|collant|abito da sera|jumpsuit|tailleur|abito (svasato|cocktail|midi|lungo)/;
  const UNCLASSIFIED_RE = /capo da foto|^$|sconosciuto|non classificato/;
  const HOME_ONLY_RE = /pigiama|vestaglia|accappatoio/;
  const BEACH_ONLY_RE = /costume/;
  const SUIT_RE = /abito completo|abito spezzato|spezzato|smoking|tight|frac|tailleur/;
  const COAT_RE = /cappotto|montone|shearling|trench|parka|piumino|impermeabile|mackintosh|montgomery|duffle|giaccone|hardshell|giacca da sci/;
  const JACKET_RE = /blazer|giacca sartoriale|giacca$|^giacca |sahariana|smoking/;
  const SHIRT_RE = /camicia|camicetta|blusa|polo/;
  const NO_BELT_RE = /gonna|leggings|jogger|pantaloncini sportivi|costume|tuta|calzamaglia/;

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
  const fullKindOf = sub => SUIT_RE.test(sub) ? 'suit' : /jumpsuit|tuta intera|salopette|tutina/.test(sub) ? 'jumpsuit' : /pigiama|vestaglia|accappatoio|tuta coordinata|completo tecnico|jogger set/.test(sub) ? 'lounge' : 'dress';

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
    const fullKind = slot === 'full' ? fullKindOf(sub) : null;
    let clo = (CLO[slot] || CLO.acc)[w - 1];
    if (/piumino/.test(sub)) clo = .85; else if (/cappotto|montone|shearling/.test(sub)) clo = .7; else if (SHORT_RE.test(sub) && slot === 'bottom') clo = .06;
    else if (fullKind === 'suit') clo = .5 + .05 * (w - 3);   // giacca + pantalone: più di un singolo capo intero
    it._e = {
      slot, leaf, clo, excluded, fixes, fullKind,
      color: colorInfo(raw.primary_color, raw.sub_category),
      pattern: inferPattern(raw),
      water: slot === 'outer' && (WATER_RE.test(sub) || (raw.fiber === 'sintetica_tecnica' && /parka|giacca|giubbotto|k way/.test(sub))) || (slot === 'shoes' && /stival|trekking|gore|gomma|chelsea|anfibi/.test(sub)),
      wind: WIND_RE.test(sub) || (slot === 'outer' && raw.fiber === 'sintetica_tecnica'),
      openShoe: slot === 'shoes' && OPEN_SHOE_RE.test(sub),
      lightShoe: slot === 'shoes' && LIGHT_SHOE_RE.test(sub),
      suede: slot === 'shoes' && SUEDE_RE.test(sub),
      warmShoe: slot === 'shoes' && WARM_SHOE_RE.test(sub),
      sporty: SPORT_RE.test(sub) || (leaf && /Sportiv|Tecnic/.test(leaf.family || '')),
      short: slot === 'bottom' && SHORT_RE.test(sub), heavy: HEAVY_RE.test(sub),
      bare: slot === 'top' && /canotta|crop top|\bcrop\b/.test(sub),
      coat: slot === 'outer' && COAT_RE.test(sub), jacket: slot === 'outer' && JACKET_RE.test(sub),
      shirt: slot === 'top' && SHIRT_RE.test(sub),
      beltable: (slot === 'bottom' && !NO_BELT_RE.test(sub)) || fullKind === 'suit',
      fit: it.fit_cut || 'regular',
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
    // Chip combinati: «sera + casual» è una serata INFORMALE, non un cocktail (prima vinceva il primo chip noto e «casual» veniva ignorato)
    if (keys.includes('sport')) return d.detect('sport');
    if (keys.includes('casual')) return d.detect(keys.includes('sera') ? 'casual serata' : 'casual');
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
  /* Memoria di stile (accettati/rifiutati, colori amati, capi poco usati): lettura difensiva, il motore funziona anche senza */
  function makeMem(opts) {
    const M = opts.memory || root.StylistaMemory;
    if (!M) return null;
    let prefs = null;
    try { prefs = M.getPreferences ? M.getPreferences() : null; } catch (e) { prefs = null; }
    return {
      stats: id => { try { return M.getItemStats ? M.getItemStats(String(id)) : null; } catch (e) { return null; } },
      color: c => (prefs && prefs.colorScore ? prefs.colorScore[String(c || '').toLowerCase().trim()] : undefined),
      formalityBias: prefs ? (Number(prefs.formalityBias) || 0) : 0
    };
  }
  /* Coppie di capi scelte insieme dall'utente: outfit salvati (peso 1) e preferiti (peso 2) */
  function makePairAff(saved) {
    const m = new Map();
    (Array.isArray(saved) ? saved : []).forEach(o => {
      const ids = (o && Array.isArray(o.item_ids) ? o.item_ids : []).map(String), w = o && o.favorite ? 2 : 1;
      for (let i = 0; i < ids.length; i++) for (let j = i + 1; j < ids.length; j++) {
        const k = ids[i] < ids[j] ? ids[i] + '|' + ids[j] : ids[j] + '|' + ids[i];
        m.set(k, (m.get(k) || 0) + w);
      }
    });
    return m;
  }
  function makeCtx(opts) {
    const profile = opts.profile || (root.state && root.state.profile) || {};
    const det = opts.det || detFor(opts.occasion, opts.chips);
    const occ = norm(opts.occasion);
    const saved = opts.saved || (root.state && root.state.savedOutfits) || [];
    return {
      det, wx: wxFlags(opts.wx), profile, gender: genderOf(profile), season: D().seasonOf(profile),
      occ, homeOk: /\b(casa|pigiama|notte|dormire)\b/.test(occ), beachOk: /\b(mare|spiaggia|piscina|nuoto|lido|costume)\b/.test(occ),
      mem: makeMem(opts), pairAff: makePairAff(saved)
    };
  }

  /* ---------------------------------------------------------------- vincoli rigidi */
  // Restituisce null se il capo è ammesso, altrimenti il motivo (testo).
  const SPORT_NO_RE = /jeans|camicia|blazer|chino|gonna|abito|stringat|mocassin|chelsea|decollete|cappotto|trench|sartoriale/;
  const SPORT_OK_RE = /t shirt|canotta|polo|felpa|sneaker|pantaloncin|shorts|calz|visiera|zaino|borsone/;
  function blocked(it, ctx, relaxed) {
    const e = it._e, det = ctx.det, wx = ctx.wx, sub = norm(it.sub_category);
    if (e.excluded) return 'escluso (' + e.excluded + ')';
    if (it.availability === 'wash' || it.availability === 'unavailable') return 'non disponibile';
    if (['skip'].includes(e.slot)) return 'categoria non usata';
    if (HOME_ONLY_RE.test(sub) && !ctx.homeOk) return 'capo da casa';
    if (BEACH_ONLY_RE.test(sub) && !ctx.beachOk) return 'capo da mare/piscina';
    if (e.slot !== 'acc') {
      if (relaxed) {
        if (det.target >= 3 && root.stylistaHardCasual && root.stylistaHardCasual(it)) return 'capo sportivo/casalingo non adatto a ' + det.label;
        if (it.formality < det.floor - (e.slot === 'shoes' ? 2 : 1)) return 'formalità troppo bassa';
        if (!det.flags.evening && det.id !== 'white_tie' && det.id !== 'black_tie' && /smoking|tight|abito da sera|papillon/.test(sub)) return 'capo da gran sera';
      } else if (!D().itemFits(it, det)) return 'non adatto a ' + det.label;
      if (det.id === 'sport' && (SPORT_NO_RE.test(sub) || !(e.sporty || it.formality <= 1 || SPORT_OK_RE.test(sub)))) return 'non sportivo';
    }
    if (wx.rain && e.openShoe) return 'scarpa aperta con la pioggia';
    if (wx.rain && e.suede && det.id !== 'white_tie') return 'camoscio/tela con la pioggia';
    if (wx.cold && (e.short || e.openShoe)) return 'troppo leggero per il freddo';
    if (wx.feels != null && wx.feels < 8 && e.lightShoe) return 'scarpa troppo leggera per il freddo';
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
  const VISIBLE = ['top', 'knit', 'bottom', 'outer', 'full'];
  function loadLog() { try { const v = JSON.parse(root.localStorage.getItem(LOG_KEY) || '[]'); return Array.isArray(v) ? v : []; } catch (e) { return []; } }
  function recencyMap(log) {
    const m = new Map(); const recent = (log || []).slice(-6).reverse();
    recent.forEach((entry, k) => (entry.ids || []).forEach(id => m.set(id, (m.get(id) || 0) + Math.pow(.6, k))));
    return m;
  }
  // Rotazione: i capi proposti di recente (registro motore) e quelli indossati davvero (memoria di stile) pesano meno
  function wornRecency(ctx, id) {
    const st = ctx.mem && ctx.mem.stats(id);
    if (!st || !st.lastUsedAt) return 0;
    const d = (Date.now() - new Date(st.lastUsedAt).getTime()) / 86400000;
    return Number.isFinite(d) && d >= 0 ? Math.exp(-d / 2.5) : 0; // 0 dopo ~1 settimana
  }
  function formalityFit(items, det) {
    const core = items.filter(i => i._e.slot !== 'acc' && i._e.slot !== 'hat');
    if (!core.length) return .5;
    let s = 0, w = 0;
    core.forEach(i => {
      const diff = i.formality - det.target;
      const d = diff > 0 ? diff * .6 : -diff;                // meglio un filo troppo curati che troppo informali
      let v = d <= .5 ? 1 : d <= 1 ? .85 : d <= 1.5 ? .6 : d <= 2 ? .35 : .1;
      if (det.ceiling && i.formality > det.ceiling) v *= .75;
      const wt = i._e.slot === 'outer' ? .5 : i._e.slot === 'full' ? 1.5 : 1;
      s += v * wt; w += wt;
    });
    return s / w;
  }
  /* Coerenza di formalità per COPPIE di capi, non un semplice "spread":
     blazer+jeans+sneakers (high-low) è valido; pantalone elegante+sneakers o capospalla sportivo su abito no. */
  function coherence(items) {
    const core = items.filter(i => !['acc', 'hat'].includes(i._e.slot));
    if (!core.length) return 1;
    const slot = s => core.find(i => i._e.slot === s);
    const fs = core.map(i => i.formality);
    const spread = Math.max(...fs) - Math.min(...fs);
    let v = spread <= 1 ? 1 : spread === 2 ? .92 : spread === 3 ? .7 : .45;
    const sh = slot('shoes'), bot = slot('bottom') || slot('full'), top = slot('top') || slot('knit'), out = slot('outer');
    if (sh && bot) {
      const gap = bot.formality - sh.formality;
      if (gap >= 2) v -= .18 * (gap - 1); else if (gap <= -3) v -= .15;
    }
    if (top && bot && bot._e.slot === 'bottom' && Math.abs(top.formality - bot.formality) >= 3) v -= .15;
    if (out) {
      const inner = core.filter(i => i !== out), avg = inner.length ? inner.reduce((a, i) => a + i.formality, 0) / inner.length : 3;
      if (out.formality <= 2 && avg >= 4.5) v -= .22; else if (out.formality >= 5 && avg <= 2) v -= .08;
    }
    if (core.some(i => i._e.sporty) && core.some(i => i.formality >= 4)) v -= .4;
    return clamp(v, 0, 1);
  }
  const PAIR_W = { 'top|bottom': 1, 'knit|bottom': 1, 'top|outer': 1, 'knit|outer': .8, 'bottom|shoes': .8, 'top|shoes': .5, 'outer|shoes': .5, 'bottom|outer': .7, 'full|outer': 1, 'full|shoes': .8, 'top|knit': .8, 'top|full': 1, 'knit|full': .8 };
  function colorHarmony(items, ctx) {
    const strict = !!(ctx && ctx.det && ctx.det.floor >= 4);
    let s = 0, w = 0;
    for (let i = 0; i < items.length; i++) for (let j = i + 1; j < items.length; j++) {
      const a = items[i], b = items[j];
      const wt = PAIR_W[a._e.slot + '|' + b._e.slot] || PAIR_W[b._e.slot + '|' + a._e.slot] || 0;
      if (!wt) continue;
      s += pairHarmony(a._e.color, b._e.color, strict) * wt; w += wt;
    }
    let v = w ? s / w : .8;
    const seen = items.filter(i => i._e.color && !['acc', 'hat'].includes(i._e.slot));
    const fams = new Set(seen.map(i => i._e.color.family));
    const chrom = new Set(seen.filter(i => i._e.color.kind === 'C' && VISIBLE.includes(i._e.slot)).map(i => i._e.color.family));
    // Regola dei tre colori (neutri compresi): oltre il terzo il colpo d'occhio si affolla. Famiglie affini contano una volta sola.
    const groups = new Set(); fams.forEach(f => groups.add(/^grigio|^argento$/.test(f) ? 'grigio' : f === 'azzurro' || f === 'navy' || f === 'denim' ? 'blu' : f));
    if (groups.size > 3) v *= 1 - .1 * (groups.size - 3);
    if (chrom.size >= 3) v *= .75; else if (chrom.size === 2) v *= .92;
    if (chrom.size === 1 && groups.size <= 3) v = Math.min(1, v + .03);              // un solo accento su base neutra
    else if (groups.size === 1 && seen.length >= 3) v = Math.min(1, v + .02);        // tonale
    // Scarpe più scure del pantalone: nei codici formali non si sbaglia mai; scarpe molto più chiare no.
    const sh = items.find(i => i._e.slot === 'shoes'), bt = items.find(i => i._e.slot === 'bottom' || i._e.slot === 'full');
    if (strict && sh && bt && sh._e.color && bt._e.color && sh._e.color.l - bt._e.color.l > .3) v *= .94;
    return clamp(v, 0, 1);
  }
  /* Fantasie: 0-1 protagonista ok; due solo se di famiglie diverse e non entrambe vistose; tre mai. */
  function patternScore(items, det) {
    const ps = items.filter(i => i._e.pattern && VISIBLE.includes(i._e.slot));
    if (!ps.length) return { v: 1, note: '' };
    if (ps.length === 1) {
      const p = ps[0]._e.pattern;
      return det && det.floor >= 4 && p.bold > .6 ? { v: .72, note: 'fantasia vistosa in un contesto formale' } : { v: 1, note: '' };
    }
    if (ps.length >= 3) return { v: .5, note: 'troppe fantasie insieme' };
    const a = ps[0]._e.pattern, b = ps[1]._e.pattern;
    if (a.type === b.type) return { v: .62, note: 'due fantasie «' + a.type + '» si contendono la scena' };
    if (a.bold > .6 && b.bold > .6) return { v: .6, note: 'due fantasie vistose insieme' };
    return Math.abs(a.bold - b.bold) >= .25 ? { v: .97, note: 'fantasie di scala diversa' } : { v: .82, note: 'due fantasie di forza simile' };
  }
  /* Proporzioni dalla vestibilità: un volume ampio + uno aderente è la regola base; oversize su oversize appiattisce la figura. */
  function proportions(items, det) {
    const up = items.filter(i => ['top', 'knit'].includes(i._e.slot)).concat(items.filter(i => i._e.slot === 'outer'));
    const bt = items.find(i => i._e.slot === 'bottom');
    if (!up.length || !bt) return .85;
    const big = x => x._e.fit === 'oversize', slim = x => x._e.fit === 'slim';
    const upBig = up.some(big), upSlim = up.every(slim);
    let v = .9;
    if (upBig && big(bt)) v = det && det.floor >= 3 ? .65 : .75;
    else if ((upBig && slim(bt)) || (big(bt) && upSlim)) v = 1;
    else if (upSlim && slim(bt)) v = .85;
    if (det && det.floor >= 4 && (upBig || big(bt))) v = Math.min(v, .7);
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
  /* Gusti dell'utente: capi accettati/rifiutati, colori amati, capi poco usati, coppie salvate. Senza dati vale .5 (neutro). */
  function userAffinity(items, ctx) {
    const core = items.filter(i => CORE.includes(i._e.slot));
    if (!core.length) return { v: .5, pair: 0 };
    let sum = 0;
    core.forEach(i => {
      let p = .5;
      if (ctx.mem) {
        const st = ctx.mem.stats(i.id);
        if (st) {
          const A = st.timesAccepted || 0, R = st.timesRejected || 0;
          p += .35 * ((A + 1) / (A + R + 2) - .5) * 2;
          if (st.lastUsedAt) { const d = (Date.now() - new Date(st.lastUsedAt).getTime()) / 86400000; if (d >= 18) p += Math.min(.12, (d - 18) / 72 * .12); } // capo dimenticato: lo riporto in scena
          else if ((st.timesUsed || 0) === 0) p += .06;
        }
        const cs = ctx.mem.color(i.primary_color);
        if (Number.isFinite(cs)) p += clamp(cs * .15, -.2, .2);
      }
      sum += clamp(p, 0, 1);
    });
    let v = sum / core.length, pairHits = 0;
    if (ctx.pairAff && ctx.pairAff.size) {
      for (let a = 0; a < core.length; a++) for (let b = a + 1; b < core.length; b++) {
        const x = String(core[a].id), y = String(core[b].id), k = x < y ? x + '|' + y : y + '|' + x;
        pairHits += ctx.pairAff.get(k) || 0;
      }
      v += .25 * Math.min(1, pairHits / 3);
    }
    if (ctx.mem && ctx.mem.formalityBias) { const avg = core.reduce((a, i) => a + i.formality, 0) / core.length; v += ctx.mem.formalityBias * ((avg - 3) / 2) * .08; }
    return { v: clamp(v, 0, 1), pair: pairHits };
  }
  function thermalAndWeather(items, ctx) {
    const wx = ctx.wx; let thermal = .75, weather = .75; const notes = [];
    const total = totalClo(items), hasOuter = items.some(i => i._e.slot === 'outer');
    const core = items.filter(i => VISIBLE.includes(i._e.slot));
    if (wx.feels != null) {
      const diff = total - targetClo(wx.feels);
      // sentirsi sotto-vestiti pesa più dell'essere sopra-vestiti (un capo si toglie, uno che manca no)
      thermal = diff < 0 ? clamp(1 + diff / .55, 0, 1) : clamp(1 - diff / .95, 0, 1);
      if (diff < -.35) notes.push('Un po\' leggero per il freddo: aggiungi uno strato');
      if (diff > .45) notes.push('Un po\' pesante per la temperatura: meglio tessuti leggeri');
      if (wx.cold && items.some(i => i._e.bare) && !items.some(i => ['knit', 'outer'].includes(i._e.slot))) { thermal *= .6; notes.push('Canotta/crop senza altri strati col freddo'); }
      const off = core.filter(i => (i.fiber === 'naturale_estiva' && wx.feels <= 6 && (i.warmth_level <= 1 || /lino|seersucker|bermuda|estiv/.test(norm(i.sub_category)))) || (i.fiber === 'naturale_invernale' && wx.feels >= 24 && i.warmth_level >= 4));
      if (off.length) { thermal *= .95; notes.push('Tessuto fuori stagione: ' + off.map(i => i.sub_category).slice(0, 2).join(', ')); }
    }
    if (wx.feels != null && wx.feels <= 3 && items.some(i => i._e.slot === 'full' && i._e.fullKind === 'dress')) { thermal *= .75; notes.push('Abito con questo gelo: servono collant/calze pesanti e un capospalla caldo'); }
    if (wx.rain) {
      const wo = items.some(i => i._e.slot === 'outer' && i._e.water);
      weather = wo ? 1 : hasOuter ? .6 : .35;
      if (!wo) notes.push('pioggia: nessun capospalla impermeabile, porta un ombrello');
      const sh = items.find(i => i._e.slot === 'shoes');
      if (sh && sh._e.water) weather = Math.min(1, weather + .1);
      if (sh && sh._e.lightShoe) weather -= .1;
    }
    if (wx.windy && items.some(i => i._e.wind)) weather = Math.min(1, weather + .15);
    if (wx.hot && hasOuter) weather -= .3;
    if (wx.feels != null && wx.feels >= 28 && core.filter(i => i._e.color && i._e.color.l < .25).length >= 2) weather -= .05; // il nero assorbe il sole
    // forte escursione termica: contano gli strati che si tolgono
    if (wx.swing >= 7 && (hasOuter || items.some(i => i._e.slot === 'knit'))) weather = Math.min(1, weather + .1);
    return { thermal, weather: clamp(weather, 0, 1), total, notes };
  }
  const isSuitSet = items => items.some(i => i._e.fullKind === 'suit');
  function scoreSet(items, ctx, rec) {
    const det = ctx.det;
    const f = formalityFit(items, det), cr = colorHarmony(items, ctx), pat = patternScore(items, det), co = coherence(items), p = personalFit(items, ctx), tw = thermalAndWeather(items, ctx), pr = proportions(items, det), us = userAffinity(items, ctx);
    let s = 100 * (.26 * f + .20 * cr * pat.v + .10 * co + .09 * p + .17 * tw.thermal + .08 * tw.weather + .04 * pr + .06 * us.v);
    const jacketed = isSuitSet(items) || items.some(i => i._e.jacket);
    if (det.floor >= 4) {
      if (jacketed) s += 4;
      else if (ctx.gender === 'uomo' && !(ctx.wx.feels != null && ctx.wx.feels >= 27)) s -= 6; // codice formale senza giacca (se non fa troppo caldo)
    } else if (det.id === 'business_casual' && jacketed) s += 3;
    // completo coordinato: giacca e pantalone scuri/formali della stessa famiglia di colore
    const jk = items.find(i => i._e.jacket && i.formality >= 4), bt = items.find(i => i._e.slot === 'bottom' && i.formality >= 4);
    if (jk && bt && jk._e.color && bt._e.color && jk._e.color.family === bt._e.color.family && jk._e.color.l < .4) s += 3;
    if (det.id !== 'sport' && items.some(i => i._e.sporty)) s -= 12; // capi sportivi ammessi nel casual, ma mai in testa
    let rp = 0;
    const core = items.filter(i => CORE.includes(i._e.slot));
    if (core.length && ((rec && rec.size) || ctx.mem)) {
      rp = Math.min(26, 20 * core.reduce((a, i) => a + Math.max((rec && rec.get(String(i.id))) || 0, wornRecency(ctx, i.id)), 0) / core.length);
    }
    return {
      score: clamp(s - rp, 0, 100),
      parts: { formalita: f, colori: cr, fantasie: pat.v, coerenza: co, personale: p, termico: tw.thermal, meteo: tw.weather, proporzioni: pr, gusti: us.v },
      total: tw.total, notes: tw.notes, patternNote: pat.note, rotation: rp, pairHits: us.pair
    };
  }

  /* ---------------------------------------------------------------- generazione */
  function buildPools(wardrobe, ctx, relaxed) {
    const pools = { top: [], knit: [], bottom: [], outer: [], full: [], shoes: [], hat: [], acc: [] };
    const reasons = [];
    wardrobe.forEach(it => {
      const why = blocked(it, ctx, relaxed);
      if (why) { reasons.push({ id: it.id, name: it.sub_category, why, slot: it._e.slot }); return; }
      if (pools[it._e.slot]) pools[it._e.slot].push(it);
    });
    return { pools: prune(pools, ctx), reasons };
  }
  // Tiene i capi migliori per categoria: l'enumerazione resta veloce anche con guardaroba grandi (telefono)
  function prune(pools, ctx) {
    const rec = recencyMap(loadLog());
    const solo = i => formalityFit([i], ctx.det) * .5 + (ctx.season && ['top', 'knit', 'outer', 'full'].includes(i._e.slot) ? cfit(i, ctx) * .25 : .15) + (Number(i.body_suitability_score) || 6) / 10 * .15 + (userAffinity([i], ctx).v - .5) * .2 - Math.min(.3, Math.max(rec.get(String(i.id)) || 0, wornRecency(ctx, i.id)) * .2);
    const lim = { top: 8, knit: 6, bottom: 8, outer: 6, full: 6, shoes: 6, hat: 4, acc: 12 };
    Object.keys(pools).forEach(k => { if (pools[k].length > lim[k]) pools[k] = pools[k].slice().sort((a, b) => solo(b) - solo(a)).slice(0, lim[k]); });
    return pools;
  }
  /* Regole di struttura: cosa può stare sopra cosa. Un abito completo accetta sopra solo un cappotto (mai una seconda giacca). */
  function layerOk(rest, cand) {
    const suit = isSuitSet(rest) || cand._e.fullKind === 'suit';
    if (suit && cand._e.slot === 'outer' && !cand._e.coat) return false;
    if (cand._e.slot === 'outer' && rest.some(i => i._e.slot === 'outer' && i !== cand)) return false;
    return true;
  }
  function enumerate(pools, ctx, rec) {
    const out = [];
    const hot = ctx.wx.feels != null && ctx.wx.feels >= 22;
    const knits = hot ? [] : pools.knit;
    const upper = [];
    pools.top.forEach(t => upper.push([t]));
    pools.knit.forEach(k => upper.push([k]));
    pools.top.forEach(t => knits.forEach(k => upper.push([t, k])));
    const outers = [null].concat(pools.outer.slice(0, 6));
    const push = parts => { const items = parts.filter(Boolean); out.push({ items, sc: scoreSet(items, ctx, rec) }); };
    if (pools.shoes.length) {
      for (const sh of pools.shoes) {
        for (const o of outers) {
          for (const u of upper) for (const b of pools.bottom) push([...u, b, o, sh]);
          for (const fu of pools.full) {
            const kind = fu._e.fullKind;
            if (kind === 'suit') {
              if (o && !o._e.coat) continue;                              // niente seconda giacca sopra l'abito
              pools.top.forEach(t => push([t, fu, o, sh]));                // camicia (o maglietta) sotto
              knits.forEach(k => push([k, fu, o, sh]));                    // dolcevita / maglia fine sotto
              if (!pools.top.length && !knits.length) push([fu, o, sh]);   // mancano camicie: la validazione lo segnala
            } else {
              push([fu, o, sh]);
              if (kind !== 'lounge') knits.forEach(k => push([fu, k, o, sh])); // cardigan/maglia sopra l'abito
            }
          }
        }
      }
    }
    return out;
  }
  /* Extra scelti per armonia con l'outfit, non "i primi che capitano" */
  function harmonyWith(base, cand, ctx) {
    const strict = ctx.det.floor >= 4;
    const ref = base.filter(i => i._e.color && VISIBLE.includes(i._e.slot));
    if (!ref.length || !cand._e.color) return .7;
    return ref.reduce((a, i) => a + pairHarmony(i._e.color, cand._e.color, strict), 0) / ref.length;
  }
  function beltMatch(belt, shoe) {
    const a = belt._e.color, b = shoe && shoe._e.color;
    if (!a || !b) return .6;
    if (a.family === b.family) return 1;
    const dark = x => /nero|grigio scuro|navy/.test(x.family), brown = x => /marrone|beige|terracotta|senape/.test(x.family);
    if ((dark(a) && dark(b)) || (brown(a) && brown(b))) return .85;
    return .35;                                                           // cintura e scarpe di famiglie diverse: stonano
  }
  function addExtras(items, pools, ctx) {
    const out = items.slice(); const wx = ctx.wx, det = ctx.det;
    const formalCode = det.floor >= 4, shoe = out.find(i => i._e.slot === 'shoes');
    const accBy = re => pools.acc.filter(a => re.test(norm(a.sub_category)));
    const best = (list, fn, min) => { let b = null, bv = -1; list.forEach(c => { const v = fn(c); if (v > bv) { bv = v; b = c; } }); return b && bv >= min ? b : null; };
    if (pools.hat.length && !formalCode && ((wx.feels != null && wx.feels < 6) || det.id === 'sport')) {
      const h = best(pools.hat.filter(x => wx.feels == null || x.warmth_level >= 3 || det.id === 'sport'), c => harmonyWith(out, c, ctx) + c.warmth_level * .02, .5);
      if (h) out.push(h);
    }
    // Cintura: in tinta con le scarpe, solo se c'è un pantalone/abito con passanti, non per lo sport
    if (det.id !== 'sport' && out.some(i => i._e.beltable)) {
      const bt = out.find(i => i._e.beltable);
      const belt = best(accBy(/cintur/).filter(c => !(formalCode && /tessuto|intrecciata/.test(norm(c.sub_category)))), c => beltMatch(c, shoe) * .7 + (1 - Math.min(1, Math.abs(c.formality - bt.formality) / 4)) * .3, .65);
      if (belt) out.push(belt);
    }
    // Cravatta / papillon nei codici formali, per l'uomo, con camicia
    const shirt = out.find(i => i._e.shirt) || (isSuitSet(out) && out.find(i => i._e.slot === 'top'));
    if (formalCode && ctx.gender === 'uomo' && shirt) {
      const bow = det.id === 'white_tie' || det.id === 'black_tie';
      const tie = best(accBy(bow ? /papillon/ : /cravatta/), c => harmonyWith(out, c, ctx) * .6 + (ctx.season ? cfit(c, ctx) : .7) * .4, .55);
      if (tie) out.push(tie);
    }
    if ((wx.feels != null && wx.feels <= 8) || (wx.windy && wx.feels != null && wx.feels <= 10)) {
      const scarf = best(accBy(/sciarpa|scaldacollo/), c => harmonyWith(out, c, ctx) * .6 + (ctx.season ? cfit(c, ctx) : .7) * .4, .5);
      if (scarf) out.push(scarf);
      const gl = best(accBy(/guant/).filter(c => !formalCode || /pelle/.test(norm(c.sub_category))), c => harmonyWith(out, c, ctx) * .7 + (1 - Math.min(1, Math.abs(c.formality - det.target) / 4)) * .3, .5);
      if (gl) out.push(gl);
    }
    return out;
  }
  // Diversità tra le alternative: i capi principali (top/bottom/intero) pesano più di scarpe e capospalla
  const OV_W = { top: 1, knit: .8, bottom: 1, full: 1.2, outer: .6, shoes: .5 };
  const overlap = (a, b) => {
    const idsB = new Set(b.map(i => String(i.id)));
    let shared = 0, wa = 0, wb = 0;
    a.forEach(i => { const w = OV_W[i._e.slot] || 0; wa += w; if (idsB.has(String(i.id))) shared += w; });
    b.forEach(i => { wb += OV_W[i._e.slot] || 0; });
    return Math.max(wa, wb) ? shared / Math.max(wa, wb) : 0;
  };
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
        const pen = chosen.length ? 18 * Math.max(...chosen.map(ch => overlap(ch.items, x.items))) : 0;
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
    const fulls = by('full'), suit = fulls.find(i => i._e.fullKind === 'suit');
    if (!by('shoes').length) hard.push('Mancano le scarpe.');
    if (by('shoes').length > 1) hard.push('Più di un paio di scarpe.');
    if (by('bottom').length > 1) hard.push('Più di un pantalone/gonna.');
    if (fulls.length > 1) hard.push('Più di un capo intero.');
    if (!fulls.length && !by('top').length && !by('knit').length) hard.push('Manca la parte superiore.');
    if (!fulls.length && !by('bottom').length) hard.push('Manca la parte inferiore.');
    if (fulls.length && by('bottom').length) hard.push('Un capo intero non va abbinato a pantaloni o gonna.');
    if (fulls.length && !suit && by('top').length && !fulls.some(f => f._e.fullKind === 'jumpsuit')) hard.push('Un abito intero non va abbinato a una t-shirt o camicia.');
    if (suit) {
      by('outer').filter(o => !o._e.coat).forEach(o => hard.push(o.sub_category + ': sopra un abito completo non va un\'altra giacca (solo cappotto o trench).'));
      if (!by('top').length && !by('knit').length) soft.push('Sotto l\'abito serve una camicia o una maglia fine.');
    }
    if (!relaxed) list.forEach(it => { const why = blocked(it, ctx, false); if (why && !it._e.excluded) hard.push(it.sub_category + ': ' + why + '.'); else if (it._e.excluded) hard.push(it.sub_category + ': ' + (it._e.excluded === 'gender' ? 'incoerente con il profilo' : 'non classificato') + '.'); });
    try {
      const r = D().check(list.map(i => i), det);
      (r.issues || []).forEach(i => (i.level === 'hard' ? (relaxed ? soft : hard) : soft).push(i.text));
    } catch (e) { /* check opzionale */ }
    // «più formale del necessario» di un solo gradino non è un problema (meglio curati che trasandati): non lo mostro
    list.forEach(it => { if (it.formality - (det.ceiling || det.target) <= 1 || (it._e.coat && wx.feels != null && wx.feels <= 10)) for (let k = soft.length - 1; k >= 0; k--) if (soft[k].indexOf(it.sub_category) === 0 && /più formale del necessario/.test(soft[k])) soft.splice(k, 1); });
    // Gelo: sotto i 5°C un outfit molto più leggero del necessario non si propone (es. vestitino + camicia a -1°C)
    if (!relaxed && wx.feels != null && wx.feels <= 5 && list.length && totalClo(list) < targetClo(wx.feels) - .62) hard.push('Troppo leggero per ' + Math.round(wx.feels) + '°C: serve almeno una maglia pesante o un capospalla caldo in più.');
    if (wx.feels != null || list.length) { const tw = thermalAndWeather(list, ctx); tw.notes.forEach(n => soft.push(n.charAt(0).toUpperCase() + n.slice(1) + '.')); }
    const pat = patternScore(list, det); if (pat.note && pat.v < .8) soft.push(pat.note.charAt(0).toUpperCase() + pat.note.slice(1) + '.');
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
    if (sc.patternNote && sc.parts.fantasie >= .95) bits.push(sc.patternNote);
    const sh = items.find(i => i._e.slot === 'shoes'), belt = items.find(i => i._e.slot === 'acc' && /cintur/.test(norm(i.sub_category)));
    if (belt && sh && beltMatch(belt, sh) >= .85) bits.push('cintura in tinta con le scarpe');
    if (items.some(i => /cravatta|papillon/.test(norm(i.sub_category)))) bits.push('cravatta scelta in armonia con camicia e abito');
    if (sc.pairHits > 0) bits.push('abbinamento che hai già salvato o amato');
    if (ctx.wx.feels != null) bits.push(Math.round(ctx.wx.feels) + '°C percepiti: ' + (Math.abs(sc.total - targetClo(ctx.wx.feels)) <= .35 ? 'calore giusto' : sc.total < targetClo(ctx.wx.feels) ? 'un po\' leggero' : 'un po\' caldo'));
    return bits.join(' · ') + '.';
  }
  function explainEmpty(wardrobe, reasons, ctx) {
    const msgs = [];
    const have = s => wardrobe.some(i => i._e.slot === s && !i._e.excluded);
    [['shoes', 'scarpe'], ['bottom', 'pantaloni o gonne']].forEach(([slot, label]) => {
      const why = reasons.filter(r => r.slot === slot);
      if (!have(slot) && !wardrobe.some(i => i._e.slot === 'full' && !i._e.excluded)) msgs.push('Nel tuo armadio non ci sono ' + label + '.');
      else if (why.length && !wardrobe.some(i => i._e.slot === slot && !blocked(i, ctx, true))) msgs.push('Nessuna delle tue ' + label + ' è adatta a «' + ctx.det.label + '»' + (ctx.wx.feels != null ? ' con questo meteo' : '') + ' (' + [...new Set(why.map(r => r.why))].slice(0, 2).join('; ') + ').');
    });
    return msgs;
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
        if (low.length) warnings.unshift('Sotto il livello richiesto: ' + low.join(', ') + '.');
        warnings.unshift('Ripiego: nessun capo pienamente adatto a «' + ctx.det.label + '».');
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
    if (!outfits.length) { diag.push('Nessun outfit possibile con i capi disponibili per «' + ctx.det.label + '».'); diag.push(...explainEmpty(wardrobe, reasons, ctx)); }
    return { outfits, gaps, fixes, excluded, diagnostics: diag, ctx: { det: ctx.det.id, label: ctx.det.label, feels: ctx.wx.feels, rain: ctx.wx.rain }, compromise, blockedReasons: reasons };
  }

  /* ---------------------------------------------------------------- API: vet (valida e ripara outfit esterni) */
  function bestReplacement(items, bad, pools, ctx, rec) {
    const slot = bad._e.slot;
    const rest = items.filter(i => i !== bad);
    const cand = (pools[slot] || []).filter(c => !items.some(i => String(i.id) === String(c.id)) && layerOk(rest, c));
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
  /* Registro delle proposte mostrate (rotazione). Ignora i rendering ripetuti dello stesso set (annulla/sostituzioni). */
  function logShown(outfits) {
    try {
      const log = loadLog();
      const key = ids => ids.slice().sort().join(',');
      const recent = new Set(log.slice(-4).map(e => key(e.ids || [])));
      (outfits || []).slice(0, 2).forEach(o => {
        const ids = (o.item_ids || []).map(String);
        if (!ids.length || recent.has(key(ids))) return;
        log.push({ t: Date.now(), ids });
      });
      root.localStorage.setItem(LOG_KEY, JSON.stringify(log.slice(-12)));
    } catch (e) { /* storage non disponibile */ }
  }

  root.StylistaOutfitEngine = { generate, vet, effectiveWardrobe, canon, validate, logShown, detFor, targetClo, totalClo, pairHarmony, colorInfo, genderOf, makeCtx, blocked, inferPattern, _internal: { scoreSet, buildPools, loadLog, coherence, colorHarmony, patternScore, proportions, userAffinity, thermalAndWeather, layerOk, addExtras, overlap } };
})();
