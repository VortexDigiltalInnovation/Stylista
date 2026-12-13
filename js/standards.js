/* Stylista · Standard di catalogazione (PDF "Guida alla Catalogazione del Guardaroba")
   8 macro-categorie → famiglie → sottocategorie, più i 5 attributi standard:
   1 Livello termico · 2 Formalità · 3 Vestibilità · 4 Composizione · 5 Ruolo nel layering. */
(function () {
  'use strict';
  const MACROS = [
    { key: 'top',    n: 1, label: 'Top e parte superiore',          hint: 'Leggeri / primo strato' },
    { key: 'knit',   n: 2, label: 'Maglieria e secondo strato',     hint: 'Layering' },
    { key: 'bottom', n: 3, label: 'Bottom e parte inferiore',       hint: 'Pantaloni, jeans, gonne e abiti interi' },
    { key: 'outer',  n: 4, label: 'Capispalla e giubbotti',         hint: 'Mezza stagione, soprabiti, invernali' },
    { key: 'sets',   n: 5, label: 'Completi e coordinati',          hint: 'Formale e sportivo / casa' },
    { key: 'shoes',  n: 6, label: 'Calzature',                      hint: 'Casual, formali, stivali, tecniche' },
    { key: 'base',   n: 7, label: 'Intimo, calzetteria e base layer', hint: 'Intimo, termico, calze' },
    { key: 'acc',    n: 8, label: 'Accessori funzionali e stagionali', hint: 'Collo e testa, mani e vita, trasporto' }
  ];
  const FIB = { ne: 'naturale_estiva', ni: 'naturale_invernale', st: 'sintetica_tecnica', mi: 'mista' };
  const LAY = { b: 'base', m: 'mid_layer', o: 'outer_layer', s: 'stand_alone' };
  // macro | famiglia | etichetta | categoria interna | formalità | calore | layering | fibra | sinonimi (separati da virgola)
  const ROWS = `
top|T-shirt|T-shirt girocollo|top|2|2|b|ne|t-shirt,tshirt,maglietta,tee
top|T-shirt|T-shirt scollo a V|top|2|2|b|ne|scollo a v,t-shirt v
top|T-shirt|T-shirt manica lunga (longsleeve)|top|2|3|b|ne|longsleeve,manica lunga,maglia manica lunga
top|T-shirt|Polo a manica corta o lunga|top|3|2|s|ne|polo
top|T-shirt|Canotta / smanicato|top|1|1|b|ne|canotta,smanicato,tank top
top|Camicie|Camicia classica formale (popeline, twill)|top|5|2|s|ne|camicia classica,camicia formale,popeline,twill,camicia bianca,camicia elegante
top|Camicie|Camicia Oxford (button-down)|top|4|2|s|ne|oxford,button-down,button down
top|Camicie|Camicia casual / flanella|top|2|3|s|ni|flanella,camicia casual,camicia a quadri,camicia scozzese
top|Camicie|Camicia denim|top|2|3|s|ne|camicia denim,camicia di jeans,camicia jeans
top|Camicie|Camicia in lino|top|3|1|s|ne|camicia lino,camicia in lino,lino
top|Camicie|Camicia a manica corta|top|2|1|s|ne|camicia manica corta,manica corta
top|Camicie|Camicia collo alla coreana|top|3|2|s|ne|coreana,collo coreano
top|Camicie|Camicia|top|3|2|s|ne|camicia
top|Bluse e Top|Blusa morbida|top|4|2|s|mi|blusa
top|Bluse e Top|Camicetta|top|4|2|s|ne|camicetta
top|Bluse e Top|Body|top|3|2|b|mi|body
top|Bluse e Top|Crop top|top|2|1|b|mi|crop top,crop
knit|Maglioni|Maglione girocollo|top|3|4|m|ni|maglione,pullover,maglia girocollo,maglia,sweater
knit|Maglioni|Maglione scollo a V|top|3|4|m|ni|maglione v,pullover v,maglia scollo a v
knit|Maglioni|Dolcevita (collo alto)|top|4|4|m|ni|dolcevita,collo alto
knit|Maglioni|Lupetto (mezzo collo)|top|3|4|m|ni|lupetto,mezzo collo
knit|Maglioni|Dolcevita con mezza zip (half-zip)|top|3|4|m|ni|half-zip,half zip,mezza zip
knit|Cardigan e Gilet|Cardigan con bottoni|top|3|3|m|ni|cardigan
knit|Cardigan e Gilet|Cardigan con zip integrale|top|2|3|m|mi|cardigan zip,cardigan con zip
knit|Cardigan e Gilet|Cardigan lungo|top|3|3|m|ni|cardigan lungo
knit|Cardigan e Gilet|Gilet in maglia (smanicato)|top|3|3|m|ni|gilet in maglia,gilet maglia,gilet
knit|Cardigan e Gilet|Gilet imbottito|outerwear|2|4|m|st|gilet imbottito,gilet trapuntato,smanicato imbottito
knit|Felpe|Felpa girocollo (crewneck)|top|2|3|m|mi|felpa,crewneck,felpa girocollo
knit|Felpe|Felpa con cappuccio (hoodie)|top|1|3|m|mi|hoodie,felpa con cappuccio,felpa cappuccio
knit|Felpe|Felpa con zip integrale|top|1|3|m|mi|felpa zip,felpa con zip
knit|Felpe|Pile (fleece) tecnico o casual|top|1|4|m|st|pile,fleece
bottom|Pantaloni lunghi|Chino|bottom|3|2|s|ne|chino,chinos,pantalone in lino,pantaloni in lino,pantalone di lino
bottom|Pantaloni lunghi|Pantalone sartoriale / elegante (con o senza pinces)|bottom|5|3|s|ni|sartoriale,pantalone elegante,pinces,pantalone classico,pantalone formale,pantalone da abito,pantalone
bottom|Pantaloni lunghi|Cargo|bottom|2|3|s|mi|cargo
bottom|Pantaloni lunghi|Pantalone cinque tasche|bottom|2|3|s|mi|cinque tasche,5 tasche
bottom|Pantaloni lunghi|Palazzo / gamba larga|bottom|4|2|s|mi|palazzo,gamba larga
bottom|Pantaloni lunghi|Velluto a coste|bottom|3|4|s|ni|velluto,coste
bottom|Jeans|Jeans regular / straight|bottom|2|3|s|ne|jeans regular,jeans straight,jeans dritto,jeans
bottom|Jeans|Jeans slim|bottom|2|3|s|ne|jeans slim,slim fit jeans
bottom|Jeans|Jeans relaxed / loose|bottom|2|3|s|ne|jeans relaxed,jeans loose,baggy,jeans largo
bottom|Jeans|Jeans tapered|bottom|2|3|s|ne|tapered
bottom|Jeans|Jeans bootcut|bottom|2|3|s|ne|bootcut
bottom|Pantaloni corti|Bermuda chino|bottom|2|1|s|ne|bermuda
bottom|Pantaloni corti|Shorts in denim|bottom|1|1|s|ne|shorts,short,pantaloncino jeans
bottom|Pantaloni corti|Pantaloncini sportivi / tecnici|bottom|1|1|s|st|pantaloncini,pantaloncino sportivo
bottom|Pantaloni corti|Costume da bagno (boxer o slip)|bottom|1|1|s|st|costume,costume da bagno
bottom|Gonne e Abiti interi|Gonna corta|bottom|3|2|s|mi|gonna corta,minigonna,mini gonna
bottom|Gonne e Abiti interi|Gonna midi|bottom|4|2|s|mi|gonna midi,gonna a tubino,gonna tubino,gonna al ginocchio
bottom|Gonne e Abiti interi|Gonna lunga|bottom|4|2|s|mi|gonna lunga,maxi gonna
bottom|Gonne e Abiti interi|Gonna plissettata|bottom|4|2|s|mi|plissettata,plissé,gonna plissettata
bottom|Gonne e Abiti interi|Gonna|bottom|3|2|s|mi|gonna
bottom|Gonne e Abiti interi|Tubino|full_body|4|3|s|mi|tubino,abito tubino
bottom|Gonne e Abiti interi|Abito casual|full_body|2|2|s|ne|abito casual,vestito casual,abito,vestito
bottom|Gonne e Abiti interi|Abito da sera|full_body|5|3|s|mi|abito da sera,vestito da sera,gown,abito lungo,abito da gran sera
bottom|Gonne e Abiti interi|Tuta intera (jumpsuit)|full_body|3|2|s|mi|jumpsuit,tuta intera,salopette,tutina
outer|Giacche leggere / Mezza stagione|Blazer (strutturato o destrutturato)|outerwear|4|3|o|mi|blazer,giacca,giacca sartoriale
outer|Giacche leggere / Mezza stagione|Giacca sahariana|outerwear|3|2|o|ne|sahariana
outer|Giacche leggere / Mezza stagione|Giubbotto in pelle (chiodo, racer)|outerwear|2|3|o|mi|chiodo,racer,giubbotto in pelle,giacca in pelle,biker
outer|Giacche leggere / Mezza stagione|Bomber|outerwear|2|3|o|st|bomber
outer|Giacche leggere / Mezza stagione|Giacca di jeans|outerwear|2|3|o|ne|giacca di jeans,giacca denim,jeans jacket
outer|Giacche leggere / Mezza stagione|Overshirt (shacket)|outerwear|3|3|o|mi|overshirt,shacket,camicia giacca
outer|Giacche leggere / Mezza stagione|Antivento / k-way|outerwear|1|2|o|st|k-way,kway,antivento,windbreaker
outer|Soprabiti e Cappotti|Trench|outerwear|4|3|o|ne|trench
outer|Soprabiti e Cappotti|Impermeabile (mackintosh)|outerwear|3|3|o|st|impermeabile,mackintosh,cerata,giacca cerata
outer|Soprabiti e Cappotti|Cappotto monopetto o doppiopetto|outerwear|5|4|o|ni|cappotto,monopetto,doppiopetto,soprabito
outer|Soprabiti e Cappotti|Montgomery|outerwear|3|4|o|ni|montgomery,duffle
outer|Soprabiti e Cappotti|Parka leggero|outerwear|2|3|o|st|parka leggero,parka sfoderato
outer|Invernali pesanti|Piumino (leggero / packable o pesante)|outerwear|2|5|o|st|piumino,packable
outer|Invernali pesanti|Parka imbottito|outerwear|2|5|o|st|parka imbottito,parka
outer|Invernali pesanti|Giacca da sci / guscio tecnico (hardshell)|outerwear|1|5|o|st|giacca da sci,hardshell,guscio
outer|Invernali pesanti|Montone / shearling|outerwear|3|5|o|ni|montone,shearling
sets|Formale|Abito spezzato|full_body|4|3|s|ni|abito spezzato,spezzato
sets|Formale|Abito completo (2 o 3 pezzi)|full_body|5|3|s|ni|abito completo,completo,tailleur,completo giacca e pantalone,completo uomo,completo donna
sets|Formale|Smoking / tight|full_body|5|3|s|ni|smoking,tuxedo,tight,frac
sets|Sportivo / Casa|Tuta coordinata (felpa e pantalone)|full_body|1|3|s|mi|tuta coordinata,tuta,jogger set
sets|Sportivo / Casa|Completo tecnico (ciclismo, running)|full_body|1|2|s|st|completo tecnico,ciclismo,completo running
sets|Sportivo / Casa|Pigiama|full_body|1|2|s|ne|pigiama
sets|Sportivo / Casa|Vestaglia / accappatoio|full_body|1|2|s|ne|vestaglia,accappatoio
shoes|Casual e Tempo Libero|Sneakers basse|shoes|2|2|s|mi|sneakers basse,sneaker,sneakers,scarpe da ginnastica,scarpa da ginnastica
shoes|Casual e Tempo Libero|Sneakers alte|shoes|2|3|s|mi|sneakers alte,sneaker alte,high top
shoes|Casual e Tempo Libero|Scarpe in tela|shoes|2|1|s|ne|scarpe in tela,tela
shoes|Casual e Tempo Libero|Espadrillas|shoes|2|1|s|ne|espadrillas,espadrille
shoes|Casual e Tempo Libero|Sandali|shoes|2|1|s|mi|sandali,sandalo
shoes|Casual e Tempo Libero|Ciabatte / infradito|shoes|1|1|s|st|ciabatte,infradito,slider,ciabatta
shoes|Smart e Formali|Stringate (Oxford, Derby)|shoes|5|3|s|ni|stringate,stringata,oxford,derby,francesina
shoes|Smart e Formali|Fibbie (Monk strap)|shoes|5|3|s|ni|monk,fibbia,fibbie
shoes|Smart e Formali|Mocassini (Loafers, driving shoes)|shoes|4|2|s|mi|mocassini,mocassino,loafer,loafers,driving shoes
shoes|Smart e Formali|Ballerine|shoes|3|2|s|mi|ballerine,ballerina
shoes|Smart e Formali|Décolleté|shoes|5|2|s|mi|decollete,décolleté,slingback,scarpa con tacco,scarpe con tacco
shoes|Stivali e Stivaletti|Chelsea boots|shoes|4|4|s|ni|chelsea
shoes|Stivali e Stivaletti|Stringati / anfibi|shoes|2|4|s|mi|anfibi,anfibio,stringati alti,combat boots
shoes|Stivali e Stivaletti|Chukka / polacchini|shoes|3|3|s|ni|chukka,polacchini,polacchine,polacchina,desert boot
shoes|Stivali e Stivaletti|Stivali alti|shoes|4|4|s|ni|stivali alti,stivali,stivale
shoes|Stivali e Stivaletti|Doposci|shoes|1|5|s|st|doposci,moon boot
shoes|Tecniche / Sportive|Scarpe da running|shoes|1|2|s|st|running,scarpe da corsa
shoes|Tecniche / Sportive|Scarpe da palestra / training|shoes|1|2|s|st|palestra,training
shoes|Tecniche / Sportive|Scarponcini da trekking|shoes|1|4|s|st|trekking,scarponcini
shoes|Tecniche / Sportive|Scarpe da calcetto / tennis|shoes|1|2|s|st|calcetto,tennis
base|Intimo|Slip|intimo|1|3|b|ne|slip
base|Intimo|Boxer|intimo|1|3|b|ne|boxer
base|Intimo|Parigamba|intimo|1|3|b|ne|parigamba
base|Intimo|Reggiseno|intimo|1|3|b|ne|reggiseno
base|Intimo|Canotta intima|intimo|1|3|b|ne|canotta intima
base|Termico|Maglia termica a manica lunga|intimo|1|5|b|st|maglia termica,termica
base|Termico|Calzamaglia / leggings termici|intimo|1|5|b|st|calzamaglia,leggings termici,leggings
base|Calze|Fantasmini / invisibili|intimo|1|1|b|ne|fantasmini,invisibili,calze invisibili
base|Calze|Calzini corti sportivi|intimo|1|2|b|mi|calzini corti,calzini sportivi,calzini
base|Calze|Calze lunghe in cotone / filo di Scozia|intimo|4|3|b|ne|calze lunghe,filo di scozia,calze
base|Calze|Calzettoni in lana|intimo|1|5|b|ni|calzettoni
base|Calze|Collant|intimo|3|3|b|mi|collant
acc|Collo e Testa|Sciarpa|accessories|3|4|s|ni|sciarpa
acc|Collo e Testa|Scaldacollo|accessories|1|4|s|mi|scaldacollo
acc|Collo e Testa|Foulard|accessories|4|2|s|ne|foulard
acc|Collo e Testa|Cravatta|accessories|5|2|s|ne|cravatta
acc|Collo e Testa|Papillon|accessories|5|2|s|ne|papillon,bow tie
acc|Collo e Testa|Berretto di lana (beanie)|hat|2|4|s|ni|beanie,berretto di lana,berretto,cuffia
acc|Collo e Testa|Cappello con visiera|hat|1|1|s|ne|visiera,cappellino,baseball cap,cap
acc|Collo e Testa|Cappello elegante|hat|5|2|s|ne|cappello elegante,cappello,fedora,borsalino,panama
acc|Mani e Vita|Guanti in pelle|accessories|4|4|s|ni|guanti in pelle
acc|Mani e Vita|Guanti in lana|accessories|2|4|s|ni|guanti in lana,guanti
acc|Mani e Vita|Guanti tecnici|accessories|1|4|s|st|guanti tecnici
acc|Mani e Vita|Cintura classica in pelle|accessories|5|1|s|ni|cintura classica,cintura in pelle,cintura
acc|Mani e Vita|Cintura intrecciata|accessories|3|1|s|mi|cintura intrecciata
acc|Mani e Vita|Cintura in tessuto|accessories|2|1|s|mi|cintura in tessuto
acc|Mani e Vita|Bretelle|accessories|5|1|s|mi|bretelle
acc|Trasporto|Zaino|accessories|2|1|s|st|zaino
acc|Trasporto|Borsa a tracolla|accessories|3|1|s|mi|borsa a tracolla,tracolla,borsa,tote,pochette,clutch
acc|Trasporto|Valigetta / porta PC|accessories|4|1|s|ni|valigetta,porta pc,cartella
acc|Trasporto|Borsone palestra|accessories|1|1|s|st|borsone`;

  const norm = s => String(s == null ? '' : s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
  const LEAVES = ROWS.trim().split('\n').map((line, i) => {
    const p = line.split('|');
    const macro = MACROS.find(m => m.key === p[0]);
    const leaf = {
      id: i, macro: p[0], macro_n: macro.n, family: p[1], label: p[2], category: p[3],
      formality: Number(p[4]), warmth: Number(p[5]), layering: LAY[p[6]], fiber: FIB[p[7]],
      aliases: (p[8] || '').split(',').map(norm).filter(Boolean)
    };
    leaf.aliases.push(norm(p[2].replace(/\([^)]*\)/g, ' ')));
    leaf.aliases = [...new Set(leaf.aliases)];
    return leaf;
  });
  const byLabel = new Map(LEAVES.map(l => [norm(l.label), l]));

  // Corrispondenza testo → sottocategoria: vince il sinonimo più lungo trovato come parola intera.
  // Tre livelli: sinonimi specifici > nomi generici (pantalone, giacca, camicia…) > materiali (lino, velluto, flanella…).
  // Senza questa gerarchia «Pantalone chino» e «Pantalone cargo» finivano nel pantalone sartoriale (formalità 5),
  // perché «pantalone» è più lungo di «chino» e «cargo».
  const GENERIC = new Set(['pantalone', 'maglia', 'giacca', 'abito', 'vestito', 'camicia', 'gonna', 'cintura', 'borsa', 'cappello', 'completo', 'tuta', 'calze', 'berretto']);
  const MATERIAL = new Set(['lino', 'tela', 'velluto', 'coste', 'flanella', 'popeline', 'twill']);
  function match(text) {
    const t = ' ' + norm(text) + ' ';
    if (t.trim() === '') return null;
    const exact = byLabel.get(t.trim());
    if (exact) return exact;
    const tier = [null, null, null], len = [0, 0, 0]; // 0 specifico · 1 generico · 2 materiale
    for (const leaf of LEAVES) {
      for (const a of leaf.aliases) {
        if (!t.includes(' ' + a + ' ')) continue;
        const k = MATERIAL.has(a) ? 2 : GENERIC.has(a) ? 1 : 0;
        if (a.length > len[k]) { tier[k] = leaf; len[k] = a.length; }
      }
    }
    if (tier[0]) return tier[0];
    if (tier[1]) return tier[2] && tier[2].macro === tier[1].macro ? tier[2] : tier[1]; // «camicia in flanella», «pantalone in velluto»
    return tier[2];
  }
  const macroOf = key => MACROS.find(m => m.key === key) || null;
  const categoryFromMacro = m => ({ top: 'top', knit: 'top', bottom: 'bottom', outer: 'outerwear', sets: 'full_body', shoes: 'shoes', base: 'intimo', acc: 'accessories' })[m] || 'top';
  const macroFromCategory = cat => ({ top: 'top', bottom: 'bottom', outerwear: 'outer', shoes: 'shoes', full_body: 'sets', hat: 'acc', accessories: 'acc', intimo: 'base' })[String(cat || '').toLowerCase()] || 'top';

  // Valori e scale standard (tabella "Standard di Classificazione")
  const THERMAL = {
    1: 'Molto fresco (>28 °C)', 2: 'Leggero (22–28 °C)', 3: 'Intermedio (15–22 °C)', 4: 'Caldo (5–15 °C)', 5: 'Termico / invernale (<5 °C)'
  };
  const FORMALITY = { 1: 'Sportivo / Casa', 2: 'Casual', 3: 'Smart Casual', 4: 'Business Casual', 5: 'Formale / Cerimonia' };
  const FIT = { slim: 'Slim / Aderente', regular: 'Regular / Standard', oversize: 'Relaxed / Oversize' };
  const FIBER = {
    naturale_estiva: 'Naturale estiva (cotone, lino)', naturale_invernale: 'Naturale invernale (lana, cashmere)',
    sintetica_tecnica: 'Sintetica / tecnica (poliestere, nylon, Gore-Tex)', mista: 'Mista'
  };
  const LAYER = { base: 'Base (a contatto pelle)', mid_layer: 'Mid-layer (isolamento termico)', outer_layer: 'Outer-layer (protezione esterna)', stand_alone: 'Stand-alone (pezzo unico)' };
  const clamp = (v, lo, hi, d) => { const n = Math.round(Number(v)); return Number.isFinite(n) ? Math.min(hi, Math.max(lo, n)) : d; };

  // I modelli di visione scrivono spesso i colori in inglese («black», «navy blue»): nell'app sono sempre in italiano.
  const COLOR_EN_LIST = [['black', 'nero'], ['white', 'bianco'], ['off-white', 'bianco'], ['navy blue', 'blu navy'], ['navy', 'blu navy'], ['light blue', 'azzurro'], ['sky blue', 'azzurro'], ['dark blue', 'blu scuro'], ['blue', 'blu'], ['red', 'rosso'], ['dark green', 'verde scuro'], ['olive', 'oliva'], ['green', 'verde'], ['charcoal', 'antracite'], ['light gray', 'grigio chiaro'], ['light grey', 'grigio chiaro'], ['dark gray', 'grigio scuro'], ['dark grey', 'grigio scuro'], ['gray', 'grigio'], ['grey', 'grigio'], ['brown', 'marrone'], ['tan', 'cammello'], ['camel', 'cammello'], ['beige', 'beige'], ['cream', 'crema'], ['ivory', 'avorio'], ['pink', 'rosa'], ['yellow', 'giallo'], ['mustard', 'senape'], ['orange', 'arancione'], ['purple', 'viola'], ['burgundy', 'bordeaux'], ['maroon', 'bordeaux'], ['khaki', 'kaki'], ['silver', 'argento'], ['gold', 'oro'], ['teal', 'petrolio'], ['turquoise', 'turchese'], ['denim', 'denim']];
  function italianColor(c) {
    let t = String(c == null ? '' : c).trim();
    if (!t) return t;
    const low = t.toLowerCase();
    for (const [en, it] of COLOR_EN_LIST) {
      const re = new RegExp('(^|[^a-zà-ú])' + en.replace('-', '[- ]') + '(?![a-zà-ú])', 'g');
      if (re.test(low)) return low.replace(re, (m, pre) => pre + it);
    }
    return t;
  }
  const SMOKING_RE = /\b(smoking|tuxedo|dinner jacket|papillon|bow ?tie|black tie)\b/;
  const SUIT_NAME_RE = /\b(completo|abito completo|abito da uomo|suit|due pezzi|tre pezzi|giacca e pantaloni)\b/;
  const JACKET_LEAF_RE = /^(Blazer|Giacca|Sahariana)/;
  /* Se il modello ha scelto una giacca ma il testo (nome, famiglia, nota) parla di smoking o di completo, è un capo intero */
  const DRESS_HINT_RE = /\b(vestito|vestitino|tubino|mini ?abito|abito corto|abito aderente|abito svasato|abito da (sera|cocktail)|halter|schiena scoperta|dress)\b/;
  function fullBodyOverride(leaf, raw, item) {
    // «Abito spezzato» è giacca+pantalone di tessuti diversi: un vestito da donna scambiato per tale va riportato a vestito
    if (leaf && /^Abito (spezzato|completo)/.test(leaf.label)) {
      const txt = norm([raw.sub_category, raw.sub_family, raw.label, raw.name, raw.suitability_note, raw.description, raw.notes].filter(Boolean).join(' '));
      if (DRESS_HINT_RE.test(txt) && !/\b(giacca|blazer|pantalon|gonna e)\b/.test(txt)) {
        const to = /sera|cocktail|elegant|velluto|raso|seta|gala/.test(txt) ? 'Abito da sera' : /corto|mini|tubino|aderente/.test(txt) ? 'Tubino' : 'Abito casual';
        return byLabel.get(norm(to)) || null;
      }
    }
    const isJacket = !leaf || JACKET_LEAF_RE.test(leaf.label) || leaf.macro === 'outer';
    if (!isJacket) return null;
    const names = norm([raw.sub_category, raw.sub_family, raw.label, raw.name].filter(Boolean).join(' '));
    const notes = norm([raw.suitability_note, raw.description, raw.notes].filter(Boolean).join(' '));
    const negated = /\bnon\b[^.;]{0,20}\b(smoking|tuxedo|completo)\b/.test(names + ' ' + notes);
    if (negated) return null;
    if (SMOKING_RE.test(names) || SMOKING_RE.test(notes)) return byLabel.get(norm('Smoking / tight')) || null;
    if (leaf && SUIT_NAME_RE.test(names) && !/\bblazer\b/.test(norm(raw.sub_category))) return byLabel.get(norm('Abito completo (2 o 3 pezzi)')) || null;
    return null;
  }

  // Completa e allinea un capo allo standard senza sovrascrivere valori già validi.
  function enrich(item, raw) {
    if (!item) return item;
    raw = raw || item;
    const text = [item.sub_category, raw.sub_category, raw.sub_family, raw.category].filter(Boolean).join(' ; ');
    let leaf = byLabel.get(norm(item.sub_category)) || match(item.sub_category) || match(text);
    // Lo smoking (o il completo) fotografato indossato viene spesso letto come «Blazer»: lo riporto a capo intero
    const forced = fullBodyOverride(leaf, raw, item);
    if (forced) leaf = forced;
    if (item.primary_color) item.primary_color = italianColor(item.primary_color);
    if (leaf && /^(Camicia|Gonna)$/.test(leaf.label)) {
      // Voce generica: la sposto sulla sottocategoria ufficiale più vicina per formalità
      const f = Number(raw.formality || item.formality) || leaf.formality;
      const target = leaf.label === 'Camicia' ? (f >= 5 ? 'Camicia classica formale (popeline, twill)' : f === 4 ? 'Camicia Oxford (button-down)' : 'Camicia casual / flanella') : (f >= 4 ? 'Gonna midi' : 'Gonna corta');
      leaf = byLabel.get(norm(target)) || leaf;
    }
    if (leaf) {
      item.sub_category = leaf.label;
      item.category = leaf.category;
      item.macro_category = leaf.macro;
      item.sub_family = leaf.family;
      const has = k => raw[k] != null && raw[k] !== '';
      if (!has('warmth_level')) item.warmth_level = leaf.warmth;
      if (!has('formality')) item.formality = leaf.formality;
      if (!has('layering_role')) item.layering_role = leaf.layering;
      if (!has('fiber')) item.fiber = leaf.fiber;
    } else {
      // Sottocategoria fuori elenco: rispetto la macro-categoria indicata (numero 1-8 o chiave), altrimenti la ricavo dalla categoria
      const given = MACROS.find(m => m.n === Number(raw.macro_category) || m.key === raw.macro_category || m.key === item.macro_category);
      item.macro_category = given ? given.key : macroFromCategory(item.category);
      if (given) item.category = categoryFromMacro(given.key);
      item.sub_family = raw.sub_family || item.sub_family || '';
    }
    if (forced && /Smoking/.test(forced.label)) item.formality = 5;
    item.warmth_level = clamp(item.warmth_level, 1, 5, 3);
    item.formality = clamp(item.formality, 1, 5, 3);
    if (!FIT[item.fit_cut]) item.fit_cut = /relax|loose|oversize/.test(String(item.fit_cut || '').toLowerCase()) ? 'oversize' : 'regular';
    if (!FIBER[item.fiber]) item.fiber = 'mista';
    if (!LAYER[item.layering_role]) item.layering_role = 'stand_alone';
    return item;
  }

  function promptBlock() {
    const lines = ['- macro_category: numero 1-8 della Guida alla Catalogazione:'];
    MACROS.forEach(m => {
      const fams = [...new Set(LEAVES.filter(l => l.macro === m.key).map(l => l.family))];
      lines.push('  ' + m.n + ' = ' + m.label + ' (' + fams.join(', ') + ')');
    });
    lines.push('- sub_family: la famiglia della macro-categoria scelta (es. "Camicie", "Maglioni", "Smart e Formali").');
    lines.push('- sub_category: SCEGLI ESATTAMENTE una di queste voci (copiala identica) in base a macro_category:');
    MACROS.forEach(m => {
      lines.push('  [' + m.n + '] ' + LEAVES.filter(l => l.macro === m.key && !/^(Camicia|Gonna)$/.test(l.label)).map(l => l.label).join(' · '));
    });
    lines.push('- REGOLA smoking/completo: se la foto mostra uno smoking (revers in raso o seta, papillon, banda laterale ai pantaloni) o un completo giacca+pantaloni coordinati, è UN solo capo full_body: scegli "Smoking / tight" oppure "Abito completo (2 o 3 pezzi)", MAI "Blazer". "Blazer" è solo una giacca singola abbinabile ad altri pantaloni.');
    lines.push('- "Abito spezzato" significa SOLO giacca e pantaloni/gonna di tessuti diversi (da uomo o tailleur). Un vestito da donna (corto, aderente, tubino, lungo, in velluto, con schiena scoperta) è "Tubino", "Abito casual" o "Abito da sera", MAI "Abito spezzato".');
    lines.push('- primary_color: scrivilo SEMPRE in italiano (nero, bianco, blu navy, grigio, bordeaux, beige…), mai in inglese.');
    return lines.join('\n');
  }
  const attributesBlock = () => [
    '- warmth_level (1 = Molto Fresco >28°C, 2 = Leggero 22-28°C, 3 = Intermedio 15-22°C, 4 = Caldo 5-15°C, 5 = Termico/Invernale <5°C)',
    '- formality (1 = Sportivo/Casa, 2 = Casual, 3 = Smart Casual, 4 = Business Casual, 5 = Formale/Cerimonia)',
    '- fit_cut (slim = Slim/Aderente | regular = Regular/Standard | oversize = Relaxed/Oversize)',
    '- fiber (naturale_estiva = cotone/lino | naturale_invernale = lana/cashmere | sintetica_tecnica = poliestere/nylon/Gore-Tex | mista)',
    '- layering_role (base = a contatto con la pelle | mid_layer = isolamento termico | outer_layer = protezione esterna | stand_alone = pezzo unico)'
  ].join('\n');

  function describe(item) {
    const m = macroOf(item && item.macro_category);
    return m ? m.n + ' · ' + m.label + (item.sub_family ? ' › ' + item.sub_family : '') : '';
  }
  function selectOptionsHtml(macroKey) {
    const groups = [];
    LEAVES.filter(l => l.macro === macroKey && !/^(Camicia|Gonna)$/.test(l.label)).forEach(l => {
      let g = groups.find(x => x.family === l.family);
      if (!g) groups.push(g = { family: l.family, items: [] });
      g.items.push(l.label);
    });
    const esc = s => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
    return groups.map(g => '<optgroup label="' + esc(g.family) + '">' + g.items.map(i => '<option value="' + esc(i) + '">' + esc(i) + '</option>').join('') + '</optgroup>').join('');
  }

  const escHtml = v => String(v == null ? '' : v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  // Etichette dei cinque attributi standard (badge nelle schede capo)
  function itemBadges(item) {
    const m = macroOf(item.macro_category), b = (t, title) => '<span class="badge"' + (title ? ' title="' + escHtml(title) + '"' : '') + '>' + escHtml(t) + '</span>';
    return [
      m ? b(m.n + ' · ' + (item.sub_family || m.label), m.label) : '',
      b('Calore ' + item.warmth_level + '/5', THERMAL[item.warmth_level]),
      b('Formalità ' + item.formality + '/5', FORMALITY[item.formality]),
      b((FIT[item.fit_cut] || FIT.regular).split(' / ')[0], FIT[item.fit_cut]),
      b((FIBER[item.fiber] || FIBER.mista).split(' (')[0], FIBER[item.fiber]),
      b((LAYER[item.layering_role] || LAYER.stand_alone).split(' (')[0], LAYER[item.layering_role])
    ].join('');
  }

  window.StylistaStandards = {
    MACROS, LEAVES, THERMAL, FORMALITY, FIT, FIBER, LAYER,
    norm, match, macroOf, macroFromCategory, categoryFromMacro, itemBadges, enrich, promptBlock, attributesBlock, describe, selectOptionsHtml,
    leafByLabel: label => byLabel.get(norm(label)) || null
  };
})();
