// Adapted from blueprint-core, atomic-templates and manual-admission-r240.
const StrideCreations=(()=>{
'use strict';
// Local draft only. A copy becomes an independent blueprint, never live state.
// Highest whole-second interval representable by a JavaScript Date.
const MAX_REST=Math.floor((8640000000000000-Date.now())/1000);
const plain=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const integer=(n,a,b)=>Number.isInteger(n)&&n>=a&&n<=b;
const id=x=>typeof x==='string'&&/^[A-Za-z0-9_-]{1,60}$/.test(x);
function validateDraft(d,catalog,eligible){
 if(!plain(d)||!integer(d.rounds??1,1,20)||d.version!==1||typeof d.title!=='string'||!d.title.trim()||d.title.length>80||!id(d.venueId)||
    !Array.isArray(d.exercises)||d.exercises.length<1||d.exercises.length>24||typeof eligible!=='function')throw Error('Séance non valide');
 const used=new Set();
 const exercises=d.exercises.map(x=>{
  if(!plain(x)||!id(x.occurrence)||used.has(x.occurrence)||!id(x.exercise)||!Object.hasOwn(catalog,x.exercise)||
     !eligible(x.exercise,d.venueId)||!Array.isArray(x.series)||!integer(x.series.length,1,10)||
     !integer(x.restAfter,0,MAX_REST))throw Error('Exercice ou occurrence non valide');
  const mode=catalog[x.exercise]?.mode;used.add(x.occurrence);
  if(!['reps','timed'].includes(mode))throw Error('Type de mouvement non pris en charge');
  const series=x.series.map(s=>{
   if(!plain(s)||!integer(s.rest,0,MAX_REST)||!integer(mode==='reps'?s.reps:s.seconds,1,mode==='reps'?80:1800)||
      (s.kg!=null&&(!Number.isFinite(s.kg)||s.kg<0||s.kg>400)))throw Error('Série non valide');
   return {rest:s.rest,...mode==='reps'?{reps:s.reps}:{seconds:s.seconds},...(s.kg==null?{}:{kg:s.kg})};
  });
  return {occurrence:x.occurrence,exercise:x.exercise,mode,restAfter:x.restAfter,series};
 });
 return {version:1,title:d.title.trim(),venueId:d.venueId,exercises,...(d.rounds!=null?{rounds:d.rounds}:{})};
}
const usable=new Set(['body','confirmed','assumed']);
const norm=s=>String(s??'').normalize('NFD').replace(/\p{Diacritic}/gu,'').toLowerCase().trim();
function findExercises(catalog,availability,query={}){
 return Object.entries(catalog).flatMap(([k,x])=>{
  const status=availability(k,query.venueId);
  if(!usable.has(status)||!['timed','reps'].includes(x.mode)||
     query.muscle&&query.muscle!==x.muscle||query.equipment&&!x.equipment.includes(query.equipment)||
     query.text&&!norm(x.title).includes(norm(query.text)))return [];
  return [{key:k,...x,status}];
 }).sort((a,b)=>a.title.localeCompare(b.title,'fr'));
}
const VERSION=1,MAX_MODELS=12,MAX_BYTES=65536;
const ID=/^[A-Za-z0-9_-]{1,60}$/;
const KEY_PREFIX='onestride.manual.templates.v1:';
const keys=(x,allow)=>x&&typeof x==='object'&&!Array.isArray(x)&&Object.keys(x).every(k=>allow.includes(k));
function knownBlueprint(d){
 return keys(d,['version','title','venueId','exercises','rounds'])&&Array.isArray(d.exercises)&&d.exercises.every(x=>
  keys(x,['occurrence','exercise','mode','restAfter','series'])&&Array.isArray(x.series)&&
  x.series.every(z=>keys(z,['rest','seconds','reps','kg'])&&!(Object.hasOwn(z,'reps')&&Object.hasOwn(z,'seconds'))));
}
const fail=code=>{throw Object.assign(Error(code),{code});};
function store({storage,owner,current,catalogue}){
 if(typeof owner!=='string'||!ID.test(owner))fail('profile');
 const key=KEY_PREFIX+owner;
 const check=()=>{if(current()!==owner)fail('profile');};
 const bytes=text=>new TextEncoder().encode(text).length;
 const shape=(d,cat=catalogue)=>validateDraft(d,cat,()=>true);
 function decode(raw){
  if(raw===null)return {version:VERSION,owner,revision:0,models:[]};
  let x;
  try{
   if(typeof raw!=='string'||bytes(raw)>MAX_BYTES)fail('unreadable');
   x=JSON.parse(raw);
   if(x.version!==VERSION||x.owner!==owner||!Number.isSafeInteger(x.revision)||x.revision<1||
      !Array.isArray(x.models)||x.models.length>MAX_MODELS)fail('unreadable');
   const used=new Set();
   x.models=x.models.map(r=>{
    if(!r||typeof r.id!=='string'||!ID.test(r.id)||used.has(r.id)||
       typeof r.venueRef!=='string'||!r.venueRef.trim()||r.venueRef.length>160)fail('unreadable');
    used.add(r.id);
    // Persisted modes permit reopening drafts with a retired catalogue entry
    // without substituting it or interpreting it using a different dose mode.
    const types=Object.create(null);
    if(!Array.isArray(r.draft?.exercises))fail('unreadable');
    for(const a of r.draft.exercises){
     if(!a||typeof a.exercise!=='string'||!ID.test(a.exercise)||!['timed','reps'].includes(a.mode)||
        (types[a.exercise]&&types[a.exercise].mode!==a.mode))fail('unreadable');
     types[a.exercise]={mode:a.mode};
    }
    const clean=shape(r.draft,types);
    if(JSON.stringify(clean)!==JSON.stringify(r.draft))fail('unreadable');
    return {id:r.id,venueRef:r.venueRef,draft:clean};
   });
  }catch{fail('unreadable');}
  return {version:VERSION,owner,revision:x.revision,models:x.models};
 }
 function readRaw(){
  check();
  try{return storage.getItem(key);}catch{fail('quota');}
 }
 function read(){const x=decode(readRaw());check();return x;}
 function save({id,venueRef,draft,expectedRevision}){
  check();
  if(typeof id!=='string'||!ID.test(id)||typeof venueRef!=='string'||!venueRef.trim()||venueRef.length>160)fail('invalid');
  if(!knownBlueprint(draft)||draft.exercises.some(x=>(x.mode&&x.mode!==catalogue[x.exercise]?.mode)||
   x.series.some(z=>catalogue[x.exercise]?.mode==='timed'?Object.hasOwn(z,'reps'):Object.hasOwn(z,'seconds'))))fail('invalid');
  let clean;try{clean=shape(draft);}catch{fail('invalid');}
  const previous=readRaw(),before=decode(previous);
  if(!Number.isSafeInteger(expectedRevision)||before.revision!==expectedRevision)fail('conflict');
  const models=[...before.models],i=models.findIndex(x=>x.id===id);
  if(i<0&&models.length>=MAX_MODELS)fail('capacity');
  if(i<0)models.push({id,venueRef,draft:clean});else models[i]={id,venueRef,draft:clean};
  const revision=before.revision+1;if(!Number.isSafeInteger(revision))fail('capacity');
  const next={version:VERSION,owner,revision,models};
  const raw=JSON.stringify(next);
  if(bytes(raw)>MAX_BYTES)fail('capacity');
  if(readRaw()!==previous)fail('conflict');
  check();
  // One synchronous setItem only: no delete/retry, pointer, or profile write.
  // Browser quota failures leave this entire previous record intact.
  try{storage.setItem(key,raw);}catch{fail('quota');}
  return next;
 }
 return {key,read,save,decode};
}
function admit(args){
const ID=/^[A-Za-z0-9_-]{1,60}$/;
const exactKeys=(o,keys)=>o&&typeof o==='object'&&!Array.isArray(o)&&Object.keys(o).length===keys.length&&keys.every(k=>Object.hasOwn(o,k));
const has=(o,k)=>Object.hasOwn(o,k);
const stop=reason=>Object.freeze({admissible:false,launchEnabled:false,reason});
const freeze=o=>{for(const x of Object.values(o))if(x&&typeof x==='object')freeze(x);return Object.freeze(o);};

function previewManual({registry,owner,revision,modelId,venue,catalogue,eligible,active,adult,safetyClear}={}){
 if(typeof owner!=='string'||!ID.test(owner)||typeof modelId!=='string'||!ID.test(modelId)||
    !registry||registry.owner!==owner)return stop('profile');
 if(registry.version!==1)return stop('version');
 if(!Number.isSafeInteger(revision)||revision<1||registry.revision!==revision)return stop('revision');
 if(active!==null)return stop('active');
 if(adult!==true||safetyClear!==true)return stop('safety');
 if(!Array.isArray(registry.models)||registry.models.length>12)return stop('registry');
 const found=registry.models.filter(x=>x?.id===modelId);
 if(found.length!==1)return stop('model');
 const [{draft,venueRef}]=found;
 if(!integer(draft?.rounds??1,1,20)||!exactKeys(draft,['version','title','venueId','exercises',...(draft?.rounds!=null?['rounds']:[])])||draft.version!==1)return stop('shape_or_version');
 if(!venue||typeof venue.ref!=='string'||!venue.ref.trim()||venue.ref!==venueRef||
    typeof draft.venueId!=='string'||!ID.test(draft.venueId)||venue.id!==draft.venueId||
    venue.selectable!==true)return stop('venue');
 if(typeof draft.title!=='string'||!draft.title.trim()||draft.title.length>80||
    !Array.isArray(draft.exercises)||draft.exercises.length<1||draft.exercises.length>24)return stop('shape');
 if(!catalogue||typeof catalogue!=='object'||typeof eligible!=='function')return stop('catalogue');
 const occurrences=new Set(),steps=[],plan=[],details=Object.create(null),manualRules=Object.create(null);
 for(let i=0;i<draft.exercises.length;i++){
  const x=draft.exercises[i];
  if(!exactKeys(x,['exercise','occurrence','mode','series','restAfter'])||typeof x.occurrence!=='string'||
     !ID.test(x.occurrence)||occurrences.has(x.occurrence)||typeof x.exercise!=='string'||!ID.test(x.exercise))return stop('shape');
  const k=x.exercise;

  if(!has(catalogue,k))return stop('removed_exercise');
  const native=catalogue[k]?.native;
  if(!['reps','hold','cardio'].includes(native)||x.mode!==(native==='reps'?'reps':'timed'))return stop('exercise_mode');
  try{if(eligible(k,venue.ref)!==true)return stop('unavailable');}catch{return stop('unavailable');}
  const integer=(n,a,b)=>Number.isInteger(n)&&n>=a&&n<=b;
  if(!Array.isArray(x.series)||!integer(x.series.length,1,10)||!integer(x.restAfter,0,MAX_REST))return stop('dose');
  const durationKey=native==='reps'?'reps':'seconds',s=x.series[0],allowed=(v)=>exactKeys(v,has(v??{},'kg')?['rest',durationKey,'kg']:['rest',durationKey]);
  for(const z of x.series){
   if(!allowed(z)||!integer(z.rest,0,MAX_REST)||!integer(z[durationKey],1,native==='reps'?50:1800)||
      (has(z,'kg')&&(native!=='reps'||!Number.isFinite(z.kg)||z.kg<0||z.kg>400)))return stop('dose');
   if(z.rest!==s.rest||z[durationKey]!==s[durationKey]||has(z,'kg')!==has(s,'kg')||z.kg!==s.kg)return stop('per_set_dose_required');
  }
  if(native==='cardio'&&x.series.length!==1)return stop('cardio_series_unsupported');
  occurrences.add(x.occurrence);
  details[k]={sets:x.series.length,rest:s.rest,...(native==='reps'?{reps:String(s.reps)}:
     native==='hold'?{holdSeconds:s.seconds}:{minutes:s.seconds/60})};
  manualRules[k]={restBetween:s.rest,restAfter:x.restAfter,...(has(s,'kg')?{plannedKg:s.kg}:{})};
  steps.push({k,occurrence:x.occurrence,dose:details[k],rule:manualRules[k]});
 }
 const sequence=[];
 for(let round=1;round<=(draft.rounds??1);round++){
  for(const step of steps){plan.push(step.k);sequence.push({...step,round});}
 }
 // The native reader indexes by exercise. Project the first pending occurrence.
 for(const step of [...steps].reverse()){details[step.k]=step.dose;manualRules[step.k]=step.rule;}
 return freeze({admissible:true,steps:sequence,owner,revision,modelId,venueRef,title:draft.title,plan,details,manualRules});
}

return previewManual(args);
}
// The current venue is authoritative. Never swap the live profile to preview another gym.
const catalogue=()=>Object.fromEntries(Object.keys(E)
 .filter(k=>!isTimed(k)&&!k.startsWith('strideVid_')&&!['assistpull','assistdip'].includes(k))
 .map(k=>[k,{title:E[k][0],native:strideTimedSeries(k)?'hold':'reps',mode:strideTimedSeries(k)?'timed':'reps'}]));
const eligible=k=>safeAvailable(k)&&(strideAtHome()||exercisePresent(k)||strideBody.includes(k));
const messages={
 active:'Termine la séance en cours avant de continuer.',profile:'Profil modifié ou indisponible.',
 safety:'Vérifie ton âge et ta disponibilité dans ton profil avant de commencer.',
 venue:'Lieu différent ou indisponible. Vérifie ton lieu puis modifie la séance.',
 unavailable:'Exercice ou matériel indisponible dans ce lieu.',capacity:'Limite de stockage atteinte (12 séances).',
 conflict:'Données modifiées. Recharge la page.',invalid:'Vérifie le nom, les exercices et les valeurs.',
 unreadable:'Données invalides. Aucune modification effectuée.',quota:'Stockage indisponible ou plein.'
};
function guard(fn){
 try{return fn()}catch(e){alert(messages[e.code]||messages.quota)}
}
function check(owner,active=false){
 if(!owner||owner!==profiles.current||profiles.items[owner]?.data!==d)fail('profile');
 if(!active&&d.active!=null)fail('active');
 const raw=localStorage.getItem(profileKey);
 let disk;
 try{disk=JSON.parse(raw)}catch{fail('unreadable')}
 if(disk?.current!==owner||JSON.stringify(disk.items)!==JSON.stringify(profiles.items))fail('conflict');
}
function inspect(registry,id){
 const venue=d.gym;
 const result=admit({registry,owner:profiles.current,revision:registry.revision,modelId:id,
  venue:{ref:venue,id:'current',selectable:venue===strideHome||!!gyms[venue]&&!gyms[venue].archived},
  catalogue:catalogue(),eligible,active:d.active??null,adult:strideAge()>=18,
  safetyClear:coachScreenAllows(d.coachScreen)&&readinessState().level!=='stop'&&!strideRecentDistress()});
 if(!result.admissible)fail(messages[result.reason]?result.reason:'invalid');
 for(const {k,dose,rule} of result.steps){
  const loads=strideHomeLoadOptions(k);
  if(dose.reps&&(!integer(rule.plannedKg*2,0,800)||loads.length&&!loads.includes(rule.plannedKg)))fail('invalid');
 }
 return result;
}
function launch(owner,model,context={}){
 check(owner);
 const active={...context,sessionKind:'manual',programId:null,manualModelId:model.modelId,manualTitle:context.manualPlanName?context.manualPlanName+" · S"+context.manualWeek+" · "+model.title:model.title,
  manualOwner:owner,manualRevision:model.revision,gym:model.venueRef,start:Date.now(),
  manualSteps:structuredClone(model.steps),plan:[...model.plan],prescription:structuredClone(model.details),manualRules:structuredClone(model.manualRules),
  i:0,s:0,rest:0,logs:[],skips:[],deferred:[],originalPrescription:structuredClone(model.details)};
 // Same canonical profile transaction as strideCommitLoggedWorkSet.
 const data={...d,active},next={...profiles,items:{...profiles.items,[owner]:{...profiles.items[owner],data}}};
 localStorage.setItem(profileKey,JSON.stringify(next));
 profiles=next;d=data;
}
// Weeks reference immutable local snapshots. Only a completed journal entry
// advances a slot, so an interrupted attempt can be retried without data loss.
function validatePlans(plans,owner){
 if(!Array.isArray(plans)||plans.length>12)fail('invalid');
 const ids=new Set();
 for(const p of plans){
  if(!id(p?.id)||ids.has(p.id)||typeof p.name!=='string'||!p.name.trim()||p.name.length>80||
   !Array.isArray(p.weeks)||!integer(p.weeks.length,1,52))fail('invalid');
  ids.add(p.id);
  const registry=library(owner,{}).decode(JSON.stringify({...p.registry,owner}));
  if(p.weeks.some(w=>!Array.isArray(w)||!integer(w.length,1,7)||w.some(k=>!registry.models.some(m=>m.id===k))))fail('invalid');
  p.registry=registry;
 }
}
function nextSlot(plan){
 const done=new Set(d.history.filter(h=>h.manualPlanId===plan.id&&h.manualModelId&&
  h.closureKind==='finished'&&sessionStatus(h)==='complete').map(h=>h.manualSlot));
 let slot=0;
 for(const [week,ids] of plan.weeks.entries()){
  for(const key of ids){
   if(!done.has(slot))return {slot,week,model:plan.registry.models.find(m=>m.id===key)};
   slot++;
  }
 }
 return null;
}
function plansMarkup(actions){
 return (d.manualPlans||[]).map((plan,i)=>{
  const pending=nextSlot(plan),count=plan.weeks.flat().length;
  return '<section data-creation="'+plan.id+'"><small>Programme manuel · '+plan.weeks.length+' semaine(s)</small><h3>'+esc(plan.name)+'</h3>'+
   '<progress max="'+count+'" value="'+(pending?.slot??count)+'"></progress>'+
   (pending?'<p>Semaine '+(pending.week+1)+' · '+esc(pending.model.draft.title)+' · '+esc(pending.model.venueRef)+'</p>'+
    '<button data-op="continue" data-i="'+i+'">Lancer l’étape '+(pending.slot+1)+' / '+count+'</button>':'<p>Programme terminé</p>')+
   '<details><summary>Voir les semaines</summary>'+plan.weeks.map((week,n)=>'<p>S'+(n+1)+' · '+week.map(k=>{
    const m=plan.registry.models.find(x=>x.id===k);return esc(m.draft.title)+' ('+esc(m.venueRef)+')';
   }).join(' → ')+'</p>').join('')+'</details>'+actions(plan,i,'program')+'</section>';
 }).join('');
}
function open(){guard(()=>{
 const owner=profiles.current;
 check(owner);
 const cat=catalogue();let db=library(owner,d);
 let registry=db.read(),draft,id,venue,pending;
 const box=document.createElement('dialog');
 box.id='creations';
 document.body.append(box);
 const marker=crypto.randomUUID();
 const back=()=>{if(box.open)box.close()};
 box.onclose=()=>{
  window.removeEventListener('popstate',back);
  box.remove();
  if(history.state?.creations===marker)history.back();
 };
 function planEditor(){
  box.innerHTML='<h2>Mon programme</h2><label>Nom<input id="planName" maxlength="80"></label>'+
   '<p>Choisis les séances de chaque semaine dans l’ordre. Le programme conserve une copie de tes réglages.</p>'+
   '<div id="weeks"></div><button data-op="week">Ajouter une semaine</button>'+
   '<button class="primary" data-op="save-plan">Enregistrer le programme</button><button data-op="back">Retour sans enregistrer</button>';
  addWeek();
 }
 function slotMarkup(){
  return '<div><select aria-label="Séance de la semaine">'+registry.models.map(m=>
   '<option value="'+m.id+'">'+esc(m.draft.title)+' · '+esc(m.venueRef)+'</option>').join('')+
   '</select><button data-op="drop-slot">Retirer</button></div>';
 }
 function addWeek(){
  const weeks=box.querySelector('#weeks'),n=weeks.children.length+1;
  if(n>52)fail('capacity');
  weeks.insertAdjacentHTML('beforeend','<section><b>Semaine '+n+'</b>'+slotMarkup()+
   '<button data-op="slot">Ajouter une séance</button><button data-op="drop-week">Retirer la semaine</button></section>');
 }
 function start(model,context){
  launch(owner,model,context);
  box.close();document.getElementById('goaldialog')?.remove();show('train');
 }
 function actions(item,i,type){
  const favorite=d.manualFavorites?.includes(item.id);
  return '<button data-op="favorite" data-type="'+type+'" data-i="'+i+'" aria-pressed="'+!!favorite+'">'+
   (favorite?'★ Retirer des favoris':'☆ Favori')+'</button>'+
   '<button data-op="duplicate" data-type="'+type+'" data-i="'+i+'">Dupliquer</button>'+
   '<button data-op="copy" data-type="'+type+'" data-i="'+i+'">Exporter une copie sans charges</button>';
 }
 function filterList(){
  const query=norm(box.querySelector('#libraryQuery').value);
  const only=box.querySelector('#onlyFavorites').checked;
  let visible=0;
  for(const card of box.querySelectorAll('[data-creation]')){
   card.hidden=!norm(card.innerText||card.textContent).includes(query)||
    (only&&!d.manualFavorites?.includes(card.dataset.creation));
   if(!card.hidden)visible++;
  }
  box.querySelector('#emptyLibrary').hidden=visible>0;
 }
 function duplicatePlan(plan){
  const copy=structuredClone(plan);
  copy.id=crypto.randomUUID();copy.name=('Copie · '+plan.name).slice(0,80);
  const plans=[...structuredClone(d.manualPlans||[]),copy];
  validatePlans(plans,owner);persist({...d,manualPlans:plans});db=library(owner,d);list();
 }
 function list(){
  draft=null;
  box.innerHTML='<h2>Mes créations</h2><p>'+esc(d.gym)+' · Sur cet appareil</p><button class="primary" data-op="new">Créer une séance</button>'+
   (registry.models.length?'<button data-op="plan">Créer un programme</button>':'')+
   '<input hidden type="file" id="copyFile" accept=".json,application/json"><button data-op="import">Importer une copie</button>'+
   '<input type="search" id="libraryQuery" placeholder="Rechercher dans mes créations">'+
   '<label><input type="checkbox" id="onlyFavorites" style="width:auto"> Mes favoris</label>'+
   '<p id="emptyLibrary" hidden>Aucune création trouvée.</p>'+plansMarkup(actions)+
   registry.models.map((m,i)=>'<section data-creation="'+m.id+'"><h3>'+esc(m.draft.title)+'</h3><p>'+esc(m.venueRef)+' · '+m.draft.exercises.length+' exercice(s)</p>'+
   '<button data-op="edit" data-i="'+i+'">Modifier</button><button data-op="start" data-i="'+i+'">Lancer</button>'+actions(m,i,'session')+'</section>').join('')+
   '<button data-op="close">Retour aux objectifs</button>';
 }
 function options(){
  box.querySelector('select').innerHTML=findExercises(cat,k=>eligible(k)?'confirmed':'absent',{text:box.querySelector('#lookup').value})
   .map(x=>'<option value="'+esc(x.key)+'">'+esc(x.title)+'</option>').join('');
 }
 function edit(){
  box.innerHTML='<h2>Ma séance · '+esc(venue)+'</h2><form><label>Nom<input required maxlength="80" id="manualName" value="'+esc(draft.title)+'"></label>'+
   '<label>Tours du circuit<input id="rounds" type="number" min="1" max="20" required value="'+(draft.rounds??1)+'"></label>'+
   '<p>Chaque tour reprend la liste dans l’ordre. Repos en secondes, 0 pour enchaîner.</p>'+
   draft.exercises.map((x,i)=>{
    const s=x.series[0],field=(label,key,value,min,max,step=1)=>'<label>'+label+'<input type="number" required data-key="'+key+'" min="'+min+'" max="'+max+'" step="'+step+'" value="'+esc(value)+'"></label>';
    return '<section data-i="'+i+'"><b>'+(i+1)+'. '+esc(cat[x.exercise]?.title||x.exercise)+'</b>'+(!eligible(x.exercise)?' · Indisponible':'')+
     '<div class="doses">'+field('Séries','count',x.series.length,1,10)+(x.mode==='timed'?field('Secondes','seconds',s.seconds,1,1800):
     field('Répétitions','reps',s.reps,1,50)+field('Charge (kg)','kg',s.kg,0,400,.5)+(strideHomeLoadOptions(x.exercise).length?'<small>Charges disponibles (kg) · '+esc(strideHomeLoadOptions(x.exercise).join(', '))+'</small>':''))+field('Entre séries (s)','rest',s.rest,0,MAX_REST)+field('Après (s)','restAfter',x.restAfter,0,MAX_REST)+'</div>'+
     (i?'<button type="button" data-op="up">Monter</button>':'')+'<button type="button" data-op="remove">Retirer</button></section>';
   }).join('')+'<input id="lookup" type="search" placeholder="Rechercher un exercice"><select aria-label="Catalogue"></select>'+
   '<button type="button" data-op="add">Ajouter</button><button type="submit" class="primary">Enregistrer</button></form><button data-op="back">Retour sans enregistrer</button>';
  options();
 }
 // A session remains a draft until the recipient chooses to save it.
 // A program is imported only after preview and local load selection.
 box.onchange=async e=>{
  if(e.target.id!=='copyFile')return;
  const file=e.target.files?.[0];
  e.target.value='';
  if(!file)return;
  let payload;
  try{
   if(file.size>MAX_BYTES)throw Error();
   payload=JSON.parse(await file.text());
  }catch{return alert(messages.copy)}
  guard(()=>{
   if(!box.open||!e.target.isConnected)return;
   check(owner);
   const inbound=parseCopy(payload);
   if(payload.sessions.some(s=>s.place==='gym')&&(!d.gym||strideAtHome()))fail('gym');
   if(!inbound.weeks.length){
    const model=inbound.sessions[0];
    if(d.gym!==model.venueRef)fail('venue');
    id=model.id;draft=model.draft;venue=d.gym;
    edit();
    box.querySelector('h2').insertAdjacentHTML('afterend','<p>Copie sans charges. Vérifie tes valeurs avant d’enregistrer.</p>');
    return;
   }
   pending=inbound;
   box.innerHTML='<h2>Programme reçu</h2><p>'+pending.weeks.length+' semaine(s) · Copie sans charges. Renseigne tes valeurs locales.</p>'+
    '<label>Nom<input id="copyName" value="Programme reçu" maxlength="80"></label>'+
    pending.sessions.map((m,i)=>'<section><h3>'+esc(m.draft.title)+' · '+esc(m.venueRef)+'</h3>'+
     m.draft.exercises.map((x,j)=>'<p>'+esc(cat[x.exercise].title)+' · '+x.series.length+' × '+(x.series[0].seconds?x.series[0].seconds+' s':x.series[0].reps)+'</p>'+
      (x.mode==='reps'?'<label>Charge (kg)<input type="number" id="load-'+i+'-'+j+'" value="0" min="0" max="400" step="0.5" required></label>':'')).join('')+'</section>').join('')+
    '<button data-op="accept-copy" class="primary">Enregistrer la copie</button><button data-op="back">Retour sans enregistrer</button>';
  });
 };
 function acceptCopy(){
  const name=box.querySelector('#copyName').value.trim();
  const copy={owner,version:1,revision:1,models:pending.sessions};
  for(const [i,m] of pending.sessions.entries()){
   for(const [j,x] of m.draft.exercises.entries()){
    if(x.mode!=='reps')continue;
    const field=box.querySelector('#load-'+i+'-'+j);
    if(!field.reportValidity())return;
    for(const s of x.series)s.kg=field.valueAsNumber;
   }
   // The native inventory reads the current venue synchronously. Inspect
   // another venue in a temporary view, without saving or changing settings.
   const original=d;
   try{d={...original,gym:m.venueRef};inspect(copy,m.id)}finally{d=original}
  }
  const plan={name,id:crypto.randomUUID(),weeks:pending.weeks,registry:copy};
  const plans=[...structuredClone(d.manualPlans||[]),plan];
  validatePlans(plans,owner);persist({...d,manualPlans:plans});db=library(owner,d);list();
 }
 box.oninput=e=>{
  const t=e.target;
  if(t.id==='libraryQuery'||t.id==='onlyFavorites')return filterList();
  if(t.id==='lookup')return options();
  if(t.id==='rounds')draft.rounds=t.valueAsNumber;
  if(t.id==='manualName')draft.title=t.value;
  if(!t.dataset.key)return;
  const x=draft.exercises[t.closest('section').dataset.i],v=t.valueAsNumber;
  if(t.dataset.key==='count'){
   if(t.validity.valid)x.series=Array.from({length:v},()=>({...x.series[0]}));
  }else{
   if(t.dataset.key==='restAfter'){x.restAfter=v;return}
   for(const s of x.series)s[t.dataset.key]=v;
  }
 };
 box.onsubmit=e=>{
  e.preventDefault();
  guard(()=>{
   check(owner);
   if(venue!==d.gym)fail('venue');
   inspect({owner,revision:1,version:1,models:[{id,draft,venueRef:venue}]},id);
   registry=db.save({id,venueRef:venue,draft,expectedRevision:registry.revision});
   list();
  });
 };
 box.onclick=e=>guard(()=>{
  const t=e.target.closest('[data-op]');
  if(!t||!box.contains(t)||e.detail>1)return;
  const op=t.dataset.op,i=Number(t.closest('[data-i]')?.dataset.i),m=registry.models[i];
  if(op==='close')return box.close();
  if(op==='back')return list();
  check(owner);
  if(op==='import')return box.querySelector('#copyFile').click();
  if(op==='copy')return exportCopy(t.dataset.type==='program'?d.manualPlans[i]:m,t.dataset.type);
  if(op==='accept-copy')return acceptCopy();
  if(op==='favorite'||op==='duplicate'){
   const program=t.dataset.type==='program',item=program?d.manualPlans[i]:m;
   if(op==='favorite'){
    const favorites=new Set(d.manualFavorites||[]);
    if(!favorites.delete(item.id))favorites.add(item.id);
    persist({...d,manualFavorites:[...favorites]});db=library(owner,d);
    const query=box.querySelector('#libraryQuery').value,only=box.querySelector('#onlyFavorites').checked;
    list();box.querySelector('#libraryQuery').value=query;box.querySelector('#onlyFavorites').checked=only;
    return filterList();
   }
   if(program)return duplicatePlan(item);
   venue=d.gym;
   if(item.venueRef!==venue&&!confirm('Créer une copie pour '+venue+' ? Vérifie les mouvements et les charges.'))return;
   id=crypto.randomUUID();draft=structuredClone(item.draft);
   draft.title=('Copie · '+draft.title).slice(0,80);
   for(const x of draft.exercises)x.occurrence=crypto.randomUUID();
   return edit();
  }
  if(op==='plan')return planEditor();
  if(op==='week')return addWeek();
  if(op==='slot'){
   if(t.parentElement.querySelectorAll('select').length>=7)fail('invalid');
   return t.insertAdjacentHTML('beforebegin',slotMarkup());
  }
  if(op==='drop-slot'){
   if(t.closest('section').querySelectorAll('select').length>1)t.parentElement.remove();
   return;
  }
  if(op==='drop-week'){
   const weeks=box.querySelector('#weeks');
   if(weeks.children.length>1)t.closest('section').remove();
   [...weeks.children].forEach((w,n)=>w.querySelector('b').textContent='Semaine '+(n+1));
   return;
  }
  if(op==='save-plan'){
   if(JSON.stringify(db.read())!==JSON.stringify(registry))fail('conflict');
   const name=box.querySelector('#planName').value.trim();
   const weeks=[...box.querySelectorAll('#weeks section')].map(w=>[...w.querySelectorAll('select')].map(s=>s.value));
   const used=new Set(weeks.flat()),copy={...registry,models:registry.models.filter(m=>used.has(m.id))};
   const plans=[...structuredClone(d.manualPlans||[]),{id:crypto.randomUUID(),name,weeks,registry:copy}];
   validatePlans(plans,owner);
   persist({...d,manualPlans:plans});db=library(owner,d);return list();
  }
  if(op==='continue'){
   const plan=d.manualPlans[i],pending=nextSlot(plan);
   if(!pending)fail('conflict');
   return start(inspect(plan.registry,pending.model.id),{manualPlanId:plan.id,manualSlot:pending.slot,
    manualWeek:pending.week+1,manualPlanName:plan.name});
  }
  if(op==='start'){
   const fresh=db.read();
   if(JSON.stringify(fresh)!==JSON.stringify(registry))fail('conflict');
   return start(inspect(fresh,m.id));
  }
  if(op==='new'||op==='edit'){
   venue=d.gym;
   if(op==='edit'&&m.venueRef!==venue&&!confirm('Adapter cette séance à '+venue+' ? Vérifie chaque exercice avant d’enregistrer.'))return;
   id=op==='edit'?m.id:crypto.randomUUID();
   draft=op==='edit'?structuredClone(m.draft):{version:1,venueId:'current',title:'',exercises:[]};
  }else{
   const rows=draft.exercises;
   if(op!=='remove'&&box.querySelector('input:invalid[type=number]'))return box.querySelector('form').reportValidity();
   if(op==='remove')rows.splice(i,1);
   if(op==='up'&&i>0)[rows[i-1],rows[i]]=[rows[i],rows[i-1]];
   if(op==='add'){
    const k=box.querySelector('select').value;
    if(!k||!eligible(k))fail('unavailable');
    if(rows.length>=24)fail('invalid');
    const mode=cat[k].mode;
    rows.push({exercise:k,occurrence:crypto.randomUUID(),mode,restAfter:120,
     series:[{rest:120,...mode==='timed'?{seconds:30}:{kg:0,reps:10}}]});
   }
  }
  edit();
 });
 list();box.showModal();
 history.pushState({creations:marker},'');
 window.addEventListener('popstate',back);
})}
function verify(a){
 if(a.manualOwner!==profiles.current)fail('profile');
 if(!Array.isArray(a.plan)||!Number.isInteger(a.i)||a.i<0||a.i>a.plan.length||!Array.isArray(a.logs))fail('invalid');
 if(a.manualSteps&&(!Array.isArray(a.manualSteps)||a.manualSteps.length!==(a.strideBonusBase??a.plan.length)))fail('invalid');
 if(a.gym!==d.gym||a.gym!==strideHome&&(!gyms[a.gym]||gyms[a.gym].archived))fail('venue');
 if(!(strideAge()>=18)||!coachScreenAllows(d.coachScreen)||readinessState().level==='stop'||strideRecentDistress())fail('safety');
 for(let i=a.i;i<a.plan.length;i++){
  const k=a.plan[i];
  if(!safeAvailable(k))fail('unavailable');
  // Explicit end-of-session additions keep the native BONUS-001 contract.
  if(Number.isInteger(a.strideBonusBase)&&i>=a.strideBonusBase)continue;
  if(!eligible(k))fail('unavailable');
  const step=a.manualSteps?.[i];
  if(a.manualSteps&&step?.k!==k)fail('invalid');
  const current=i===a.i||!step;
  const dose=current?a.prescription?.[k]:step.dose,rule=current?a.manualRules?.[k]:step.rule;
  const original=step?.dose||a.originalPrescription?.[k];
  if(!rule||!dose||!original||!integer(rule.restAfter,0,MAX_REST)||
    (step&&(step.rule?.plannedKg!==rule.plannedKg||step.rule?.restAfter!==rule.restAfter||step.dose?.rest!==dose.rest))||
    dose.reps!==original.reps||dose.holdSeconds!==original.holdSeconds||
    dose.sets!==((current&&a.setAdjustments?.[k]?.sets)||original.sets)||
    !integer(dose.sets,1,10)||!integer(dose.rest,0,MAX_REST)||dose.rest!==rule.restBetween||
    (strideTimedSeries(k)?!integer(dose.holdSeconds,1,1800):
     !integer(Number(dose.reps),1,50)||!integer(rule.plannedKg*2,0,800)))fail('invalid');
  const loads=strideHomeLoadOptions(k);
  if(loads.length&&!loads.includes(rule.plannedKg))fail('unavailable');
 }
}
function resume(){show('train')}
// Local export boundary only. No free text, venue, identity, loads or execution data.
function independentCopy(draft){
 const clean=validateDraft(draft,catalogue(),()=>true);
 return {version:1,rounds:clean.rounds??1,exercises:clean.exercises.map(({exercise,mode,restAfter,series})=>({
  exercise,mode,restAfter,occurrence:crypto.randomUUID(),
  series:series.map(({rest,reps,seconds})=>({rest,...mode==='reps'?{reps}:{seconds}}))
 }))};
}
// Public file contract. Never spread a private draft, profile or exercise log
// into the file. References are array positions within this single copy.
function exportCopy(item,type){
 const program=type==='program',models=program?item.registry.models:[item];
 const sessions=models.map(m=>{
  const clean=independentCopy(m.draft);
  return {place:m.venueRef===strideHome?'home':'gym',rounds:clean.rounds,
   exercises:clean.exercises.map(({exercise,restAfter,series})=>({exercise,restAfter,series}))};
 });
 const weeks=program?item.weeks.map(week=>week.map(key=>models.findIndex(m=>m.id===key))):[];
 const payload={kind:'onestride-copy',version:1,type,sessions,weeks};
 // Verify the exact same schema on both sides before offering the download.
 parseCopy(payload);
 strideDownloadBackup(payload,'copie');
}
function parseCopy(payload){
 const exact=(value,fields)=>keys(value,fields)&&fields.every(f=>Object.hasOwn(value,f));
 const cat=catalogue();
 if(!exact(payload,['kind','version','type','sessions','weeks'])||payload.version!==1||
  payload.kind!=='onestride-copy'||!['session','program'].includes(payload.type)||
  !Array.isArray(payload.sessions)||!integer(payload.sessions.length,1,MAX_MODELS)||
  !Array.isArray(payload.weeks))fail('copy');
 const program=payload.type==='program';
 if(program? !integer(payload.weeks.length,1,52):payload.sessions.length!==1||payload.weeks.length)fail('copy');
 const sessions=payload.sessions.map((session,index)=>{
  if(!exact(session,['place','rounds','exercises'])||!['home','gym'].includes(session.place)||
   !integer(session.rounds,1,20)||!Array.isArray(session.exercises)||!integer(session.exercises.length,1,24))fail('copy');
  const exercises=session.exercises.map(row=>{
   if(!exact(row,['exercise','restAfter','series'])||!id(row.exercise)||!Object.hasOwn(cat,row.exercise)||
    !integer(row.restAfter,0,MAX_REST)||!Array.isArray(row.series)||!integer(row.series.length,1,10))fail('copy');
   const mode=cat[row.exercise].mode,timed=mode==='timed',field=timed?'seconds':'reps';
   const series=row.series.map(s=>{
    if(!exact(s,['rest',field])||!integer(s.rest,0,MAX_REST)||!integer(s[field],1,timed?1800:50)||
      s.rest!==row.series[0].rest||s[field]!==row.series[0][field])fail('copy');
    return {rest:s.rest,[field]:s[field],...timed?{}:{kg:0}};
   });
   return {occurrence:crypto.randomUUID(),exercise:row.exercise,mode,restAfter:row.restAfter,series};
  });
  const draft={version:1,title:'Séance reçue '+(index+1),venueId:'current',exercises,rounds:session.rounds};
  return {id:crypto.randomUUID(),venueRef:session.place==='home'?strideHome:d.gym,draft};
 });
 const weeks=payload.weeks.map(week=>{
  if(!Array.isArray(week)||!integer(week.length,1,7)||week.some(n=>!integer(n,0,sessions.length-1)))fail('copy');
  return week.map(n=>sessions[n].id);
 });
 return {sessions,weeks};
}
messages.copy='Copie incompatible ou données privées détectées. Aucun import.';
messages.gym='Sélectionne ta salle avant d’importer une copie contenant des exercices en salle.';
// Canonical storage is committed before the in-memory pointer changes.
function persist(data){
 const owner=profiles.current;
 check(owner,true);
 const next={...profiles,items:{...profiles.items,[owner]:{...profiles.items[owner],data}}};
 localStorage.setItem(profileKey,JSON.stringify(next));
 profiles=next;d=data;
 return true;
}
function timer(a,cardioTimer){
 return guard(()=>{verify(a);return persist({...d,active:{...a,cardioTimer}})});
}
function advance(previous,a,k){
 return guard(()=>{
  check(profiles.current,true);
  verify(previous);
  const step=previous.manualSteps?.[previous.i];
  if(step&&step.k!==k)fail('invalid');
  const rule=previous.manualRules[k];
  const rest=a.i===previous.i?rule.restBetween:a.i<a.plan.length?rule.restAfter:0;
  a.rest=rest?Date.now()+rest*1000:0;
  if(a.i!==previous.i){
   if(a.setAdjustments?.[k]&&step){
    a.manualSteps[previous.i].dose={...a.prescription[k]};
    delete a.setAdjustments[k];
   }
   project(a);
  }
  return true;
 });
}
function project(a){
  const next=a.manualSteps?.[a.i];
  if(next){
   a.prescription[next.k]={...next.dose};
   a.manualRules[next.k]={...next.rule};
  }
}
function ready(a){return guard(()=>{verify(a);check(profiles.current,true);return true})}
function endRest(a){
 return guard(()=>{
  // The reader keeps its current reference during a synchronous repaint.
  const owner=profiles.current;
  check(owner,true);
  const items={...profiles.items,[owner]:{...profiles.items[owner],data:{...d,active:{...a,rest:0}}}};
  localStorage.setItem(profileKey,JSON.stringify({...profiles,items}));
  a.rest=0;
  return true;
 });
}
function options(){
 const a=d.active,k=a.plan[a.i];
 strideQuickModal('Séance personnalisée',strideExerciseTitle(k),[
  ['Passer ce passage','Conserver les autres tours et les séries réalisées.',()=>guard(()=>{
   if(a!==d.active||a.partial||a.cardioTimer)fail('invalid');
   const b=structuredClone(a);
   b.skips.push(k);b.skipEvents??=[];
   b.skipEvents.push({k,manualIndex:b.i,completed:b.s,date:Date.now(),reason:'abandon'});
   b.i++;b.s=0;b.rest=0;project(b);
   persist({...d,active:b});render();
  })],
  ['Douleur ou inconfort','Arrêter et conserver les protections de sécurité.',()=>strideQuickPain(a,k)]
 ]);
}
function finish(a){
 return guard(()=>{
  if(a.manualOwner!==profiles.current||a.start!==d.active?.start)fail('profile');
  const archived={...a,end:a.stoppedAt||Date.now()};
  persist({...d,active:null,history:[...d.history,archived]});
  document.getElementById('feedbackdialog')?.remove();
  show('history');
 });
}
function journal(a){
 // Project one native journal row per occurrence, including repeated movements.
 const rows=a.manualSteps.flatMap(({k,dose},index)=>journalExercises({
  plan:[k],prescription:{[k]:dose},skipEvents:a.skipEvents?.filter(z=>z.manualIndex===index),partial:a.partial,feedback:a.feedback,
  logs:a.logs.filter(z=>z.manualIndex===index)
 }));
 if(a.strideBonusBase!=null){
  const plan=a.plan.slice(a.strideBonusBase);
  rows.push(...journalExercises({plan,logs:a.logs.filter(z=>z.manualIndex==null),
   prescription:Object.fromEntries(plan.map(k=>[k,a.prescription[k]]))}));
 }
 return rows;
}
// Legacy standalone registries remain readable. Restored copies are embedded
// so restoring all profiles needs just one atomic write and no secondary index.
function library(owner,data){
 const storage=data.manualLibrary?{
  getItem:()=>JSON.stringify(data.manualLibrary),
  setItem:(_,raw)=>{
   if(profiles.current!==owner||data!==d)fail('profile');
   const value=JSON.parse(raw);
   persist({...d,manualLibrary:value});
   data=d;
  }
 }:localStorage;
 return store({storage,owner,current:()=>profiles.current,catalogue:catalogue()});
}
function snapshot(owner,data){
 const db=library(owner,data);
 const registry=db.decode(data.manualLibrary?JSON.stringify(data.manualLibrary):localStorage.getItem(db.key));
 return registry.models.length?{...data,manualLibrary:registry}:data;
}
function rebind(data,owner){
 if(data.manualFavorites&&(!Array.isArray(data.manualFavorites)||!data.manualFavorites.every(id)))fail('invalid');
 if(data.manualPlans)validatePlans(data.manualPlans,owner);
 if(data.manualLibrary){
  data.manualLibrary=library(owner,data).decode(JSON.stringify({...data.manualLibrary,owner}));
 }
 for(const a of [...data.history,data.active].filter(x=>x?.manualModelId)){
  if(a.programId!==null||a.sessionKind!=='manual'||!Array.isArray(a.plan)||!a.manualRules||
   !id(a.manualModelId)||typeof a.manualTitle!=='string'||a.plan.some(k=>!Object.hasOwn(E,k))||
   !a.prescription||!a.originalPrescription)fail('invalid');
  if(a.manualSteps&&(!Array.isArray(a.manualSteps)||a.manualSteps.length!==(a.strideBonusBase??a.plan.length)||a.manualSteps.some((s,i)=>
    !s||!id(s.occurrence)||s.k!==a.plan[i]||!Object.hasOwn(E,s.k)||!s.rule||!s.dose||
    !integer(s.round,1,20)||!integer(s.dose.sets,1,10)||!integer(s.rule.restAfter,0,MAX_REST)||
    !integer(s.dose.rest,0,MAX_REST)||s.dose.rest!==s.rule.restBetween||
    (strideTimedSeries(s.k)?!integer(s.dose.holdSeconds,1,1800):
     !integer(Number(s.dose.reps),1,50)||!integer(s.rule.plannedKg*2,0,800)))))fail('invalid');
  if(a===data.active&&a.manualSteps?.[a.i]){
   const step=a.manualSteps[a.i],rule=a.manualRules[step.k],dose=a.prescription[step.k];
   if(!rule||!dose||rule.plannedKg!==step.rule.plannedKg||rule.restAfter!==step.rule.restAfter||
    dose.rest!==step.dose.rest||dose.reps!==step.dose.reps||dose.holdSeconds!==step.dose.holdSeconds||
    dose.sets!==(a.setAdjustments?.[step.k]?.sets??step.dose.sets)||!integer(a.s,0,dose.sets-1))fail('invalid');
  }
  a.manualOwner=owner;
 }
}

return {open,resume,options,ready,endRest,independentCopy,advance,finish,timer,journal,snapshot,rebind};
})();
