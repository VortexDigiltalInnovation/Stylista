(function(){
  const ICONS = {
    sun: '<svg width="{S}" height="{S}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>',
    moon: '<svg width="{S}" height="{S}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>',
    tshirt: '<svg width="{S}" height="{S}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20.38 3.46 16 2a4 4 0 0 1-8 0L3.62 3.46a2 2 0 0 0-1.34 2.23l.58 3.47a1 1 0 0 0 .99.84H6v10c0 1.1.9 2 2 2h8a2 2 0 0 0 2-2V10h2.15a1 1 0 0 0 .99-.84l.58-3.47a2 2 0 0 0-1.34-2.23z"/></svg>',
    briefcase: '<svg width="{S}" height="{S}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 20V4a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/><rect width="20" height="14" x="2" y="6" rx="2"/></svg>',
    glasses: '<svg width="{S}" height="{S}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 22h8M7 10h10M12 15v7"/><path d="M12 15a5 5 0 0 0 5-5c0-2-.5-4-2-8H9c-1.5 4-2 6-2 8a5 5 0 0 0 5 5Z"/></svg>',
    runner: '<svg width="{S}" height="{S}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 16v-2.38C4 11.5 2.97 10.5 3 8c.03-2.72 1.49-6 4.5-6C9.37 2 10 3.8 10 5.5c0 3.11-2 5.66-2 8.68V16a2 2 0 1 1-4 0Z"/><path d="M20 20v-2.38c0-2.12 1.03-3.12 1-5.62-.03-2.72-1.49-6-4.5-6C14.63 6 14 7.8 14 9.5c0 3.11 2 5.66 2 8.68V20a2 2 0 1 0 4 0Z"/></svg>',
    sparkles: '<svg width="{S}" height="{S}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z"/><path d="M20 3v4M22 5h-4"/></svg>',
    rain: '<svg width="{S}" height="{S}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 14.899A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.242"/><path d="M16 14v6M8 14v6M12 16v6"/></svg>',
    coat: '<svg width="{S}" height="{S}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20.38 3.46 16 2a4 4 0 0 1-8 0L3.62 3.46a2 2 0 0 0-1.34 2.23l.58 3.47a1 1 0 0 0 .99.84H6v10c0 1.1.9 2 2 2h8a2 2 0 0 0 2-2V10h2.15a1 1 0 0 0 .99-.84l.58-3.47a2 2 0 0 0-1.34-2.23z"/></svg>',
    cloud: '<svg width="{S}" height="{S}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>',
    lipstick: '<svg width="{S}" height="{S}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m9.06 11.9 8.07-8.06a2.85 2.85 0 1 1 4.03 4.03l-8.06 8.08"/><path d="M7.07 14.94c-1.66 0-3 1.35-3 3.02 0 1.33-2.5 1.52-2 2.02 1.08 1.1 2.28 2.27 3.4 3.4.5.5 1.7-.34 2.03-2.02.83-4.19 3.23-4.9 3.23-4.9"/></svg>',
    heart: '<svg width="{S}" height="{S}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></svg>',
    person: '<svg width="{S}" height="{S}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>',
    man: '<svg width="{S}" height="{S}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>',
    woman: '<svg width="{S}" height="{S}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 21a8 8 0 0 0-16 0"/><circle cx="10" cy="7" r="4"/><path d="M22 20c0-3.37-2-6.5-4-8a5 5 0 0 0-.45-8.3"/></svg>',
    book: '<svg width="{S}" height="{S}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>',
    hanger: '<svg width="{S}" height="{S}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4a2 2 0 0 0-2 2c0 1 .7 1.6 1.3 1.9L3 13.5A2 2 0 0 0 4 17h16a2 2 0 0 0 1-3.5L12.7 7.9C13.3 7.6 14 7 14 6a2 2 0 0 0-2-2z"/></svg>',
    trash: '<svg width="{S}" height="{S}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M10 11v6M14 11v6"/></svg>',
    download: '<svg width="{S}" height="{S}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/></svg>',
    upload: '<svg width="{S}" height="{S}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" x2="12" y1="3" y2="15"/></svg>',
    search: '<svg width="{S}" height="{S}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>',
    mic: '<svg width="{S}" height="{S}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21M9 21h6"/></svg>',
    volume: '<svg width="{S}" height="{S}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z"/><path d="M15.5 9a4.2 4.2 0 0 1 0 6M18 6.5a7.6 7.6 0 0 1 0 11"/></svg>',
    check: '<svg width="{S}" height="{S}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
    chat: '<svg width="{S}" height="{S}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/></svg>',
    close: '<svg width="{S}" height="{S}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 6 6 18M6 6l12 12"/></svg>',
    arrowRight: '<svg width="{S}" height="{S}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M12 5l7 7-7 7"/></svg>',
    star: '<svg width="{S}" height="{S}" viewBox="0 0 24 24" fill="currentColor"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>',
    starOutline: '<svg width="{S}" height="{S}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>'
  };
  window.stylistaIcon = function(name, size) {
    return (ICONS[name] || ICONS.sparkles).split('{S}').join(String(size || 18));
  };
  // Automazioni e autorizzazioni AI attive di default (revocabili in sessione)
  ['allowAiTransfer','makeupConsent'].forEach(function(id){
    const el=document.getElementById(id);
    if(id==='allowAiTransfer'){ try{ if(localStorage.getItem('stylista_ai_consent_v1')==='0') return; }catch(e){} }
    if(el && !el.checked){ el.checked=true; try{el.dispatchEvent(new Event('change'));}catch(e){} }
  });

  const THEME_KEY = 'wardrobe_theme_v1';
  const themeBtn = document.getElementById('themeToggleBtn');
  const themeColorMeta = document.querySelector('meta[name="theme-color"]');
  function applyTheme(theme) {
    // Avorio (chiaro, predefinito) e Noir (scuro): la classe dark-theme attiva la palette nera e oro
    document.body.classList.remove('light-theme');
    document.body.classList.toggle('dark-theme', theme === 'dark');
    document.documentElement.classList.toggle('dark-theme', theme === 'dark');
    if (themeBtn) themeBtn.innerHTML = theme === 'dark' ? window.stylistaIcon('sun',18) : window.stylistaIcon('moon',18);
    if (themeColorMeta) themeColorMeta.setAttribute('content', theme === 'dark' ? '#0c0b0a' : '#f6f2ea');
  }
  const mq = window.matchMedia('(prefers-color-scheme: dark)');
  let theme = mq.matches ? 'dark' : 'light';
  try { theme = localStorage.getItem(THEME_KEY) || theme; } catch {}
  applyTheme(theme);
  if (mq.addEventListener) mq.addEventListener('change', function(e){
    try { if (localStorage.getItem(THEME_KEY)) return; } catch {}
    theme = e.matches ? 'dark' : 'light'; applyTheme(theme);
  });
  if (themeBtn) themeBtn.addEventListener('click', function(){
    theme = theme === 'dark' ? 'light' : 'dark';
    try { localStorage.setItem(THEME_KEY, theme); } catch {}
    applyTheme(theme);
  });

  const EVENTS = {
    giorno:    { label:'Giorno',      icon:'sun', warmth:[2,3], formality:'any',     desc:'Look fresco e naturale per la giornata' },
    sera:      { label:'Sera',        icon:'moon', warmth:[2,4], formality:'dark',    desc:'Colori profondi e tocchi eleganti' },
    casual:    { label:'Casual',      icon:'tshirt', warmth:[1,3], formality:'light',   desc:'Relaxed, comodo, senza formalità' },
    lavoro:    { label:'Lavoro',      icon:'briefcase', warmth:[2,3], formality:'neutral', desc:'Pulito, ordinato, professionale' },
    cerimonia: { label:'Cerimonia',   icon:'glasses', warmth:[2,4], formality:'dark',    desc:'Eleganza per eventi e festività' },
    sport:     { label:'Sport',       icon:'runner', warmth:[1,2], formality:'light',   desc:'Leggero e dinamico' },
    casuale:   { label:'Sorprendimi', icon:'sparkles', warmth:[1,5], formality:'any',     desc:'Combinazione imprevedibile dal tuo armadio' }
  };
  const DARK = ['nero','blu','navy','grigio','antracite','bordeaux','viola','marrone','scuro'];
  const LIGHT = ['bianco','beige','crema','giallo','rosa','arancione','azzurro','verde chiaro','chiaro','pastello'];
  const PINKY = ['rosa','fucsia','lilla','viola','malva'];
  const WARM = ['arancione','pesca','marrone','beige','crema','giallo','terra','rame','camello','senape'];
  const COOL = ['blu','navy','azzurro','viola','lilla','grigio','verde freddo','fucsia'];
  function getProfile() {
    return (typeof state !== 'undefined' && state.profile) ? state.profile : null;
  }
  function colorScore(item, formality, profile) {
    const c = String(item.primary_color || '').toLowerCase();
    let base = 1;
    if (formality === 'dark') base = DARK.some(k => c.includes(k)) ? 1.6 : 0.7;
    else if (formality === 'light') base = LIGHT.some(k => c.includes(k)) ? 1.6 : 0.8;
    else if (formality === 'neutral') base = (DARK.some(k => c.includes(k)) || LIGHT.some(k => c.includes(k))) ? 1.4 : 0.9;
    if (profile && profile.color_season && window.StylistaDressCode && window.StylistaDressCode.seasonOf(profile)) {
      base *= window.StylistaDressCode.colorWeight(item, profile); // armocromia: palette vicino al viso, libertà lontano dal viso
    } else if (profile && profile.color_season) {
      const s = String(profile.color_season).toLowerCase();
      const isWarm = /primavera|autunno|cald/.test(s);
      const isCool = /estate|inverno|fredd/.test(s);
      if (isWarm && WARM.some(k => c.includes(k))) base *= 1.35;
      if (isCool && COOL.some(k => c.includes(k))) base *= 1.35;
    }
    return base;
  }
  function fitScore(item, profile) {
    const s = Number(item.body_suitability_score);
    // Vincolo profilo più duro: sotto 5 quasi escluso, 7+ fortemente privilegiato
    let w;
    if (!Number.isFinite(s) || s <= 0) w = 0.55;
    else if (s <= 3) w = 0.12;
    else if (s <= 5) w = 0.35;
    else if (s <= 6) w = 0.7;
    else if (s <= 8) w = 1.15;
    else w = 1.45;
    if (profile && profile.fit_preference) {
      const pref = String(profile.fit_preference).toLowerCase();
      const cut = String(item.fit_cut || '').toLowerCase();
      if ((pref.includes('slim') || pref.includes('aderent'))) {
        if (cut === 'slim') w *= 1.25;
        else if (cut === 'oversize' || cut === 'relaxed') w *= 0.55;
        else if (s >= 7) w *= 1.1;
      } else if ((pref.includes('relax') || pref.includes('comod') || pref.includes('over'))) {
        if (cut === 'oversize' || cut === 'relaxed') w *= 1.2;
        else if (cut === 'slim') w *= 0.6;
        else if (s >= 6) w *= 1.08;
      } else if (cut === 'regular' || !cut) {
        w *= 1.05;
      }
    }
    // non disponibile / in lavaggio
    const av = String(item.availability || 'available');
    if (av === 'unavailable') w *= 0.05;
    else if (av === 'wash') w *= 0.25;
    return w;
  }
  function seededRandom(seed) {
    let s = seed % 2147483647; if (s <= 0) s += 2147483646;
    return function() { s = s * 16807 % 2147483647; return (s - 1) / 2147483646; };
  }
  function weightedPick(list, rand, scoreFn) {
    if (!list.length) return null;
    const weights = list.map(it => Math.max(.05, scoreFn(it)));
    const total = weights.reduce((a,b)=>a+b,0);
    let r = rand() * total;
    for (let i=0;i<list.length;i++) { r -= weights[i]; if (r <= 0) return list[i]; }
    return list[list.length-1];
  }
  function pickAvailable(list, rand, scoreFn) {
    const avail = list.filter(it => it.availability !== 'wash' && it.availability !== 'unavailable');
    return weightedPick(avail.length ? avail : list, rand, scoreFn || (()=>1));
  }
  function weatherHint() {
    window.__stylistaWeatherLevel = null;
    if (typeof state === 'undefined' || !state.weatherSnapshot || !Array.isArray(state.weatherSnapshot.slots)) return null;
    const slots = state.weatherSnapshot.slots.slice(0, 8);
    const temps = slots.map(s => (s.feels != null ? s.feels : s.temp)).filter(v => typeof v === 'number');
    const precip = slots.map(s => (s.precipProb != null ? s.precipProb : s.precip)).filter(v => typeof v === 'number');
    if (!temps.length) return null;
    const avgT = temps.reduce((a,b)=>a+b,0)/temps.length;
    const maxPrecip = precip.length ? Math.max(...precip) : 0;
    const note = { cold: avgT < 12, rain: maxPrecip >= 40, warm: avgT >= 20, avgT: Math.round(avgT), maxPrecip: Math.round(maxPrecip) };
    note.warmthBoost = note.cold ? 1 : 0;
    note.text = (note.rain ? window.stylistaIcon('rain',14)+' Possibili piogge (' + note.maxPrecip + '%): incluso outerwear. ' : '') +
                (note.cold ? window.stylistaIcon('coat',14)+' Fa freddo (media ' + note.avgT + '°C nelle prossime ore): capi più caldi. ' : '') +
                (!note.rain && !note.cold ? window.stylistaIcon('cloud',14)+' Meteo mite (media ' + note.avgT + '°C nelle prossime ore).' : '');
    if (window.StylistaDressCode && window.StylistaStandards) {
      note.level = window.StylistaDressCode.thermalForTemp(note.avgT);
      window.__stylistaWeatherLevel = note.level;
      note.text += ' Livello termico consigliato ' + note.level + '/5 (' + window.StylistaStandards.THERMAL[note.level] + ').';
    }
    return note;
  }
  function suggestEvent() {
    const h = new Date().getHours();
    const wh = weatherHint();
    if (h >= 19 || h < 6) return { key:'sera', why:'sono le ' + new Date().toLocaleTimeString('it-IT',{hour:'2-digit',minute:'2-digit'}) };
    if (wh && wh.rain) return { key:'giorno', why:'pioggia probabile: look pratico con outerwear' };
    if (wh && wh.cold) return { key:'lavoro', why:'freddo (' + wh.avgT + '°C): capi ordinati e pesanti' };
    if (wh && wh.warm) return { key:'casual', why:'caldo (' + wh.avgT + '°C): colori chiari e leggeri' };
    const day = new Date().getDay();
    if (day === 0 || day === 6) return { key:'casual', why:'è weekend: relax' };
    return { key:'giorno', why:'è daytime con meteo non disponibile' };
  }
  const COMPOSITE_EVENTS = {};
  function ensureComposite(key) {
    if (EVENTS[key]) return EVENTS[key];
    if (COMPOSITE_EVENTS[key]) return COMPOSITE_EVENTS[key];
    const parts = String(key).split('+').filter(k => EVENTS[k] && k !== 'casuale');
    if (!parts.length) return null;
    if (parts.length === 1) return EVENTS[parts[0]];
    const evs = parts.map(k => EVENTS[k]);
    const lo = Math.max(...evs.map(e => e.warmth[0])), hi = Math.min(...evs.map(e => e.warmth[1]));
    const warmth = lo <= hi ? [lo, hi] : [Math.min(...evs.map(e => e.warmth[0])), Math.max(...evs.map(e => e.warmth[1]))];
    const formality = evs.some(e => e.formality === 'dark') ? 'dark' : (evs.find(e => e.formality !== 'any') || evs[0]).formality;
    COMPOSITE_EVENTS[key] = { label: evs.map(e => e.label).join(' + '), icon: evs[0].icon, warmth, formality, desc: evs.map(e => e.desc).join(' · ') };
    return COMPOSITE_EVENTS[key];
  }
  function evOf(key) { return ensureComposite(key) || EVENTS.giorno; }
  function evHas(key, k) { return String(key).split('+').includes(k); }
  function normalizeEventKeys(keys) {
    const order = Object.keys(EVENTS);
    const list = [...new Set(keys.filter(k => EVENTS[k] && k !== 'casuale'))].sort((a, b) => order.indexOf(a) - order.indexOf(b));
    return list.length ? list.join('+') : 'auto';
  }
  let currentEvent = 'auto';
  try { currentEvent = localStorage.getItem('daily_outfit_event') || 'auto'; if (currentEvent !== 'auto' && !ensureComposite(currentEvent)) currentEvent = 'auto'; } catch {}
  let lastPieces = [], effectiveEvent = currentEvent === 'auto' ? 'giorno' : currentEvent;
  let lastMakeupSuggestion = null;
  function renderChips() {
    document.querySelectorAll('#eventChips .event-chip').forEach(b => b.classList.toggle('active', b.dataset.event === currentEvent || (currentEvent !== 'auto' && b.dataset.event !== 'auto' && evHas(currentEvent, b.dataset.event))));
  }
  function suggestMakeup(evKey, pieces, profile) {
    const ev = evOf(evKey);
    const evIs = k => evHas(evKey, k);
    const colors = pieces.map(it => String(it.primary_color || '').toLowerCase()).join(' ');
    let palette = 'nude', strength = 'soft', reason = 'look neutro e naturale';
    const hasPink = PINKY.some(k => colors.includes(k));
    const hasWarm = WARM.some(k => colors.includes(k));
    const hasDark = DARK.some(k => colors.includes(k));
    if (evIs('sera') || evIs('cerimonia')) { palette = hasPink ? 'rose' : 'plum'; strength = 'bold'; reason = 'eleganza serale con definizione marcata'; }
    else if (evIs('lavoro')) { palette = 'nude'; strength = 'soft'; reason = 'ordine e naturalezza per il lavoro'; }
    else if (evIs('sport')) { palette = 'nude'; strength = 'minimal'; reason = 'fresco e leggero per il movimento'; }
    else if (evIs('casual')) { palette = hasWarm ? 'peach' : 'rose'; strength = 'soft'; reason = 'sfumature calde e rilassate'; }
    else if (evIs('giorno')) { palette = hasWarm ? 'peach' : (hasPink ? 'rose' : 'nude'); strength = 'signature'; reason = 'equilibrio tra freschezza e definizione'; }
    else { palette = ['nude','rose','peach','plum'][Math.floor(Math.random()*4)]; strength = 'signature'; reason = 'combinazione sorprendente'; }
    if (hasDark && !evIs('sport') && !evIs('lavoro')) { palette = hasPink ? 'rose' : 'plum'; }
    if (hasWarm && palette === 'nude' && !evIs('lavoro')) palette = 'peach';
    let armocromiaNote = '';
    if (profile && profile.color_season) {
      const s = String(profile.color_season).toLowerCase();
      if (/autunno|primavera|cald/.test(s)) { if (palette === 'nude' || palette === 'plum') palette = 'peach'; armocromiaNote = 'armocromia ' + profile.color_season + ' → toni caldi privilegiati'; }
      else if (/estate|inverno|fredd/.test(s)) { if (palette === 'peach') palette = hasPink ? 'rose' : 'plum'; armocromiaNote = 'armocromia ' + profile.color_season + ' → toni freddi privilegiati'; }
      if (/inverno|contrasto|marcat/.test(s)) { strength = 'bold'; reason += ' · contrasto elevato per definizione'; }
      else if (/estate|primavera|delicat|legger/.test(s)) { if (strength === 'bold') strength = 'signature'; reason += ' · resa morbida per armonia'; }
    }
    return { palette, strength, reason, evLabel: ev.label, evIcon: ev.icon, armocromiaNote };
  }
  window.__stylistaMk = { suggest: function(pieces){ return suggestMakeup(effectiveEvent, pieces || lastPieces || [], (typeof state!=='undefined' && state.profile) || null); }, event: function(){ return effectiveEvent; }, evLabel: function(){ return evOf(effectiveEvent).label; }, weather: function(){ try { return weatherHint(); } catch (e) { return null; } } };
  function applyMakeupLook(suggestion) {
    document.dispatchEvent(new CustomEvent('wardrobe:makeup-look', { detail: { palette: suggestion.palette, strength: suggestion.strength } }));
  }
  function safeImageUrlLocal(v) { return (typeof v === 'string' && /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=\s]+$/.test(v)) ? v : ''; }
  function dailyOutfit() {
    dailyOutfitCore();
    try { document.dispatchEvent(new Event('stylista:daily-rendered')); } catch (e) {}
  }
  function dailyOutfitCore() {
    const chips = document.getElementById('eventChips');
    const body = document.getElementById('dailyOutfitBody');
    const wnote = document.getElementById('dailyWeatherNote');
    const pnote = document.getElementById('dailyProfileNote');
    const mkBox = document.getElementById('dailyMakeupSuggestion');
    const mkBtn = document.getElementById('dailyMakeupApply');
    if (!body) return;
    if (chips && !chips.children.length) {
      const PRIMARY = ['giorno','sera','casual','lavoro'];
      const bindChip = (b, key) => {
        b.addEventListener('click', function(){
          clearHomeOcc();
          if (key === 'auto') currentEvent = 'auto';
          else if (key === 'casuale') currentEvent = (currentEvent === 'casuale') ? 'auto' : 'casuale';
          else if (key === 'giorno' || key === 'sera') {
            const cur = (currentEvent === 'auto' || currentEvent === 'casuale') ? [] : String(currentEvent).split('+');
            const i = cur.indexOf(key); if (i >= 0) cur.splice(i, 1); else cur.push(key);
            currentEvent = normalizeEventKeys(cur);
          } else {
            const cur = (currentEvent === 'auto' || currentEvent === 'casuale') ? [] : String(currentEvent).split('+');
            const timeKeys = cur.filter(k => k === 'giorno' || k === 'sera');
            const i = cur.indexOf(key);
            if (i >= 0) { cur.splice(i, 1); }
            else { cur.length = 0; cur.push(...timeKeys, key); }
            currentEvent = normalizeEventKeys(cur);
          }
          try { localStorage.setItem('daily_outfit_event', currentEvent); } catch {}
          try { localStorage.removeItem('daily_outfit_salt'); } catch {}
          renderChips(); dailyOutfit();
        });
      };
      /* Riga orizzontale unica (scroll) + secondaria a capo fuori dallo scroll */
      const row = document.createElement('div');
      row.className = 'event-chips-row';
      row.setAttribute('role', 'presentation');
      const auto = document.createElement('button');
      auto.type='button'; auto.className='event-chip'; auto.dataset.event='auto';
      auto.innerHTML = '<span aria-hidden="true">'+window.stylistaIcon('sparkles',16)+'</span>Auto';
      auto.title = 'Suggerimento automatico in base a ora e meteo';
      bindChip(auto, 'auto');
      row.appendChild(auto);
      const moreWrap = document.createElement('div');
      moreWrap.className = 'event-chips-more'; moreWrap.hidden = true;
      moreWrap.setAttribute('role', 'group');
      moreWrap.setAttribute('aria-label', 'Altre occasioni');
      for (const [key,ev] of Object.entries(EVENTS)) {
        const b = document.createElement('button');
        b.type='button'; b.className='event-chip'; b.dataset.event=key;
        b.innerHTML = '<span aria-hidden="true">'+window.stylistaIcon(ev.icon,16)+'</span>'+ev.label;
        bindChip(b, key);
        if (PRIMARY.indexOf(key) >= 0) row.appendChild(b);
        else moreWrap.appendChild(b);
      }
      const moreBtn = document.createElement('button');
      moreBtn.type = 'button'; moreBtn.className = 'event-chip event-chip-more';
      moreBtn.textContent = 'Altro';
      moreBtn.setAttribute('aria-expanded', 'false');
      moreBtn.addEventListener('click', function(){
        const open = moreWrap.hidden;
        moreWrap.hidden = !open;
        moreBtn.textContent = open ? 'Meno' : 'Altro';
        moreBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
        if (open) {
          const inp = document.getElementById('homeOccasionInput');
          if (inp) { inp.focus(); }
        }
      });
      row.appendChild(moreBtn);
      chips.appendChild(row);
      chips.appendChild(moreWrap);
      renderChips();
    } else if (chips) renderChips();
    const wardrobe = (typeof state !== 'undefined' && state.wardrobe) ? state.wardrobe : [];
    const profile = getProfile();
    if (!wardrobe.length) { body.innerHTML = '<p class="sub">Aggiungi capi all\'armadio per vedere l\'outfit del giorno.</p>'; if(wnote)wnote.innerHTML=''; if(pnote)pnote.innerHTML=''; if(mkBox)mkBox.innerHTML=''; if(mkBtn)mkBtn.style.display='none'; lastPieces=[]; return; }
    let suggestionNote = '';
    if (currentEvent === 'auto') {
      const sug = suggestEvent();
      effectiveEvent = sug.key;
      suggestionNote = window.stylistaIcon('sparkles',14) + ' Occasione consigliata: <strong>' + EVENTS[sug.key].label + '</strong> — ' + sug.why + '.';
    } else effectiveEvent = currentEvent;
    const ev = evOf(effectiveEvent);
    const wh = weatherHint();
    let notes = (suggestionNote ? '<div class="weather-note"><span>'+suggestionNote+'</span></div>' : '') + (wh ? '<div class="weather-note"><span>'+wh.text+'</span></div>' : '');
    if (pnote) {
      if (profile && (profile.body_shape || profile.color_season || profile.fit_preference)) {
        const bits = [];
        if (profile.body_shape && profile.body_shape !== 'non_definita') bits.push('silhouette <strong>'+ (typeof escapeHtml==='function'?escapeHtml(profile.body_shape):profile.body_shape) +'</strong>');
        if (profile.fit_preference) bits.push('fit <strong>'+ (typeof escapeHtml==='function'?escapeHtml(profile.fit_preference):profile.fit_preference) +'</strong>');
        if (profile.color_season) bits.push('armocromia <strong>'+ (typeof escapeHtml==='function'?escapeHtml(profile.color_season):profile.color_season) +'</strong>');
        pnote.innerHTML = '<div class="profile-note"><span>'+window.stylistaIcon('person',14)+' Look filtrato sul tuo profilo: '+ bits.join(' · ') +'. I capi poco adatti (score basso) restano in coda.</span></div>';
      } else {
        pnote.innerHTML = '<div class="profile-note"><span>'+window.stylistaIcon('person',14)+' Completa il <a href="#panel-profile" data-route="profile">Profilo</a> (viso + figura) per filtrare i capi sul tuo fisico e sui colori.</span></div>';
      }
    }
    if (wnote) wnote.innerHTML = notes;
    const today = new Date();
    const dayKey = today.getFullYear()+'-'+(today.getMonth()+1)+'-'+today.getDate()+'-'+effectiveEvent;
    let salt = 0;
    try { salt = parseInt(localStorage.getItem('daily_outfit_salt')||'0',10)||0; } catch {}
    const rand = seededRandom([...dayKey].reduce((a,c)=>a+c.charCodeAt(0),0) + salt*7919);
    const boost = wh ? wh.warmthBoost : 0;
    const tLevel = (wh && window.StylistaDressCode) ? window.StylistaDressCode.thermalForTemp(wh.avgT) : null; // livello termico 1-5 dal meteo
    const warmthOk = it => it.warmth_level == null || (tLevel ? Math.abs(it.warmth_level - tLevel) <= 1 : (it.warmth_level >= ev.warmth[0] && it.warmth_level <= Math.min(5, ev.warmth[1] + boost)));
    const FORMAL_TARGET = { cerimonia:5, sera:4.5, lavoro:4, giorno:3, casual:2, sport:1, casuale:3 }; // scala Guida Codici di Abbigliamento
    const targetF = Math.max(...String(effectiveEvent).split('+').map(k => FORMAL_TARGET[k] != null ? FORMAL_TARGET[k] : 3));
    const itemFormality = it => { const f = Number(it.formality); if (Number.isFinite(f) && f > 0) return f; const s = String(it.sub_category||'').toLowerCase(); if (/(smoking|tuxedo|abito da sera|gown|oxford|papillon)/.test(s)) return 5; if (/(tuta|jogger|felpa|sneaker|canott|short|pantaloncin|cappellino|k-way)/.test(s)) return 1.5; return 3; };
    const affinity = it => { const d = Math.abs(itemFormality(it) - targetF); return d <= 0.5 ? 1.9 : d <= 1 ? 1.4 : d <= 1.5 ? 1 : d <= 2 ? 0.45 : d <= 3 ? 0.12 : 0.03; };
    const formalityBoost = it => { let a = affinity(it); if (evLevel==='sport' && window.stylistaSporty(it)) a *= 1.5; return a; };
    // Memoria locale: preferenze + sottoutilizzo (0.55–1.45 circa). Non spezza i vincoli di meteo/formalità.
    const memoryBoost = it => {
      try {
        if (!window.StylistaMemory || !it || !it.id) return 1;
        const s = window.StylistaMemory.getItemScore(it);
        return 0.55 + s * 0.9;
      } catch (e) { return 1; }
    };
    // Giorno della settimana: Lun–Ven un filo più formale, weekend più rilassato (solo se evento = auto)
    const dow = today.getDay(); // 0=dom … 6=sab
    const isWeekend = (dow === 0 || dow === 6);
    const weekdayBias = it => {
      if (effectiveEvent !== 'auto' && effectiveEvent !== 'casuale') return 1;
      const f = itemFormality(it);
      if (isWeekend) return f <= 2.5 ? 1.12 : f >= 4 ? 0.88 : 1;
      return f >= 3.5 ? 1.12 : f <= 2 ? 0.9 : 1;
    };
    const score = it => ((warmthOk(it) || (evLevel==='sport' && window.stylistaSporty(it)))
      ? colorScore(it, ev.formality, profile) * fitScore(it, profile) * (wh && wh.cold && (it.warmth_level||0) >= 4 ? 1.5 : 1)
      : 0.15) * formalityBoost(it) * memoryBoost(it) * weekdayBias(it);
    const evLevel = (evHas(effectiveEvent,'sera') || evHas(effectiveEvent,'cerimonia')) ? 'very' : (evHas(effectiveEvent,'lavoro') ? 'formal' : (evHas(effectiveEvent,'sport') ? 'sport' : ''));
    const baseWardrobe = evLevel ? window.stylistaFormalFilter(wardrobe, evLevel, true) : wardrobe;
    const catOf = it => { const inf = window.stylistaInferCategory && window.stylistaInferCategory(String(it.sub_category||'')); return (inf==='full_body' || inf==='hat') ? inf : it.category; };
    // Tetto di formalità dai codici informali (Guida ai Codici): Sport ≤2, Casual ≤3, Giorno/Smart Casual ≤4
    const ceilingFor = evHas(effectiveEvent,'sport') ? 2 : (evHas(effectiveEvent,'casual') ? 3 : (evHas(effectiveEvent,'giorno') ? 4 : 5));
    // Vincoli climatici rigidi: con il freddo niente mezze maniche, bermuda o sandali; con il caldo niente capi pesanti.
    const SHORT_RE = /(t-shirt|tshirt|maglietta|canott|mezze maniche|mezza manica|(^|[^a-z])polo([^a-z]|$)|bermuda|pantaloncin|(^|[^a-z])shorts?([^a-z]|$)|sandal|infradit|ciabatt|top corto|crop)/;
    const HEAVY_RE = /(piumino|cappotto|parka|montone|shearling|giaccone)/;
    const OPEN_SHOE_RE = /(sandal|infradit|ciabatt|espadrill|camoscio|suede)/;
    const climateOk = it => {
      if (!tLevel || ['accessories','intimo','hat'].includes(it.category)) return true;
      const w = Number(it.warmth_level), s = String(it.sub_category||'').toLowerCase();
      if (wh && wh.rain && it.category === 'shoes' && OPEN_SHOE_RE.test(s)) return false;
      if (tLevel >= 4) {
        if (SHORT_RE.test(s) && !(w >= 3)) return false;
        if (Number.isFinite(w) && w > 0 && w < tLevel - 2) return false;
      } else if (tLevel <= 2) {
        if (HEAVY_RE.test(s)) return false;
        if (Number.isFinite(w) && w >= tLevel + 2) return false;
      }
      return true;
    };
    const byCat = c => {
      const all = baseWardrobe.filter(it => catOf(it) === c);
      const within = all.filter(it => ['accessories','intimo','hat'].includes(it.category) || itemFormality(it) <= ceilingFor);
      const pool = within.length ? within : all;
      const okClimate = pool.filter(climateOk);
      if (okClimate.length) return okClimate;
      // Nessun capo rispetta tutti i vincoli: scelgo il meno inadatto (con il freddo i piu' caldi e non a maniche corte, con il caldo i piu' leggeri)
      if (tLevel && tLevel >= 4) {
        const notShort = pool.filter(it => !SHORT_RE.test(String(it.sub_category||'').toLowerCase()));
        const base = notShort.length ? notShort : pool;
        const maxW = Math.max(...base.map(it => Number(it.warmth_level) || 0));
        return base.filter(it => (Number(it.warmth_level) || 0) >= maxW);
      }
      if (tLevel && tLevel <= 2) {
        if (c === 'outerwear' && !(wh && wh.rain)) return []; // con il caldo e senza pioggia nessun capospalla pesante
        const minW = Math.min(...pool.map(it => Number(it.warmth_level) || 3));
        return pool.filter(it => (Number(it.warmth_level) || 3) <= minW);
      }
      return pool;
    };
    const pieces = [];
    const top = pickAvailable(byCat('top'), rand, score);
    const bottom = pickAvailable(byCat('bottom'), rand, score);
    const shoes = pickAvailable(byCat('shoes'), rand, score);
    const eveningOnly = it => /(smoking|tuxedo|abito da sera|gown|papillon)/.test(String(it.sub_category||'').toLowerCase());
    const isTuta = it => /(^|[^a-z])(tuta|tutina|jogger set)([^a-z]|$)/.test(String(it.sub_category||'').toLowerCase());
    const suitable = list => list.filter(it => (affinity(it) >= 1 || (evLevel==='sport' && window.stylistaSporty(it)) || (evHas(effectiveEvent,'giorno') && isTuta(it))) && (evLevel==='very' || !eveningOnly(it)) && (evHas(effectiveEvent,'cerimonia') || !/(smoking|tuxedo|papillon|frac|tight)/.test(String(it.sub_category||'').toLowerCase())));
    const full = pickAvailable(suitable(byCat('full_body')), rand, score);
    const warmHat = hat => wh ? (wh.cold ? ((hat.warmth_level||2) >= 3 ? 2 : 0.5) : (wh.warm ? ((hat.warmth_level||2) <= 2 ? 2 : 0.4) : 1)) : 1;
    const hatPick = pickAvailable(suitable(byCat('hat')), rand, it => score(it) * warmHat(it));
    let outer = null;
    const needOuter = (wh && (wh.cold || wh.rain)) || evHas(effectiveEvent,'sera') || evHas(effectiveEvent,'cerimonia');
    if (needOuter || ev.warmth[0] >= 2) outer = pickAvailable(byCat('outerwear'), rand, score);
    let pOne = 0;
    if (full) { const fa = affinity(full); const base = evHas(effectiveEvent,'cerimonia') ? .95 : evLevel==='very' ? .85 : evLevel==='sport' ? .8 : .5; pOne = (fa >= 1 || (evLevel==='sport' && window.stylistaSporty(full))) ? base : base * .3; if (evLevel !== 'sport' && evHas(effectiveEvent,'giorno') && isTuta(full) && fa < 1) pOne = .25; }
    const useFull = full && (!top || !bottom || rand() < pOne);
    if (useFull) {
      pieces.push(['Capo unico', full]);
      if (outer && wh && (wh.cold || wh.rain)) pieces.push(['Outerwear', outer]);
    } else {
      if (top) pieces.push(['Top', top]);
      if (bottom) pieces.push(['Bottom', bottom]);
      if (outer) pieces.push(['Outerwear', outer]);
    }
    if (shoes) pieces.push(['Scarpe', shoes]);
    let pHat = .5;
    if (evLevel==='sport') pHat = .9; else if (evHas(effectiveEvent,'cerimonia')) pHat = .25; else if (wh && (wh.cold || wh.rain)) pHat = .85; else if (wh && wh.warm) pHat = .7;
    if (hatPick && rand() < pHat) pieces.push(['Cappello', hatPick]);
    // Motore outfit: vincoli rigidi (occasione, meteo, profilo), colori a coppie e rotazione. Sostituisce la scelta casuale pesata qui sopra.
    let engineNote = '';
    window.__stylistaDailyEngine = null;
    if (window.StylistaOutfitEngine) {
      try {
        const E = window.StylistaOutfitEngine;
        const wxE = wh ? { avgFeels: wh.avgT, rain: !!wh.rain, cold: !!wh.cold, hot: wh.avgT >= 26 } : null;
        const typed = ((document.getElementById('homeOccasionInput') || {}).value || '').trim();
        const r = E.generate({ wardrobe: wardrobe, profile: profile, chips: String(effectiveEvent).split('+'), occasion: typed, wx: wxE, n: 4 });
        window.__stylistaDailyEngine = r;
        document.dispatchEvent(new CustomEvent('stylista:daily-rendered'));
        if (!r.outfits.length) {
          body.innerHTML = '<p class="sub">Per «' + r.ctx.label + '» non ho capi adatti nel tuo armadio: guarda sotto cosa manca.</p>';
          lastPieces = []; window.stylistaDailyPieceIds = [];
          try { if (document.body.dataset.persona !== 'uomo' && window.StylistaMakeupPlus) window.StylistaMakeupPlus.renderHome(); } catch (e3) {}
          return;
        }
        const chosen = r.outfits[Math.abs(salt) % r.outfits.length];
        const byIdE = new Map(wardrobe.map(i => [String(i.id), i]));
        const roleOf = { top: 'Top', knit: 'Maglia', bottom: 'Bottom', outerwear: 'Outerwear', full_body: 'Capo unico', shoes: 'Scarpe', hat: 'Cappello', accessories: 'Accessorio' };
        pieces.length = 0;
        chosen.item_ids.forEach(id => { const it = byIdE.get(String(id)); if (it) pieces.push([roleOf[it.category] || 'Capo', it]); });
        if (chosen.warnings && chosen.warnings.length) engineNote = '<p class="sub daily-warn">' + chosen.warnings.slice(0, 3).map(w => String(w).replace(/[<>&]/g, c => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;' }[c]))).join(' ') + '</p>';
        try { E.logShown([chosen]); } catch (e2) {}
      } catch (err) { console.warn('Motore outfit (Home): uso la selezione precedente', err); }
    }
    if (!pieces.length) { body.innerHTML = '<p class="sub">Nessun capo utilizzabile nell\'armadio.</p>'; lastPieces=[]; if(mkBox)mkBox.innerHTML=''; if(mkBtn)mkBtn.style.display='none'; return; }
    lastPieces = pieces.map(([,it]) => it);
    window.stylistaDailyPieceIds = lastPieces.map(it => it.id);
    let html = '<span class="daily-badge">'+window.stylistaIcon(ev.icon,14)+' '+ev.label+'</span>' + engineNote;
    for (const [role, it] of pieces) {
      const name = (typeof escapeHtml === 'function') ? escapeHtml(it.sub_category || it.category || '-') : (it.sub_category || it.category || '-');
      const color = (typeof escapeHtml === 'function') ? escapeHtml(it.primary_color || '-') : (it.primary_color || '-');
      const photo = safeImageUrlLocal(it.imageDataUrl);
      const ph = photo ? '<img class="dp-img" src="'+photo+'" alt="" loading="lazy"/>' : '<span class="dp-img dp-empty">'+((window.stylistaChoiceIcon||{})[({top:'tshirt',bottom:'pants',outerwear:'coat2',shoes:'shoe',full_body:'dress',hat:'hat'})[it.category]]||'')+'</span>';
      html += '<div class="daily-piece with-photo">'+ph+'<div class="dp-info"><span class="dp-role">'+role+'</span><strong>'+name+'</strong><span class="sub">'+color+'</span></div></div>';
    }
    const warmth = pieces.reduce((s,[,it]) => s + (it.warmth_level || 0), 0) / pieces.length;
    let tip = ev.desc;
    const cols = lastPieces.map(it => String(it.primary_color||'').toLowerCase());
    const hasDark = cols.some(c => ['nero','blu','navy','grigio','antracite','bordeaux','marrone'].some(k => c.includes(k)));
    const hasLight = cols.some(c => ['bianco','beige','crema','giallo','rosa','azzurro','pastello'].some(k => c.includes(k)));
    if (hasDark && hasLight) tip += ' · contrasto chiaro/scuro per definizione';
    else if (hasDark) tip += ' · palette scura e pulita';
    else if (hasLight) tip += ' · palette chiara e fresca';
    if (profile && profile.fit_preference) tip += ' · vestibilità ' + profile.fit_preference;
    try {
      if (window.StylistaMemory) {
        const prefs = window.StylistaMemory.getPreferences();
        if (prefs && prefs.totalSignals >= 3) tip += ' · personalizzato sulle tue scelte';
      }
    } catch (e) {}
    try {
      const dow = today.getDay();
      if (effectiveEvent === 'auto' || effectiveEvent === 'casuale') {
        tip += (dow === 0 || dow === 6) ? ' · tono weekend' : ' · tono settimana';
      }
    } catch (e) {}
    html += '<p class="sub" style="margin-top:8px;">'+tip+' · Calore medio '+warmth.toFixed(1)+'/5</p>';
    // Mini spiegazione "perché" basata su memoria
    try {
      if (window.StylistaMemory && lastPieces && lastPieces.length) {
        const prefs = window.StylistaMemory.getPreferences() || {};
        const reasons = [];
        if (prefs.totalSignals >= 3) {
          const scores = lastPieces.map(it => ({ it, s: window.StylistaMemory.getItemScore(it) }));
          scores.sort((a,b) => b.s - a.s);
          const top = scores[0];
          if (top && top.s >= 0.55) {
            const name = top.it.sub_category || top.it.category || 'un capo';
            reasons.push('In evidenza: <strong>'+ (typeof escapeHtml==='function'?escapeHtml(name):name) +'</strong> (tra i tuoi più usati/graditi)');
          }
          const under = scores.filter(x => x.s < 0.4);
          if (under.length && under.length < scores.length) {
            reasons.push('Ho incluso anche pezzi da riscoprire per far girare l’armadio');
          }
        }
        if (reasons.length) {
          html += '<div class="memory-why"><span class="memory-why-label">Perché questo look</span><p>'+reasons.join(' · ')+'</p></div>';
        }
      }
    } catch (e) {}
    html += '<button type="button" class="primary" id="dailyTryOn">'+window.stylistaIcon('hanger',16)+' Prova su di me</button>';
    body.innerHTML = html;
    { const tb = document.getElementById('dailyTryOn'); if (tb) tb.addEventListener('click', function(){ if (window.stylistaTryOutfit) window.stylistaTryOutfit(lastPieces.map(it => it.id)); }); }
    lastMakeupSuggestion = suggestMakeup(effectiveEvent, lastPieces, profile);
    if (mkBox) {
      const arm = lastMakeupSuggestion.armocromiaNote ? ' · ' + lastMakeupSuggestion.armocromiaNote : '';
      mkBox.innerHTML = '<div class="makeup-suggestion"><span>'+window.stylistaIcon('lipstick',16)+'</span><span>Trucco consigliato per <strong>'+lastMakeupSuggestion.evLabel+'</strong>: palette <strong>'+lastMakeupSuggestion.palette+'</strong>, intensità <strong>'+lastMakeupSuggestion.strength+'</strong> — '+lastMakeupSuggestion.reason+arm+'.</span></div>';
    }
    if (mkBtn) {
      mkBtn.style.display = '';
      mkBtn.innerHTML = window.stylistaIcon('lipstick',16) + ' Applica trucco ' + lastMakeupSuggestion.palette;
    }
    if (document.body.dataset.persona === 'uomo') { if(mkBox)mkBox.innerHTML=''; if(mkBtn)mkBtn.style.display='none'; return; }
    let autoApply = false;
    try { autoApply = document.getElementById('makeupAutoApply')?.checked || localStorage.getItem('makeup_auto_apply') === 'on'; } catch {}
    if (autoApply) applyMakeupLook(lastMakeupSuggestion);
  }
  const mkApplyBtn = document.getElementById('dailyMakeupApply');
  if (mkApplyBtn) mkApplyBtn.addEventListener('click', function(){
    if (!lastMakeupSuggestion) { stylistaToast('Genera prima un outfit per ricevere il trucco consigliato.'); return; }
    applyMakeupLook(lastMakeupSuggestion);
    mkApplyBtn.innerHTML = window.stylistaIcon('lipstick',16) + ' Trucco applicato in tempo reale';
    setTimeout(function(){ mkApplyBtn.innerHTML = window.stylistaIcon('lipstick',16) + ' Applica trucco ' + lastMakeupSuggestion.palette; }, 1800);
  });
  const autoApplyChk = document.getElementById('makeupAutoApply');
  if (autoApplyChk) {
    try { autoApplyChk.checked = localStorage.getItem('makeup_auto_apply') === 'on'; } catch {}
    autoApplyChk.addEventListener('change', function(){
      try { localStorage.setItem('makeup_auto_apply', autoApplyChk.checked ? 'on' : 'off'); } catch {}
    });
  }
  function clearHomeOcc(){ const h = document.getElementById('homeOccasionInput'); if (h) h.value = ''; }
  function eventKeysFromText(t){
    // Prima il riconoscimento del codice di abbigliamento (Guida ai Codici): White/Black Tie e Formal = cerimonia (+ sera),
    // Cocktail = sera, Business Casual = lavoro, Smart Casual = giorno/sera, Casual, Sport.
    if (window.stylistaDetectDressCode) {
      const d = window.stylistaDetectDressCode(t);
      if (d.known) {
        const evening = d.flags.evening;
        const map = { white_tie:['cerimonia','sera'], black_tie:['cerimonia','sera'], formal: evening ? ['cerimonia','sera'] : ['cerimonia'], cocktail:['sera'], business_casual:['lavoro'], smart_casual: evening ? ['sera'] : ['giorno'], casual:['casual'], sport:['sport'] };
        return map[d.id].slice();
      }
    }
    t = String(t || '').toLowerCase(); const keys = [];
    if (/(cerimonia|matrimonio|nozze|gala|battesimo|laurea|comunione)/.test(t)) keys.push('cerimonia');
    if (/(sera|cena|serata|teatro|aperitivo|disco)/.test(t)) keys.push('sera');
    if (/(lavoro|ufficio|colloquio|riunione|business|conferenza)/.test(t)) keys.push('lavoro');
    if (/(sport|palestra|corsa|allenamento|running|yoga|trekking|fitness|jogging)/.test(t)) keys.push('sport');
    if (/(casual|relax|casa|passeggiata|shopping|commissioni|amici)/.test(t)) keys.push('casual');
    return keys;
  }
  function syncAiOccasion(text){ const el = document.getElementById('occasionInput'); if (el) el.value = text; }
  // Contesto dell'occasione per il modulo Suggerimento Acquisti (testo libero + chip effettivo)
  window.stylistaDailyContext = function(){ const inp = document.getElementById('homeOccasionInput'); return { text: inp ? inp.value.trim() : '', chip: effectiveEvent }; };
  function homeOccasionText(){
    const inp = document.getElementById('homeOccasionInput'); const typed = inp ? inp.value.trim() : '';
    if (typed) return typed;
    return evOf(effectiveEvent).label;
  }
  function applyTypedOccasion(){
    const inp = document.getElementById('homeOccasionInput'); const t = inp ? inp.value.trim() : '';
    if (!t) return;
    syncAiOccasion(t);
    const ks = eventKeysFromText(t);
    if (ks.length) { currentEvent = normalizeEventKeys(ks); try { localStorage.setItem('daily_outfit_event', currentEvent); localStorage.removeItem('daily_outfit_salt'); } catch {} renderChips(); }
    dailyOutfit();
  }

  window.stylistaGetDailyContext = function(){
    var occ = '';
    try { if (typeof homeOccasionText === 'function') occ = homeOccasionText() || ''; } catch(e){}
    var evKey = (typeof effectiveEvent !== 'undefined' && effectiveEvent) ? effectiveEvent : (typeof currentEvent !== 'undefined' ? currentEvent : 'auto');
    var evLabel = '';
    try { if (typeof evOf === 'function') evLabel = (evOf(evKey)||{}).label || ''; } catch(e){}
    var ids = (lastPieces||[]).map(function(it){return it && it.id;}).filter(Boolean);
    return { occasionText: occ, eventKey: evKey, eventLabel: evLabel, itemIds: ids };
  };
  /* Toggle occasione: giorno/sera si combinano con casual/lavoro/cerimonia (come in Home) */
  window.stylistaSetDailyEvent = function(key){
    try {
      if (key === 'auto') {
        currentEvent = 'auto';
      } else if (key === 'giorno' || key === 'sera') {
        var cur = (currentEvent === 'auto' || currentEvent === 'casuale') ? [] : String(currentEvent).split('+');
        var i = cur.indexOf(key);
        if (i >= 0) cur.splice(i, 1); else cur.push(key);
        currentEvent = normalizeEventKeys(cur);
      } else {
        var cur2 = (currentEvent === 'auto' || currentEvent === 'casuale') ? [] : String(currentEvent).split('+');
        var timeKeys = cur2.filter(function(k){ return k === 'giorno' || k === 'sera'; });
        var j = cur2.indexOf(key);
        if (j >= 0) { cur2.splice(j, 1); }
        else {
          // un solo "evento" non-orario alla volta, ma conserva giorno/sera
          cur2 = timeKeys.concat([key]);
        }
        currentEvent = normalizeEventKeys(cur2);
      }
      try { localStorage.setItem('daily_outfit_event', currentEvent); } catch(e){}
      try { localStorage.removeItem('daily_outfit_salt'); } catch(e){}
      if (typeof renderChips === 'function') renderChips();
      if (typeof dailyOutfit === 'function') dailyOutfit();
      if (typeof window.stylistaSyncStylistChips === 'function') window.stylistaSyncStylistChips();
    } catch(e){}
  };

  window.stylistaAskAboutOutfit = function(ids, occ){
    const byId = new Map(((typeof state !== 'undefined' && state.wardrobe) || []).map(i => [String(i.id), i]));
    const items = (ids || []).map(id => byId.get(String(id))).filter(Boolean);
    const names = items.map(i => (i.sub_category || i.category) + (i.primary_color ? ' ' + i.primary_color : ''));
    let occTxt = (occ && String(occ).trim()) ? String(occ).trim() : '';
    let evLabel = '';
    try {
      if (typeof effectiveEvent !== 'undefined' && effectiveEvent && effectiveEvent !== 'auto' && typeof evOf === 'function') {
        evLabel = (evOf(effectiveEvent) || {}).label || '';
      }
    } catch (e) {}
    if (!occTxt && evLabel) occTxt = evLabel;
    if (!occTxt) occTxt = 'oggi';
    // sync stylist occasion fields
    try {
      const so = document.getElementById('stylistOccasionInput');
      if (so && !so.value.trim()) so.value = (occTxt !== 'oggi' ? occTxt : '');
      if (typeof window.stylistaSyncStylistChips === 'function') window.stylistaSyncStylistChips();
    } catch (e) {}
    if (window.WardrobeNavigation) window.WardrobeNavigation.go('stylist');
    const q = document.getElementById('stylistQuestion');
    if (q) {
      const pieces = names.length ? names.join(', ') : '';
      // short, human prompt — no weather essay, no item ids
      if (pieces) {
        q.value = 'Per ' + occTxt + ' con ' + pieces + ': cosa cambieresti o aggiungeresti?';
      } else {
        q.value = 'Per ' + occTxt + ', cosa mi consigli di indossare?';
      }
      q.focus();
      try { q.setSelectionRange(q.value.length, q.value.length); } catch (e) {}
    }
  };

  const homeOccInput = document.getElementById('homeOccasionInput');
  if (homeOccInput) {
    homeOccInput.addEventListener('keydown', function(e){ if (e.key === 'Enter') { e.preventDefault(); applyTypedOccasion(); } });
    homeOccInput.addEventListener('change', applyTypedOccasion);
  }
  const homeAiBtn = document.getElementById('homeAiIdeas');
  if (homeAiBtn) homeAiBtn.addEventListener('click', function(){
    const text = homeOccasionText(); syncAiOccasion(text);
    const weatherField = document.getElementById('weatherInput');
    const noWeather = !(weatherField && weatherField.value.trim()) && !(typeof state !== 'undefined' && state.weatherSnapshot);
    const target = document.getElementById(noWeather ? 'autoRecoverOutfitBtn' : 'generateOutfitBtn');
    if (!target || target.disabled) { stylistaToast('Una generazione è già in corso: attendi il termine.'); return; }
    window.__stylistaForceAi = true;
    target.click();
    const st = document.getElementById('outfitStatus'); if (st && st.scrollIntoView) st.scrollIntoView({ behavior: 'smooth', block: 'center' });
  });
  function askStylistFromContext(){
    var ids = (lastPieces || []).map(function(it){ return it && it.id; }).filter(Boolean);
    var occ = (typeof homeOccasionText === 'function') ? homeOccasionText() : '';
    if (!occ) {
      try {
        var active = document.querySelector('#eventChips .event-chip.active, #eventChips .event-chip[aria-pressed="true"]');
        if (active && active.dataset && active.dataset.event && active.dataset.event !== 'auto') occ = active.textContent.trim();
      } catch (e) {}
    }
    if (typeof window.stylistaAskAboutOutfit === 'function') {
      window.stylistaAskAboutOutfit(ids, occ || 'oggi');
    } else if (window.WardrobeNavigation) {
      window.WardrobeNavigation.go('stylist');
    }
  }
  const homeAskBtn = document.getElementById('homeAskStylist');
  if (homeAskBtn) homeAskBtn.addEventListener('click', askStylistFromContext);
  const navAskBtn = document.getElementById('navAskStylist');
  if (navAskBtn) navAskBtn.addEventListener('click', function(e){
    e.preventDefault();
    e.stopPropagation();
    askStylistFromContext();
  });
  function weatherIconName(desc){ const d=String(desc||'').toLowerCase(); if(/(piogg|rovesc|temporal|pioviggine)/.test(d))return 'rain'; if(/neve/.test(d))return 'coat'; if(/(sereno|sole)/.test(d))return 'sun'; return 'cloud'; }
  function renderHomeWeather(){
    const body = document.getElementById('homeWeatherBody'); if (!body) return;
    body.replaceChildren();
    const mk = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text !== undefined) n.textContent = text; return n; };
    const snap = (typeof state !== 'undefined') ? state.weatherSnapshot : null;
    if (!snap || !Array.isArray(snap.slots) || !snap.slots.length) {
      body.append(mk('p', 'sub', window.__stylistaWeatherMsg || 'Recupero il meteo dalla tua posizione…'));
      return;
    }
    const cur = snap.current || {};
    const head = mk('div', 'hw-head');
    const ic = mk('span', 'hw-icon'); ic.innerHTML = window.stylistaIcon(weatherIconName(cur.desc), 34); head.append(ic);
    const main = mk('div', 'hw-main');
    main.append(mk('strong', 'hw-temp', (Number.isFinite(cur.temp) ? Math.round(cur.temp) + '°' : '—')));
    main.append(mk('span', 'hw-desc', (cur.desc ? cur.desc.charAt(0).toUpperCase() + cur.desc.slice(1) : 'Meteo') + (Number.isFinite(cur.feels) ? ' · percepita ' + Math.round(cur.feels) + '°' : '')));
    main.append(mk('span', 'hw-place', (snap.label || 'Posizione') + ' · agg. ' + new Date(snap.fetchedAt).toLocaleTimeString('it-IT', { hour: '2-digit', minute: '2-digit' }) + (Date.now() - snap.fetchedAt > 30 * 60 * 1000 ? ' · da aggiornare' : '')));
    head.append(main); body.append(head);
    const now = Date.now() / 1000;
    const next = snap.slots.filter(s => s.timestamp >= now - 1800).slice(0, 6);
    if (next.length) {
      const strip = mk('div', 'hw-strip');
      next.forEach(s => { const cell = mk('div', 'hw-cell'); cell.append(mk('span', 'hw-h', s.hour), mk('strong', '', Number.isFinite(s.temp) ? Math.round(s.temp) + '°' : '—'), mk('span', 'hw-p', Number.isFinite(s.precipProb) ? s.precipProb + '%' : '')); strip.append(cell); });
      body.append(strip);
    }
    const wh = weatherHint();
    if (wh) { const adv = mk('p', 'sub hw-advice'); adv.innerHTML = wh.text; body.append(adv); }
    if (window.__stylistaWeatherMsg) body.append(mk('p', 'sub', window.__stylistaWeatherMsg));
  }
  document.addEventListener('stylista:weather', function(){ try { renderHomeWeather(); } catch (e) {} try { dailyOutfit(); } catch (e) {} });
  const hwRefresh = document.getElementById('homeWeatherRefresh');
  if (hwRefresh) hwRefresh.addEventListener('click', function(){ if (window.stylistaRefreshWeather) window.stylistaRefreshWeather(); });
  try { renderHomeWeather(); } catch (e) {}
  const shuffleBtn = document.getElementById('dailyOutfitShuffle');
  if (shuffleBtn) shuffleBtn.addEventListener('click', function(){
    try { localStorage.setItem('daily_outfit_salt', String((parseInt(localStorage.getItem('daily_outfit_salt')||'0',10)||0)+1)); } catch {}
    dailyOutfit();
  });
  const saveBtn = document.getElementById('dailyOutfitSave');
  if (saveBtn) saveBtn.addEventListener('click', function(){
    if (!lastPieces.length || typeof state === 'undefined') { stylistaToast('Genera prima un outfit con almeno un capo.'); return; }
    const ev = evOf(effectiveEvent);
    const wh = weatherHint();
    const profile = getProfile();
    const outfit = {
      id: 'daily_' + Date.now(),
      title: 'Outfit ' + ev.label + ' · ' + new Date().toLocaleDateString('it-IT'),
      occasion: ev.label + (wh ? ' · ' + wh.text.replace(/^[^ ]+ /,'') : '') + (profile && profile.body_shape && profile.body_shape !== 'non_definita' ? ' · fisico ' + profile.body_shape : ''),
      item_ids: lastPieces.map(it => String(it.id)),
      favorite: false,
      savedAt: Date.now()
    };
    state.savedOutfits = (state.savedOutfits || []).concat([outfit]);
    try { if (typeof persistSavedOutfits === 'function') persistSavedOutfits(); } catch(e){}
    if (window.StylistaAPI && window.StylistaAPI.persistSavedOutfits) { try { window.StylistaAPI.persistSavedOutfits(); } catch(e){} }
    if (window.StylistaAPI && window.StylistaAPI.renderSavedOutfits) { try { window.StylistaAPI.renderSavedOutfits(); } catch(e){} }
    try {
      if (window.StylistaMemory) {
        window.StylistaMemory.recordOutfitSaved(outfit.item_ids, { items: lastPieces, occasion: outfit.occasion });
      }
      if (window.StylistaMemoryUI && window.StylistaMemoryUI.refresh) window.StylistaMemoryUI.refresh();
    } catch(e){}
    saveBtn.textContent = 'Salvato';
    setTimeout(function(){ saveBtn.textContent = 'Salva'; }, 1800);
  });
  if (typeof window.renderWardrobe === 'function') {
    const origRenderWardrobe = window.renderWardrobe;
    window.renderWardrobe = function() { origRenderWardrobe(); dailyOutfit(); };
  }
  const gridForObserver = document.getElementById('wardrobeGrid');
  if (gridForObserver && typeof MutationObserver === 'function') {
    let refreshTimer = null;
    new MutationObserver(function(){
      if (refreshTimer) clearTimeout(refreshTimer);
      refreshTimer = setTimeout(dailyOutfit, 120);
    }).observe(gridForObserver, { childList: true });
  }
  document.addEventListener('visibilitychange', function(){
    if (!document.hidden) dailyOutfit();
  });
  dailyOutfit();

  const csvBtn = document.getElementById('exportCsvBtn');
  if (csvBtn) csvBtn.addEventListener('click', function(){
    const items = (typeof state !== 'undefined' && state.wardrobe) ? state.wardrobe : [];
    if (!items.length) { stylistaToast('Nessun capo da esportare.'); return; }
    const cols = ['id','name','category','sub_category','primary_color','warmth_level','body_suitability_score','availability','suitability_note'];
    const esc = v => '"' + String(v == null ? '' : v).replace(/"/g,'""') + '"';
    const csv = '\ufeff' + cols.join(',') + '\n' + items.map(it => cols.map(c => esc(it[c])).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'wardrobe-ai-armadio.csv';
    document.body.appendChild(a); a.click(); a.remove();
  });
  // (IIFE continues with Fase 4 Total-Look)

  /* ========== Roadmap Fase 4: Total-Look, Scheda Ricetta, Lista Acquisti ========== */
  window.StylistaSessionLook = window.StylistaSessionLook || {
    outfitIds: [],
    outfitColors: [],
    outfitMaterials: [],
    occasion: '',
    makeupPalette: null,
    makeupStrength: null,
    makeupLayers: null,
    recipe: null
  };

  const PRODUCT_CATALOG = {
    nude: {
      base: [{ name: 'Fondotinta leggero effetto naturale', type: 'Fondotinta', finish: 'Matto leggero', tier: ['essenziale','medio','professionale'], search: 'fondotinta naturale leggero' },
             { name: 'Correttore tono pelle', type: 'Correttore', finish: 'Crema', tier: ['essenziale','medio'], search: 'correttore occhiaie naturale' }],
      lips: [{ name: 'Rossetto nude satinato', type: 'Rossetto', finish: 'Satinata', tier: ['essenziale','medio','professionale'], search: 'rossetto nude satin' },
             { name: 'Lucidalabbra trasparente', type: 'Gloss', finish: 'Lucida', tier: ['essenziale'], search: 'gloss trasparente labbra' }],
      eyes: [{ name: 'Ombretto neutrale beige', type: 'Ombretto', finish: 'Matto', tier: ['essenziale','medio'], search: 'ombretto beige matte' },
             { name: 'Mascara volume naturale', type: 'Mascara', finish: 'Volume', tier: ['essenziale','medio','professionale'], search: 'mascara volume naturale' }],
      cheeks: [{ name: 'Blush rosa pesca soft', type: 'Blush', finish: 'Polvere setosa', tier: ['essenziale','medio'], search: 'blush rosa pesca' }]
    },
    rose: {
      base: [{ name: 'Fondotinta luminoso', type: 'Fondotinta', finish: 'Satinata', tier: ['medio','professionale'], search: 'fondotinta luminoso' },
             { name: 'Correttore rosa', type: 'Correttore', finish: 'Crema', tier: ['essenziale','medio'], search: 'correttore rosa occhiaie' }],
      lips: [{ name: 'Rossetto rosa malva', type: 'Rossetto', finish: 'Satinata', tier: ['essenziale','medio','professionale'], search: 'rossetto rosa malva' },
             { name: 'Gloss rosa velato', type: 'Gloss', finish: 'Velato', tier: ['essenziale'], search: 'gloss rosa chiaro' }],
      eyes: [{ name: 'Ombretto rosa antico', type: 'Ombretto', finish: 'Satinata', tier: ['medio','professionale'], search: 'ombretto rosa antico' },
             { name: 'Eyeliner marrone soft', type: 'Eyeliner', finish: 'Fluido', tier: ['essenziale','medio'], search: 'eyeliner marrone soft' },
             { name: 'Mascara allungante', type: 'Mascara', finish: 'Allungante', tier: ['essenziale','medio'], search: 'mascara allungante' }],
      cheeks: [{ name: 'Blush rosa freddo', type: 'Blush', finish: 'Polvere', tier: ['essenziale','medio','professionale'], search: 'blush rosa freddo' }]
    },
    peach: {
      base: [{ name: 'Fondotinta caldo', type: 'Fondotinta', finish: 'Satinata', tier: ['medio','professionale'], search: 'fondotinta sottotono caldo' }],
      lips: [{ name: 'Rossetto pesca / corallo soft', type: 'Rossetto', finish: 'Satinata', tier: ['essenziale','medio','professionale'], search: 'rossetto pesca corallo' }],
      eyes: [{ name: 'Ombretto bronzo caldo', type: 'Ombretto', finish: 'Satinata', tier: ['medio','professionale'], search: 'ombretto bronzo caldo' },
             { name: 'Mascara marrone', type: 'Mascara', finish: 'Volume', tier: ['essenziale','medio'], search: 'mascara marrone' }],
      cheeks: [{ name: 'Blush pesca / albicocca', type: 'Blush', finish: 'Crema o polvere', tier: ['essenziale','medio'], search: 'blush pesca albicocca' }]
    },
    plum: {
      base: [{ name: 'Fondotinta media copertura', type: 'Fondotinta', finish: 'Matto', tier: ['medio','professionale'], search: 'fondotinta media copertura matte' },
             { name: 'Contorno crema', type: 'Contour', finish: 'Matto', tier: ['medio','professionale'], search: 'contour stick crema' },
             { name: 'Highlighter champagne', type: 'Highlighter', finish: 'Polvere setosa', tier: ['essenziale','medio','professionale'], search: 'highlighter champagne' }],
      lips: [{ name: 'Rossetto prugna / berry', type: 'Rossetto', finish: 'Matto o satinato', tier: ['essenziale','medio','professionale'], search: 'rossetto prugna berry' }],
      eyes: [{ name: 'Ombretto prugna / viola', type: 'Ombretto', finish: 'Satinata o brillante', tier: ['medio','professionale'], search: 'ombretto prugna viola' },
             { name: 'Eyeliner nero o grafite', type: 'Eyeliner', finish: 'Fluido waterproof', tier: ['essenziale','medio','professionale'], search: 'eyeliner nero waterproof' },
             { name: 'Mascara volume dramatic', type: 'Mascara', finish: 'Volume', tier: ['medio','professionale'], search: 'mascara volume dramatic' }],
      cheeks: [{ name: 'Blush rosa intenso', type: 'Blush', finish: 'Polvere', tier: ['medio','professionale'], search: 'blush rosa intenso' }]
    }
  };

  const STORE_HINTS = {
    essenziale: 'Farmacie, parafarmacie, catene beauty (es. Sephora entry, Douglas entry, brand mass-market).',
    medio: 'Profumerie multimarca, store ufficiali, e-commerce beauty (Sephora, Douglas, Notino, Amazon Beauty).',
    professionale: 'Store ufficiali dei brand, makeup artist supply, profumerie top (Chanel, Dior, MAC, NARS, etc.).'
  };

  function buildRecipeFromSuggestion(suggestion, context) {
    const palette = (suggestion && suggestion.palette) || 'nude';
    const strength = (suggestion && suggestion.strength) || 'soft';
    const names = { nude: 'Nude naturale', rose: 'Rosé', peach: 'Pesca / Caldo', plum: 'Prugna / Sera' };
    const finishMap = { soft: 'Matto leggero / Velato', minimal: 'Velato', signature: 'Satinata', bold: 'Satinata o Matto a lunga tenuta', normal: 'Satinata' };
    const swatches = {
      nude: ['#E8D5C4', '#C4A484', '#F5E6D3', '#D4A5A5'],
      rose: ['#E8B4B8', '#C97B84', '#F2D7D9', '#9B4D5A'],
      peach: ['#F2C4A0', '#E09A6A', '#F8DCC8', '#C4784A'],
      plum: ['#6B3A4A', '#9B4D6A', '#C9A0A8', '#3D2A35']
    };
    const layers = [];
    const cat = PRODUCT_CATALOG[palette] || PRODUCT_CATALOG.nude;
    const intensityNote = strength === 'bold' ? 'intensità elevata' : strength === 'soft' || strength === 'minimal' ? 'intensità leggera' : 'intensità media';
    layers.push({ area: 'Base', product: cat.base[0].name, finish: cat.base[0].finish, note: intensityNote });
    if (cat.cheeks) layers.push({ area: 'Zigomi', product: cat.cheeks[0].name, finish: cat.cheeks[0].finish, note: '' });
    if (cat.eyes) {
      layers.push({ area: 'Occhi', product: cat.eyes[0].name, finish: cat.eyes[0].finish, note: '' });
      if (cat.eyes[1]) layers.push({ area: 'Ciglia', product: cat.eyes[1].name, finish: cat.eyes[1].finish || cat.eyes[1].type, note: '' });
    }
    if (cat.lips) layers.push({ area: 'Labbra', product: cat.lips[0].name, finish: cat.lips[0].finish, note: finishMap[strength] || 'Satinata' });

    // Material influence from outfit
    let materialNote = '';
    const mats = (context && context.materials) || (window.StylistaSessionLook && window.StylistaSessionLook.outfitMaterials) || [];
    if (mats.some(m => /seta|satin|velluto|silk|shiny|luminos/i.test(String(m)))) {
      materialNote = 'Tessuti lucidi rilevati → finish Satinato/Lucido privilegiato sulle labbra e punti luce.';
    } else if (mats.some(m => /lino|cotone|lana|matte|opac/i.test(String(m)))) {
      materialNote = 'Tessuti opachi rilevati → finish Matto/Velato privilegiato.';
    }

    return {
      palette,
      paletteLabel: names[palette] || palette,
      strength,
      finishLabel: finishMap[strength] || 'Satinata',
      swatches: swatches[palette] || swatches.nude,
      layers,
      materialNote,
      reason: (suggestion && suggestion.reason) || '',
      armocromiaNote: (suggestion && suggestion.armocromiaNote) || ''
    };
  }

  function renderMakeupRecipe(recipe) {
    const box = document.getElementById('makeupRecipe');
    const swBox = document.getElementById('makeupRecipeSwatches');
    const list = document.getElementById('makeupRecipeList');
    const prodBox = document.getElementById('makeupProductList');
    if (!box || !swBox || !list) return;
    if (!recipe) { box.hidden = true; if (prodBox) prodBox.hidden = true; return; }
    box.hidden = false;
    if (prodBox) prodBox.hidden = true;
    swBox.replaceChildren();
    (recipe.swatches || []).forEach(hex => {
      const nm = (window.StylistaColorName && window.StylistaColorName(hex)) || '';
      const chip = document.createElement('span');
      chip.className = 'mk-chip';
      const i = document.createElement('i');
      i.style.background = hex;
      i.title = nm;
      const lab = document.createElement('small');
      lab.textContent = nm;
      chip.append(i, lab);
      swBox.appendChild(chip);
    });
    list.replaceChildren();
    const head = document.createElement('li');
    head.innerHTML = '<strong>' + (recipe.paletteLabel || '') + '</strong> · ' + (recipe.finishLabel || '') + (recipe.strength ? ' · ' + recipe.strength : '');
    list.appendChild(head);
    (recipe.layers || []).forEach(L => {
      const li = document.createElement('li');
      li.innerHTML = '<strong>' + L.area + '</strong>: ' + L.product + (L.finish ? ' · ' + L.finish : '') + (L.note ? ' (' + L.note + ')' : '');
      list.appendChild(li);
    });
    if (recipe.materialNote) {
      const li = document.createElement('li');
      li.textContent = recipe.materialNote;
      list.appendChild(li);
    }
    if (recipe.armocromiaNote) {
      const li = document.createElement('li');
      li.textContent = recipe.armocromiaNote;
      list.appendChild(li);
    }
    window.StylistaSessionLook.recipe = recipe;
    window.StylistaSessionLook.makeupPalette = recipe.palette;
    window.StylistaSessionLook.makeupStrength = recipe.strength;
    window.StylistaSessionLook.makeupLayers = recipe.layers;
  }

  function renderProductShoppingList(recipe) {
    const box = document.getElementById('makeupProductList');
    if (!box || !recipe) return;
    const palette = recipe.palette || 'nude';
    const cat = PRODUCT_CATALOG[palette] || PRODUCT_CATALOG.nude;
    const all = [].concat(cat.base || [], cat.eyes || [], cat.cheeks || [], cat.lips || []);
    box.hidden = false;
    box.replaceChildren();
    const h = document.createElement('h4');
    h.textContent = 'Lista prodotti consigliati';
    box.appendChild(h);
    const intro = document.createElement('p');
    intro.className = 'sub';
    intro.textContent = 'Prodotti equivalenti per fascia di prezzo. Tocca un link per cercare online. Non sono affiliati né raccomandazioni di marca obbligatorie.';
    box.appendChild(intro);

    ['essenziale', 'medio', 'professionale'].forEach(tier => {
      const section = document.createElement('div');
      section.style.marginTop = '10px';
      const title = document.createElement('strong');
      title.textContent = tier.charAt(0).toUpperCase() + tier.slice(1);
      section.appendChild(title);
      const hint = document.createElement('p');
      hint.className = 'sub';
      hint.style.margin = '2px 0 6px';
      hint.textContent = STORE_HINTS[tier] || '';
      section.appendChild(hint);
      const ul = document.createElement('ul');
      ul.className = 'st-recipe-list';
      all.filter(p => (p.tier || []).includes(tier)).forEach(p => {
        const li = document.createElement('li');
        const q = encodeURIComponent(p.search || p.name);
        li.innerHTML = '<strong>' + p.type + '</strong>: ' + p.name + ' · ' + p.finish +
          ' — <a href="https://www.google.com/search?q=' + q + '" target="_blank" rel="noopener">Cerca</a>' +
          ' · <a href="https://www.google.com/search?q=' + q + '+site:sephora.it+OR+site:douglas.it+OR+site:notino.it" target="_blank" rel="noopener">Beauty IT</a>';
        ul.appendChild(li);
      });
      if (ul.children.length) section.appendChild(ul);
      box.appendChild(section);
    });
  }

  // Wire recipe when local suggestion is applied / shown
  const origSuggestMakeupLook = window.suggestMakeupLook;
  document.addEventListener('click', function(ev) {
    const t = ev.target && ev.target.closest && ev.target.closest('#makeupSuggest, #makeupApplySuggestion, #makeupHarmony');
    if (!t) return;
    setTimeout(function() {
      const sug = (typeof makeupCurrentSuggestion !== 'undefined' && makeupCurrentSuggestion) ||
                  (window.StylistaSessionLook && window.StylistaSessionLook.makeupPalette && {
                    palette: window.StylistaSessionLook.makeupPalette,
                    strength: window.StylistaSessionLook.makeupStrength || 'soft',
                    reason: ''
                  });
      // Try to read from the recommendation box text
      let palette = (sug && sug.palette) || null;
      let strength = (sug && sug.strength) || 'soft';
      const rec = document.getElementById('makeupRecommendation');
      if (rec && !palette) {
        const txt = (rec.textContent || '').toLowerCase();
        if (/ros[eé]|rosa/.test(txt)) palette = 'rose';
        else if (/pesca|peach|caldo/.test(txt)) palette = 'peach';
        else if (/prugna|plum|sera/.test(txt)) palette = 'plum';
        else if (/nude|neutro/.test(txt)) palette = 'nude';
        if (/intenso|bold|marcato/.test(txt)) strength = 'bold';
        else if (/delicat|soft|legger|minimal/.test(txt)) strength = 'soft';
      }
      if (!palette) palette = 'nude';
      const recipe = buildRecipeFromSuggestion({ palette, strength, reason: (sug && sug.reason) || '' }, {
        materials: (window.StylistaSessionLook && window.StylistaSessionLook.outfitMaterials) || []
      });
      renderMakeupRecipe(recipe);
    }, 80);
  });

  const prodBtn = document.getElementById('makeupProductListBtn');
  if (prodBtn) {
    prodBtn.addEventListener('click', function() {
      const recipe = window.StylistaSessionLook && window.StylistaSessionLook.recipe;
      if (!recipe) {
        // Build a default from current session
        const r = buildRecipeFromSuggestion({
          palette: (window.StylistaSessionLook && window.StylistaSessionLook.makeupPalette) || 'nude',
          strength: (window.StylistaSessionLook && window.StylistaSessionLook.makeupStrength) || 'soft'
        }, {});
        renderMakeupRecipe(r);
        renderProductShoppingList(r);
      } else {
        renderProductShoppingList(recipe);
      }
    });
  }

  // Abbina Outfit: from makeup → filter wardrobe by mood/tones of current palette
  const abbinaBtn = document.getElementById('makeupAbbinaOutfit');
  if (abbinaBtn) {
    abbinaBtn.addEventListener('click', function() {
      const palette = (window.StylistaSessionLook && window.StylistaSessionLook.makeupPalette) || 'nude';
      const toneMap = {
        nude: ['beige', 'crema', 'bianco', 'nero', 'grigio', 'navy', 'cammello'],
        rose: ['rosa', 'lilla', 'viola', 'bordeaux', 'bianco', 'grigio', 'nero'],
        peach: ['arancione', 'pesca', 'corallo', 'beige', 'cammello', 'marrone', 'oro'],
        plum: ['viola', 'prugna', 'nero', 'argento', 'grigio', 'bordeaux', 'blu']
      };
      const wanted = toneMap[palette] || toneMap.nude;
      try {
        // Store filter hint and navigate to Studio
        sessionStorage.setItem('stylista_outfit_tone_filter', JSON.stringify({ palette, tones: wanted }));
      } catch (e) {}
      if (window.WardrobeNavigation) window.WardrobeNavigation.go('fitting');
      // Soft toast
      const status = document.getElementById('stStatus') || document.getElementById('outfitStatus');
      if (status) status.textContent = 'Filtro toni per trucco ' + palette + ': prediligo capi ' + wanted.slice(0, 4).join(', ') + '…';
    });
  }

  // When an outfit is chosen for try-on, update session look context (materials + colors)
  document.addEventListener('wardrobe:navigate', function(ev) {
    if (ev.detail && ev.detail.screen === 'makeup') {
      // refresh recipe if we have session data
      if (window.StylistaSessionLook && window.StylistaSessionLook.recipe) {
        renderMakeupRecipe(window.StylistaSessionLook.recipe);
      }
    }
  });

  // Hook: when user selects pieces in studio, capture colors/materials into session
  const captureStudioSel = function() {
    try {
      // Rely on global state if available
      if (typeof state === 'undefined' || !state.wardrobe) return;
      // Studio keeps selection in closure; we approximate from last generated / daily
      const ids = window.stylistaDailyPieceIds || [];
      const items = ids.map(id => state.wardrobe.find(i => String(i.id) === String(id))).filter(Boolean);
      if (!items.length) return;
      window.StylistaSessionLook.outfitIds = items.map(i => i.id);
      window.StylistaSessionLook.outfitColors = items.map(i => i.primary_color || '').filter(Boolean);
      window.StylistaSessionLook.outfitMaterials = items.map(i => i.fiber || i.material || i.fabric || '').filter(Boolean);
    } catch (e) {}
  };
  document.addEventListener('wardrobe:navigate', captureStudioSel);
  setInterval(captureStudioSel, 8000);

  // Enhance "Abbina il trucco" on outfit cards to also set session materials
  document.addEventListener('click', function(ev) {
    const btn = ev.target && ev.target.closest && ev.target.closest('button');
    if (!btn || !/Abbina il trucco/i.test(btn.textContent || '')) return;
    setTimeout(function() {
      try {
        const ctxFn = typeof getMakeupContext === 'function' ? getMakeupContext : null;
        if (ctxFn) {
          const ctx = ctxFn();
          if (ctx && ctx.outfit) {
            window.StylistaSessionLook.outfitColors = ctx.outfit.map(o => o.colore).filter(Boolean);
          }
        }
      } catch (e) {}
    }, 100);
  });


  document.addEventListener('stylista:makeup-suggested', function(ev) {
    const d = (ev && ev.detail) || {};
    const recipe = buildRecipeFromSuggestion({
      palette: d.palette || 'nude',
      strength: d.strength || 'soft',
      reason: d.reason || ''
    }, {
      materials: (window.StylistaSessionLook && window.StylistaSessionLook.outfitMaterials) || []
    });
    renderMakeupRecipe(recipe);
  });


  /* Chip occasione sullo stylist: multi-selezione giorno/sera + evento (come Home) */
  (function initStylistChips(){
    const box = document.getElementById('stylistEventChips');
    if (!box || box.dataset.ready) return;
    box.dataset.ready = '1';
    const KEYS = ['giorno','sera','casual','lavoro','cerimonia'];
    function currentKey(){
      try { return localStorage.getItem('daily_outfit_event') || (typeof currentEvent !== 'undefined' ? currentEvent : 'auto') || 'auto'; }
      catch(e){ return 'auto'; }
    }
    function partsOf(cur){
      if (!cur || cur === 'auto') return [];
      return String(cur).split('+').filter(Boolean);
    }
    function paint(){
      const cur = currentKey();
      const parts = partsOf(cur);
      box.querySelectorAll('.event-chip').forEach(function(b){
        const k = b.dataset.event;
        const on = k === 'auto' ? (cur === 'auto' || !parts.length) : parts.indexOf(k) >= 0;
        b.classList.toggle('active', !!on);
        b.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
      // etichetta dettaglio coerente con la combinazione
      try {
        const so = document.getElementById('stylistOccasionInput');
        const hint = document.getElementById('stylistCtxHint');
        if (so && /^((giorno|sera|casual|lavoro|cerimonia|auto|oggi)(\s*[+·]\s*)?)+$/i.test(so.value.trim())) so.value = '';
        if (cur && cur !== 'auto' && typeof evOf === 'function') {
          const lab = (evOf(cur) || {}).label || cur.replace(/\+/g, ' + ');
          if (so) so.placeholder = 'es. dettaglio per ' + lab;
          if (hint) hint.textContent = 'Attivo: ' + lab + '. Giorno/Sera si combinano con Casual, Lavoro, Cerimonia.';
        } else if (hint) {
          hint.textContent = 'Giorno o Sera si possono unire a Casual, Lavoro o Cerimonia (es. Sera + Cerimonia).';
        }
      } catch(e){}
    }
    window.stylistaSyncStylistChips = paint;
    const mk = function(key, label, icon){
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'event-chip'; b.dataset.event = key;
      b.innerHTML = '<span aria-hidden="true">'+(window.stylistaIcon?window.stylistaIcon(icon||'sparkles',14):'')+'</span>'+label;
      b.addEventListener('click', function(){
        if (typeof window.stylistaSetDailyEvent === 'function') window.stylistaSetDailyEvent(key);
        else {
          try { localStorage.setItem('daily_outfit_event', key); } catch(e){}
        }
        paint();
      });
      return b;
    };
    box.appendChild(mk('auto','Auto','sparkles'));
    KEYS.forEach(function(k){
      const ev = (typeof EVENTS !== 'undefined' && EVENTS[k]) ? EVENTS[k] : {label:k, icon:'sparkles'};
      box.appendChild(mk(k, ev.label, ev.icon));
    });
    paint();
    document.addEventListener('stylista:daily-rendered', paint);
  })();

})();
