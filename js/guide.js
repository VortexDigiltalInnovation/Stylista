(function(){
  // StylistaAPI viene pubblicata da app.js dopo l'avvio asincrono: la leggo ogni volta, non una volta sola.
  const api = new Proxy({}, { get: function(_, k){ return (window.StylistaAPI || {})[k]; } });
  const S = () => api.state;
  const ONB_KEY='stylista_onboarding_done';
  const PERSONA_KEY='stylista_persona';
  const ASST_HIST_KEY='stylista_asst_history';
  const OFFLINE_QA_KEY='stylista_offline_qa';
  function stylistaToast(msg){
    const t=document.createElement('div');
    t.className='stylista-toast';
    t.textContent=msg;
    document.body.appendChild(t);
    setTimeout(function(){ t.remove(); },3200);
  }
  window.stylistaToast=stylistaToast;
  window.addEventListener('error',function(e){ console.error('Stylista error:', e.error||e.message); });
  window.addEventListener('unhandledrejection',function(e){ console.error('Stylista rejection:', e.reason); });

  function getPersona(){ try{return localStorage.getItem(PERSONA_KEY)||'';}catch(e){return '';} }
  function setPersona(p){
    try{localStorage.setItem(PERSONA_KEY,p);}catch(e){}
    document.body.dataset.persona=p;
    if(p==='uomo'&&document.body.dataset.screen==='makeup'&&window.WardrobeNavigation)window.WardrobeNavigation.go('home');
    try{refreshTour();}catch(e){}
    const s=S();
    if(s&&s.profile){
      s.profile.gender=p;
      try{localStorage.setItem((api.LS_KEYS&&api.LS_KEYS.PROFILE)?api.LS_KEYS.PROFILE:'stylista_profile', JSON.stringify(s.profile));}catch(e){}
      if(api.renderProfile){try{api.renderProfile();}catch(e){}}
    }
    const sel=document.getElementById('personaSelect');
    if(sel)sel.value=p;
  }
  // Persona select nel Profilo
  const profBtn=document.getElementById('analyzeProfileBtn');
  if(profBtn && !document.getElementById('personaSelect')){
    const wrap=document.createElement('div');
    wrap.style.margin='10px 0';
    wrap.innerHTML='<label for="personaSelect">Persona</label><select id="personaSelect"><option value="">Non specificato</option><option value="uomo">Uomo</option><option value="donna">Donna</option></select>';
    profBtn.parentNode.insertBefore(wrap, profBtn);
    const sel=document.getElementById('personaSelect');
    sel.value=getPersona();
    sel.addEventListener('change',function(){ setPersona(sel.value); });
  }
  // Onboarding
  let overlay=null, chosen=getPersona();
  function buildOverlay(){
    if(overlay)return;
    overlay=document.createElement('div');
    overlay.className='onboarding-overlay';
    overlay.innerHTML='<div class="onboarding-card" id="onbCard"></div>';
    document.body.appendChild(overlay);
    renderStep(1);
  }
  function renderStep(step){
    const card=document.getElementById('onbCard');
    if(!card)return;
    if(step===1){
      card.innerHTML='<h2>Benvenuto in Stylista</h2><p>La tua guida virtuale passo-passo. Prima di iniziare: chi sei?</p>'
        +'<div class="persona-chips">'
        +'<button type="button" class="persona-chip'+(chosen==='uomo'?' selected':'')+'" data-persona="uomo"><span class="persona-icon">'+window.stylistaIcon('man',30)+'</span>Uomo</button>'
        +'<button type="button" class="persona-chip'+(chosen==='donna'?' selected':'')+'" data-persona="donna"><span class="persona-icon">'+window.stylistaIcon('woman',30)+'</span>Donna</button>'
        +'</div>'
        +'<div class="onboarding-actions"><button type="button" class="primary" id="onbNext" '+(chosen?'':'disabled')+'>Avanti</button></div>';
      card.querySelectorAll('.persona-chip').forEach(b=>b.addEventListener('click',function(){
        chosen=b.dataset.persona;
        card.querySelectorAll('.persona-chip').forEach(x=>x.classList.toggle('selected',x===b));
        document.getElementById('onbNext').disabled=false;
      }));
      document.getElementById('onbNext').addEventListener('click',function(){ setPersona(chosen); renderStep(2); });
    } else if(step===2){
      card.innerHTML='<h2>Ecco come funziona</h2><p>Quattro sezioni, un solo obiettivo: farti vestire bene ogni giorno.</p>'
        +'<ul class="onboarding-steps">'
        +'<li>'+window.stylistaIcon('tshirt',16)+' <strong>Armadio</strong> — scatta o carica i capi: l\'AI li cataloga automaticamente.</li>'
        +'<li>'+window.stylistaIcon('hanger',16)+' <strong>Cosa mi metto?</strong> (Home) — look per occasione, meteo e ora, con altre idee dall\'AI.</li>'
        +'<li>'+window.stylistaIcon('chat',16)+' <strong>Stylist</strong> — chiedi qualsiasi cosa: tutte le AI rispondono insieme.</li>'
        +'<li class="makeup-only">'+window.stylistaIcon('lipstick',16)+' <strong>Trucco</strong> — specchio live con effetti in tempo reale.</li>'
        +'</ul>'
        +'<div class="onboarding-dots"><span></span><span class="active"></span><span></span></div>'
        +'<div class="onboarding-actions"><button type="button" class="secondary" id="onbBack">Indietro</button><button type="button" class="primary" id="onbNext">Avanti</button></div>';
      document.getElementById('onbBack').addEventListener('click',function(){ renderStep(1); });
      document.getElementById('onbNext').addEventListener('click',function(){ renderStep(3); });
    } else {
      card.innerHTML='<h2>Tutto pronto</h2><p>Ti guido ora in un breve tour delle sezioni. Potrai modificare persona e profilo in qualsiasi momento.</p>'
        +'<div class="onboarding-dots"><span></span><span></span><span class="active"></span></div>'
        +'<div class="onboarding-actions"><button type="button" class="secondary" id="onbBack">Indietro</button><button type="button" class="primary" id="onbDone">Inizia il tour</button></div>';
      document.getElementById('onbBack').addEventListener('click',function(){ renderStep(2); });
      document.getElementById('onbDone').addEventListener('click',function(){
        try{localStorage.setItem(ONB_KEY,'1');}catch(e){}
        if(overlay){overlay.remove();overlay=null;}
        startTour();
      });
    }
  }
  // Tour guidato
  const TOUR_ALL=[
    {tab:'wardrobe', icon:'tshirt', title:'Il tuo armadio', text:'Aggiungi capi con una foto: l\'AI li cataloga automaticamente (categoria, colore, calore, adeguatezza al tuo fisico). Le immagini complete sono salvate in modo sicuro sul dispositivo.'},
    {tab:'home', icon:'hanger', title:'Cosa mi metto?', text:'Scegli l\'occasione o lascia che l\'app la suggerisca: look con meteo, ora e trucco abbinato.'},
    {tab:'stylist', icon:'chat', title:'Stylist AI', text:'Chiedi qualsiasi cosa: tutte le AI configurate rispondono insieme e ti danno un consiglio sintetizzato.'},
    {tab:'makeup', icon:'lipstick', title:'Specchio trucco live', text:'Attiva la fotocamera: il trucco si applica sul tuo viso in tempo reale, in locale.'},
    {tab:'profile', icon:'person', title:'Il tuo profilo', text:'Persona, altezza, vestibilità e armocromia: il profilo è un vincolo esplicito per outfit e consigli.'}
  ];
  const TOUR=[];
  function refreshTour(){ TOUR.length=0; TOUR_ALL.filter(function(s){return !(s.tab==='makeup'&&getPersona()==='uomo');}).forEach(function(s){TOUR.push(s);}); }
  refreshTour();
  let tourIdx=-1, tourTip=null;
  function startTour(){ tourIdx=0; showTourStep(); }
  function showTourStep(){
    if(tourTip){tourTip.remove();tourTip=null;}
    if(tourIdx<0||tourIdx>=TOUR.length){ endTour(); return; }
    const s=TOUR[tourIdx];
    const tab=document.querySelector('[data-tab="'+s.tab+'"]');
    if(tab)tab.click();
    tourTip=document.createElement('div');
    tourTip.className='tour-tip';
    tourTip.innerHTML='<div class="tour-head"><span class="tour-icon">'+window.stylistaIcon(s.icon,22)+'</span<strong>'+s.title+'</strong></div>'
      +'<p>'+s.text+'</p>'
      +'<div class="tour-dots">'+TOUR.map((_,i)=>'<span class="'+(i===tourIdx?'active':'')+'"></span>').join('')+'</div>'
      +'<div class="tour-actions"><button type="button" class="secondary" id="tourSkip">Salta</button><button type="button" class="primary" id="tourNext">'+(tourIdx===TOUR.length-1?'Fine':'Avanti')+'</button></div>';
    document.body.appendChild(tourTip);
    document.getElementById('tourSkip').addEventListener('click',endTour);
    document.getElementById('tourNext').addEventListener('click',function(){ tourIdx++; showTourStep(); });
  }
  function endTour(){ if(tourTip){tourTip.remove();tourTip=null;} tourIdx=-1; }
  let onbDone=false;
  try{onbDone=localStorage.getItem(ONB_KEY)==='1';}catch(e){}
  if(!onbDone) buildOverlay();


  // Backup e ripristino completo
  const settingsContent=document.getElementById('uiSettings');
  if(settingsContent){
    const proxyCard=document.createElement('section');
    proxyCard.className='card';
    proxyCard.innerHTML='<h2>Chiavi AI condivise (proxy)</h2>'
      +'<p class="sub">Per far usare le AI a tutti senza che ciascuno inserisca una chiave, serve un piccolo proxy server che custodisce le chiavi. Incolla qui l\'URL del tuo proxy: finché è impostato, l\'app lo usa per Gemini, Groq e OpenRouter e non richiede chiavi agli utenti.</p>'
      +'<label for="proxyUrlInput">URL del proxy AI</label>'
      +'<input id="proxyUrlInput" type="text" placeholder="https://tuo-proxy.workers.dev"/>'
      +'<label for="proxyTokenInput">Token di accesso (opzionale, se il proxy lo richiede)</label>'
      +'<input id="proxyTokenInput" type="text" placeholder="Il token che hai impostato nel Worker"/>'
      +'<div class="btn-row"><button type="button" class="primary" id="proxySaveBtn">Salva proxy</button><button type="button" class="secondary" id="proxyClearBtn">Rimuovi proxy</button></div>'
      +'<p class="sub" id="proxyStatus"></p>';
    settingsContent.insertBefore(proxyCard, settingsContent.firstChild);
    const proxyInput=document.getElementById('proxyUrlInput');
    const proxyStatus=document.getElementById('proxyStatus');
    function refreshProxyUI(){ const v=(S()&&S().aiProxyUrl)||''; proxyInput.value=v; const t=(S()&&S().aiProxyToken)||''; document.getElementById('proxyTokenInput').value=t; proxyStatus.textContent=v?(t?'Proxy attivo con token: gli utenti non devono configurare chiavi.':'Proxy attivo: gli utenti non devono configurare chiavi.'):'Nessun proxy: ogni utente usa le proprie chiavi.'; }
    refreshProxyUI();
    document.addEventListener('stylista:api-ready', refreshProxyUI);
    document.addEventListener('wardrobe:navigate', function(e){ if(e.detail&&e.detail.screen==='settings')refreshProxyUI(); });
    document.getElementById('proxySaveBtn').addEventListener('click',function(){
      const v=(proxyInput.value||'').trim();
      if(v&&!/^https:\/\//.test(v)){ stylistaToast('Inserisci un URL https valido.'); return; }
      if(S()){ S().aiProxyUrl=v; S().aiProxyToken=(document.getElementById('proxyTokenInput').value||'').trim(); }
      try{ localStorage.removeItem('stylista_proxy_disabled'); localStorage.setItem('stylista_proxy_url', v); localStorage.setItem('stylista_proxy_token', (document.getElementById('proxyTokenInput').value||'').trim()); }catch(e){}
      refreshProxyUI();
      document.dispatchEvent(new Event('stylista:proxy-changed'));
      stylistaToast(v?'Proxy salvato: modalità chiavi condivise attiva.':'Proxy rimosso.');
    });
    document.getElementById('proxyClearBtn').addEventListener('click',function(){
      if(S()){ S().aiProxyUrl=''; S().aiProxyToken=''; }
      try{ localStorage.setItem('stylista_proxy_disabled','1'); localStorage.removeItem('stylista_proxy_url'); localStorage.removeItem('stylista_proxy_token'); }catch(e){}
      proxyInput.value=''; document.getElementById('proxyTokenInput').value=''; refreshProxyUI(); document.dispatchEvent(new Event('stylista:proxy-changed')); stylistaToast('Proxy rimosso.');
    });
    // Diagnostica
    const diag=document.createElement('section');
    diag.className='card';
    diag.innerHTML='<h2>Diagnostica</h2>'
      +'<p class="sub">Verifica rapida di storage, immagini, rete e configurazione AI.</p>'
      +'<button type="button" class="secondary" id="diagRunBtn">'+window.stylistaIcon('search',16)+' Esegui test</button>'
      +'<ul class="diag-list" id="diagList"></ul>';
    settingsContent.insertBefore(diag, settingsContent.firstChild.nextSibling);
    document.getElementById('diagRunBtn').addEventListener('click',async function(){
      const list=document.getElementById('diagList');
      list.innerHTML='<li>Test in corso…</li>';
      const s=S();
      const results=[];
      results.push(['localStorage', (function(){ try{ localStorage.setItem('__diag','1'); localStorage.removeItem('__diag'); return 'OK: disponibile'; }catch(e){ return 'Errore: non disponibile'; } })()]);
      results.push(['IndexedDB', (function(){ try{ return window.indexedDB?'OK: disponibile':'Errore: non disponibile'; }catch(e){ return 'Errore'; } })()]);
      results.push(['Rete', navigator.onLine?'OK: online':'Attenzione: offline (l\'armadio resta utilizzabile; Studio e AI richiedono rete)']);
      results.push(['Chiavi AI', (s&&s.aiProxyUrl)?'OK: proxy condiviso attivo':((s&&(s.apiKey||s.groqKey||s.openRouterKey))?'OK: almeno una chiave configurata':'Attenzione: nessuna chiave: le AI non risponderanno')]);
      results.push(['Immagini salvate', (s&&s.wardrobe)?s.wardrobe.filter(it=>it.imageId).length+' su '+s.wardrobe.length+' capi':'0']);
      results.push(['Cronologia chat Stylista', (function(){ try{ return JSON.parse(localStorage.getItem('stylista_chat_history')||'[]').length+' messaggi'; }catch(e){ return '0 messaggi'; } })()]);
      list.innerHTML=results.map(r=>'<li><strong>'+r[0]+':</strong> '+r[1]+'</li>').join('');
    });
  }
})();
