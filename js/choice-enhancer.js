(function(){
  'use strict';
  const svg=p=>'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+p+'</svg>';
  const STAR='<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>';
  const SUN='<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/>';
  const ICON={
    grid:svg('<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/>'),
    tshirt:svg('<path d="M20.38 3.46 16 2a4 4 0 0 1-8 0L3.62 3.46a2 2 0 0 0-1.34 2.23l.58 3.47a1 1 0 0 0 .99.84H6v10c0 1.1.9 2 2 2h8a2 2 0 0 0 2-2V10h2.15a1 1 0 0 0 .99-.84l.58-3.47a2 2 0 0 0-1.34-2.23z"/>'),
    pants:svg('<path d="M8 3h8l2 18h-5l-1-10-1 10H6z"/><path d="M8 7h8"/>'),
    coat2:svg('<path d="M8 3 4 6v15h5V12l3 2 3-2v9h5V6l-4-3"/><path d="M8 3c0 2 1.8 3 4 3s4-1 4-3"/>'),
    shoe:svg('<path d="M2 18h20"/><path d="M3 18v-3c0-3 1-6 3-8l3 2c1 1 3 2 5 2l4 1c2 .5 4 1.500 4 4v2"/>'),
    dress:svg('<path d="M9 2h6l1 6-2 3 4 11H6l4-11-2-3z"/>'),
    hat:svg('<path d="M5 15c0-4 3-8 7-8s7 4 7 8"/><path d="M2 17c0 1.5 4.5 3 10 3s10-1.500 10-3"/>'),
    sun:svg(SUN),
    sundim:svg('<circle cx="12" cy="12" r="3"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2"/>'),
    cloud2:svg('<path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z"/>'),
    snow:svg('<path d="M12 2v20"/><path d="m4.93 7 14.14 10"/><path d="M19.07 7 4.93 17"/><path d="m9 3.5 3 2 3-2"/><path d="m9 20.5 3-2 3 2"/>'),
    star:svg(STAR),
    clock:svg('<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>'),
    trendup:svg('<path d="m22 7-8.5 8.5-5-5L2 17"/><path d="M16 7h6v6"/>'),
    trenddown:svg('<path d="m22 17-8.5-8.5-5 5L2 7"/><path d="M16 17h6v-6"/>'),
    flame:svg('<path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.07-2.14-.22-4.05 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.15.43-2.29 1-3a2.5 2.5 0 0 0 2.5 2.5z"/>'),
    fitreg:svg('<rect x="7" y="3" width="10" height="18" rx="2"/>'),
    fitslim:svg('<rect x="9" y="3" width="6" height="18" rx="2"/>'),
    fitwide:svg('<rect x="4" y="3" width="16" height="18" rx="2"/>'),
    person:svg('<path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>'),
    woman:svg('<path d="M18 21a8 8 0 0 0-16 0"/><circle cx="10" cy="7" r="4"/><path d="M22 20c0-3.37-2-6.5-4-8a5 5 0 0 0-.45-8.3"/>'),
    layers:svg('<path d="m12 2 10 5-10 5L2 7z"/><path d="m2 17 10 5 10-5"/><path d="m2 12 10 5 10-5"/>'),
    camera:svg('<path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z"/><circle cx="12" cy="13" r="3"/>'),
    selfie:svg('<circle cx="12" cy="12" r="10"/><circle cx="12" cy="10" r="3"/><path d="M7 20.66V19a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v1.66"/>'),
    sparkles:svg('<path d="M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z"/>'),
    wand:svg('<path d="m21.64 3.64-1.28-1.28a1.21 1.21 0 0 0-1.72 0L2.36 18.64a1.21 1.21 0 0 0 0 1.72l1.28 1.28a1.2 1.2 0 0 0 1.72 0L21.64 5.36a1.2 1.2 0 0 0 0-1.72"/><path d="m14 7 3 3"/>'),
    spark:svg('<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/>'),
    bolt:svg('<path d="M13 2 3 14h9l-1 8 10-12h-9z"/>'),
    route:svg('<circle cx="6" cy="19" r="3"/><path d="M9 19h8.5a3.5 3.5 0 0 0 0-7h-11a3.5 3.5 0 0 1 0-7H15"/><circle cx="18" cy="5" r="3"/>'),
    timer:svg('<path d="M10 2h4"/><path d="m12 14 3-3"/><circle cx="12" cy="14" r="8"/>'),
    users:svg('<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>'),
    shuffle:svg('<path d="M16 3h5v5"/><path d="M4 20 21 3"/><path d="M21 16v5h-5"/><path d="m15 15 6 6"/><path d="m4 4 5 5"/>'),
    shield:svg('<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/>'),
    drop:svg('<path d="M12 22a7 7 0 0 0 7-7c0-2-1-3.9-3-5.5s-3.5-4-4-6.5c-.5 2.5-2 4.9-4 6.5C6 11.1 5 13 5 15a7 7 0 0 0 7 7z"/>'),
    square:svg('<rect x="4" y="4" width="16" height="16" rx="3"/>'),
    check:svg('<path d="M20 6 9 17l-5-5"/>'),
    ban:svg('<circle cx="12" cy="12" r="10"/><path d="m4.9 4.9 14.2 14.2"/>')
  };
  ICON.scan=svg('<path d="M3 7V5a2 2 0 0 1 2-2h2"/><path d="M17 3h2a2 2 0 0 1 2 2v2"/><path d="M21 17v2a2 2 0 0 1-2 2h-2"/><path d="M7 21H5a2 2 0 0 1-2-2v-2"/><path d="M7 12h10"/>');
  ICON.list=svg('<path d="M8 6h13M8 12h13M8 18h13"/><path d="M3 6h.01M3 12h.01M3 18h.01"/>');
  ICON.imggrid=svg('<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>');
  ICON.man=ICON.person;
  window.stylistaChoiceIcon=ICON;
  const CAT={all:['Tutte','grid'],top:['Top','tshirt'],knit:['Maglieria','layers'],bottom:['Bottom','pants'],outer:['Capispalla','coat2'],sets:['Completi','dress'],shoes:['Calzature','shoe'],base:['Intimo','square'],acc:['Accessori','hat'],outerwear:['Capospalla','coat2'],full_body:['Interi','dress'],hat:['Cappelli','hat']};
  const WARM={all:['Tutti','grid'],1:['Molto fresco','sun'],2:['Leggero','sundim'],3:['Intermedio','cloud2'],4:['Caldo','coat2'],5:['Termico','snow']};
  const FORMAL={all:['Tutte','grid'],1:['Sportivo','bolt'],2:['Casual','tshirt'],3:['Smart casual','sparkles'],4:['Business casual','shield'],5:['Formale','star']};
  const FITCUT={slim:['Slim','fitslim'],regular:['Regular','fitreg'],oversize:['Relaxed','fitwide']};
  const LAYERS={all:['Tutti','grid'],base:['Base','layers'],mid_layer:['Mid-layer','layers'],outer_layer:['Outer-layer','coat2'],stand_alone:['Stand-alone','square']};
  const FIT={all:['Tutti','star'],6:['6+','star'],7:['7+','star'],8:['8+','star'],9:['9+','star']};
  const CONFIG={
    filterCategorySelect:CAT,manualCategory:CAT,editCategorySelect:CAT,
    filterWarmthSelect:WARM,manualWarmth:WARM,editWarmthSelect:WARM,
    filterFormalitySelect:FORMAL,editFormalitySelect:FORMAL,editFitSelect:FITCUT,filterLayerSelect:LAYERS,
    filterFitScoreSelect:FIT,outfitMinFitSelect:FIT,
    outfitWarmthFilterSelect:{all:['Tutti','grid'],lte_2:['Leggero','sun'],lte_3:['Fino a medio','cloud2'],gte_3:['Medio+','coat2'],gte_4:['Pesante+','snow'],_only:true},
    sortWardrobeSelect:{inserted:['Recenti','clock'],fit_desc:['Fit alto','trendup'],fit_asc:['Fit basso','trenddown'],warmth_desc:['Più caldi','flame'],warmth_asc:['Più leggeri','sun']},
    forecastHorizonSelect:{6:['Prossime 6 ore','clock'],12:['Prossime 12 ore','clock']},
    fitPrefSelect:{regular:['Regular','fitreg'],slim:['Slim','fitslim'],relaxed:['Relaxed','fitwide']},
    personaSelect:{'':['Non indicato','person'],uomo:['Uomo','man'],donna:['Donna','woman']},
    autoMaxItems:{5:['5 capi','layers'],10:['10 capi','layers'],20:['20 capi','layers']},
    liveFacing:{environment:['Posteriore','camera'],user:['Frontale','selfie']},
    stylistProvider:{ensemble:['Multi-AI','sparkles'],auto:['Automatico','wand'],gemini:['Gemini','spark'],groq:['Groq','bolt'],openrouter:['OpenRouter','route']},
    connectionTimeout:{30:['30 secondi','timer'],60:['60 secondi','timer'],120:['120 secondi','timer']},
    aiCollabModeSelect:{all_available_auto:['Tutte le AI','sparkles'],free_consensus:['Consenso','users'],free_failover:['Failover','shuffle'],gemini_only:['Solo Gemini','spark']},
    geminiProtocol:{auto:['Automatica','wand'],interactions:['Interactions','bolt'],legacy:['Compatibilità','shield']},
    modelSelect:{_auto:'spark'},groqModelSelect:{_auto:'bolt'},
    fitPlaceMode:{auto:['Adatta al corpo','scan'],standard:['Posizione standard','grid']},
    wardrobeViewSelect:{details:['Dettagli','list'],photos:['Solo foto','imggrid'],icons:['Icone','grid']},
    makeupFinish:{soft:['Morbida','drop'],matte:['Opaca','square'],glossy:['Lucida','sparkles']},
    editAvailabilitySelect:{available:['Disponibile','check'],wash:['Da lavare','drop'],unavailable:['Non disponibile','ban']}
  };
  const SCROLL_IDS=new Set(['filterCategorySelect','filterWarmthSelect','filterFormalitySelect','filterLayerSelect','filterFitScoreSelect','sortWardrobeSelect']);
  (function collapseFilters(){const fb=document.querySelector('.filter-bar');if(fb&&!fb.closest('details')){const d=document.createElement('details');d.className='settings-group filters-details';const s=document.createElement('summary');s.textContent='Filtri e ordinamento';fb.before(d);d.append(s,fb);}})();
  const desc=Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype,'value');
  function autoLabel(opt){ return opt.textContent.trim().replace(/\s*\(.*$/,'').replace(/^gemini-/,'Gemini ').replace(/^openai\//,'').replace(/-flash/,' Flash').replace(/-pro/,' Pro').slice(0,26); }
  function enhance(sel){
    if(sel.dataset.choiceDone)return;
    const cfg=CONFIG[sel.id];if(!cfg)return;
    sel.dataset.choiceDone='1';
    const row=document.createElement('div');row.className='choice-row';row.setAttribute('role','radiogroup');
    const lab=document.querySelector('label[for="'+sel.id+'"]');
    row.setAttribute('aria-label',lab?lab.textContent.trim():sel.id);
    sel.after(row);sel.classList.add('choice-source');
    function build(){
      row.replaceChildren();
      const opts=[...sel.options].filter(o=>!cfg._only||cfg[o.value]);
      row.classList.toggle('choice-few',opts.length<=3);
      opts.forEach(o=>{
        const d=cfg[o.value];
        const label=d?d[0]:autoLabel(o),icon=ICON[d?d[1]:cfg._auto]||'';
        const b=document.createElement('button');b.type='button';b.className='choice';b.setAttribute('role','radio');b.dataset.value=o.value;
        b.innerHTML=(icon?'<span class="ch-ic">'+icon+'</span>':'')+'<span class="ch-tx"></span>';
        b.querySelector('.ch-tx').textContent=label;
        b.addEventListener('click',()=>{
          if(sel.disabled)return;
          desc.set.call(sel,o.value);sync();
          sel.dispatchEvent(new Event('input',{bubbles:true}));sel.dispatchEvent(new Event('change',{bubbles:true}));

        });
        row.append(b);
      });
      sync();
    }
    function fit(){
      row.classList.remove('choice-wrap','is-scrollable');
      if(!row.clientWidth)return;
      if(row.scrollWidth>row.clientWidth+1){ row.classList.add('choice-wrap'); }
    }
    row._fit=fit;
    function sync(){
      const cur=desc.get.call(sel);let sb=null;
      row.querySelectorAll('.choice').forEach(b=>{const on=b.dataset.value===cur;b.classList.toggle('active',on);b.setAttribute('aria-checked',String(on));if(on)sb=b;});
      fit();
      if(sb&&row.classList.contains('is-scrollable')){row.scrollLeft=Math.max(0,sb.offsetLeft-row.clientWidth/2+sb.offsetWidth/2);}
    }
    Object.defineProperty(sel,'value',{get(){return desc.get.call(this);},set(v){desc.set.call(this,v);sync();},configurable:true});
    sel.addEventListener('change',sync);
    new MutationObserver(build).observe(sel,{childList:true});
    if('IntersectionObserver' in window){const io=new IntersectionObserver(es=>{if(es.some(e=>e.isIntersecting))sync();});io.observe(row);}
    if('ResizeObserver' in window){new ResizeObserver(()=>fit()).observe(row);}
    build();
  }
  (function eventChipsScroll(){
    const box=document.getElementById('eventChips');if(!box)return;
    const fit=()=>{
      const row=box.querySelector('.event-chips-row')||box;
      box.classList.remove('is-scrollable');
      if(row.clientWidth&&row.scrollWidth>row.clientWidth+1)box.classList.add('is-scrollable');
    };
    new MutationObserver(fit).observe(box,{childList:true,subtree:true});
    if('ResizeObserver' in window)new ResizeObserver(fit).observe(box);
    fit();
  })();
  function run(){ Object.keys(CONFIG).forEach(id=>{const s=document.getElementById(id);if(s)enhance(s);}); }
  (function wardrobeView(){
    const vs=document.getElementById('wardrobeViewSelect');if(!vs)return;
    try{const saved=localStorage.getItem('stylista_wardrobe_view');if(saved==='photos'||saved==='details'||saved==='icons')vs.value=saved;}catch(e){}
    vs.addEventListener('change',()=>{try{localStorage.setItem('stylista_wardrobe_view',vs.value);}catch(e){} if(typeof renderWardrobe==='function')renderWardrobe();});
  })();
  run();
  try{ if(typeof renderWardrobe==='function')renderWardrobe(); }catch(e){}
  document.addEventListener('toggle',e=>{ if(e.target&&e.target.tagName==='DETAILS')run(); },true);
  document.addEventListener('wardrobe:navigate',run);
})();
