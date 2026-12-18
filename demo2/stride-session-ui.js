/* STRIDE Démo: gym session presentation; all state remains in the current local profile. */
// Use immutable, approved Lab artwork. The selected character is not modified.
const strideAvatarImageRoot='./exercise-art/viren-v1/';
const strideApprovedCharacterArtRoot='./exercise-art/lab-192287/';
function strideApprovedCharacterArt(){
 if(typeof d==='undefined'||typeof strideTheme!=='function'||typeof stridePowerCharacter!=='function')return null;
 const theme=strideTheme(d?.theme),slug=theme==='green'?'emerald':theme==='purple'?'amethyst':theme==='blue'?'sapphire':'';
 if(!slug)return null;
 const sex=stridePowerCharacter(theme,d?.powerCharacter);
 const id=slug+'-'+(sex==='female'?'f':'h');
 return window.STRIDE_DEMO_APPROVED_CHARACTER_ART_AZURA?.[id]||window.STRIDE_DEMO_APPROVED_CHARACTER_ART_LAB290?.[id]||window.STRIDE_DEMO_APPROVED_CHARACTER_ART?.[id]||null;
}
function strideApprovedCharacterImageURL(pack,file){
 return (pack.pathRelative?'./exercise-art/':strideApprovedCharacterArtRoot)+file;
}
const strideFixedExerciseArt=new Set(['bike','ergellip','cardio-1','cardio-2']);
function strideFixedIllustrationEntry(k,entry){
 // The older mannequin fallback still carries two poses for these fixed exercises.
 return strideFixedExerciseArt.has(k)&&entry?.images.length>1?{...entry,images:entry.images.slice(0,1)}:entry;
}
function strideAvatarAtlasEntry(k){
 const a=window.STRIDE_DEMO_EXERCISE_ATLAS;
 const selected=strideApprovedCharacterArt();
 if(!a&&!selected)return null;
 const grouped={
  cardio:['Vélo droit','Elliptique'],
  strideWarm:['Marche sur place','Cercles de bras','Cercles de cheville'],
  strideCoord:['Marche sur place','Step Jack'],
  strideCool:['Marche sur place','Cercles de bras','Cercles de cheville'],
  strideCircuit:['Squat poids du corps','Pompes au mur','Patineur'],
  strideCorePlay:['Pont fessier','Bird Dog','Appui mains et genoux']
 };
 const make=(key,title='')=>{
  if(selected&&Object.hasOwn(selected.entries,key))return (strideFixedExerciseArt.has(key)?selected.entries[key].slice(0,1):selected.entries[key]).map(([file,x,w,total,h,phase])=>({url:strideApprovedCharacterImageURL(selected,file),label:[title,phase].filter(Boolean).join(' · ')||'Illustration',pose:[x,w,total,h]}));
  if(!a||!Object.hasOwn(a,key))return [];
  const [file,width,height,count]=a[key],span=width/count;
  return Array.from({length:strideFixedExerciseArt.has(key)?Math.min(count,1):count},(_,i)=>{
   const phase=count===1||strideFixedExerciseArt.has(key)?'':i===0?'Avant':i===count-1?'Après':'Milieu';
   const label=[title,phase].filter(Boolean).join(' · ')||'Illustration';
   return {url:strideAvatarImageRoot+file,label,pose:[i*span,span,width,height]};
  });
 };
 const images=Object.hasOwn(grouped,k)?grouped[k].flatMap((title,i)=>make(k+'-'+(i+1),title)):make(k);
 return images.length?{art:true,images}:null;
}
function strideAtlasPoseGeometry(pose){
 if(!Array.isArray(pose)||pose.length!==4||!pose.every(Number.isFinite))return null;
 const [x,w,total,h]=pose;
 if(x<0||w<=0||total<=0||h<=0||x+w>total+1e-6)return null;
 return {ratio:w/h,width:(100*total/w)+'%',left:(-100*x/w)+'%',total,h};
}
const strideAtlasMediaCache='stride-demo-illustrations-v7-1',strideAtlasRepairs=new Map();
function strideAtlasImageLoaded(img){
 const frame=img.parentElement;
 if(img.naturalWidth===Number(img.dataset.poseWidth)&&img.naturalHeight===Number(img.dataset.poseHeight)){
  frame.dataset.poseState='ready';
  frame.dispatchEvent(new Event('stride-atlas-image-ready',{bubbles:true}));
  return;
 }
 strideAtlasImageMissing(img);
}
function strideAtlasRepairURL(src,width,height){
 let url;
 try{url=new URL(src,document.baseURI);}catch{return null;}
 const prefix=new URL('./exercise-art/',document.baseURI).pathname;
 if(url.origin!==location.origin||!url.pathname.startsWith(prefix)||!url.pathname.endsWith('.webp')||url.search||url.hash||navigator.onLine===false)return null;
 if(strideAtlasRepairs.has(url.href))return strideAtlasRepairs.get(url.href);
 if(strideAtlasRepairs.size>=24)return null; // A broken connection cannot retry the entire catalogue.
 const repair=(async()=>{
  let cache=null,objectURL='';
  const abort=new AbortController(),timeout=setTimeout(()=>abort.abort(),6000);
  try{
   if(typeof caches!=='undefined'&&(await caches.has(strideAtlasMediaCache))){
    cache=await caches.open(strideAtlasMediaCache);
    await cache.delete(url.href,{ignoreVary:true});
   }
   const response=await fetch(url.href,{cache:'reload',signal:abort.signal});
   if(!response.ok||!/^image\/webp(?:\s*;|$)/i.test(response.headers.get('Content-Type')||''))return null;
   // Decode before sharing the replacement with any phase: a 200 + MIME alone is not proof.
   const confirmed=response.clone();
   objectURL=URL.createObjectURL(await response.blob());
   const probe=new Image();probe.src=objectURL;await probe.decode();
   if(probe.naturalWidth!==width||probe.naturalHeight!==height)throw Error('Incorrect atlas dimensions');
   // Commit verified bytes to the canonical key even when the network request bypassed the worker.
   if(cache){await cache.delete(url.href,{ignoreVary:true});await cache.put(url.href,confirmed).catch(()=>{});}
   if(document.visibilityState!=='prerender')window.addEventListener('pagehide',e=>{if(!e.persisted)URL.revokeObjectURL(objectURL);},{once:true});
   return objectURL;
  }catch{
   if(objectURL)URL.revokeObjectURL(objectURL);
   await cache?.delete(url.href,{ignoreVary:true}).catch(()=>{});
   return null;
  }finally{clearTimeout(timeout);}
 })();
 strideAtlasRepairs.set(url.href,repair);return repair;
}
function strideAtlasImageMissing(img){
 const frame=img.parentElement;
 frame.dataset.poseState='missing';
 frame.dispatchEvent(new Event('stride-atlas-image-missing',{bubbles:true}));
 if(img.dataset.poseRetried)return;
 img.dataset.poseRetried='1';
 strideAtlasRepairURL(img.dataset.poseOriginal,Number(img.dataset.poseWidth),Number(img.dataset.poseHeight))?.then(src=>{
  if(src&&img.isConnected)img.src=src;
 });
}
function strideAtlasPose(src,pose,attrs=''){
 const g=strideAtlasPoseGeometry(pose);
 const style='--stride-pose-ratio:'+(g?.ratio||1)+';--stride-pose-width:'+(g?.width||'100%')+';--stride-pose-left:'+(g?.left||'0%');
 return '<span class="stride-avatar-pose stride-atlas-pose" '+attrs+' style="'+style+'"><span class="stride-atlas-frame" data-pose-state="'+(g?'loading':'missing')+'">'+
 '<svg class="stride-atlas-fallback" aria-hidden="true" viewBox="0 0 64 64" fill="none"><rect x="7" y="12" width="50" height="40" rx="8" stroke="currentColor" stroke-width="3"/><circle cx="23" cy="24" r="4" fill="currentColor"/><path d="m13 43 12-10 8 6 8-11 10 15" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>'+
 (g?'<img class="stride-atlas-image" alt="" draggable="false" src="'+esc(src)+'" data-pose-original="'+esc(src)+'" data-pose-width="'+g.total+'" data-pose-height="'+g.h+'" onload="strideAtlasImageLoaded(this)" onerror="strideAtlasImageMissing(this)">':'')+'</span></span>';
}
function strideReuseAtlasPose(root,item){
 const img=root?.querySelector('.stride-atlas-image'),g=strideAtlasPoseGeometry(item.pose);
 if(!img||!g||img.dataset.poseOriginal!==item.src||
    Number(img.dataset.poseWidth)!==g.total||Number(img.dataset.poseHeight)!==g.h)return false;
 root.style.setProperty('--stride-pose-ratio',g.ratio);
 root.style.setProperty('--stride-pose-width',g.width);
 root.style.setProperty('--stride-pose-left',g.left);
 root.setAttribute('aria-label',item.alt||item.label||'Illustration');
 return true;
}
// Animate only the currently visible exercise artwork; never the muscle silhouettes.
const stridePoseTracks='.routevisual .stride-mannequin-track,#techdialog .stride-mannequin-track,#strideExerciseInfo .stride-mannequin-track,.stride-picker-motion[data-stride-picker-visible="true"]';
const stridePoseStage='#strideLargeViewer .slv-stage';
const stridePoseStates=new WeakMap(),stridePosePointers=new Map();
const stridePoseReducedMotion=window.matchMedia('(prefers-reduced-motion: reduce)');
const stridePoseModal=()=>Array.from(document.querySelectorAll('dialog[open]')).pop();
function stridePoseState(el){
 if(!stridePoseStates.has(el))stridePoseStates.set(el,{due:performance.now()+1000,down:0,ignoreUntil:0,paused:false});
 return stridePoseStates.get(el);
}
function stridePoseResume(el){stridePoseState(el).due=performance.now()+1000}
function stridePoseToggle(el){
 const st=stridePoseState(el);st.paused=!st.paused;stridePoseResume(el);
 el.dataset.stridePosePaused=String(st.paused);
}
function stridePoseView(target){
 const el=target?.closest?.(stridePoseStage+','+stridePoseTracks);
 return el&&(el.stridePoseCycle||el.children.length>1)?el:null;
}
function strideBindPoseLoop(){
 let last=new Set();
 const reset=()=>{last=new Set();stridePosePointers.clear()};
 document.addEventListener('visibilitychange',reset);
 window.addEventListener('pagehide',reset);
 window.addEventListener('blur',reset);
 document.addEventListener('pointerdown',e=>{
  if(e.button!==0)return;
  const el=stridePoseView(e.target);if(!el)return;
  const st=stridePoseState(el);
  if(![...stridePosePointers.values()].some(p=>p.el===el))st.down=0;
  st.down++;st.ignoreUntil=0;
  stridePosePointers.set(e.pointerId,{el,at:performance.now(),x:e.clientX,y:e.clientY});
 },true);
 const end=e=>{
  const p=stridePosePointers.get(e.pointerId);if(!p)return;
  stridePosePointers.delete(e.pointerId);
  const st=stridePoseState(p.el);st.down=Math.max(0,st.down-1);
  if(e.type==='pointercancel'||performance.now()-p.at>=350)st.ignoreUntil=performance.now()+550;
  if(e.type==='pointerup'&&st.down===0&&performance.now()-p.at>=350&&Math.hypot(e.clientX-p.x,e.clientY-p.y)<14)stridePoseToggle(p.el);
  stridePoseResume(p.el);
 };
 window.addEventListener('pointerup',end,true);
 window.addEventListener('pointercancel',end,true);
 document.addEventListener('click',e=>{
  const el=stridePoseView(e.target);if(!el)return;
  const st=stridePoseState(el);
  if(e.detail&&performance.now()<st.ignoreUntil){e.preventDefault();e.stopImmediatePropagation();return}
  stridePoseResume(el);
 },true);
 document.addEventListener('contextmenu',e=>{if(stridePoseView(e.target))e.preventDefault()},true);
 document.addEventListener('scroll',e=>{
  if(e.target.matches?.(stridePoseTracks))stridePoseResume(e.target);
 },true);
 document.addEventListener('keydown',e=>{
  const el=stridePoseView(e.target);if(!el)return;
  if(e.code==='Space'&&e.target===el&&!e.repeat){
   if(el.matches(stridePoseStage))return; // The gallery owns its keyboard interactions.
   e.preventDefault();stridePoseToggle(el);
  }
  stridePoseResume(el);
 });
 window.setInterval(()=>{
  if(document.visibilityState!=='visible'||stridePoseReducedMotion.matches||window.visualViewport?.scale>1.03){last=new Set();return}
  const modal=stridePoseModal(),now=performance.now(),current=new Set();let pickerCycles=0;
  for(const el of document.querySelectorAll(modal?.id==='strideLargeViewer'?stridePoseStage:stridePoseTracks)){
   if(modal&&!modal.contains(el)||!el.clientWidth||!el.getClientRects().length||(!el.stridePoseCycle&&el.children.length<=1))continue;
   const box=el.getBoundingClientRect();
   if(box.bottom<=0||box.top>=window.innerHeight)continue;
   if(el.matches('.stride-picker-motion')&&pickerCycles++>=3)continue;
   current.add(el);
   const st=stridePoseState(el);
   st.down=[...stridePosePointers.values()].filter(p=>p.el===el).length;
   if(!last.has(el)){st.due=now+1000;continue}
   if(st.down||st.paused||now<st.due)continue;
   st.due=now+1000;
   if(el.stridePoseCycle){el.stridePoseCycle();continue}
   const i=Math.round(el.scrollLeft/el.clientWidth);
   el.scrollLeft=((i+1)%el.children.length)*el.clientWidth;
   if(el.closest('.stride-character-exercise'))strideAvatarPreviewSync(el);else strideCarouselSync(el);
  }
  last=current;
 },100);
}
function strideAvatarPreviewSync(track){
 strideCarouselSync(track);
 if(!track.clientWidth)return;
 const i=Math.max(0,Math.min(track.children.length-1,Math.round(track.scrollLeft/track.clientWidth)));
 const phase=track.closest('.stride-character-exercise')?.querySelector('[data-stride-preview-phase]');
 const label=track.children[i]?.querySelector('figcaption')?.textContent;
 if(phase&&label&&phase.textContent!==label)phase.textContent=label;
}
function strideBikePilotSide(data,back){
 const side=back?'Dos':'Face',zones=strideZoneCaption(data,back);
 return '<button class="stride-bike-pilot-side '+(back?'stride-bike-pilot-back':'stride-bike-pilot-front')+'" type="button" aria-label="'+esc(side+' : '+zones+' ; agrandir les zones travaillées')+'" data-zone-key="'+esc(data.key)+'" onclick="strideOpenBikePilotZones(this)">'+strideZoneMarkup(data,back)+'<span>'+side+'</span></button>';
}
function strideSwipeDownToClose(dx,dy){
 return dy>66&&dy>Math.abs(dx)*1.4&&(!window.visualViewport||window.visualViewport.scale<1.03);
}
function strideOpenBikePilotZones(trigger){
 if(document.getElementById('strideBikePilotZones')?.open)return;
 const dlg=document.createElement('dialog');dlg.id='strideBikePilotZones';
 const data=strideZoneSelection(trigger?.dataset.zoneKey);
 if(!data)return;
 dlg.setAttribute('aria-labelledby','strideBikePilotZonesTitle');
 const pair=state=>[false,true].map(back=>'<figure>'+strideZoneMarkup(state,back)+'<figcaption>'+(back?'Dos':'Face')+' · '+esc(strideZoneCaption(state,back))+'</figcaption></figure>').join('');
 const picker=data.modes?'<label class="stride-zone-phase-picker">Voir un mouvement <select><option value="">'+(data.phase?'Phase prévue':'Choisir…')+'</option>'+data.modes.map(([k,label])=>'<option value="'+esc(k)+'">'+esc(label)+'</option>').join('')+'</select></label>':'';
 dlg.innerHTML='<header class="slv-head"><strong id="strideBikePilotZonesTitle" tabindex="-1" autofocus>Zones travaillées · '+esc(strideExerciseTitle(data.key))+'</strong><button type="button" aria-label="Fermer">×</button></header><div class="stride-zone-modal-content">'+picker+'<p class="stride-zone-note" aria-live="polite">'+esc(data.label)+'</p><div class="stride-bike-pilot-pair">'+pair(data)+'</div></div>';
 dlg.querySelector('select')?.addEventListener('change',e=>{
  const selected=strideZoneSelection(data.key,{preview:e.target.value});
  if(!selected)return;
  dlg.querySelector('.stride-zone-note').textContent=selected.label;
  dlg.querySelector('.stride-bike-pilot-pair').innerHTML=pair(selected);
 });
 let touch=null;
 dlg.querySelector('button').onclick=()=>dlg.close();
 dlg.addEventListener('close',()=>{dlg.remove();if(trigger?.isConnected)trigger.focus({preventScroll:true})},{once:true});
 dlg.addEventListener('touchstart',e=>{touch=!e.target.closest?.('select')&&e.touches.length===1?{id:e.touches[0].identifier,x:e.touches[0].clientX,y:e.touches[0].clientY}:null},{passive:true});
 dlg.addEventListener('touchmove',e=>{if(e.touches.length!==1)touch=null},{passive:true});
 dlg.addEventListener('touchcancel',()=>{touch=null},{passive:true});
 dlg.addEventListener('touchend',e=>{
  const origin=touch;touch=null;const t=e.changedTouches[0];
  if(!origin||!t||e.touches.length||e.changedTouches.length!==1||t.identifier!==origin.id)return;
  if(strideSwipeDownToClose(t.clientX-origin.x,t.clientY-origin.y)){e.preventDefault();dlg.close()}
 },{passive:false});
 document.body.append(dlg); dlg.showModal();
}
function strideAvatarCard(k,entry){
 const n=entry.images.length,title=strideExerciseTitle(k);
 const zone=strideZoneSelection(k),pilot=strideZonePanel(zone);
 const slides=entry.images.map((im,i)=>'<figure class="stride-mannequin-slide"><div class="stride-mannequin-frame" style="--stride-pose-ratio:'+(im.pose[1]/im.pose[3])+'"><button class="stride-avatar-frame-button" type="button" aria-label="'+esc(title+' — '+im.label+' : agrandir')+'" data-avatar-index="'+i+'" data-avatar-key="'+esc(k)+'" onclick="strideOpenAvatarExercise(this)">'+strideAtlasPose(im.url,im.pose,'aria-hidden="true"')+'</button></div><figcaption>'+esc(im.label)+'</figcaption></figure>').join('');
 const dots=n>1?'<div class="stride-mannequin-dots">'+entry.images.map((im,i)=>'<button type="button" aria-label="'+esc(im.label)+'" aria-current="'+String(i===0)+'" onclick="strideCarouselGo(this,'+i+')"></button>').join('')+'</div>':'';
 const track='<div class="stride-mannequin-track" tabindex="0" aria-label="Illustrations de '+esc(title)+'" onscroll="strideAvatarPreviewSync(this)" onkeydown="strideCarouselKey(event,this)">'+slides+'</div>';
 const preview=pilot?'<div class="stride-bike-pilot-media">'+track+pilot+'</div>':track;
 return '<div class="stride-mannequin stride-character-exercise">'+preview+'<div class="stride-avatar-preview-controls"><small data-stride-preview-phase aria-live="off">'+esc(entry.images[0].label)+'</small>'+dots+'</div>'+(zone?.label?'<small class="stride-zone-indicator" data-stride-zone-indicator>'+esc(zone.label)+'</small>':'')+'<small class="stride-mannequin-count">1 / '+n+'</small></div>';
}
function strideOpenAvatarExercise(button){
 const k=button.dataset.avatarKey,entry=strideAvatarAtlasEntry(k);
 if(!entry)return;
 strideOpenExerciseGallery(entry.images.map(im=>({src:im.url,pose:im.pose,label:im.label,title:strideExerciseTitle(k)})),Number(button.dataset.avatarIndex)||0,button);
}

