(function(){
 'use strict';
 const get=id=>document.getElementById(id);
 let stream=null,task=null,frame=0,epoch=0,starting=false,lastFrame=-1,lastPaint=0,hasFace=false,trackingFailures=0,apiRef=null,filesRef=null,landmarkerOptions=null,usingGPU=!/android/i.test(navigator.userAgent),rebuilding=false,frozen=false,lastPoints=null;
 const status=text=>{get('makeupStatus').textContent=text;};
 const outer=[61,185,40,39,37,0,267,269,270,409,291,375,321,405,314,17,84,181,91,146];
 const inner=[78,191,80,81,82,13,312,311,310,415,308,324,318,402,317,14,87,178,88,95];
 function stop(){
   epoch++;cancelAnimationFrame(frame);frame=0;
   if(stream)stream.getTracks().forEach(track=>track.stop());stream=null;
   get('makeupVideo').srcObject=null;
   if(task){try{task.close();}catch{}task=null;}
   get('makeupStart').disabled=false;get('makeupStop').disabled=true;get('makeupSave').disabled=true;
   hasFace=false;lastFrame=-1;lastPaint=0;trackingFailures=0;trackingFailures=0;frozen=false;lastPoints=null;get('makeupFreeze').hidden=true;get('makeupResume').hidden=true;
   const c=get('makeupCanvas');c.getContext('2d').clearRect(0,0,c.width,c.height);
   status('Specchio spento. Nessuna immagine conservata dall’app.');
 }
 function polygon(ctx,points,indices,w,h){
   indices.forEach((index,i)=>{const p=points[index];if(i===0)ctx.moveTo(p.x*w,p.y*h);else ctx.lineTo(p.x*w,p.y*h);});ctx.closePath();
 }
 function paint(points){
   if(points&&points.length>=468)lastPoints=points;
   const video=get('makeupVideo'),canvas=get('makeupCanvas'),ctx=canvas.getContext('2d',{willReadFrequently:true});
   const scale=Math.min(1,640/video.videoWidth);const w=Math.round(video.videoWidth*scale),h=Math.round(video.videoHeight*scale);
   if(!w||!h)return;
   canvas.width=w;canvas.height=h;
   ctx.globalCompositeOperation='source-over';ctx.globalAlpha=1;ctx.filter='none';
   ctx.fillStyle='#e8e2ee';ctx.fillRect(0,0,w,h);
   ctx.save();ctx.translate(w,0);ctx.scale(-1,1);ctx.drawImage(video,0,0,w,h);
   if(points&&points.length>=468&&!get('makeupCompare').checked){
     points=points.map((p,i2)=>Number.isFinite(p.x)&&Number.isFinite(p.y)?p:{x:(points[i2-1]&&Number.isFinite(points[i2-1].x))?points[i2-1].x:.5,y:(points[i2-1]&&Number.isFinite(points[i2-1].y))?points[i2-1].y:.5});
     const amount=id=>Number(get(id).value)/100;
     const soft=Number(get('makeupSoftness').value)/100;
     const eyeDistance=Math.hypot((points[33].x-points[263].x)*w,(points[33].y-points[263].y)*h);
     const failed=[];
     const LIPS_OUTER=[61,185,40,39,37,0,267,269,270,409,291,375,321,405,314,17,84,181,91,146,61];
     const LIPS_INNER=[78,95,88,178,87,14,317,402,318,324,308,415,310,311,312,13,82,81,80,191,78];
     const FACE_OVAL=[10,338,297,332,284,251,389,356,454,323,361,288,397,365,379,378,400,377,152,148,176,149,150,136,172,58,132,93,234,127,162,21,54,103,67,109,10];
     function withMode(mode,alpha,draw,name){
       if(!(alpha>0))return;
       const gain=mode==='multiply'?1.9:1.3;
       ctx.save();
       try{ctx.globalCompositeOperation='source-over';ctx.globalAlpha=Math.max(0,Math.min(.9,alpha*gain));draw();}
       catch(e){failed.push((name||mode)+': '+String(e&&e.message||e).slice(0,80));}
       finally{ctx.restore();}
       ctx.globalCompositeOperation='source-over';ctx.globalAlpha=1;ctx.filter='none';
     }
     // Foundation: beauty blender, uniforme e soffuso
     withMode('source-over',amount('makeupFoundationAmount')*.35,()=>{
       ctx.filter='blur('+(soft*6+4)+'px)';
       ctx.fillStyle=get('makeupFoundation').value;
       ctx.beginPath();polygon(ctx,points,FACE_OVAL,w,h);ctx.fill();
     },'fondotinta');
     // Contour: pennello angolato lungo zigomi e mandibola
     withMode('multiply',amount('makeupContourAmount')*.9,()=>{
       ctx.filter='blur('+(soft*3+2)+'px)';
       ctx.strokeStyle=get('makeupContour').value;
       ctx.lineWidth=eyeDistance*.13;ctx.lineCap='round';
       for(const side of [[234,93,132,58,172,136,150,149,176,148,152],[454,323,361,288,397,365,379,378,400,377,152]]){
         ctx.beginPath();
         side.forEach((idx,i2)=>{const p=points[idx];if(i2===0)ctx.moveTo(p.x*w,p.y*h);else ctx.lineTo(p.x*w,p.y*h);});
         ctx.stroke();
       }
     },'contouring');
     // Blush: pennello morbido, sfumato alto sugli zigomi
     withMode('multiply',amount('makeupBlushAmount'),()=>{
       for(const index of [205,425]){
         const p=points[index],radius=eyeDistance*.26;
         const gradient=ctx.createRadialGradient(p.x*w,p.y*h,0,p.x*w,p.y*h,radius);
         gradient.addColorStop(0,get('makeupBlush').value);gradient.addColorStop(.55,get('makeupBlush').value+'88');gradient.addColorStop(1,'transparent');
         ctx.filter='blur('+(soft*4+3)+'px)';ctx.fillStyle=gradient;
         ctx.fillRect(p.x*w-radius,p.y*h-radius,radius*2,radius*2);
       }
     },'blush');
     // Occhi: sfumatura a gradiente, non piatta
     withMode('multiply',amount('makeupEyeAmount'),()=>{
       ctx.filter='blur('+(soft*3+2)+'px)';
       for(const eye of [[33,160,158,133],[362,385,387,263]]){
         const offset=eyeDistance*.06;
         const grad=ctx.createLinearGradient(0,points[eye[0]].y*h,0,(points[eye[0]].y-offset)*h);
         grad.addColorStop(0,get('makeupEye').value);grad.addColorStop(1,'transparent');
         ctx.fillStyle=grad;ctx.beginPath();
         eye.forEach((idx,i2)=>{const p=points[idx];if(i2===0)ctx.moveTo(p.x*w,p.y*h);else ctx.lineTo(p.x*w,p.y*h);});
         [...eye].reverse().forEach(idx=>{const p=points[idx];ctx.lineTo(p.x*w,p.y*h-offset);});
         ctx.closePath();ctx.fill();
       }
     },'ombretto');
     // Eyeliner: pennello di precisione, linea sottile e netta
     withMode('multiply',amount('makeupLinerAmount'),()=>{
       ctx.strokeStyle=get('makeupLiner').value;ctx.lineWidth=Math.max(.7,eyeDistance*.008);ctx.lineJoin='round';ctx.lineCap='round';
       for(const eye of [[33,160,158,133],[362,385,387,263]]){ctx.beginPath();eye.forEach((idx,i2)=>{const p=points[idx];if(i2===0)ctx.moveTo(p.x*w,p.y*h);else ctx.lineTo(p.x*w,p.y*h);});ctx.stroke();}
     },'eyeliner');
     // Sopracciglia: pennello di precisione
     withMode('multiply',amount('makeupBrowAmount'),()=>{
       ctx.filter='blur('+(soft*1.2)+'px)';ctx.fillStyle=get('makeupBrow').value;
       for(const brow of [[70,63,105,66,107,55,65,52,53,46],[300,293,334,296,336,285,295,282,283,276]]){ctx.beginPath();polygon(ctx,points,brow,w,h);ctx.fill();}
     },'sopracciglia');
     // Illuminante: pennello soffuso su zigomi, naso, arco di Cupido
     withMode('screen',amount('makeupHighlightAmount'),()=>{
       for(const [index,r] of [[205,.13],[425,.13],[6,.06],[0,.05]]){
         const p=points[index],radius=eyeDistance*r;
         const grad=ctx.createRadialGradient(p.x*w,p.y*h,0,p.x*w,p.y*h,radius);
         grad.addColorStop(0,get('makeupHighlight').value);grad.addColorStop(1,'transparent');
         ctx.filter='blur('+(soft*3+2)+'px)';ctx.fillStyle=grad;
         ctx.fillRect(p.x*w-radius,p.y*h-radius,radius*2,radius*2);
       }
     },'illuminante');
     // Rossetto: pennello labbra, riempimento preciso
     withMode('multiply',amount('makeupLipAmount')*(get('makeupFinish').value==='matte'?1.25:1),()=>{
       ctx.filter='blur('+(soft*1.1)+'px)';ctx.fillStyle=get('makeupLip').value;
       ctx.beginPath();polygon(ctx,points,LIPS_OUTER,w,h);polygon(ctx,points,LIPS_INNER,w,h);ctx.fill('evenodd');
     },'rossetto');
     // Lipliner: pennello di precisione lungo il contorno esterno
     withMode('multiply',amount('makeupLiplinerAmount'),()=>{
       ctx.strokeStyle=get('makeupLipliner').value;ctx.lineWidth=Math.max(.6,eyeDistance*.006);ctx.lineJoin='round';ctx.lineCap='round';
       ctx.beginPath();polygon(ctx,points,LIPS_OUTER,w,h);ctx.stroke();
     },'matita labbra');
     // Ombré labbra: più scuro ai bordi, più chiaro al centro
     withMode('multiply',amount('makeupLipAmount')*.55,()=>{
       ctx.filter='blur('+(soft*2)+'px)';
       const center=points[13],radius=eyeDistance*.16;
       const grad=ctx.createRadialGradient(center.x*w,center.y*h,0,center.x*w,center.y*h,radius);
       grad.addColorStop(0,'transparent');grad.addColorStop(1,get('makeupLip').value);
       ctx.fillStyle=grad;
       ctx.beginPath();polygon(ctx,points,LIPS_OUTER,w,h);polygon(ctx,points,LIPS_INNER,w,h);ctx.fill('evenodd');
     },'ombré labbra');
     // Gloss: pennello labbra, riflesso al centro
     withMode('screen',Math.min(.8,amount('makeupGlossAmount')*(get('makeupFinish').value==='glossy'?1.7:get('makeupFinish').value==='matte'?.25:1)),()=>{
       ctx.beginPath();polygon(ctx,points,LIPS_OUTER,w,h);polygon(ctx,points,LIPS_INNER,w,h);ctx.clip('evenodd');
       const center=points[13],radius=eyeDistance*.15;
       const gloss=ctx.createRadialGradient(center.x*w,center.y*h,0,center.x*w,center.y*h,radius);
       gloss.addColorStop(0,get('makeupGloss').value);gloss.addColorStop(1,'transparent');
       ctx.fillStyle=gloss;ctx.fillRect(center.x*w-radius,center.y*h-radius,radius*2,radius*2);
     },'gloss');
     const dg=document.getElementById('makeupDiagnostics');if(dg)dg.textContent=failed.length?'Trucco live, effetti con errore: '+failed.join(' | '):'Trucco live: tutti gli effetti disegnati correttamente.';
   }
   ctx.restore();ctx.globalCompositeOperation='source-over';ctx.globalAlpha=1;ctx.filter='none';
 }

 function tick(now){
   if(!stream||!task)return;
   const video=get('makeupVideo');
   if(frozen&&lastPoints){try{paint(lastPoints);}catch{}frame=requestAnimationFrame(tick);return;}if(video.readyState>=2&&video.videoWidth>0&&now-lastPaint>=100){
     lastFrame=video.currentTime;lastPaint=now;
     try{
       const result=task.detectForVideo(video,now),points=result.faceLandmarks?.[0];
       paint(points);trackingFailures=0;hasFace=!!points;get('makeupSave').disabled=!hasFace;
       if(hasFace){
         if(get('makeupCompare').checked)status('Volto rilevato · modalità confronto attiva: gli effetti sono sospesi. Deseleziona «Mostra viso senza effetti».');
         else if(!['makeupLipAmount','makeupBlushAmount','makeupEyeAmount','makeupLinerAmount','makeupBrowAmount','makeupHighlightAmount','makeupGlossAmount'].some(id=>Number(get(id).value)>0))status('Volto rilevato · tutti gli effetti sono a intensità zero: alza almeno un cursore o premi «Ripristina».');
         else status('Volto rilevato · effetti applicati in tempo reale · elaborazione locale');
       }else status('Specchio attivo, nessun volto rilevato. Inquadra il viso per applicare gli effetti.');
     }catch(error){
       trackingFailures++;hasFace=false;get('makeupSave').disabled=true;
       if(trackingFailures===3&&usingGPU&&apiRef&&filesRef&&landmarkerOptions&&!rebuilding){
         rebuilding=true;usingGPU=false;
         status('Tracciamento GPU instabile: passo alla CPU per riattivare gli effetti…');
         (async()=>{
           try{
             const cpuOptions=JSON.parse(JSON.stringify(landmarkerOptions));
             cpuOptions.baseOptions.delegate='CPU';
             const cpuTracker=await apiRef.FaceLandmarker.createFromOptions(filesRef,cpuOptions);
             const old=task;task=cpuTracker;trackingFailures=0;
             try{if(old)old.close();}catch{}
             status('Tracciamento CPU attivo: effetti del trucco riattivati.');
           }catch(e){status('Tracciamento non disponibile su questo dispositivo. Riavvia lo specchio o usa una rete stabile.');}
           finally{rebuilding=false;}
         })();
       }
       try{paint(null);}catch{}
       const diagnostic=document.getElementById('makeupDiagnostics');if(diagnostic)diagnostic.textContent='Trucco live ['+(error&&error.name||'errore')+']: '+String(error&&error.message||error||'errore di rendering').slice(0,500);
       status(trackingFailures>=3?'Specchio attivo senza effetti: passo alla CPU per riattivare gli effetti.':'Specchio attivo: riprovo il tracciamento, senza applicare effetti.');
     }
   }
   frame=requestAnimationFrame(tick);
 }
 async function openCamera(){
   // Prima i vincoli ideali, poi sempre più semplici: alcuni telefoni Android rifiutano risoluzione/frame rate.
   const attempts=[{facingMode:{ideal:'user'},width:{ideal:640},height:{ideal:480},frameRate:{ideal:24,max:30}},{facingMode:'user'},true];
   let last;
   for(const video of attempts){
     try{return await navigator.mediaDevices.getUserMedia({audio:false,video});}
     catch(error){last=error;if(error&&(error.name==='NotAllowedError'||error.name==='SecurityError'))throw error;}
   }
   throw last;
 }
 async function start(){
   if(starting)return;
   if(!get('makeupConsent').checked){status('Autorizza prima la fotocamera e l’elaborazione locale.');return;}
   if(!navigator.mediaDevices?.getUserMedia||!window.isSecureContext){status('La fotocamera richiede la PWA su HTTPS e il permesso di Chrome.');return;}
   stop();starting=true;const token=epoch;get('makeupStart').disabled=true;get('makeupStop').disabled=false;
   const video=get('makeupVideo');video.muted=true;video.defaultMuted=true;video.playsInline=true;video.setAttribute('playsinline','');
   let stage='fotocamera';
   try{
     if(typeof stopLiveCamera==='function')stopLiveCamera();
     // 1) Fotocamera per prima: il permesso va chiesto subito, mentre il tocco dell'utente è recente.
     status('Richiesta della fotocamera…');
     const camera=await openCamera();
     if(token!==epoch){camera.getTracks().forEach(track=>track.stop());return;}
     stream=camera;video.srcObject=camera;
     stage='anteprima';await video.play();
     if(token!==epoch)return;
     // 2) Modello viso. Su Android parto subito dalla CPU: il delegato GPU può restare muto senza dare errori.
     stage='modello';
     const android=/android/i.test(navigator.userAgent),first=android?'CPU':'GPU';
     status('Preparazione del modello viso ('+(android?'CPU, per compatibilità Android':'GPU')+'). Il primo caricamento richiede Internet…');
     let api;try{api=await import('https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/+esm');}catch(e){api=await import('https://esm.sh/@mediapipe/tasks-vision@0.10.14');}
     const files=await api.FilesetResolver.forVisionTasks('https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm');
     const options={baseOptions:{modelAssetPath:'https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task',delegate:first},runningMode:'VIDEO',numFaces:1,minFaceDetectionConfidence:.6,minFacePresenceConfidence:.6,minTrackingConfidence:.6};
     let tracker;
     try{tracker=await api.FaceLandmarker.createFromOptions(files,options);}
     catch{options.baseOptions.delegate=first==='GPU'?'CPU':'GPU';tracker=await api.FaceLandmarker.createFromOptions(files,options);}
     apiRef=api;filesRef=files;landmarkerOptions=options;usingGPU=options.baseOptions.delegate==='GPU';
     if(token!==epoch){tracker.close();return;}
     task=tracker;
     status('Specchio pronto. Guarda la fotocamera.');get('makeupFreeze').hidden=false;get('makeupResume').hidden=true;frame=requestAnimationFrame(tick);
   }catch(error){
     if(token===epoch){
       const name=error&&error.name||'Errore',detail=String(error&&error.message||error||'').slice(0,160);
       stop();
       status(name==='NotAllowedError'&&stage==='fotocamera'?'Permesso fotocamera negato: autorizzalo dalle impostazioni del sito in Chrome e riprova.'
         :name==='NotFoundError'?'Nessuna fotocamera disponibile su questo dispositivo.'
         :name==='NotReadableError'?'La fotocamera è in uso da un’altra app o scheda: chiudila e riprova.'
         :'Avvio non riuscito ('+stage+', '+name+'): '+(detail||'verifica rete e permessi')+'. Nessuna foto inviata.');
     }
   }
   finally{starting=false;if(!stream)get('makeupStart').disabled=false;}
 }
 get('makeupFreeze').addEventListener('click',()=>{const v=get('makeupVideo');try{v.pause();}catch{}frozen=true;get('makeupFreeze').hidden=true;get('makeupResume').hidden=false;status('Foto bloccata: scorri gli effetti, la foto resta ferma.');if(lastPoints)setTimeout(()=>{try{paint(lastPoints);}catch{}},50);});
 get('makeupResume').addEventListener('click',()=>{const v=get('makeupVideo');try{v.play();}catch{}frozen=false;get('makeupFreeze').hidden=false;get('makeupResume').hidden=true;status('Specchio ripreso.');});

 const ARTIST_LOOKS={
  natural:{foundation:10,contour:8,blush:12,eye:10,liner:20,brow:14,highlight:12,gloss:12,lip:22,lipliner:12,note:'Pelle uniforme, luce soft, labbra nude: per il giorno e il lavoro.'},
  evening:{foundation:16,contour:16,blush:16,eye:22,liner:45,brow:20,highlight:18,gloss:20,lip:38,lipliner:24,note:'Sguardo definito, labbra intense: per cena, eventi e serate.'},
  glam:{foundation:22,contour:24,blush:20,eye:32,liner:60,brow:26,highlight:26,gloss:30,lip:52,lipliner:34,note:'Alto impatto: ombretto marcato, contour scolpito, labbra piene.'},
  editorial:{foundation:28,contour:30,blush:26,eye:40,liner:70,brow:30,highlight:32,gloss:38,lip:60,lipliner:40,note:'Look creativo da sfilata: colori decisi e contrasti netti.'}
 };
 function applyArtistLook(key){
  const look=ARTIST_LOOKS[key];if(!look)return;
  const map={makeupFoundationAmount:look.foundation,makeupContourAmount:look.contour,makeupBlushAmount:look.blush,makeupEyeAmount:look.eye,makeupLinerAmount:look.liner,makeupBrowAmount:look.brow,makeupHighlightAmount:look.highlight,makeupGlossAmount:look.gloss,makeupLipAmount:look.lip,makeupLiplinerAmount:look.lipliner};
  for(const [id,v] of Object.entries(map)){const el=get(id);if(el)el.value=v;}
  get('makeupFinish').value=key==='glam'||key==='editorial'?'glossy':key==='evening'?'matte':'soft';
  document.querySelectorAll('[data-makeup-palette]').forEach(b=>b.setAttribute('aria-pressed','false'));
  const note=document.getElementById('makeupArtistNote');if(note)note.textContent=look.note;
  if(lastPoints)setTimeout(()=>{try{paint(lastPoints);}catch{}},60);
 }
 document.querySelectorAll('[data-artist-look]').forEach(b=>b.addEventListener('click',()=>applyArtistLook(b.dataset.artistLook)));
 get('makeupFaceMap').addEventListener('change',()=>{const on=get('makeupFaceMap').checked;get('makeupCanvas').style.outline=on?'2px dashed #8a6d3f':'none';get('makeupCanvas').style.outlineOffset=on?'4px':'0';status(on?'Mappa attiva: le zone di applicazione sono evidenziate dal contorno.':'Mappa disattivata.');});

 const TUT_STEPS=[
  {zone:[10,338,297,332,284,251,389,356,454,323,361,288,397,365,379,378,400,377,152,148,176,149,150,136,172,58,132,93,234,127,162,21,54,103,67,109],label:'1. Fondotinta',how:'Applica il fondotinta su tutto il viso con movimenti leggeri, dal centro verso l’esterno.'},
  {zone:[234,93,132,58,172,136,150,149,176,148,152],label:'2. Contouring',how:'Sfuma il contour sotto lo zigomo e lungo la mandibola, dal più scuro al più chiaro.'},
  {zone:[205,425],label:'3. Blush',how:'Applica il blush sugli zigomi, sfumando verso le tempie.'},
  {zone:[33,160,158,133,362,385,387,263],label:'4. Occhi',how:'Sfuma l’ombretto sulla palpebra mobile, dal più chiaro al più scuro verso l’esterno.'},
  {zone:[33,160,158,133,362,385,387,263],label:'5. Eyeliner',how:'Traccia l’eyeliner lungo la riga delle ciglia, dal centro verso l’esterno.'},
  {zone:[70,63,105,66,107,55,65,52,53,46,300,293,334,296,336,285,295,282,283,276],label:'6. Sopracciglia',how:'Definisci le sopracciglia con piccoli tratti, seguendo la forma naturale.'},
  {zone:[205,425,6,0],label:'7. Illuminante',how:'Applica l’illuminante sugli zigomi, sul naso e sull’arco di Cupido.'},
  {zone:[61,185,40,39,37,0,267,269,270,409,291,375,321,405,314,17,84,181,91,146],label:'8. Rossetto e matita',how:'Definisci il contorno con la matita, poi riempi con il rossetto dal centro verso l’esterno.'},
  {zone:[78,95,88,178,87,14,317,402,318,324,308,415,310,311,312,13,82,81,80,191],label:'9. Gloss',how:'Applica il gloss solo al centro delle labbra per un effetto volume.'}
 ];
 let tutStep=-1,tutTimer=null;
 function drawTutorialOverlay(){
  if(tutStep<0||!lastPoints)return;
  const canvas=get('makeupCanvas'),ctx=canvas.getContext('2d');
  const step=TUT_STEPS[tutStep];if(!step)return;
  ctx.save();ctx.strokeStyle='#8a6d3f';ctx.lineWidth=3;ctx.setLineDash([8,6]);
  ctx.beginPath();
  step.zone.forEach((idx,i)=>{const p=lastPoints[idx];if(!p)return;if(i===0)ctx.moveTo(p.x*canvas.width,p.y*canvas.height);else ctx.lineTo(p.x*canvas.width,p.y*canvas.height);});
  ctx.closePath();ctx.stroke();ctx.restore();
 }
 function showTutStep(n){
  tutStep=n;const s=TUT_STEPS[n];
  document.getElementById('makeupTutorialStep').textContent=s?s.label+' — '+s.how:'';
  if(lastPoints){try{paint(lastPoints);}catch{}setTimeout(drawTutorialOverlay,80);}
 }
 document.getElementById('makeupTutorialStart').addEventListener('click',()=>{
  if(!lastPoints){document.getElementById('makeupTutorialStep').textContent='Avvia prima lo specchio e attendi il rilevamento del volto.';return;}
  document.getElementById('makeupTutorialStart').hidden=true;document.getElementById('makeupTutorialStop').hidden=false;
  showTutStep(0);tutTimer=setInterval(()=>{if(tutStep>=0&&tutStep<TUT_STEPS.length-1)showTutStep(tutStep+1);else stopTutorial();},6000);
 });
 function stopTutorial(){clearInterval(tutTimer);tutTimer=null;tutStep=-1;document.getElementById('makeupTutorialStart').hidden=false;document.getElementById('makeupTutorialStop').hidden=true;document.getElementById('makeupTutorialStep').textContent='';if(lastPoints){try{paint(lastPoints);}catch{}}}
 document.getElementById('makeupTutorialStop').addEventListener('click',stopTutorial);
 // === Salva look ===
 const LOOKS_KEY='stylista_makeup_looks';
 function readLooks(){try{return JSON.parse(localStorage.getItem(LOOKS_KEY)||'[]');}catch(e){return [];}}
 function writeLooks(l){try{localStorage.setItem(LOOKS_KEY,JSON.stringify(l.slice(-12)));}catch(e){}}
 function renderSavedLooks(){
  const box=document.getElementById('makeupSavedLooks');const looks=readLooks();
  box.innerHTML=looks.length?looks.map((l,i)=>'<div style="display:flex;gap:6px;align-items:center;margin:4px 0;"><button class="secondary" data-apply-look="'+i+'" type="button">'+l.name+'</button><button class="secondary" data-del-look="'+i+'" type="button" style="min-width:36px;">×</button></div>').join(''):'<p class="sub">Nessun look salvato.</p>';
  box.querySelectorAll('[data-apply-look]').forEach(b=>b.addEventListener('click',()=>{const l=readLooks()[Number(b.dataset.applyLook)];if(!l)return;for(const [id,v] of Object.entries(l.values)){const el=get(id);if(el)el.value=v;}get('makeupFinish').value=l.finish;if(lastPoints)setTimeout(()=>{try{paint(lastPoints);}catch{}},60);}));
  box.querySelectorAll('[data-del-look]').forEach(b=>b.addEventListener('click',()=>{const l=readLooks();l.splice(Number(b.dataset.delLook),1);writeLooks(l);renderSavedLooks();}));
 }
 document.getElementById('makeupLookSave').addEventListener('click',()=>{
  const name=(document.getElementById('makeupLookName').value||'Look '+(readLooks().length+1)).trim();
  const ids=['makeupLip','makeupBlush','makeupEye','makeupLiner','makeupBrow','makeupHighlight','makeupGloss','makeupContour','makeupFoundation','makeupLipliner','makeupLipAmount','makeupBlushAmount','makeupEyeAmount','makeupLinerAmount','makeupBrowAmount','makeupHighlightAmount','makeupGlossAmount','makeupContourAmount','makeupFoundationAmount','makeupLiplinerAmount','makeupSoftness'];
  const values={};ids.forEach(id=>{const el=get(id);if(el)values[id]=el.value;});
  const looks=readLooks();looks.push({name,values,finish:get('makeupFinish').value});writeLooks(looks);renderSavedLooks();
  document.getElementById('makeupLookName').value='';
 });
 renderSavedLooks();
 // === Armonia con l'outfit ===
 document.getElementById('makeupHarmony').addEventListener('click',()=>{
  const context=getMakeupContext();const colors=context.outfit.map(i=>i.colore).join(' ').toLowerCase();
  let palette='nude',note='Base neutra: lascia spazio ai colori dell’outfit.';
  if(/rosa|ros[ée]|lilla|viola|lavanda|blu|azzurr/.test(colors)){palette='rose';note='Palette rosata come richiamo ai toni dell’outfit.';}
  else if(/pesca|aranc|corallo|beige|camello|senape|terra/.test(colors)){palette='peach';note='Palette pesca calda, coerente con i toni caldi dell’outfit.';}
  else if(/borgogna|prugna|viola scuro|marrone|verde scuro/.test(colors)){palette='plum';note='Palette prugna profonda, per un contrasto elegante.';}
  const btn=document.querySelector('[data-makeup-palette="'+palette+'"]');if(btn)btn.click();
  document.getElementById('makeupHarmonyNote').textContent=note;
 });
 get('makeupStart').addEventListener('click',start);get('makeupStop').addEventListener('click',stop);
 const makeupDefaults={makeupLip:'#ac2854',makeupBlush:'#dc7089',makeupEye:'#826092',makeupLipAmount:35,makeupBlushAmount:15,makeupEyeAmount:15,makeupLiner:'#392438',makeupLinerAmount:45,makeupBrow:'#6b493d',makeupBrowAmount:18,makeupHighlight:'#ffe6c5',makeupHighlightAmount:16,makeupGloss:'#fff2ec',makeupGlossAmount:15,makeupSoftness:45,makeupFinish:'soft'};
 const makeupPalettes={
  nude:{makeupLip:'#a76d68',makeupBlush:'#c98f82',makeupEye:'#9c8370',makeupLiner:'#554034',makeupBrow:'#75574a',makeupHighlight:'#ffe6ca',makeupGloss:'#ffeadf',makeupLipAmount:27,makeupEyeAmount:12},
  rose:{makeupLip:'#b3456c',makeupBlush:'#d57a9b',makeupEye:'#a27499',makeupLiner:'#472b43',makeupBrow:'#70504c',makeupHighlight:'#ffe6ef',makeupGloss:'#ffe7f0',makeupLipAmount:35,makeupEyeAmount:19},
  peach:{makeupLip:'#d36f58',makeupBlush:'#e6a079',makeupEye:'#bd8d69',makeupLiner:'#644332',makeupBrow:'#825f42',makeupHighlight:'#ffedbd',makeupGloss:'#fff0d9',makeupLipAmount:32,makeupEyeAmount:15},
  plum:{makeupLip:'#802f63',makeupBlush:'#b96993',makeupEye:'#775284',makeupLiner:'#302339',makeupBrow:'#57424e',makeupHighlight:'#f4e1ff',makeupGloss:'#f7e8ff',makeupLipAmount:44,makeupEyeAmount:25}
 };
 function applyMakeupSettings(values){for(const [id,value] of Object.entries(values))get(id).value=value;}
 get('makeupReset').addEventListener('click',()=>{applyMakeupSettings(makeupDefaults);get('makeupCompare').checked=false;document.querySelectorAll('[data-makeup-palette]').forEach(button=>button.setAttribute('aria-pressed','false'));});
 document.querySelectorAll('[data-makeup-palette]').forEach(button=>{button.setAttribute('aria-pressed','false');button.addEventListener('click',()=>{applyMakeupSettings({...makeupDefaults,...makeupPalettes[button.dataset.makeupPalette]});get('makeupCompare').checked=false;if(lastPoints)setTimeout(()=>{try{paint(lastPoints);}catch{}},50);document.querySelectorAll('[data-makeup-palette]').forEach(other=>other.setAttribute('aria-pressed',String(other===button)));});});
 document.addEventListener('wardrobe:makeup-recommendation',event=>{
   const {palette,evening,work}=event.detail;if(!Object.prototype.hasOwnProperty.call(makeupPalettes,palette))return;
   applyMakeupSettings({...makeupDefaults,...makeupPalettes[palette]});get('makeupCompare').checked=false;
   if(evening){get('makeupLipAmount').value=45;get('makeupLinerAmount').value=55;get('makeupEyeAmount').value=18;}
   else if(work){get('makeupLipAmount').value=24;get('makeupBlushAmount').value=10;get('makeupHighlightAmount').value=8;get('makeupEyeAmount').value=8;}
   document.querySelectorAll('[data-makeup-palette]').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.makeupPalette===palette)));
 });
 document.addEventListener('wardrobe:makeup-look',event=>{
   const {palette,strength}=event.detail||{};if(!Object.prototype.hasOwnProperty.call(makeupPalettes,palette))return;
   applyMakeupSettings({...makeupDefaults,...makeupPalettes[palette]});
   const scale=strength==='soft'?.65:strength==='bold'?1.2:1;
   for(const id of ['makeupLipAmount','makeupBlushAmount','makeupEyeAmount','makeupLinerAmount','makeupBrowAmount','makeupHighlightAmount','makeupGlossAmount']){const input=get(id);input.value=Math.round(Math.min(Number(input.max),Number(input.value)*scale));}
   get('makeupCompare').checked=false;
   document.querySelectorAll('[data-makeup-palette]').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.makeupPalette===palette)));
 });
 get('makeupClearEffects').addEventListener('click',()=>{for(const id of ['makeupLipAmount','makeupBlushAmount','makeupEyeAmount','makeupLinerAmount','makeupBrowAmount','makeupHighlightAmount','makeupGlossAmount'])get(id).value=0;});
 get('makeupSave').addEventListener('click',()=>{if(!stream||!hasFace)return;get('makeupCanvas').toBlob(blob=>{if(!blob)return;const url=URL.createObjectURL(blob),anchor=document.createElement('a');anchor.href=url;anchor.download='wardrobe-trucco-live.png';anchor.click();setTimeout(()=>URL.revokeObjectURL(url),10000);},'image/png');});
 document.addEventListener('wardrobe:navigate',event=>{if(event.detail.screen!=='makeup')stop();});
 get('liveStart').addEventListener('click',stop,true);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();});window.addEventListener('pagehide',stop);
 get('makeupConsent').addEventListener('change',()=>{if(!get('makeupConsent').checked)stop();});
})();
