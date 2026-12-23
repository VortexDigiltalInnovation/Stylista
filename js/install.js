(function(){
 'use strict';
 let deferred=null,installing=false,installed=['standalone','fullscreen','minimal-ui','window-controls-overlay'].some(m=>window.matchMedia('(display-mode: '+m+')').matches)||window.navigator.standalone===true||localStorage.getItem('stylista_installed')==='1';
 if(installed){try{localStorage.setItem('stylista_installed','1');}catch(e){}}
 const isIOS=/iphone|ipad|ipod/i.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
 function byId(id){return document.getElementById(id);}
 function render(message){
  const banner=byId('installInvitation'),button=byId('pwaInstall'),status=byId('pwaStatus');
  if(banner)banner.hidden=installed||(!deferred&&!isIOS);
  if(button){button.hidden=installed||(!deferred&&!isIOS);button.disabled=installing||!deferred;}
  const accept=byId('installInvitationAccept');if(accept)accept.disabled=installing;
  if(status&&message)status.textContent=message;
 }
 window.addEventListener('beforeinstallprompt',event=>{
  event.preventDefault();if(installed)return;deferred=event;
  render('Installazione disponibile: premi Installa e conferma nella finestra di Chrome.');
 });
 window.addEventListener('appinstalled',()=>{installed=true;deferred=null;try{localStorage.setItem('stylista_installed','1');}catch(e){}render('Stylista installata. Aprila dall’icona nella schermata iniziale.');});
 // senza la conferma automatica (iPhone, altri browser) il pulsante spiega come fare
 function manualSteps(){
  const ios=/iphone|ipad|ipod/i.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
  if(location.protocol==='file:')return 'Apri la versione pubblicata su HTTPS: il file scaricato non si può installare.';
  return ios?'Tocca Condividi, poi «Aggiungi alla schermata Home».':'Apri il menu ⋮ del browser e scegli «Installa app» o «Aggiungi a schermata Home».';
 }
 async function install(){
  if(installing||installed)return;
  if(!deferred){const help=byId('installHelp');if(help){help.textContent=manualSteps();help.hidden=false;}return;}
  const event=deferred;deferred=null;installing=true;render('Apertura della conferma di Chrome…');
  try{
   await event.prompt();const choice=await event.userChoice;
   render(choice.outcome==='accepted'?'Installazione accettata. Attendi il completamento di Chrome.':'Installazione non confermata. Puoi usare l’app dal browser.');
  }catch(error){render('Impossibile aprire la conferma. Controlla nel menu di Chrome se è disponibile Installa app.');}
  finally{installing=false;render();}
 }
 document.addEventListener('DOMContentLoaded',()=>{
  byId('pwaInstall')?.addEventListener('click',install);
  byId('installInvitationAccept')?.addEventListener('click',install);
  render(installed?'Stylista è installata su questo dispositivo.':location.protocol==='file:'?'Per installare, apri la versione pubblicata su HTTPS: il file scaricato non basta.':deferred?'Installazione disponibile: premi Installa.':null);
 });
})();