function stridePickerArtwork(k){
 const title=esc(strideExerciseTitle(k));
 const icon='<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="m6 15 4-4 3 3 2-2 3 3" fill="none" stroke="currentColor" stroke-width="1.5"/></svg>';
 if(!strideMannequinEntry(k)?.images?.length)return '<span class="stride-picker-no-art" role="img" aria-label="Illustration indisponible : '+title+'">'+icon+'</span>';
 return '<button class="stride-picker-art" type="button" data-stride-picker-art="'+esc(k)+'" aria-label="Agrandir le mouvement : '+title+'">'+
  '<span class="stride-picker-motion" aria-hidden="true">'+icon+'</span></button>';
}
function strideBindPickerArtwork(root,valid){
 const stops=[],dialog=root.closest('dialog');
 const observe=typeof IntersectionObserver==='function'?new IntersectionObserver(entries=>{
  for(const entry of entries)entry.target.stridePickerVisibility?.(entry.isIntersecting&&entry.intersectionRatio>=.2);
 },{threshold:[0,.2]}):null;
 root.querySelectorAll('[data-stride-picker-art]').forEach(button=>{
  const k=button.dataset.stridePickerArt,title=strideExerciseTitle(k),motion=button.querySelector('.stride-picker-motion');
  const sources=(strideMannequinEntry(k)?.images||[]).map(im=>({src:im.url,pose:im.pose,title,label:im.label,alt:title+' — '+im.label}));
  if(!sources.length)return;
  let started=false;
  const show=()=>{
   started=true;
   const item=sources[0];motion.dataset.phase='0';
   if(item.pose){
    if(!strideReuseAtlasPose(motion.firstElementChild,item))motion.innerHTML=strideAtlasPose(item.src,item.pose,'aria-hidden="true"');
   }else{
    let img=motion.querySelector('img');
    if(!img){
     motion.textContent='';img=document.createElement('img');img.alt='';img.loading='lazy';img.decoding='async';
     img.referrerPolicy='no-referrer';
     img.addEventListener('error',()=>motion.classList.add('stride-picker-legacy-error'));
     img.addEventListener('load',()=>motion.classList.remove('stride-picker-legacy-error'));motion.append(img);
    }
    if(img.getAttribute('src')!==item.src)img.src=item.src;
   }
  };
  motion.stridePickerVisibility=on=>{
   if(on&&!started)show();
  };
  if(observe)observe.observe(motion);else motion.stridePickerVisibility(true);
  button.addEventListener('click',()=>{if(valid())strideOpenExerciseGallery(sources,0,button)});
  stops.push(()=>{delete motion.stridePickerVisibility;});
 });
 const stop=()=>{observe?.disconnect();for(const fn of stops)fn();dialog?.removeEventListener('close',stop);};
 dialog?.addEventListener('close',stop,{once:true});
 return stop;
}

