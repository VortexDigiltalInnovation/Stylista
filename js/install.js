(function(){
 'use strict';
 let deferred=null,installing=false,dismissed=false,installed=window.matchMedia('(display-mode: standalone)').matches;
 function byId(id){return document.getElementById(id);}
 function render(message){
  const banner=byId('installInvitation'),button=byId('pwaInstall'),status=byId('pwaStatus');
  if(banner)banner.hidden=installed||!deferred||dismissed;
  if(button){button.hidden=installed;button.disabled=installing||!deferred;}
  const accept=byId('installInvitationAccept');if(accept)accept.disabled=installing;
  if(status&&message)status.textContent=message;
 }
 window.addEventListener('beforeinstallprompt',event=>{
  event.preventDefault();if(installed)return;deferred=event;
  render('Installazione disponibile: premi Installa e conferma nella finestra di Chrome.');
 });
 window.addEventListener('appinstalled',()=>{installed=true;deferred=null;render('Stylista installata. Aprila dall’icona nella schermata iniziale.');});
 async function install(){
  if(installing||installed||!deferred)return;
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
  byId('installInvitationDismiss')?.addEventListener('click',()=>{dismissed=true;render();});
  render(installed?'App aperta in modalità installata.':location.protocol==='file:'?'Per installare, apri la versione pubblicata su HTTPS: il file scaricato non basta.':deferred?'Installazione disponibile: premi Installa.':null);
 });
})();
