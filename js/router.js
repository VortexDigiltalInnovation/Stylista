(function(){
  'use strict';
  document.body.dataset.persona=(function(){try{return localStorage.getItem('stylista_persona')||'';}catch(e){return '';}})();
  /* Schermate: 4 schede in basso (Oggi, Armadio, Studio, Profilo) + due pagine di servizio (Stylista, Prima di comprare). */
  const titles={home:'Oggi',wardrobe:'Armadio',fitting:'Studio',makeup:'Studio · Trucco',profile:'Profilo',stylist:'Stylista',shopping:'Prima di comprare',updates:'Aggiornamenti'};
  const alias={outfit:'home',settings:'profile'};                 // vecchi percorsi: non esistono più sezioni doppie
  const tabOf={home:'home',stylist:'home',wardrobe:'wardrobe',shopping:'wardrobe',fitting:'fitting',makeup:'makeup',profile:'profile',updates:'profile'};
  function go(screen,update=true){
    screen=String(screen||'home').replace(/^panel-/, '');
    if(alias[screen])screen=alias[screen];
    if(screen==='makeup'&&document.body.dataset.persona==='uomo')screen='fitting';
    if(!Object.prototype.hasOwnProperty.call(titles,screen))screen='home';
    const target=document.getElementById('panel-'+screen);if(!target)return;
    document.querySelectorAll('.panel').forEach(panel=>{const selected=panel===target;panel.classList.toggle('active',selected);panel.hidden=!selected;panel.setAttribute('aria-hidden',selected?'false':'true');});
    document.querySelectorAll('.tabs [data-tab]').forEach(link=>{const selected=link.dataset.tab===tabOf[screen];link.classList.toggle('active',selected);link.setAttribute('aria-current',selected?'page':'false');});
    document.querySelectorAll('.studio-seg [data-route]').forEach(link=>{const selected=link.dataset.route===screen;link.classList.toggle('on',selected);link.setAttribute('aria-current',selected?'page':'false');});
    if(update&&location.hash!=='#panel-'+screen){try{history.pushState({screen},'','#panel-'+screen);}catch(e){location.hash='panel-'+screen;}}
    document.title='Stylista · '+titles[screen];
    document.body.dataset.screen=screen;
    window.scrollTo(0,0);
    document.dispatchEvent(new CustomEvent('wardrobe:navigate',{detail:{screen}}));
  }
  window.WardrobeNavigation={go};
  document.addEventListener('click',function(event){
    const link=event.target.closest('.tabs [data-tab], [data-route]');if(!link)return;
    if(event.ctrlKey||event.metaKey||event.shiftKey)return;
    event.preventDefault();event.stopImmediatePropagation();
    go(link.dataset.route||link.dataset.tab);
  },true);
  window.addEventListener('hashchange',()=>go(location.hash.slice(1)||'home',false));
  window.addEventListener('popstate',()=>go(location.hash.slice(1)||'home',false));
  window.addEventListener('error',()=>{const warning=document.getElementById('appFunctionWarning');if(warning)warning.hidden=false;});
  window.addEventListener('unhandledrejection',()=>{const warning=document.getElementById('appFunctionWarning');if(warning)warning.hidden=false;});
  go(location.hash.slice(1)||'home',false);
})();