function strideOpenExerciseGallery(sources,start=0,trigger=null){
 if(!sources.length)return;
 const existing=document.getElementById('strideLargeViewer');
 if(existing?.open)return;
 existing?.remove();
 const dlg=document.createElement('dialog');dlg.id='strideLargeViewer';dlg.setAttribute('aria-labelledby','strideLargeViewerTitle');
 dlg.innerHTML='<header class="slv-head"><strong id="strideLargeViewerTitle"></strong><button type="button" aria-label="Fermer">×</button></header><figure class="slv-stage"><img alt="" draggable="false"><span hidden>Image inaccessible</span></figure><footer class="slv-footer"><button type="button" aria-label="Image précédente">‹</button><div class="slv-caption"><span class="slv-phase" aria-live="off"></span><div class="os-quiet-indicators slv-position" aria-hidden="true"></div></div><button type="button" aria-label="Image suivante">›</button></footer>';
 const heading=dlg.querySelector('strong'),close=dlg.querySelector('.slv-head button'),stage=dlg.querySelector('figure'),photo=stage.firstElementChild,err=photo.nextElementSibling;
 const [prev,next]=dlg.querySelectorAll('footer button'),caption=dlg.querySelector('.slv-phase');
 const positions=dlg.querySelector('.slv-position');
 if(sources.length>1)positions.replaceChildren(...sources.map(()=>document.createElement('i')));
 else positions.hidden=true;
 const sourceTrack=trigger?.closest('.stride-mannequin-track');
 stage.tabIndex=0; stage.setAttribute('aria-label','Aperçu de l’exercice');
 let index=start,touch=null,closed=false,suppressClickUntil=0,atlasPose=null;
 heading.textContent=(sourceTrack?.getAttribute('aria-label')||sources[start]?.title||'Illustrations').replace(/^Illustrations de /,'');
 photo.referrerPolicy='no-referrer';
 function show(i){
  stridePoseResume(stage);
  index=Math.max(0,Math.min(sources.length-1,i));
  const x=sources[index];err.hidden=true;photo.style.visibility='';photo.alt=x.alt||x.label;
  photo.hidden=!!x.pose;err.classList.toggle('slv-atlas-error',!!x.pose);
  if(x.pose){
   if(!strideReuseAtlasPose(atlasPose,x)){
    atlasPose?.remove();
    err.insertAdjacentHTML('beforebegin',strideAtlasPose(x.src,x.pose,'role="img" aria-label="'+esc(x.alt||x.label||'Illustration')+'"'));
    atlasPose=err.previousElementSibling;
   }
   if(atlasPose.querySelector('[data-pose-state="missing"]'))err.hidden=false;
  }else{
   atlasPose?.remove();atlasPose=null;
   if(photo.getAttribute('src')!==x.src)photo.src=x.src;
  }
  const raw=String(x.label||'').trim(),title=String(x.title||heading.textContent||'').trim();
  const phases=title?[title+' · ',title+' — ']:[];
  const prefix=phases.find(x=>raw.startsWith(x));
  const actual=prefix?raw.slice(prefix.length).trim():raw===title?'':raw;
  caption.textContent=actual||(sources.length>1?'Position '+(index+1):'');
  caption.hidden=!caption.textContent;
  caption.setAttribute('aria-label',[caption.textContent,sources.length>1?'Image '+(index+1)+' sur '+sources.length:''].filter(Boolean).join(' · '));
  [...positions.children].forEach((el,k)=>el.classList.toggle('is-current',k===index));
  prev.disabled=index===0;next.disabled=index===sources.length-1;
  prev.hidden=next.hidden=sources.length===1;
 }
 photo.addEventListener('error',()=>{photo.style.visibility='hidden';if(!photo.hidden)err.hidden=false});
 stage.addEventListener('stride-atlas-image-missing',e=>{if(atlasPose?.contains(e.target))err.hidden=false;});
 stage.addEventListener('stride-atlas-image-ready',e=>{if(atlasPose?.contains(e.target))err.hidden=true;});
 function cleanup(){
  if(closed)return;closed=true;dlg.remove();
  if(sourceTrack?.isConnected&&sourceTrack.clientWidth){sourceTrack.scrollLeft=index*sourceTrack.clientWidth;strideAvatarPreviewSync(sourceTrack)}
  if(trigger?.isConnected)trigger.focus({preventScroll:true});
 }
 function exit(){if(dlg.open)dlg.close();cleanup()}
 function bind(el,action){
  el.onclick=action; // Keyboard, mouse and assistive activation.
  let start=null;
  el.addEventListener('touchstart',e=>{start=e.touches.length===1?e.touches[0]:null},{passive:true});
  el.addEventListener('touchcancel',()=>{start=null},{passive:true});
  el.addEventListener('touchend',e=>{
   const t=e.changedTouches[0],origin=start;start=null;
   if(!origin||!t||t.identifier!==origin.identifier||e.touches.length||el.disabled||Math.hypot(t.clientX-origin.clientX,t.clientY-origin.clientY)>16)return;
   // A previous horizontal swipe may suppress the synthetic click, especially during fast taps.
   e.preventDefault();action();
  },{passive:false});
 }
 bind(close,exit);
 dlg.addEventListener('cancel',e=>{e.preventDefault();exit()});
 dlg.addEventListener('close',cleanup,{once:true});
 bind(prev,()=>show(index-1));bind(next,()=>show(index+1));
 dlg.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();show(index+(e.key==='ArrowRight'?1:-1))}});
 function cycle(){if(sources.length>1)show((index+1)%sources.length)}
 if(sources.length>1)stage.stridePoseCycle=cycle;
 stage.addEventListener('click',()=>{if(sources.length>1&&Date.now()>=suppressClickUntil&&(!window.visualViewport||window.visualViewport.scale<1.03))stridePoseToggle(stage)});
 stage.addEventListener('keydown',e=>{if(e.repeat)return;if(e.key==='Enter'||e.key===' '){e.preventDefault();if(sources.length>1)stridePoseToggle(stage)}});
 stage.addEventListener('touchstart',e=>{if(e.touches.length>1)suppressClickUntil=Date.now()+650;touch=e.touches.length===1?{x:e.touches[0].clientX,y:e.touches[0].clientY,at:performance.now()}:null},{passive:true});
 stage.addEventListener('touchmove',e=>{if(e.touches.length!==1){touch=null;suppressClickUntil=Date.now()+650}},{passive:true});
 stage.addEventListener('touchcancel',()=>{touch=null},{passive:true});
 stage.addEventListener('touchend',e=>{
  if(touch&&e.changedTouches.length===1&&(!window.visualViewport||window.visualViewport.scale<1.03)){
   const x=e.changedTouches[0].clientX-touch.x,y=e.changedTouches[0].clientY-touch.y;
   if(strideSwipeDownToClose(x,y)){touch=null;e.preventDefault();exit();return}
   if(Math.abs(x)>42&&Math.abs(x)>Math.abs(y)*1.3){suppressClickUntil=Date.now()+450;show(index+(x<0?1:-1))}
   else if(Math.hypot(x,y)<14&&Date.now()>=suppressClickUntil){suppressClickUntil=Date.now()+450;e.preventDefault();if(sources.length>1&&performance.now()-touch.at<350)stridePoseToggle(stage)}
  }touch=null;
 },{passive:false});
 document.body.append(dlg);show(start);
 try{dlg.showModal();close.focus({preventScroll:true})}catch{cleanup()}
}
// Keep Safari's programmatic focus from leaving a ring after touch; Tab restores it.
document.addEventListener('pointerdown',()=>{document.documentElement.dataset.strideInput='pointer'},{capture:true,passive:true});
document.addEventListener('keydown',e=>{if(e.key==='Tab')document.documentElement.dataset.strideInput='keyboard'},{capture:true});
// Lay out the existing controls without duplicating them or resetting field values.
function strideInstallSecondaryDialogs(){
 const selector=':is(#profilepicker,#createprofile,#goaldialog,#dashsettings,#inventorydialog,#gymCreateDialog,#strideGymManage,#strideConfirmGym,#strideEquipmentDialog)';
 const watch=dialog=>{
  if(!dialog.matches?.(selector)||dialog.dataset.strideSecondaryWatching)return;
  dialog.dataset.strideSecondaryWatching='true';
  const fit=()=>{
   if(!dialog.isConnected||!dialog.open||dialog.querySelector(':scope > .stride-secondary-body'))return;
   const title=dialog.querySelector(':scope > h2');if(!title)return;
   const children=[...dialog.children],footer=document.createElement('div'),form=document.createElement('div');
   form.className='stride-secondary-body';footer.className='stride-secondary-footer';
   const last=children.at(-1),first=children.at(-2);
   if(last?.matches('button'))footer.prepend(last);
   if(first?.matches('button.primary,button[onclick^="save"]')&&dialog.id!=='inventorydialog')footer.prepend(first);
   const intro=children[0]!==title&&children[0]?.matches('small')?children[0]:null;
   for(const node of children)if(node!==title&&node!==intro&&node.parentNode===dialog)form.append(node);
   dialog.append(form);if(footer.childElementCount)dialog.append(footer);
   if(matchMedia('(orientation:landscape) and (min-width:550px) and (max-height:540px)').matches&&document.activeElement?.tagName!=='TEXTAREA'){
    title.tabIndex=-1;title.focus({preventScroll:true});form.scrollTop=0;dialog.scrollTop=0;
   }
  };
  new MutationObserver(fit).observe(dialog,{childList:true,attributes:true,attributeFilter:['open']});
  fit();
 };
 const start=()=>{
  new MutationObserver(rs=>rs.forEach(r=>r.addedNodes.forEach(watch))).observe(document.body,{childList:true});
  document.querySelectorAll(selector).forEach(watch);
 };
 start();
}
function strideInstallExerciseGallery(){
 // Supersede the legacy scroll-snap modal without altering the versioned illustration catalogue.
 window.strideLargeCarouselV1=true;
 strideBindPoseLoop();
 strideInstallSecondaryDialogs();
 if(window.STRIDE_DEMO_EXERCISE_ATLAS||window.STRIDE_DEMO_APPROVED_CHARACTER_ART||window.STRIDE_DEMO_APPROVED_CHARACTER_ART_LAB290||window.STRIDE_DEMO_APPROVED_CHARACTER_ART_AZURA){
  const legacyEntry=strideMannequinEntry,legacyCard=strideMediaCard,legacyThumb=strideMediaThumb;
  strideMannequinEntry=k=>strideAvatarAtlasEntry(k)||strideFixedIllustrationEntry(k,legacyEntry(k));
  strideMediaCard=k=>{const a=strideAvatarAtlasEntry(k);return a?strideAvatarCard(k,a):legacyCard(k)};
  strideMediaThumb=k=>{const a=strideAvatarAtlasEntry(k)?.images[0];return a?'<span class="stride-exercise-thumb">'+strideAtlasPose(a.url,a.pose,'aria-hidden="true"')+'</span>':legacyThumb(k)};
 }

 const fallback=window.viewMachine;
 window.viewMachine=function(img){
  const track=img.closest('.stride-mannequin-track');
  if(!track)return fallback(img);
  const pictures=[...track.querySelectorAll('.stride-mannequin-frame img')],start=pictures.indexOf(img);
  if(start<0)return fallback(img);
  strideOpenExerciseGallery(pictures.map(p=>({src:p.getAttribute('src')||p.src,alt:p.alt,label:p.closest('figure')?.querySelector('figcaption')?.firstChild?.textContent?.trim()})),start,img);
 };
}
function strideRestWithinExercise(a){
 const current=a?.plan?.[a.i];
 return Boolean(current&&a.logs?.at(-1)?.k===current);
}
function strideRestNextMarkup(a,extraSeries=0){
 const k=a.plan[a.i],same=strideRestWithinExercise(a);
 const total=Number(a.prescription?.[k]?.sets??a.sets??2),completed=Number(a.s);
 const next=Number.isInteger(total)&&Number.isInteger(completed)&&completed>=1&&completed<total?completed+1:0;
 const series=extraSeries?'À suivre : série '+extraSeries+' sur '+extraSeries:same&&next?'À suivre : série '+next+' sur '+total:'';
 const title=strideExerciseTitle(k),original=E[k]?.[0],entry=strideMannequinEntry(k),im=entry?.images?.[0],video=a.videoMeta?.[k];
 return '<div class="routenext stride-rest-next">'+(im?'<button type="button" class="stride-rest-photo" aria-label="Agrandir la photo de l’exercice" data-rest-key="'+esc(k)+'" onclick="strideOpenRestGallery(this)">'+(im.pose?strideAtlasPose(im.url,im.pose,'aria-hidden="true"'):'<img src="'+esc(im.url)+'" alt="" onerror="this.parentElement.hidden=true">')+'</button>':'')+'<div><small>'+(same?'APRÈS LE REPOS · MÊME EXERCICE':original==='Fin de séance'?'FIN DE SÉANCE':'REPÈRE LE PROCHAIN EXERCICE')+'</small><b>'+esc(video?.title||title||'Bilan')+'</b>'+
 (!video&&original&&title!==original?'<small>'+esc(original)+'</small>':'')+
 (series?'<small class="stride-rest-series">'+esc(series)+'</small>':'')+'</div></div>';
}
function strideRestUpcomingMarkup(a,extra=null){
 if(!extra&&!strideRestWithinExercise(a))return '';
 const i=extra?.i??a.i,k=a.plan[i+1];
 if(!k||E[k]?.[0]==='Fin de séance')return '';
 const title=a.videoMeta?.[k]?.title||strideExerciseTitle(k);
 if(!title)return '';
 const im=a.videoMeta?.[k]?null:strideMannequinEntry(k)?.images?.[0];
 const photo=im?'<button type="button" class="stride-rest-photo" aria-label="Agrandir la photo du prochain exercice" data-rest-key="'+esc(k)+'" onclick="strideOpenRestGallery(this)">'+(im.pose?strideAtlasPose(im.url,im.pose,'aria-hidden="true"'):'<img src="'+esc(im.url)+'" alt="" onerror="this.parentElement.hidden=true">')+'</button>':'';
 return '<aside class="routenext stride-rest-next stride-rest-upcoming" aria-label="Prochain exercice">'+photo+'<div><small>PROCHAIN EXERCICE · APRÈS TES SÉRIES</small><b>'+esc(title)+'</b></div></aside>';
}
function strideOpenRestGallery(button){
 const k=button.dataset.restKey,entry=strideMannequinEntry(k);
 if(!entry?.images?.length)return;
 const title=strideExerciseTitle(k);
 strideOpenExerciseGallery(entry.images.map(im=>({src:im.url,pose:im.pose,title,label:im.label,alt:title+' — '+im.label})),0,button);
}
function strideBusyReturnOptions(a){
 const k=a?.plan?.[a.i];
 if(!k||a.partial||!coachScreenAllows(d.coachScreen)||readinessState().level==='stop'||!safeAvailable(k))return [];
 return [...new Set(a.plan.slice(a.i+1).filter(x=>x!==k&&Object.hasOwn(a.pendingSets||{},x)&&Object.hasOwn(a.occupiedAttemptAt||{},x)&&safeAvailable(x)))];
}
function strideBusyReturnMarkup(a,inRecovery=false){
 if((inRecovery&&strideRestWithinExercise(a))||!strideBusyReturnOptions(a).length)return '';
 return '<button type="button" class="stride-busy-return" onclick="strideChooseBusyReturn()">Machine libérée</button>';
}
function strideCanUndoBusy(a,k){
 const u=a.busyUndo;
 return !!u&&u.k===k&&a.i===u.i&&a.logs.length===u.logs&&a.plan[a.i]===u.next&&a.plan[a.i+1]===k&&a.plan.join('|')===u.order
  &&!a.s&&!u.engaged&&!strideBusyTimerRunning(a)&&!a.videoOpened?.[u.next];
}
function strideChooseBusyReturn(){
 const a=d.active,keys=strideBusyReturnOptions(a);if(!keys.length)return;
 const single=keys.length===1;
 const choices=keys.map(k=>[single?'Garder l’exercice en cours':strideExerciseTitle(k),'La machine libérée reste dans la file, sans interrompre cet exercice.',()=>strideReturnBusy(a,k,false)]);
 const u=a.busyUndo;
 if(keys.includes(u?.k)&&strideCanUndoBusy(a,u.k)){
  choices.push([single?'Annuler « Occupé » et revenir':'Revenir à '+strideExerciseTitle(u.k),'Seulement si tu n’as pas commencé l’exercice en cours.',()=>strideReturnBusy(a,u.k,true,u)]);
 }
 strideQuickModal(single?'Machine libérée ?':'Quelle machine est libre ?',single?strideExerciseTitle(keys[0]):'Garde l’exercice en cours. Les séries et le chrono ne sont pas modifiés.',choices,true);
}
function strideReturnBusy(a,k,returnNow=false,originalUndo=null){
 if(d.active!==a||!strideBusyReturnOptions(a).includes(k)||document.getElementById('feel')?.value==='pain')return;
 const u=a.busyUndo,undo=returnNow&&u===originalUndo&&strideCanUndoBusy(a,k);
 if(undo){
  a.plan.splice(u.i,2,k);a.plan.splice(u.j,0,u.next);
  if(u.nextPending!==undefined){a.pendingSets??={};a.pendingSets[u.next]=u.nextPending;}
  const n=a.skipEvents?.findLastIndex(x=>x.k===k&&x.reason==='occupied'&&x.date===u.date)??-1;
  if(n>=0)a.skipEvents.splice(n,1);
  if(!u.wasDeferred)a.deferred=(a.deferred||[]).filter(x=>x!==k);
  resumeDeferred(a);
 }
 if(undo&&u.attemptBefore!==undefined)a.occupiedAttemptAt[k]=u.attemptBefore;
 else delete a.occupiedAttemptAt[k];
 if(u?.k===k)delete a.busyUndo;
 save();
 // Don't repaint a workout in progress: leave typed values, focus and timers alone.
 if(undo)render();
 else if(!strideBusyReturnOptions(a).length)document.querySelectorAll('.stride-busy-return').forEach(button=>button.remove());
}
function strideNoteBusyProgress(event){
 const a=d.active,u=a?.busyUndo;
 if(page!=='train'||!u||u.engaged||a.i!==u.i||a.plan[a.i]!==u.next||!app.contains(event.target)||!['kg','reps','feel'].includes(event.target.id))return;
 u.engaged=true;save();
}
document.addEventListener('input',strideNoteBusyProgress);
document.addEventListener('change',strideNoteBusyProgress);
let strideWakeSentinel=null,strideWakeRequest=false,strideWakePage=true;
function strideNeedsWake(){
 const a=d?.active,t=a?.cardioTimer,now=Date.now();
 return strideWakePage&&page==='train'&&document.visibilityState==='visible'&&!!a&&!a.partial&&
  (a.rest>now||!!(typeof strideActiveEffort==='function'&&strideActiveEffort(a,a.plan[a.i])));
}
async function strideSyncWake(){
 if(!strideNeedsWake()){const old=strideWakeSentinel;strideWakeSentinel=null;if(old)try{await old.release()}catch{}return}
 if(!navigator.wakeLock?.request||strideWakeRequest||strideWakeSentinel&&!strideWakeSentinel.released)return;
 strideWakeRequest=true;
 try{
  const lock=await navigator.wakeLock.request('screen');
  if(!strideNeedsWake()){await lock.release();return}
  strideWakeSentinel=lock;
  lock.addEventListener('release',()=>{if(strideWakeSentinel===lock)strideWakeSentinel=null},{once:true});
 }catch{}finally{strideWakeRequest=false}
}
function strideBindWakeEvents(){
 document.addEventListener('visibilitychange',strideSyncWake);
 window.addEventListener('pagehide',()=>{strideWakePage=false;strideSyncWake()});
 window.addEventListener('pageshow',()=>{strideWakePage=true;strideSyncWake()});
 window.addEventListener('focus',strideSyncWake);
}
