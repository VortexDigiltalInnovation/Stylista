(function(){
  'use strict';
  document.body.dataset.persona=(function(){try{return localStorage.getItem('stylista_persona')||'';}catch(e){return '';}})();
  const titles={home:'Home',wardrobe:'Armadio',outfit:'Outfit salvati',stylist:'Stylist AI',fitting:'Studio',settings:'Impostazioni',profile:'Il mio profilo',makeup:'Studio trucco',shopping:'Prima di comprare'};
  function go(screen,update=true){
    screen=String(screen||'home').replace(/^panel-/, '');
    // Roadmap Fase 1: sezione Stylist rimossa dalla nav primaria (tab nascosta).
    // Resta raggiungibile programmaticamente (es. Chiedi allo Stylista) via go('stylist').
    if(screen==='makeup'&&document.body.dataset.persona==='uomo')screen='home';
    if(!Object.prototype.hasOwnProperty.call(titles,screen))screen='home';
    const target=document.getElementById('panel-'+screen);if(!target)return;
    document.querySelectorAll('.panel').forEach(panel=>{const selected=panel===target;panel.classList.toggle('active',selected);panel.hidden=!selected;panel.setAttribute('aria-hidden',selected?'false':'true');});
    document.querySelectorAll('.tabs [data-tab]').forEach(link=>{const selected=link.dataset.tab===screen;link.classList.toggle('active',selected);link.setAttribute('aria-current',selected?'page':'false');});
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
