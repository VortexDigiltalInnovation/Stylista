/* Stylista · cataloghi estesi (4.1.0)
   Nomi e tecniche dal lessico dei cataloghi professionali di hairstyling e make-up artistry.
   Le miniature sono disegnate dal codice: nessuna foto copiata, nessun problema di diritti. */
(function () {
  'use strict';
  var HC = window.StylistaHairCatalog, E = window.StylistaMakeupEngine;

  /* ---------------- Acconciature ---------------- */
  // [id, nome, descrizione breve, descrizione inglese per l'AI, parametri disegno]
  var NEW = {
    lunghi: [
      ['nl1', 'Lunghi a gradoni', 'Strati netti', 'long hair with defined stepped layers and a polished blowout', { len: 'chest', part: 'c', shape: 'layers', vol: 1 }],
      ['nl2', 'Lunghi con ciuffo laterale', 'Frangia lunga', 'long hair with a long side-swept fringe blending into the layers', { len: 'chest', bang: 'sweep', shape: 'layers' }],
      ['nl3', 'Hime cut', 'Ciocche ai lati', 'hime cut: long straight hair with cheek-length face-framing side pieces and straight bangs', { len: 'chest', bang: 'straight', shape: 'flat', vol: 1 }],
      ['nl4', 'Rapunzel liscio', 'Extra lunghi', 'extra long sleek straight hair down to the waist with a center part', { len: 'waist', part: 'c', shape: 'flat' }],
      ['nl5', 'Lunghi ondulati a tendina', 'Onde e tendina', 'long wavy hair with curtain bangs', { len: 'chest', bang: 'curtain', wave: 2, vol: 1 }],
      ['nl6', 'Taglio a V scalato', 'V con strati', 'long hair cut in a V shape with soft layers', { len: 'chest', part: 'c', shape: 'v', vol: 1, wave: 1 }]
    ],
    medi: [
      ['nm1', 'Medi con riga laterale scalati', 'Strati e volume', 'medium layered hair with deep side part and volume at the crown', { len: 'shoulder', part: 's', shape: 'layers', vol: 2 }],
      ['nm2', 'Lob scalato', 'Lob a strati', 'layered lob with textured ends just above the shoulders', { len: 'jaw', part: 's', shape: 'layers', vol: 1 }],
      ['nm3', 'Medi sfilati con frangia', 'Frangia sfilata', 'medium feathered hair with a wispy fringe', { len: 'shoulder', bang: 'wispy', shape: 'layers' }],
      ['nm4', 'Medi voluminosi', 'Messa in piega', 'shoulder-length voluminous blowout with bouncy ends', { len: 'shoulder', part: 's', vol: 3, shape: 'round' }],
      ['nm5', 'Medi ondulati', 'Onde pettinate', 'medium brushed-out waves with shine', { len: 'shoulder', part: 's', wave: 2, vol: 2 }],
      ['nm6', 'Medi a punte dritte', 'Taglio netto', 'shoulder-length blunt cut with razor-straight ends', { len: 'shoulder', part: 'c', shape: 'flat' }]
    ],
    corti: [
      ['nc1', 'Pixie scalato', 'Strati corti', 'layered pixie with textured, feathered layers on top', { len: 'ear', vol: 1, bang: 'wispy', shape: 'layers' }],
      ['nc2', 'Pixie riccio', 'Ricci corti', 'curly pixie cut with soft defined curls on top', { len: 'ear', vol: 3, wave: 3 }],
      ['nc3', 'Bob con frangia a tendina', 'Bob e tendina', 'chin-length bob with curtain bangs', { len: 'chin', bang: 'curtain' }],
      ['nc4', 'Bob corto alla nuca', 'Nuca scoperta', 'short bob with tapered nape, stacked back', { len: 'ear', vol: 2, part: 's', shape: 'a' }],
      ['nc5', 'Bob scalato lungo davanti', 'Davanti più lungo', 'inverted bob graduated longer in front with polished finish', { len: 'jaw', part: 's', shape: 'a', vol: 2 }],
      ['nc6', 'Bob ondulato', 'Onde corte', 'wavy chin-length bob with natural waves', { len: 'chin', part: 'c', wave: 2, vol: 1 }],
      ['nc7', 'Bob a punta di rasoio', 'Punte sfilate', 'razor-cut graduated bob with feathered edges and a deep side part', { len: 'chin', part: 's', shape: 'layers', vol: 1 }],
      ['nc8', 'Pixie lungo', 'Pixie con ciuffo', 'long pixie with a longer swept fringe and soft nape', { len: 'ear', vol: 0, bang: 'sweep', shape: 'layers' }]
    ],
    frange: [
      ['nf1', 'Frangia a tendina corta', 'Sugli zigomi', 'keep the current hair length and add short curtain bangs ending at the cheekbones', { len: 'shoulder', bang: 'curtain', vol: 1 }],
      ['nf2', 'Frangia asimmetrica', 'Di traverso', 'keep the current hair length and add a diagonal asymmetric fringe', { len: 'shoulder', bang: 'side', part: 's' }],
      ['nf3', 'Frangia ad arco', 'Arrotondata', 'keep the current hair length and add a rounded arched fringe', { len: 'shoulder', bang: 'thick', vol: 1 }],
      ['nf4', 'Frangia a ventaglio', 'Aperta', 'keep the current hair length and add a feathered fringe that fans out sideways', { len: 'shoulder', bang: 'wispy', vol: 1 }]
    ],
    raccolti: [
      ['nr1', 'Coda alta liscia', 'Sleek', 'sleek glossy high ponytail pulled tight with a wrapped base', { up: 'pony-high' }],
      ['nr2', 'Chignon ballerina', 'Alto e ordinato', 'neat ballerina bun, high and tight', { up: 'bun-high' }],
      ['nr3', 'Chignon basso morbido', 'Sposa', 'soft low bridal chignon with a few loose strands', { up: 'bun-soft' }],
      ['nr4', 'Treccia a spina laterale', 'Boho', 'loose bohemian side fishtail braid with face-framing strands', { up: 'braid-fish', bound: 'centre' }],
      ['nr5', 'Doppia treccia francese', 'Sportiva', 'two French braids down the back, sporty and neat', { up: 'braid-box' }],
      ['nr6', 'Mezza coda voluminosa', 'Half-up gonfio', 'half-up half-down ponytail with teased volume on top', { up: 'half-pony', len: 'chest', wave: 1, bound: 'centre' }],
      ['nr7', 'Torchon alto', 'Nodo sul capo', 'high twisted knot on top of the head', { up: 'bun-mess' }],
      ['nr8', 'Coda bassa con tendina', 'Tendina e coda', 'low ponytail with curtain bangs left out', { up: 'pony-low' }]
    ],
    onde: [
      ['no1', 'Onde a S', 'Onde scolpite', 'sculpted S-shaped waves with shine and a side part', { len: 'shoulder', part: 's', wave: 2, vol: 2 }],
      ['no2', 'Ricci a cavatappi', 'Ricci definiti', 'long defined corkscrew curls', { len: 'chest', part: 'c', wave: 4, vol: 3 }],
      ['no3', 'Onde bagnate', 'Wet wave', 'glossy wet-look waves slicked with gel', { len: 'shoulder', part: 'slick', wave: 2 }],
      ['no4', 'Ricci corti definiti', 'Curly bob', 'short defined curly bob with rounded shape', { len: 'chin', part: 'c', wave: 4, vol: 3 }],
      ['no5', 'Onde glamour a lato', 'Anni 40', '1940s glamour waves swept to one side, brushed out', { len: 'shoulder', part: 's', wave: 2, vol: 3 }],
      ['no6', 'Ricci lunghi scalati', 'Ricci a strati', 'long layered curls with volume and bounce', { len: 'chest', part: 'c', wave: 3, vol: 3, shape: 'layers' }]
    ],
    uomo: [
      ['nu1', 'Taper fade', 'Sfumatura sfumata', 'taper fade: gradual taper on sides and neckline with a textured top', { m: 'fade-low' }],
      ['nu2', 'Skin fade', 'A zero', 'skin fade: sides faded down to bare skin with a longer top', { m: 'fade-mid' }],
      ['nu3', 'Drop fade', 'Fade che scende', 'drop fade: fade curving down behind the ear with textured top', { m: 'fade-low' }],
      ['nu4', 'Ivy League', 'Classico americano', 'Ivy League cut: short side part with tapered sides, neat and collegiate', { m: 'classic' }],
      ['nu5', 'Taglio a spazzola', 'Crew corto', 'short brush cut with upright top and clean sides', { m: 'crew' }],
      ['nu6', 'Ciuffo laterale sfumato', 'Side part fade', 'side-parted hair with sleek top and faded sides', { m: 'sweep' }],
      ['nu7', 'Pompadour basso', 'Ciuffo morbido', 'low-volume pompadour with swept-back top and tapered sides', { m: 'quiff' }],
      ['nu8', 'Ricci spettinati', 'Curly top', 'messy curly top with tapered sides', { m: 'curly' }],
      ['nu9', 'Capelli medi pettinati', 'Indietro', 'medium-length hair combed back with natural flow', { m: 'slick' }],
      ['nu10', 'Buzz con sfumatura', 'Rasato sfumato', 'short buzz cut with a subtle fade on the sides', { m: 'buzz' }],
      ['nu11', 'Spikes corti', 'Punte in alto', 'short textured spikes with a matte finish', { m: 'spiky' }],
      ['nu12', 'Texture frangia', 'Fringe up', 'textured fringe cut forward with tapered sides', { m: 'caesar' }]
    ]
  };
  if (HC) {
    Object.keys(NEW).forEach(function (tab) {
      HC.presets[tab] = HC.presets[tab] || [];
      NEW[tab].forEach(function (r) {
        var p = { id: r[0], name: r[1], desc: r[2], en: r[3], g: r[4], tab: tab, isNew: true };
        HC.presets[tab].push(p); HC.byId[p.id] = p;
      });
    });
  }

  /* ---------------- Look di trucco ---------------- */
  if (E && E.LOOKS && E.defaultLook) {
    var L = function (o) { var l = E.defaultLook(); Object.keys(o).forEach(function (k) { l[k] = Object.assign({}, l[k], o[k]); }); return l; };
    var X = [
      ['cleangirl', 'Clean girl', 'Pelle luminosa, labbra gloss', 'Giorno', L({ base: { amt: 30 }, concealer: { amt: 35 }, highlight: { amt: 45, color: '#f6e4d2' }, blush: { amt: 30, color: '#f0a48a' }, lips: { amt: 45, color: '#c98f84', finish: 'gloss' }, shadow: { amt: 18, color: '#e2c9a0', finish: 'sheer' }, lashes: { amt: 45, style: 'natural' }, brows: { amt: 65, color: '#5a4030' } })],
      ['latte', 'Latte makeup', 'Toni cappuccino', 'Giorno', L({ base: { amt: 40 }, concealer: { amt: 35 }, contour: { amt: 25, color: '#a07860' }, highlight: { amt: 30, color: '#f0dcc2' }, blush: { amt: 35, color: '#c99078' }, lips: { amt: 55, color: '#b07a68', finish: 'satin' }, shadow: { amt: 50, color: '#b89478', color2: '#8a6a52', mode: 'gradient', finish: 'matte' }, lashes: { amt: 50 }, brows: { amt: 55, color: '#5a4030' } })],
      ['glazed', 'Glazed skin', 'Effetto vetro', 'Giorno', L({ base: { amt: 30 }, concealer: { amt: 30 }, highlight: { amt: 65, color: '#f8e6d4' }, blush: { amt: 40, color: '#f2a088' }, lips: { amt: 50, color: '#e0907e', finish: 'gloss' }, shadow: { amt: 30, color: '#e8c9a8', finish: 'shimmer' }, lashes: { amt: 40 } })],
      ['strawberry', 'Strawberry girl', 'Guance e labbra fragola', 'Giorno', L({ base: { amt: 35 }, concealer: { amt: 30 }, highlight: { amt: 40, color: '#f8dcd8' }, blush: { amt: 70, color: '#ec7f90' }, lips: { amt: 60, color: '#d9546a', finish: 'gloss' }, shadow: { amt: 30, color: '#f0bcc0', finish: 'shimmer' }, lashes: { amt: 55 }, brows: { amt: 45 } })],
      ['skinimal', 'Skinimal', 'Quasi invisibile', 'Giorno', L({ base: { amt: 20 }, concealer: { amt: 30 }, highlight: { amt: 25 }, blush: { amt: 20, color: '#e9a090' }, lips: { amt: 30, color: '#cc8f86', finish: 'sheer' }, lashes: { amt: 25 }, brows: { amt: 40 } })],
      ['rosemono', 'Monocromatico rosa', 'Un solo tono ovunque', 'Giorno', L({ base: { amt: 40 }, concealer: { amt: 35 }, highlight: { amt: 35, color: '#f6d6d6' }, blush: { amt: 55, color: '#e58aa0' }, lips: { amt: 60, color: '#dc7790', finish: 'satin' }, shadow: { amt: 50, color: '#e0a4b2', finish: 'shimmer' }, lashes: { amt: 50 } })],
      ['peachmono', 'Monocromatico pesca', 'Toni albicocca', 'Giorno', L({ base: { amt: 40 }, concealer: { amt: 35 }, highlight: { amt: 40, color: '#f6d9bf' }, blush: { amt: 55, color: '#f0997a' }, lips: { amt: 58, color: '#e68b6f', finish: 'satin' }, shadow: { amt: 50, color: '#eab08e', finish: 'shimmer' }, lashes: { amt: 45 } })],
      ['bridal', 'Sposa soft glam', 'Elegante e fotogenico', 'Sera', L({ base: { amt: 55 }, concealer: { amt: 45 }, contour: { amt: 25 }, highlight: { amt: 50, color: '#f4dfc8' }, blush: { amt: 42, color: '#e49a9a' }, lips: { amt: 58, color: '#c8707e', finish: 'satin' }, shadow: { amt: 55, color: '#d8b8a0', color2: '#a07c68', mode: 'gradient', finish: 'shimmer' }, liner: { amt: 40, style: 'thin' }, lashes: { amt: 65, style: 'volume' }, brows: { amt: 55 } })],
      ['siren', 'Siren eyes', 'Occhi allungati', 'Occhi', L({ base: { amt: 45 }, concealer: { amt: 40 }, contour: { amt: 30 }, highlight: { amt: 35 }, blush: { amt: 30, color: '#c98a78' }, lips: { amt: 45, color: '#b98070', finish: 'satin' }, shadow: { amt: 65, color: '#8a6a58', color2: '#4a3a34', mode: 'gradient', finish: 'matte' }, liner: { amt: 80, style: 'winged' }, lashes: { amt: 80, style: 'long' }, brows: { amt: 60 } })],
      ['cutcrease', 'Cut crease', 'Piega netta', 'Occhi', L({ base: { amt: 50 }, concealer: { amt: 40 }, contour: { amt: 30 }, highlight: { amt: 40 }, blush: { amt: 30, color: '#d08a82' }, lips: { amt: 45, color: '#c09084', finish: 'satin' }, shadow: { amt: 75, color: '#e2c9a0', color2: '#5b3a2e', mode: 'two', finish: 'shimmer' }, liner: { amt: 70, style: 'winged' }, lashes: { amt: 75, style: 'volume' }, brows: { amt: 60 } })],
      ['halo', 'Halo eye', 'Luce al centro', 'Occhi', L({ base: { amt: 45 }, concealer: { amt: 40 }, contour: { amt: 25 }, highlight: { amt: 40 }, blush: { amt: 35, color: '#c47a88' }, lips: { amt: 50, color: '#b06070', finish: 'satin' }, shadow: { amt: 70, color: '#c9a45a', color2: '#3a2a3a', mode: 'two', finish: 'shimmer' }, liner: { amt: 55, style: 'classic' }, lashes: { amt: 70 } })],
      ['graphic', 'Liner grafico', 'Linee nette colorate', 'Occhi', L({ base: { amt: 40 }, concealer: { amt: 35 }, highlight: { amt: 30 }, blush: { amt: 25, color: '#d89488' }, lips: { amt: 40, color: '#c98a86', finish: 'sheer' }, shadow: { amt: 15, color: '#e6d8c8', finish: 'matte' }, liner: { amt: 90, color: '#1f3fa8', style: 'winged' }, lashes: { amt: 55 }, brows: { amt: 50 } })],
      ['plumsmoke', 'Smoky prugna', 'Sguardo viola profondo', 'Occhi', L({ base: { amt: 50 }, concealer: { amt: 40 }, contour: { amt: 30 }, highlight: { amt: 30 }, blush: { amt: 30, color: '#a8587a' }, lips: { amt: 50, color: '#8e3a5a', finish: 'satin' }, shadow: { amt: 75, color: '#7a4a78', color2: '#2e1a34', mode: 'two', finish: 'shimmer' }, liner: { amt: 70, color: '#1c1020', style: 'smoky' }, lashes: { amt: 75, style: 'dramatic' } })],
      ['bronzed', 'Bronzed goddess', 'Pelle baciata dal sole', 'Giorno', L({ base: { amt: 45 }, concealer: { amt: 35 }, contour: { amt: 55, color: '#a8704c' }, highlight: { amt: 55, color: '#f0cfa0' }, blush: { amt: 50, color: '#e2805a' }, lips: { amt: 50, color: '#c97a5a', finish: 'gloss' }, shadow: { amt: 55, color: '#c8905a', color2: '#7a4a2a', mode: 'gradient', finish: 'shimmer' }, lashes: { amt: 60 } })],
      ['sunset', 'Sunset', 'Occhi arancio-rosa', 'Occhi', L({ base: { amt: 40 }, concealer: { amt: 35 }, highlight: { amt: 40, color: '#f6dcc0' }, blush: { amt: 45, color: '#ea8068' }, lips: { amt: 55, color: '#e0705a', finish: 'gloss' }, shadow: { amt: 65, color: '#f0905a', color2: '#d85a82', mode: 'gradient', finish: 'shimmer' }, lashes: { amt: 55 } })],
      ['berrylips', 'Labbra bacca', 'Berry intenso', 'Labbra', L({ base: { amt: 45 }, concealer: { amt: 40 }, contour: { amt: 20 }, highlight: { amt: 25 }, blush: { amt: 30, color: '#b0506e' }, lips: { amt: 78, color: '#8a1f48', finish: 'satin' }, shadow: { amt: 25, color: '#8a7566', finish: 'matte' }, lashes: { amt: 55 } })],
      ['ombrelips', 'Labbra ombré', 'Gradiente coreano', 'Labbra', L({ base: { amt: 35 }, concealer: { amt: 30 }, highlight: { amt: 35 }, blush: { amt: 35, color: '#f0809a' }, lips: { amt: 65, color: '#e0506a', color2: '#f4a0b0', mode: 'gradient', finish: 'gloss' }, shadow: { amt: 25, color: '#e4c0b0', finish: 'sheer' }, lashes: { amt: 45 } })],
      ['nudelips90', 'Anni 90', 'Labbra marroni, liner scuro', 'Tendenze', L({ base: { amt: 45 }, concealer: { amt: 40 }, contour: { amt: 25 }, highlight: { amt: 20 }, blush: { amt: 20, color: '#b87868' }, lips: { amt: 72, color: '#8a5448', finish: 'matte' }, shadow: { amt: 30, color: '#7a6054', finish: 'matte' }, liner: { amt: 55, color: '#3a2a24', style: 'thin' }, lashes: { amt: 40 }, brows: { amt: 70, color: '#3a2a20' } })],
      ['pinup50', 'Pin-up anni 50', 'Codina e rosso', 'Tendenze', L({ base: { amt: 60 }, concealer: { amt: 50 }, contour: { amt: 25 }, highlight: { amt: 30 }, blush: { amt: 40, color: '#e07080' }, lips: { amt: 85, color: '#b5122e', finish: 'matte' }, shadow: { amt: 30, color: '#d8c4b0', finish: 'matte' }, liner: { amt: 90, style: 'winged' }, lashes: { amt: 75, style: 'long' }, brows: { amt: 70 } })],
      ['mobwife', 'Mob wife', 'Smokey e contouring', 'Tendenze', L({ base: { amt: 60 }, concealer: { amt: 50 }, contour: { amt: 55 }, highlight: { amt: 40 }, blush: { amt: 35, color: '#b0606a' }, lips: { amt: 70, color: '#8a2a30', finish: 'satin' }, shadow: { amt: 75, color: '#6a4a3e', color2: '#241816', mode: 'two', finish: 'matte' }, liner: { amt: 75, style: 'smoky' }, lashes: { amt: 85, style: 'dramatic' }, brows: { amt: 70, color: '#2a1a14' } })],
      ['y2k', 'Y2K', 'Glitter rosa e azzurro', 'Tendenze', L({ base: { amt: 35 }, concealer: { amt: 30 }, highlight: { amt: 55, color: '#f8e0f0' }, blush: { amt: 45, color: '#f08aa8' }, lips: { amt: 65, color: '#f080a8', finish: 'gloss' }, shadow: { amt: 65, color: '#a8d0f0', color2: '#f0a0d0', mode: 'gradient', finish: 'shimmer' }, liner: { amt: 40, color: '#4a6ad0', style: 'thin' }, lashes: { amt: 60 } })],
      ['editorialgraph', 'Avant-garde', 'Colore pieno, sfilata', 'Tendenze', L({ base: { amt: 55 }, concealer: { amt: 40 }, contour: { amt: 35 }, highlight: { amt: 45 }, blush: { amt: 20, color: '#d05080' }, lips: { amt: 80, color: '#e0402a', finish: 'matte' }, shadow: { amt: 85, color: '#1f6ad0', color2: '#8a2ac0', mode: 'gradient', finish: 'shimmer' }, liner: { amt: 85, color: '#10102a', style: 'thick' }, lashes: { amt: 80, style: 'dramatic' } })]
    ];
    X.forEach(function (r) { E.LOOKS.push({ id: r[0], name: r[1], mood: r[2], cat: r[3], isNew: true, look: r[4] }); });
    var cat = { naturale: 'Giorno', ufficio: 'Giorno', romantico: 'Giorno', cocktail: 'Sera', sera: 'Sera', glam: 'Sera', smokey: 'Occhi', rosso: 'Labbra', editoriale: 'Tendenze' };
    E.LOOKS.forEach(function (l) { if (!l.cat) l.cat = cat[l.id] || 'Giorno'; });
  }
})();
