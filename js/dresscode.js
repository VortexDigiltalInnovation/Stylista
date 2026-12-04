/* Stylista · Codici di abbigliamento e armocromia
   Fonte: PDF "Guida ai Codici di Abbigliamento e Armocromia" (7 livelli di formalità, galateo delle occasioni,
   4 stagioni cromatiche). Caricato DOPO app.js: sostituisce i vecchi controlli di formalità con regole uniche. */
(function () {
  'use strict';
  const S = window.StylistaStandards;
  const norm = S.norm;

  /* ---------- 1. I sette codici (floor = formalità minima dei capi, target = ideale, ceiling = massima) ---------- */
  const CODES = {
    white_tie: { n: 1, label: 'White Tie', sub: 'Cravatta bianca', floor: 5, target: 5, ceiling: 5, evening: true,
      what: 'Ricevimenti di Stato, balli, prime di gala, cerimonie solenni. Solo dopo le 18:00.',
      men: 'Frac nero con code, gilet bianco in piqué, camicia bianca con collo diplomatico e gemelli, papillon bianco, stringate in vernice nera, calze lunghe in seta nera.',
      women: 'Abito lungo fino a terra in tessuti preziosi (seta, raso, velluto, organza), spalle coperte da stola, guanti lunghi bianchi se senza maniche, gioielli importanti, acconciatura raccolta, pochette rigida.' },
    black_tie: { n: 2, label: 'Black Tie', sub: 'Cravatta nera', floor: 5, target: 5, ceiling: 5, evening: true,
      what: 'Serate di gala, premiazioni, cene benefiche, matrimoni serali molto formali, prime teatrali. Solo dopo le 18:00.',
      men: 'Smoking nero o blu notte con revers a lancia o sciallati, camicia bianca plissettata, papillon nero in seta, fascia o gilet nero, calzature in vernice o vitello a specchio.',
      women: 'Abito lungo fino alla caviglia o a terra, oppure abito da sera molto raffinato midi (tea-length); ammesso anche lo smoking femminile sartoriale. Chiffon, crêpe, velluto; tacchi alti o sandali gioiello; borsa compatta.' },
    formal: { n: 3, label: 'Formal', sub: 'Business Formal', floor: 4, target: 5, ceiling: 5, evening: false,
      what: 'Matrimoni diurni, cerimonie religiose, funerali, udienze, consigli di amministrazione, incontri istituzionali.',
      men: 'Abito intero blu scuro o grigio antracite in lana pettinata, camicia bianca o azzurra, cravatta in seta sobria, fazzoletto bianco, stringate Oxford o Derby nere o testa di moro, cintura coordinata.',
      women: 'Tailleur pantalone o con gonna al ginocchio in tessuti strutturati, oppure abito a tubino o svasato con maniche o giacca. Colori sobri (navy, grigio, bordeaux, verde bosco, pastello tenue di giorno), collant velati, décolleté chiuse con tacco medio 4–7 cm, borsa strutturata.' },
    cocktail: { n: 4, label: 'Cocktail', sub: 'Semi-formal', floor: 4, target: 4, ceiling: 5, evening: false,
      what: 'Ricevimenti pomeridiani o serali, vernissage, feste aziendali, lauree, battesimi, matrimoni non solenni.',
      men: 'Abito sartoriale blu, grigio medio o nei toni stagionali (beige, verde oliva, lino-lana d\'estate); camicia con cravatta leggera in maglia di seta o primo bottone slacciato; Derby o mocassini in pelle liscia o scamosciata.',
      women: 'Abito al ginocchio o midi di taglio ricercato, jumpsuit in crêpe di seta o completo giacca-pantalone fluido. Colori più intensi, stampe discrete e dettagli luminosi; sandali con tacco, slingback o décolleté; clutch.' },
    business_casual: { n: 5, label: 'Business Casual', sub: 'Ufficio', floor: 3, target: 4, ceiling: 5, evening: false,
      what: 'Ufficio quotidiano, riunioni con clienti, conferenze di settore, pranzi professionali.',
      men: 'Blazer blu o giacca in lana, flanella o cotone strutturato; camicia Oxford, popeline o twill; pantaloni sartoriali o chino ben stirati (niente denim); Derby, mocassini o Chelsea in pelle.',
      women: 'Blazer sartoriale, tweed leggero o cardigan strutturato; blusa in seta o viscosa, camicia sartoriale o maglia fine; pantaloni a sigaretta o palazzo, gonna midi; mocassini, ballerine a punta, slingback o décolleté con tacco basso.' },
    smart_casual: { n: 6, label: 'Smart Casual', sub: 'Cene, cultura, brunch', floor: 2, target: 3, ceiling: 4, evening: false,
      what: 'Cene tra amici, eventi culturali informali, brunch, viaggi di lavoro, ambienti creativi.',
      men: 'Giacca sfoderata, overshirt, trench o giubbotto in pelle pulita; polo in maglia fine, camicia button-down o t-shirt pesante sotto giacca; chino, velluto a coste o jeans scuri senza strappi; mocassini scamosciati, polacchine o sneaker minimaliste in pelle.',
      women: 'Blazer morbido, trench o giacca in maglia fine; top in maglia, camicia in lino o cotone, blusa morbida; jeans puliti, pantaloni fluidi, gonna midi o al ginocchio; mocassini, ballerine, stivaletti o sneaker essenziali in pelle.' },
    casual: { n: 7, label: 'Casual', sub: 'Quotidiano e weekend', floor: 1, target: 2, ceiling: 3, evening: false,
      what: 'Commissioni, passeggiate, gite, tempo libero in famiglia, viaggi di piacere.',
      men: 'T-shirt in cotone pettinato, polo, camicie in flanella o lino, felpe pulite, jeans dritti o relaxed, chino o cargo asciutti, sneaker quotidiane.',
      women: 'T-shirt e maglieria morbida, jeans dritti o morbidi, chino elasticizzati, gonne midi in jersey o denim, giacche in denim o bomber, sneaker o sandali flat.' },
    sport: { n: 8, label: 'Sport', sub: 'Allenamento', floor: 1, target: 1, ceiling: 2, evening: false,
      what: 'Allenamento, corsa, palestra, escursioni.', men: 'Capi tecnici e traspiranti, scarpe da running o training.', women: 'Capi tecnici e traspiranti, scarpe da running o training.' }
  };

  /* ---------- 2. Riconoscimento dell'occasione ---------- */
  const has = (t, re) => re.test(t);
  function detect(text, opts) {
    opts = opts || {};
    const raw = String(text || '');
    const t = ' ' + norm(raw) + ' ';
    const flags = { wedding: false, funeral: false, religious: false, couple: false, optional: false, summer: false, evening: false, day: false };
    flags.wedding = has(t, / (matrimonio|nozze|sposi|wedding) /);
    flags.funeral = has(t, / (funerale|funerali|commemorazione|veglia|esequie|camera ardente) /);
    flags.religious = has(t, / (chiesa|cerimonia religiosa|funzione|messa|battesimo|comunione|cresima|moschea|tempio|sinagoga|luogo di culto|santuario) /) || flags.funeral;
    flags.couple = has(t, / (coppia|insieme al mio partner|con il mio partner|con la mia compagna|con il mio compagno|con mia moglie|con mio marito|in due) /);
    flags.optional = has(t, / optional /);
    flags.summer = has(t, / (summer|estate|estivo|estiva|balneare|spiaggia|mare) /) && has(t, / black tie /);
    // Orario: ore esplicite o parole chiave
    let hour = null;
    const m = raw.toLowerCase().match(/(?:alle|ore|h)\s*(\d{1,2})(?:[:.h](\d{2}))?/);
    if (m) hour = Number(m[1]);
    if (has(t, / (sera|serata|stasera|notte|serale|cena di gala|dopo cena) /) || (hour != null && hour >= 18 && hour <= 24)) flags.evening = true;
    if (has(t, / (mattina|mattino|pomeriggio|diurno|diurna|pranzo|di giorno|mezzogiorno) /) || (hour != null && hour < 18)) flags.day = true;

    let id = null;
    if (has(t, / (sport|palestra|corsa|allenamento|running|fitness|yoga|trekking|escursione|jogging|crossfit|nuoto) /)) id = 'sport';
    else if (has(t, / (white tie|cravatta bianca|frac|ballo in costume|ricevimento di stato|cerimonia nobiliare|ballo di gala|prima operistica) /)) id = 'white_tie';
    else if (has(t, / (black tie|cravatta nera|smoking|tuxedo|gala|premiazione|premiazioni|cena benefica|prima teatrale|prima della scala|serata di gala|serata di premiazione|opera) /)) id = 'black_tie';
    else if (flags.wedding) id = has(t, / (informale|semplice|in giardino|casual|civile in comune) /) ? 'cocktail' : (flags.evening && !flags.day ? 'black_tie' : 'formal');
    else if (flags.funeral || has(t, / (cerimonia religiosa|cerimonia|chiesa|funzione|messa|udienza|consiglio di amministrazione|cda|istituzionale|business formal|formale|cerimonia ufficiale|incontro istituzionale|tribunale|laurea magistrale discussione) /)) id = 'formal';
    else if (has(t, / (cocktail|vernissage|festa aziendale|laurea|battesimo|ricevimento|inaugurazione|aperitivo elegante|semi formal|semiformal|festa elegante|anniversario|cena elegante|serata elegante|evento elegante) /)) id = 'cocktail';
    else if (has(t, / (ufficio|lavoro|riunione|clienti|conferenza|pranzo professionale|colloquio|business|presentazione|meeting|smart working in sede|business casual) /)) id = 'business_casual';
    else if (has(t, / (smart casual|cena|aperitivo|evento culturale|mostra|museo|teatro|cinema|brunch|viaggio di lavoro|creativo|concerto|appuntamento|uscita|date|ristorante|compleanno|festa) /)) id = 'smart_casual';
    else if (has(t, / (casual|casa|relax|passeggiata|gita|commissioni|weekend|tempo libero|spiaggia|piscina|viaggio|shopping|famiglia|spesa) /)) id = 'casual';
    const known = !!id;
    if (!id) id = opts.fallback || 'smart_casual';
    const code = CODES[id];
    // I codici da gran sera sono sempre serali
    if (code.evening) flags.evening = true;
    // Un look "formal" con orario serale e senza indicazioni diurne diventa Black Tie solo per matrimonio (gestito sopra)
    let floor = code.floor, target = code.target, ceiling = code.ceiling;
    if (id === 'black_tie' && (flags.optional)) { floor = 4; target = 5; }
    if (id === 'black_tie' && flags.summer) { floor = 4; }
    const notes = [];
    if (code.evening) notes.push('Si indossa esclusivamente dopo le 18:00.');
    if (id === 'black_tie' && flags.optional) notes.push('Black Tie Optional: l\u2019uomo può sostituire lo smoking con un abito scuro e cravatta sobria.');
    if (id === 'black_tie' && flags.summer) notes.push('Summer Black Tie: ammessa giacca da smoking bianca o avorio con pantaloni neri.');
    if (flags.wedding) notes.push('Invitati: bianco, avorio e champagne sono riservati alla sposa.' + (flags.evening ? ' Di sera sono ammessi colori profondi e tessuti preziosi.' : ' Di giorno meglio evitare il nero totale; vanno bene pastello, colori medi e stampe floreali discrete.'));
    if (flags.religious) notes.push('Luoghi di culto: spalle e scollature coperte, orli non sopra il ginocchio.');
    if (flags.funeral) notes.push('Funerali: nero, blu notte o grigio antracite, linee sobrie, niente gioielli vistosi; occhiali da sole solo all\u2019aperto.');
    if (flags.couple) notes.push('In coppia il livello di formalità dei due abiti deve essere equivalente.');
    return { id, code, label: code.label, sub: code.sub, known, flags, floor, target, ceiling, notes, hour };
  }

  /* ---------- 3. Armocromia (4 stagioni) ---------- */
  const SEASONS = {
    /* Allineato a SEASON_COLORS (makeup-engine): filo conduttore unico armocromia */
    inverno: {
      label: 'Inverno', temp: 'freddo', value: 'profondo', chroma: 'brillante', contrast: 'alto',
      palette: 'nero puro, bianco ottico, blu notte, blu reale, grigio antracite, bordeaux freddo, verde smeraldo, rosso ciliegia, fucsia, magenta, prugna, viola imperiale',
      metals: 'argento, oro bianco, platino',
      neutrals: 'nero, bianco ottico e blu notte',
      white: 'bianco ottico',
      avoid: 'avorio, crema, terracotta, senape, oro giallo caldo',
      nearFace: 'solo palette fredda e contrastata; nero e bianco ottico sono amici'
    },
    estate: {
      label: 'Estate', temp: 'freddo', value: 'chiaro', chroma: 'soft', contrast: 'basso-medio',
      palette: 'blu avio, grigio perla, tortora freddo, bianco latte, azzurro polvere, rosa antico, rosa cipria, lavanda, malva, verde salvia, menta, lilla',
      metals: 'argento satinato, oro bianco',
      neutrals: 'grigio perla, blu polvere e bianco latte',
      white: 'bianco latte',
      avoid: 'arancio, senape, oro giallo acceso, nero puro, fucsia acceso',
      nearFace: 'toni soft e polverosi; evita contrasti netti e caldi'
    },
    autunno: {
      label: 'Autunno', temp: 'caldo', value: 'profondo', chroma: 'soft', contrast: 'medio-basso',
      palette: 'cammello, testa di moro, verde oliva, verde bosco, terracotta, ruggine, senape, ottanio caldo, bianco panna, cioccolato, mattone, bordeaux caldo, oro',
      metals: 'oro giallo, bronzo, rame, ottone',
      neutrals: 'testa di moro, beige caldo e blu petrolio',
      white: 'panna',
      avoid: 'bianco ottico, nero puro, fucsia, pastelli freddi, argento freddo',
      nearFace: 'toni caldi e terrosi; nero solo lontano dal viso se necessario'
    },
    primavera: {
      label: 'Primavera', temp: 'caldo', value: 'chiaro', chroma: 'brillante', contrast: 'medio-alto',
      palette: 'beige caldo, avorio, blu navy luminoso, corallo, pesca, albicocca, verde mela, verde prato, turchese, giallo luminoso, aqua, salmone, cammello chiaro',
      metals: 'oro giallo lucido, oro rosa',
      neutrals: 'cammello chiaro, avorio e blu brillante',
      white: 'avorio',
      avoid: 'nero assoluto, grigio antracite, pastelli freddi, bordeaux scuro',
      nearFace: 'toni caldi e luminosi; nero assoluto da evitare vicino al viso'
    }
  };
  // [espressione, {stagione: affinità 0-1}] — la prima riga che corrisponde vince
  const COLOR_MAP = [
    [/bianco latte|latte/, { estate: 1, inverno: .35 }],
    [/bianco gesso|gesso/, { estate: 1, inverno: .4 }],
    [/bianco panna|panna|crema|ecru|écru/, { autunno: 1, primavera: .6, estate: .3 }],
    [/avorio|ivory/, { primavera: 1, autunno: .7 }],
    [/bianco ottico|bianco/, { inverno: 1, estate: .6, primavera: .35, autunno: .3 }],
    [/nero/, { inverno: 1, estate: .3, autunno: .3, primavera: .2 }],
    [/blu notte|notte|midnight/, { inverno: 1, estate: .4, autunno: .3 }],
    [/blu reale|royal|cobalto|elettrico/, { inverno: 1, primavera: .6, estate: .3 }],
    [/petrolio|ottanio|teal/, { autunno: 1, inverno: .45 }],
    [/blu navy|navy|marine|blu scuro/, { primavera: .85, inverno: .85, estate: .5, autunno: .4 }],
    [/avio|azzurro|celeste|polvere|sky|light blue/, { estate: 1, primavera: .5, inverno: .3 }],
    [/blu/, { inverno: .7, estate: .6, primavera: .6, autunno: .3 }],
    [/antracite|carbone/, { inverno: 1, estate: .7, autunno: .3 }],
    [/perla|tortora freddo|grigio chiaro/, { estate: 1, inverno: .4 }],
    [/tortora/, { estate: .8, autunno: .6 }],
    [/grigio|gray|grey/, { inverno: .7, estate: .8, primavera: .35, autunno: .3 }],
    [/cammello|camel/, { autunno: 1, primavera: .8 }],
    [/testa di moro|moro|cioccolato|marrone scuro|ebano/, { autunno: 1, inverno: .35, primavera: .35 }],
    [/marrone|brown|caffe|caffè|cognac|tabacco/, { autunno: 1, primavera: .5, inverno: .25 }],
    [/beige|sabbia|nocciola|naturale/, { primavera: 1, autunno: .8, estate: .3, inverno: .2 }],
    [/oliva|kaki|khaki|militare/, { autunno: 1, primavera: .3 }],
    [/bosco|verde scuro|verde bottiglia|foresta/, { autunno: 1, inverno: .65 }],
    [/salvia|menta/, { estate: 1, primavera: .4 }],
    [/smeraldo/, { inverno: 1, primavera: .45 }],
    [/verde mela|lime|acido|pistacchio/, { primavera: 1, autunno: .3 }],
    [/turchese|acqua|acquamarina/, { primavera: 1, estate: .45, inverno: .3 }],
    [/verde/, { autunno: .6, primavera: .6, inverno: .5, estate: .5 }],
    [/terracotta|mattone|ruggine|rame|bruciato/, { autunno: 1, primavera: .35 }],
    [/senape|mostarda|ocra|curry/, { autunno: 1, primavera: .6 }],
    [/girasole|giallo/, { primavera: 1, autunno: .65, inverno: .2, estate: .2 }],
    [/corallo|pesca|salmone|albicocca/, { primavera: 1, autunno: .5 }],
    [/arancio|arancione/, { primavera: .8, autunno: .8 }],
    [/ciliegia|rosso intenso|rosso/, { inverno: 1, primavera: .5, autunno: .35, estate: .3 }],
    [/borgogna|bordeaux|burgundy|vino|amaranto|granata/, { inverno: 1, autunno: .6, estate: .3 }],
    [/cipria|rosa antico|rosa/, { estate: 1, primavera: .45, inverno: .35, autunno: .2 }],
    [/fucsia|magenta/, { inverno: 1, estate: .35, primavera: .3 }],
    [/lavanda|lilla|malva|glicine/, { estate: 1, inverno: .3 }],
    [/prugna|melanzana|viola/, { inverno: .8, estate: .45, autunno: .4 }],
    [/argento/, { inverno: 1, estate: 1 }],
    [/oro|dorato|bronzo|ottone/, { autunno: 1, primavera: 1 }]
  ];
  function seasonOf(profile) {
    const s = norm(profile && profile.color_season);
    for (const k of Object.keys(SEASONS)) if (s.includes(k)) return k;
    return null;
  }
  function colorFit(name, season) {
    const t = norm(name);
    if (!t || t === 'n d') return 0.6;
    for (const [re, map] of COLOR_MAP) if (re.test(t)) return map[season] != null ? map[season] : 0.15;
    return 0.5;
  }
  const NEAR = new Set(['top', 'outerwear', 'full_body', 'hat']);
  function isNearFace(it) {
    if (!it) return false;
    if (NEAR.has(it.category)) return true;
    if (it.category === 'accessories') return /sciarpa|scaldacollo|foulard|cravatta|papillon/.test(norm(it.sub_category));
    return false;
  }
  // Peso per la selezione locale: vicino al viso la palette conta molto, lontano dal viso quasi nulla
  function colorWeight(it, profile) {
    const season = seasonOf(profile);
    if (!season) return 1;
    let f = colorFit(it.primary_color, season);
    if (isNearFace(it)) return 0.25 + 1.45 * f;
    return 0.85 + 0.35 * f;
  }
  function colorNotes(items, profile, det) {
    const season = seasonOf(profile);
    if (!season) return [];
    const S_ = SEASONS[season], notes = [], near = items.filter(isNearFace);
    const out = near.filter(it => colorFit(it.primary_color, season) < 0.5 && !/nero/.test(norm(it.primary_color)));
    const blackNear = near.filter(it => /nero/.test(norm(it.primary_color)) && season !== 'inverno');
    if (out.length) notes.push('Vicino al viso ' + out.map(i => i.sub_category).join(', ') + ' (' + out.map(i => i.primary_color).join(', ') + ') esce dalla palette ' + S_.label + ': meglio ' + S_.neutrals + '.');
    if (blackNear.length) notes.push('Il nero puro valorizza solo l\u2019Inverno: per ' + S_.label + ' inserisci vicino al viso una camicia, un foulard o una sciarpa in ' + S_.white + ', o scegli una scollatura più ampia.');
    const far = items.filter(it => !isNearFace(it) && it.category !== 'intimo' && colorFit(it.primary_color, season) < 0.5);
    if (far.length && !out.length) notes.push(far.map(i => i.sub_category).join(', ') + ' è fuori palette ma lontano dal viso: va bene perché la parte alta è in palette ' + S_.label + '.');
    notes.push('Metalli e gioielli ' + S_.label + ': ' + S_.metals + '.');
    return notes;
  }

  /* ---------- 4. Controllo di un outfit ---------- */
  const persona = () => (document.body && document.body.dataset && document.body.dataset.persona) || '';
  const leafOf = it => S.match(it && it.sub_category) || null;
  const cat = it => it.category;
  const isDark = c => /nero|notte|antracite|navy|blu scuro|grigio scuro|carbone|moro/.test(norm(c));
  const isBride = c => /bianco|avorio|champagne|panna|ecru|crema/.test(norm(c));
  const HARD_CASUAL = /pantaloncin|shorts|bermuda|costume|canotta|crop top|ciabatte|infradito|pigiama|vestaglia|accappatoio|tuta coordinata|completo tecnico|doposci|calzamaglia|fleece|pile|hoodie|k-way|antivento/;
  const SPORT_ONLY = /running|palestra|training|trekking|calcetto|tennis|tuta coordinata|completo tecnico|pantaloncini sportivi|hoodie|felpa con cappuccio|felpa con zip|pile|k-way|antivento/;
  function check(items, det, ctx) {
    ctx = ctx || {};
    const issues = [], per = persona();
    const list = (items || []).filter(Boolean);
    const core = list.filter(it => !['accessories', 'intimo', 'hat'].includes(cat(it)));
    const label = det.label;
    const add = (level, text) => issues.push({ level, text });
    const nm = it => it.sub_category || it.category;
    core.forEach(it => {
      const f = Number(it.formality) || 3, l = leafOf(it), t = norm(it.sub_category);
      if (f < det.floor) add('hard', nm(it) + ' (formalità ' + f + '/5) è troppo informale per ' + label + ': serve almeno ' + det.floor + '/5.');
      else if (det.ceiling && f > det.ceiling) add('soft', nm(it) + ' è più formale del necessario per ' + label + '.');
      if (det.target >= 3 && HARD_CASUAL.test(t)) add('hard', nm(it) + ' non è adatto a ' + label + '.');
      if (det.id === 'smart_casual' && SPORT_ONLY.test(t)) add('hard', nm(it) + ' è un capo sportivo: lo Smart Casual evita indumenti sportivi.');
      if (det.id === 'business_casual' && /jeans/.test(t)) add('hard', nm(it) + ': nel Business Casual niente denim.');
      const eveningOnly = /smoking|tight|abito da sera|frac/.test(t);
      if (eveningOnly && !det.flags.evening && det.id !== 'white_tie' && det.id !== 'black_tie') add('hard', nm(it) + ' è un capo da gran sera: si indossa solo dopo le 18:00.');
    });
    list.filter(it => /papillon/.test(norm(it.sub_category))).forEach(it => { if (!det.flags.evening && !['white_tie', 'black_tie'].includes(det.id)) add('soft', 'Il papillon è da gran sera.'); });
    // Gran sera: capo giusto
    const wholeIds = new Set(list.map(it => (leafOf(it) || {}).label));
    if (det.id === 'white_tie' || (det.id === 'black_tie' && !det.flags.optional)) {
      const okFull = list.some(it => /smoking|tight|abito da sera/.test(norm(it.sub_category)) || (det.id === 'black_tie' && /abito completo/.test(norm(it.sub_category)) && det.flags.summer));
      if (!okFull) add('hard', (det.id === 'white_tie' ? 'Per il White Tie serve frac (o abito lungo da gran sera)' : 'Per il Black Tie serve smoking (o abito lungo/da sera)') + ': nell\u2019outfit manca.');
    }
    if (det.id === 'formal' && per !== 'donna') {
      if (!list.some(it => /abito completo|blazer|giacca/.test(norm(it.sub_category)) || it.category === 'full_body')) add('soft', 'Per il Formal serve abito intero o giacca coordinata.');
    }
    // Scarpe
    const shoes = list.find(it => it.category === 'shoes');
    const flaggedShoes = shoes && issues.some(i => i.level === 'hard' && i.text.indexOf((shoes.sub_category || shoes.category) + ' ') === 0);
    if (shoes && !flaggedShoes) {
      const sl = leafOf(shoes), fam = sl ? sl.family : '';
      if (det.floor >= 4 && fam !== 'Smart e Formali' && !/chelsea/.test(norm(shoes.sub_category))) add('hard', nm(shoes) + ' non è una calzatura formale: per ' + label + ' servono stringate, mocassini, décolleté o simili.');
      if (['white_tie', 'black_tie'].includes(det.id) && per !== 'donna' && !/stringate|monk|fibbie/.test(norm(shoes.sub_category))) add('soft', 'Per i codici da gran sera le scarpe sono stringate in vernice nera.');
    }
    // Galateo di occasione
    if (det.flags.wedding) {
      list.forEach(it => {
        const visible = ['full_body', 'outerwear', 'bottom'].includes(cat(it)) || (cat(it) === 'top' && per !== 'uomo' && !/camicia/.test(norm(it.sub_category)));
        if (visible && isBride(it.primary_color)) add('hard', nm(it) + ' (' + it.primary_color + '): bianco, avorio e champagne sono riservati alla sposa.');
      });
      if (!det.flags.evening && core.length && core.every(it => /nero/.test(norm(it.primary_color)))) add('soft', 'Nei matrimoni diurni è preferibile evitare il nero totale.');
      if (per === 'uomo' && !det.flags.evening && det.id === 'formal') {
        const suit = list.find(it => /abito completo|blazer|giacca|spezzato/.test(norm(it.sub_category)));
        if (suit && !/blu|grigio|antracite|navy|notte/.test(norm(suit.primary_color))) add('soft', 'Per l\u2019uomo a un matrimonio diurno è indicato l\u2019abito blu o grigio con cravatta.');
      }
    }
    if (det.flags.funeral) {
      core.forEach(it => {
        const white = /bianco|azzurro|celeste/.test(norm(it.primary_color)) && /camicia|camicetta|blusa/.test(norm(it.sub_category));
        if (!isDark(it.primary_color) && !white) add('hard', nm(it) + ' (' + it.primary_color + '): ai funerali servono nero, blu notte o grigio antracite.');
      });
    }
    if (det.flags.religious) {
      list.forEach(it => { if (/canotta|smanicato|crop top|gonna corta|shorts|pantaloncin|bermuda/.test(norm(it.sub_category))) add('hard', nm(it) + ': nei luoghi di culto vanno coperte spalle e scollature e gli orli non salgono sopra il ginocchio.'); });
    }
    const hard = issues.filter(i => i.level === 'hard').length;
    return { issues, hard, soft: issues.length - hard, ok: hard === 0 };
  }

  /* ---------- 5. Testo per le AI ---------- */
  function promptFor(occasion, profile) {
    const det = detect(occasion), per = persona(), c = det.code;
    const lines = [
      'REGOLE DI ABBIGLIAMENTO (Guida ai Codici di Abbigliamento) — obbligatorie:',
      '- Codice rilevato: ' + c.label + ' (' + c.sub + '). ' + c.what,
      '- Livello di formalità dei capi (campo formality, 1-5): ogni capo principale deve avere almeno ' + det.floor + ' e idealmente ' + det.target + (det.ceiling < 5 ? ', non oltre ' + det.ceiling : '') + '.',
      per === 'uomo' ? '- Uomo: ' + c.men : per === 'donna' ? '- Donna: ' + c.women : '- Uomo: ' + c.men + '\n- Donna: ' + c.women
    ];
    if (det.notes.length) lines.push('- Galateo: ' + det.notes.join(' '));
    if (det.floor >= 3) lines.push('- Mai pantaloncini, bermuda, canotte, costumi, infradito/ciabatte, tute o capi sportivi.');
    if (det.id === 'business_casual') lines.push('- Business Casual: niente denim.');
    if (det.id === 'smart_casual') lines.push('- Smart Casual: capi curati e ben tagliati, niente indumenti sportivi, usurati o troppo disinvolti.');
    lines.push('- Cura del dettaglio: lunghezza di maniche e orli, stiratura, scarpe pulite, profumo discreto.');
    const season = seasonOf(profile);
    if (season) {
      const s = SEASONS[season];
      lines.push('ARMOCROMIA ' + s.label.toUpperCase() + ' (temp ' + s.temp + ', valore ' + s.value + ', chroma ' + s.chroma + '): palette ' + s.palette + '. Metalli: ' + s.metals + '. Vicino al viso (camicie, giacche, cravatte, sciarpe, foulard) usa solo colori della palette; un capo fuori palette è ammesso solo nella parte bassa del corpo se la parte alta è in palette. Neutri formali: ' + s.neutrals + '. Evita: ' + (s.avoid || '—') + '.' + (season !== 'inverno' ? ' Il nero puro è solo per l\u2019Inverno: se serve, inserisci vicino al viso un punto di bianco (' + s.white + ').' : '') + (s.nearFace ? ' Nota: ' + s.nearFace + '.' : ''));
    }
    lines.push('LIVELLO TERMICO (Guida Catalogazione): 1 >28°C, 2 22-28°C, 3 15-22°C, 4 5-15°C, 5 <5°C. Rispetta il campo warmth_level in base alla temperatura e costruisci il layering base → mid-layer → outer-layer (layering_role).');
    return lines.join('\n');
  }
  const thermalForTemp = t => t == null || !isFinite(t) ? null : t > 28 ? 1 : t > 22 ? 2 : t > 15 ? 3 : t > 5 ? 4 : 5;

  /* ---------- 6. Collegamento con il resto dell'app ---------- */
  const occasionText = () => ((document.getElementById('occasionInput') || {}).value || (document.getElementById('homeOccasionInput') || {}).value || '');
  window.stylistaDetectDressCode = detect;
  window.stylistaDressCodePrompt = occasion => { try { return promptFor(occasion, (typeof state !== 'undefined' && state.profile) || null); } catch (e) { return ''; } };
  window.stylistaOccasionLevel = function (t) {
    const d = detect(t);
    if (!d.known) return '';
    if (d.id === 'sport') return 'sport';
    if (['white_tie', 'black_tie', 'formal', 'cocktail'].includes(d.id)) return 'very';
    if (d.id === 'business_casual') return 'formal';
    return '';
  };
  window.stylistaOccasionFormalityFloor = function (t) { const d = detect(t); return d.known ? (d.id === 'sport' || d.id === 'casual' ? 0 : d.floor) : 0; };
  window.stylistaIsWhiteTie = t => detect(t).id === 'white_tie';
  window.stylistaHardCasual = it => HARD_CASUAL.test(norm(it && it.sub_category));
  // Il capo è ammissibile per il codice rilevato? (regole "dure" della Guida: formalità, galateo, orario)
  function itemFits(it, det) {
    if (['accessories', 'intimo'].includes(it.category)) return true;
    const t = norm(it.sub_category), fm = Number(it.formality) || 3;
    if (det.target >= 3 && HARD_CASUAL.test(t)) return false;
    if (det.id === 'smart_casual' && SPORT_ONLY.test(t)) return false;
    if (det.id === 'business_casual' && /jeans/.test(t)) return false;
    if (fm < det.floor) return false;
    // White Tie e Black Tie (non Optional/Summer): serve frac/smoking o abito da sera, non l'abito completo
    if ((det.id === 'white_tie' || (det.id === 'black_tie' && !det.flags.optional && !det.flags.summer)) && it.category === 'full_body' && /abito completo|tailleur|spezzato/.test(t)) return false;
    if (det.flags.wedding && ['full_body', 'outerwear', 'bottom'].includes(it.category) && isBride(it.primary_color)) return false;
    if (det.flags.funeral && !isDark(it.primary_color) && !(/camicia|camicetta|blusa/.test(t) && /bianco|azzurro/.test(norm(it.primary_color)))) return false;
    if (det.flags.religious && /canotta|smanicato|crop top|gonna corta/.test(t)) return false;
    if (!det.flags.evening && det.id !== 'white_tie' && det.id !== 'black_tie' && /smoking|tight|abito da sera|papillon/.test(t)) return false;
    return true;
  }
  // ctxOnly = true: occasione presa solo dai chip/dal testo della Home, ignorando il campo occasione dell'AI (che ha un valore predefinito)
  window.stylistaFormalFilter = function (items, level, ctxOnly) {
    let det = detect(ctxOnly ? ((document.getElementById('homeOccasionInput') || {}).value || '') : occasionText());
    // Occasione scelta con i chip (Sera, Lavoro, Cerimonia…) e non scritta: la traduco nel codice corrispondente
    if (!det.known) {
      // Occasione scelta con i chip: Cerimonia e Sera insieme = cerimonia serale (lo smoking e l'abito da sera sono ammessi)
      let keys = []; try { keys = String((window.stylistaDailyContext && window.stylistaDailyContext().chip) || '').split('+'); } catch (e) {}
      const evening = keys.includes('sera');
      if (keys.includes('cerimonia')) det = detect(evening ? 'cerimonia di sera' : 'cerimonia');
      else if (level === 'very') det = detect(evening ? 'serata elegante' : 'cocktail');
      else if (level === 'formal') det = detect('ufficio');
    }
    if (!level && !(det.known && det.target >= 3)) return items;
    const f = items.filter(it => {
      if (level === 'sport') return Number(it.formality) <= 3 || !(window.stylistaFormalItem && window.stylistaFormalItem(it));
      return itemFits(it, det);
    });
    const catOf = it => { const i = window.stylistaInferCategory && window.stylistaInferCategory(String(it.sub_category || '')); return (i === 'full_body' || i === 'hat') ? i : it.category; };
    const hasC = c => f.some(it => catOf(it) === c);
    return (hasC('full_body') || (hasC('top') && hasC('bottom'))) ? f : items;
  };
  window.stylistaFormalGuard = function (list) {
    try {
      if (!Array.isArray(list)) return list;
      const det = detect(occasionText());
      if (!det.known) return list;
      const byId = new Map((state.wardrobe || []).map(i => [String(i.id), i]));
      const verdicts = list.map(o => ({ o, r: check((o.item_ids || []).map(id => byId.get(String(id))).filter(Boolean), det) }));
      const ok = verdicts.filter(v => v.r.ok).map(v => v.o);
      if (ok.length) return ok;
      verdicts.forEach(v => { const first = v.r.issues.find(i => i.level === 'hard'); if (first) v.o.layering_and_shift_note = 'Attenzione: ' + first.text + ' ' + (v.o.layering_and_shift_note || ''); });
      return list;
    } catch (e) { return list; }
  };
  // Rapporto "perché funziona" per un outfit già scelto (usato nelle schede outfit)
  window.stylistaOutfitReport = function (items, occasion) {
    try {
      const det = detect(occasion || occasionText());
      const profile = (typeof state !== 'undefined' && state.profile) || null;
      const r = check(items, det);
      const core = (items || []).filter(it => !['accessories', 'intimo', 'hat'].includes(it.category));
      const avg = core.length ? core.reduce((a, i) => a + (Number(i.formality) || 3), 0) / core.length : null;
      return { det, avg, check: r, color: colorNotes(items || [], profile, det), season: seasonOf(profile) };
    } catch (e) { return null; }
  };
  window.StylistaDressCode = { CODES, SEASONS, detect, check, itemFits, colorWeight, colorFit, colorNotes, seasonOf, promptFor, thermalForTemp, isNearFace };

  /**
   * FILO CONDUTTORE UNICO (ispirato a Cladwell / Acloset / app armocromia IT):
   * Un solo contesto guida abiti, trucco e capelli.
   * Pilastri: armocromia (stagione) + silhouette + occasione/dress code.
   * Tutto il resto (armadio, studio, shopping) legge da qui.
   */
  function getThread(extra) {
    extra = extra || {};
    const profile = (typeof state !== 'undefined' && state.profile) || null;
    let season = seasonOf(profile);
    if (!season || season === 'non_definita') {
      const face = profile && profile.face;
      if (face && face.season) season = face.season;
    }
    if (!season || season === 'non_definita') season = null;
    const S = season ? SEASONS[season] : null;
    const body = (profile && profile.body_shape && profile.body_shape !== 'non_definita')
      ? profile.body_shape
      : (profile && profile.body && profile.body.body_shape) || null;
    const fit = (profile && profile.fit_preference) || 'regular';
    const occasionRaw = extra.occasion
      || (document.getElementById('homeOccasionInput') || {}).value
      || (document.getElementById('occasionInput') || {}).value
      || (document.getElementById('makeupEvent') || {}).value
      || '';
    const det = detect(occasionRaw);
    const Eng = typeof window !== 'undefined' ? window.StylistaMakeupEngine : null;
    const sc = (Eng && Eng.SEASON_COLORS && season) ? Eng.SEASON_COLORS[season] : null;
    const rules = Array.isArray(profile && profile.styling_rules) ? profile.styling_rules.slice(0, 6) : [];
    if (S && !rules.length) {
      rules.push('Palette ' + S.label + ': ' + S.palette);
      rules.push('Metalli: ' + S.metals);
    }
    return {
      ready: !!(season || body || det.known),
      profile,
      season: season || null,
      seasonLabel: S ? S.label : null,
      temp: S ? S.temp : null,
      palette: S ? S.palette : (sc && sc.clothing) || null,
      metals: S ? S.metals : (sc && sc.metals) || null,
      neutrals: S ? S.neutrals : null,
      white: S ? S.white : null,
      avoid: S ? S.avoid : (sc && sc.avoid) || null,
      body_shape: body,
      fit_preference: fit,
      face: (profile && profile.face) || null,
      bodyMetrics: (profile && profile.body) || null,
      occasion: det,
      occasionText: occasionRaw,
      styling_rules: rules,
      makeupNote: sc ? sc.makeupNote : null,
      hairNames: sc && sc.hairNames ? sc.hairNames : [],
      // helper per ranking locale capi
      scoreItem(it) {
        if (!it) return 0.5;
        let s = 0.5;
        if (season) s = colorFit(it.primary_color, season);
        if (det.known) {
          try { if (itemFits(it, det)) s += 0.08; else s -= 0.05; } catch (e) {}
        }
        const bs = Number(it.body_suitability_score);
        if (!Number.isNaN(bs)) s += (bs - 5) * 0.03;
        return Math.max(0, Math.min(1.2, s));
      },
      summaryLine() {
        const parts = [];
        if (S) parts.push('Armocromia ' + S.label);
        if (body) parts.push('silhouette ' + body);
        if (det.known) parts.push(det.label || det.id);
        return parts.length ? parts.join(' · ') : 'Imposta il profilo (foto) per attivare il filo unico';
      }
    };
  }
  window.StylistaThread = { get: getThread, SEASONS };
  window.stylistaGetThread = getThread;

  /* Indicatore del codice sotto il campo occasione (Home e Stylist) */
  function badge() {
    ['homeOccasionInput', 'occasionInput'].forEach(id => {
      const input = document.getElementById(id);
      if (!input || input.dataset.dcBound) return;
      input.dataset.dcBound = '1';
      const box = document.createElement('div');
      box.className = 'dresscode-chip'; box.id = id + 'Code'; box.hidden = true; box.setAttribute('aria-live', 'polite');
      input.insertAdjacentElement('afterend', box);
      const upd = () => {
        const v = input.value.trim();
        if (!v) { box.hidden = true; return; }
        const d = detect(v);
        if (!d.known) { box.hidden = true; return; }
        box.hidden = false;
        box.innerHTML = '<span class="dc-kicker">Codice</span><strong>' + d.label + '</strong><span class="dc-sub">' + d.sub + ' · formalità ' + (d.floor === d.target ? d.target : d.floor + '–' + Math.max(d.target, d.floor)) + '/5' + (d.flags.evening ? ' · sera' : '') + '</span>';
      };
      input.addEventListener('input', upd); upd();
    });
  }
  badge();
  document.addEventListener('wardrobe:navigate', badge);
})();
