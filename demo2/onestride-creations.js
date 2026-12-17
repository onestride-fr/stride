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
 function decode(raw,program=false){
  if(raw===null)return {version:VERSION,owner,revision:0,models:[]};
  let x;
  try{
   if(typeof raw!=='string'||bytes(raw)>(program?4194304:MAX_BYTES))fail('unreadable');
   x=JSON.parse(raw);
   if(x.version!==VERSION||x.owner!==owner||!Number.isSafeInteger(x.revision)||x.revision<1||
      !Array.isArray(x.models)||x.models.length>(program?364:MAX_MODELS))fail('unreadable');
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
    return {id:r.id,venueRef:r.venueRef,draft:clean,...r.received===true?{received:true}:{}};
   });
  }catch{fail('unreadable');}
  return {version:VERSION,owner,revision:x.revision,models:x.models};
 }
 function readRaw(){
  check();
  try{return storage.getItem(key);}catch{fail('quota');}
 }
 function read(){const x=decode(readRaw());check();return x;}
 function save({id,venueRef,draft,expectedRevision,received=false}){
  check();
  if(typeof id!=='string'||!ID.test(id)||typeof venueRef!=='string'||!venueRef.trim()||venueRef.length>160)fail('invalid');
  if(!knownBlueprint(draft)||draft.exercises.some(x=>(x.mode&&x.mode!==catalogue[x.exercise]?.mode)||
   x.series.some(z=>catalogue[x.exercise]?.mode==='timed'?Object.hasOwn(z,'reps'):Object.hasOwn(z,'seconds'))))fail('invalid');
  let clean;try{clean=shape(draft);}catch{fail('invalid');}
  const previous=readRaw(),before=decode(previous);
  if(!Number.isSafeInteger(expectedRevision)||before.revision!==expectedRevision)fail('conflict');
  const models=[...before.models],i=models.findIndex(x=>x.id===id);
  if(i<0&&models.length>=MAX_MODELS)fail('capacity');
  const item={id,venueRef,draft:clean,...received||models[i]?.received?{received:true}:{}};
  if(i<0)models.push(item);else models[i]=item;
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
 if(!Array.isArray(registry.models)||registry.models.length>364)return stop('registry');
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
 plansFull:'Limite de 12 programmes atteinte. Aucun ajout.',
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
 if(active.manualResumedFrom)verify(active);
 // Same canonical profile transaction as strideCommitLoggedWorkSet.
 const data={...d,active},next={...profiles,items:{...profiles.items,[owner]:{...profiles.items[owner],data}}};
 localStorage.setItem(profileKey,JSON.stringify(next));
 profiles=next;d=data;
}
// Weeks reference immutable local snapshots. Only a completed journal entry
// advances a slot, so an interrupted attempt can be retried without data loss.
// Scheduling uses ISO civil dates. A calendar day never changes at a DST boundary.
const dateAt=(start,offset)=>new Date(Date.parse(start+'T00:00:00Z')+offset*86400000).toISOString().slice(0,10);
const validDate=value=>typeof value==='string'&&/^\d{4}-\d\d-\d\d$/.test(value)&&Number.isFinite(Date.parse(value))&&dateAt(value,0)===value;
const planVersion=p=>p.version??1;
function validateSchedule(p){
 if(!p.schedule)return; // v1 plans acquire a calendar on their first explicit edit.
 const {start,goal,weeks}=p.schedule;
 if(!validDate(start)||!integer(p.version,1,Number.MAX_SAFE_INTEGER)||typeof goal!=='string'||goal.length>240||
    !Array.isArray(weeks)||weeks.length!==p.weeks.length)fail('calendar');
 for(const [w,week] of weeks.entries()){
  if(typeof week.phase!=='string'||!week.phase.trim()||week.phase.length>60||
     !Array.isArray(week.slots)||week.slots.length!==p.weeks[w].length)fail('calendar');
  for(const [i,s] of week.slots.entries()){
   if(!integer(s.day,0,6)||!integer(s.minutes,1,1440)||i&&s.day<week.slots[i-1].day)fail('calendar');
  }
 }
}
function planInfo(plan,slot){
 const info=plan.schedule;
 if(!info)return {};
 const week=info.weeks[slot.week],s=week.slots[slot.index];
 return {manualDate:dateAt(info.start,slot.week*7+s.day),manualMinutes:s.minutes,
  manualPhase:week.phase,manualGoal:info.goal};
}
// Native inventory predicates are synchronous and use the selected gym.
// No profile write, async callback or UI event is allowed inside this scope.
function atVenue(place,fn){
 const saved=d;
 try{d={...saved,gym:place};return fn()}finally{d=saved}
}
function validLoad(x){
 const loads=strideHomeLoadOptions(x.exercise);
 return !loads.length||x.series.every(s=>loads.includes(s.kg));
}
function compatible(x){return !!E[x.exercise]&&eligible(x.exercise)&&validLoad(x)}
function inspectAt(owner,m,revision=1){
 return atVenue(m.venueRef,()=>inspect({version:1,owner,revision,models:[m]},m.id));
}
Object.assign(messages,{
 resize:'Applique la durée avant de sauvegarder.',
 calendar:'Vérifie la date de départ, les phases, les durées et l’ordre des jours dans chaque semaine.',
 empty:'Crée ou sélectionne une séance dans chaque créneau.',
 protected:'Cette étape appartient déjà au Journal. Duplique le programme pour la modifier.',
 conflict:'Un autre onglet a modifié les données. Aucun écrasement. Recharge avant de continuer.',
 lock:'Le navigateur ne permet pas de sécuriser les écritures entre onglets.',
 load:'Charge incompatible avec le matériel disponible. Vérifie les valeurs proposées.'
});
function validatePlans(plans,owner){
 if(!Array.isArray(plans))fail('invalid');
 if(plans.length>12)fail('plansFull');
 const ids=new Set();
 for(const p of plans){
  if(!id(p?.id)||(p.received!=null&&typeof p.received!=='boolean')||ids.has(p.id)||typeof p.name!=='string'||!p.name.trim()||p.name.length>80||
   !Array.isArray(p.weeks)||!integer(p.weeks.length,1,52))fail('invalid');
  ids.add(p.id);
  validateSchedule(p);
  if(p.versions){
   if(!Array.isArray(p.versions)||p.versions.length!==p.version-1)fail('invalid');
   for(const [index,v] of p.versions.entries()){
    if(!v||v.id!==p.id||v.versions||planVersion(v)!==index+1)fail('invalid');
    validatePlans([v],owner);
   }
  }
  const registry=library(owner,{}).decode(JSON.stringify({...p.registry,owner}),true);
  if(p.weeks.some(w=>!Array.isArray(w)||!integer(w.length,1,7)||w.some(k=>!registry.models.some(m=>m.id===k))))fail('invalid');
  p.registry=registry;
 }
}
function nextSlot(plan){
 const done=new Set(d.history.filter(h=>h.manualPlanId===plan.id&&h.manualModelId&&
  h.closureKind==='finished'&&sessionStatus(h)==='complete').map(h=>h.manualSlot));
 let slot=0;
 for(const [week,ids] of plan.weeks.entries()){
  for(const [index,key] of ids.entries()){
   if(!done.has(slot))return {slot,week,index,model:plan.registry.models.find(m=>m.id===key)};
   slot++;
  }
 }
 return null;
}
 function planContext(plan,step){
  return {manualPlanId:plan.id,manualSlot:step.slot,manualWeek:step.week+1,manualPlanName:plan.name,
   manualPlanVersion:planVersion(plan),...planInfo(plan,step)};
 }
// Activities are immutable. An interrupted attempt can contribute only its
// completed prefix. A new activity owns the remaining sets, never old logs.
function latestAttempt(plan,step){
 return step&&d.history.findLast(h=>h.manualPlanId===plan.id&&h.manualSlot===step.slot);
}
function canContinue(h){
 return !!(h?.partial&&h.closureKind==='interrupted'&&['time','other'].includes(h.feedback?.stopReason)&&
  h.manualOwner===profiles.current&&h.programId===null&&h.sessionKind==='manual'&&
  h.manualSteps?.length===h.plan.length&&integer(h.i,0,h.plan.length-1)&&!h.skips?.length&&
  !h.shortened&&!h.setAdjustments?.[h.plan[h.i]]&&!strideHasDurableReview(h)&&!strideSessionDistress(h)&&
  !strideInterruptedForHealth(h)&&!strideFeedbackRequiresReview(h.feedback)&&
  h.logs.every(z=>z.feel!=='pain'&&z.reason!=='pain'&&z.status==='complete'));
}
function remainder(plan,step,h){
 if(!canContinue(h)||h!==latestAttempt(plan,step)||h.manualModelId!==step.model.id)fail('protected');
 if(h.gym!==d.gym)fail('venue');
 const steps=h.manualSteps.slice(h.i).map(x=>structuredClone(x)),first=steps[0];
 if(!integer(h.s,0,first.dose.sets-1))fail('invalid');
 for(let i=0;i<=h.i;i++){
  const rows=h.logs.filter(z=>z.manualIndex===i);
  if(rows.length!==(i===h.i?h.s:h.manualSteps[i].dose.sets)||rows.some(z=>z.k!==h.plan[i]))fail('invalid');
 }
 first.dose.sets-=h.s;
 const details={},manualRules={};
 for(const x of [...steps].reverse()){
  if(!Object.hasOwn(E,x.k))fail('invalid');
  details[x.k]=x.dose;manualRules[x.k]=x.rule;
 }
 const model={steps,plan:steps.map(s=>s.k),modelId:h.manualModelId,revision:h.manualRevision,
  venueRef:h.gym,title:step.model.draft.title,details,manualRules};
 return {model,context:{manualPlanId:plan.id,manualPlanName:h.manualPlanName,manualPlanVersion:h.manualPlanVersion||1,
  manualSlot:h.manualSlot,manualWeek:h.manualWeek,manualDate:h.manualDate,manualMinutes:h.manualMinutes,
  manualPhase:h.manualPhase,manualGoal:h.manualGoal,manualResumedFrom:h.start}};
}
function journey(){
 if(!d.manualPlans?.length)return '';
 return d.manualPlans.map((plan,index)=>{
  const step=nextSlot(plan),total=plan.weeks.flat().length,done=step?.slot??total;
  const active=d.active?.manualPlanId===plan.id,paused=!d.active&&canContinue(latestAttempt(plan,step));
  const info=step?planInfo(plan,step):{};
  const label=active?'En cours':paused?'Interrompue':step?'À venir':'Terminé';
  return '<section class="journey-summary" data-manual-progress="'+index+'"><small>PROGRAMME PERSONNALISÉ · '+label+'</small>'+
   '<h3>'+esc(plan.name)+'</h3><p>'+done+' / '+total+' séances validées</p>'+
   '<progress max="'+total+'" value="'+done+'"></progress>'+
   (step?'<p>Semaine '+(step.week+1)+' · '+esc(active?d.active.gym:step.model.venueRef)+' · '+esc(step.model.draft.title)+'</p>':'')+
   (info.manualDate?'<small>'+esc(info.manualPhase)+' · '+esc(info.manualDate)+' · '+info.manualMinutes+' min</small>':'')+
   (active?btn('Reprendre ma séance','StrideCreations.resume()',true):
    !d.active&&step?btn(paused?'Reprendre les séries restantes':'Lancer cette étape','StrideCreations.fromJourney('+index+')',true):'')+
   (!active&&!d.active&&step&&!paused?btn('Vérifier le matériel selon le lieu','StrideCreations.previewVenue('+index+')'):'')+
   '</section>';
 }).join('');
}
// Read-only compatibility preview. A different room never inherits a
// machine's load here. The existing explicit adaptation flow owns launching.
function previewVenue(index){
 const plan=d.manualPlans?.[index],step=plan&&nextSlot(plan);
 if(!step||d.active||canContinue(latestAttempt(plan,step)))return;
 const owner=profiles.current, source=step.model.venueRef;
 const rooms=[strideHome,...Object.keys(gyms).filter(k=>!gyms[k].archived)];
 const root=document.createElement('dialog');
 root.className='programmodal';root.id='strideVenuePreview';
 root.setAttribute('aria-labelledby','strideVenuePreviewTitle');
 root.innerHTML='<h2 id="strideVenuePreviewTitle">Matériel pour cette séance</h2>'+
  '<p>Lieu prévu : '+esc(source)+'. Cet aperçu ne change ni le programme ni le lieu du profil.</p>'+
  '<label>Comparer avec <select id="strideVenueCompare">'+rooms.map(k=>'<option '+(k===source?'selected ':'')+
   'value="'+esc(k)+'">'+esc(k)+'</option>').join('')+'</select></label>'+
  '<p id="strideVenueLoad"></p><ul id="strideVenueRows"></ul>'+
  '<form method="dialog"><button>Fermer sans rien changer</button></form>';
 const pick=root.querySelector('select'),rows=root.querySelector('ul'),notice=root.querySelector('#strideVenueLoad');
 const planned=new Set(step.model.draft.exercises.map(x=>x.exercise)),cat=catalogue();
 const update=()=>{
  if(profiles.current!==owner||d.active){root.close();return}
  const target=pick.value;
  const snapshot=atVenue(target,()=>step.model.draft.exercises.map(x=>{
   const k=x.exercise;
   const ok=eligible(k),xs=!ok?Object.keys(cat).filter(key=>!planned.has(key)&&
     cat[key].mode===x.mode&&eligible(key)&&(strideEquivalentFormat(k,key)||strideRouteMuscle(k)===strideRouteMuscle(key))).slice(0,5):[];
   return {title:cat[k]?.title||k,ok,loadMismatch:target===source&&ok&&!validLoad(x),options:xs.map(key=>cat[key].title)};
  }));
  notice.textContent=target===source?
   'Vérifie le matériel et les charges prévues. Cet écran ne lance pas la séance.':
   'Aucune charge de référence n’est transférée dans cet aperçu. Vérifie les charges au nouveau lieu avant de t’entraîner.';
  rows.innerHTML=snapshot.map(x=>'<li><strong>'+esc(x.title)+'</strong> · '+
   (x.loadMismatch?'Charge prévue à revoir':x.ok?'Compatible avec le matériel confirmé':
    'Matériel non confirmé ou incompatible')+
   (!x.ok?'<p>'+(x.options.length?'Alternatives proches confirmées : '+esc(x.options.join(', ')):
    'Aucune alternative proche confirmée pour ce mouvement.')+'</p>':'')+'</li>').join('');
 };
 pick.addEventListener('change',update);root.addEventListener('close',()=>root.remove(),{once:true});
 document.body.append(root);root.showModal();update();
}
function fromJourney(index){
 const owner=profiles.current;
 return ownReader(owner,()=>{
  check(owner);
  const plan=d.manualPlans[index],step=nextSlot(plan),h=latestAttempt(plan,step);
  if(!step)fail('conflict');
  if(canContinue(h)){
   const {model,context}=remainder(plan,step,h);
   launch(owner,model,context);
  }else launch(owner,inspect(plan.registry,step.model.id),planContext(plan,step));
  show('train');
 });
}
function planCard(plan,i,actions,structure,label){
  const pending=nextSlot(plan),count=plan.weeks.flat().length;
  const info=pending?planInfo(plan,pending):{},paused=canContinue(latestAttempt(plan,pending));
  return '<section data-creation="'+plan.id+'"><small>'+label+' · '+plan.weeks.length+' semaine(s) · v'+planVersion(plan)+'</small><h3>'+esc(plan.name)+'</h3>'+
   (plan.schedule?.goal?'<p>'+esc(plan.schedule.goal)+'</p>':'')+
   (info.manualDate?'<p>'+esc(info.manualPhase)+' · '+info.manualDate+' · '+info.manualMinutes+' min</p>':'')+
   '<progress max="'+count+'" value="'+(pending?.slot??count)+'"></progress>'+
   (pending?'<p>Semaine '+(pending.week+1)+' · '+esc(pending.model.draft.title)+' · '+esc(pending.model.venueRef)+'</p>'+
    '<button data-op="continue" data-i="'+i+'">'+(paused?'Reprendre les séries restantes':'Lancer l’étape '+(pending.slot+1)+' / '+count)+'</button>'+(paused?'':'<button data-op="temporary" data-i="'+i+'">Adapter pour cette fois</button>')+'<button data-op="edit-plan" data-i="'+i+'">Modifier la suite</button>':'<p>Programme terminé</p>')+
   '<details><summary>Voir les semaines et les exercices</summary>'+plan.weeks.map((week,n)=>'<div>S'+(n+1)+' · '+week.map((k,j)=>{
    const m=plan.registry.models.find(x=>x.id===k);const meta=planInfo(plan,{week:n,index:j});
    return (meta.manualDate?esc(meta.manualPhase)+' · '+meta.manualDate+' · '+meta.manualMinutes+' min · ':'')+esc(m.draft.title)+' ('+esc(m.venueRef)+')'+structure(m);
   }).join('')+'</div>').join('')+'</details>'+actions(plan,i,'program')+'</section>';
}
// Serialize commits across same-origin tabs, then compare the profile on disk.
// Never hold the write lock while the user is editing a draft.
function writeLocked(box,owner,fn){
 if(box.dataset.pending)return;
 if(!navigator.locks)return alert(messages.lock);
 box.dataset.pending='true';
 navigator.locks.request(profileKey+'-manual-write',()=>{
  if(box.open)return guard(()=>{check(owner);return fn()});
 }).catch(()=>alert(messages.lock)).finally(()=>delete box.dataset.pending);
}
// An active manual program has a single reader. Web Locks are released by
// the browser when the tab closes, including after an unclean shutdown.
let held=null;
function releaseReader(){
 if(held){held.unlock();held=null}
}
function ownReader(owner,fn,silent=false){
 if(held?.owner===owner)return guard(fn);
 if(held&&held.owner!==profiles.current)releaseReader();
 if(!navigator.locks)return alert(messages.lock);
 return navigator.locks.request(profileKey+'-manual-reader-'+owner,{ifAvailable:true},lock=>{
  if(!lock){if(!silent)alert(messages.reader);return}
  if(profiles.current!==owner)return alert(messages.profile);
  let unlock;
  const untilClosed=new Promise(resolve=>{unlock=resolve});
  held={owner,unlock};
  guard(fn);
  if(!d.active?.manualPlanId||profiles.current!==owner)releaseReader();
  return untilClosed;
 }).catch(()=>alert(messages.lock));
}
function restoreReader(){
 if(d.active?.manualPlanId&&!held)ownReader(profiles.current,()=>{},true);
}
window.addEventListener('pagehide',releaseReader);
window.addEventListener('pageshow',restoreReader);
messages.reader='Cette séance est ouverte dans un autre onglet. Ferme-le puis recharge cette page pour reprendre.';
function installCalendarStyles(){
 if(document.getElementById('manual-calendar-style'))return;
 const style=document.createElement('style');style.id='manual-calendar-style';
 style.textContent=`
 #creations {box-sizing:border-box;overflow-wrap:anywhere;overscroll-behavior:contain}
 #creations :is(label,section,fieldset,textarea,input,select,button,progress,.doses){min-width:0;max-width:100%;box-sizing:border-box}
 dialog#creations button {white-space:normal;margin-inline:0;width:100%}
 #creations textarea{padding:10px;width:100%;font:inherit;min-height:4rem}
 #creations .doses {grid-template-columns:repeat(2,minmax(0,1fr));align-items:end}
 #creations #weeks fieldset{margin:12px 0;padding:10px;border:1px solid #87a89b66;border-radius:16px}
 #creations #weeks legend{padding:0 6px;font-weight:600}
 #creations [role=alert]{border-inline-start:3px solid #cf9247;padding-inline-start:8px}
 #creations .collection{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;align-items:center}
 #creations .collection label{display:flex;align-items:center;gap:6px;margin:6px 0}
 #creations .collection input[type=checkbox]{margin:0;min-height:0}
 #creations .collection select{width:100%}
 #creations [data-creation]{padding:14px;border:1px solid #87a89b66;border-radius:16px;margin-block:12px}
 #creations details{padding-block:10px}
 #creations summary{cursor:pointer;font-weight:600}
 #creations ol{padding-inline-start:20px}
 #creations [data-creation][hidden]{display:none}
 #creations [data-week] h3{margin-top:0}
 #creations #weeks select{min-width:0;width:100%}
 #creations #weeks [data-op=slot-new],#creations #weeks [data-op=slot-edit]{font-size:.92em}
 @media (orientation:landscape) and (min-width:680px){
  #creations:has(#weeks){width:min(94vw,870px)}
  #creations #weeks{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;align-items:start}
 }
 `;
 document.head.append(style);
}
function open(){guard(()=>{
 installCalendarStyles();
 const owner=profiles.current;
 check(owner);
 const cat=catalogue();let db=library(owner,d);
 let registry=db.read(),draft,id,venue,pending,received=false,fileRequest=0;
 const defaults={libraryQuery:'',libraryType:'',libraryPlace:'',librarySort:'',onlyFavorites:false,onlyReceived:false};
 const filters={...defaults};
 let scroll=0;
 const box=document.createElement('dialog');
 box.id='creations';
 document.body.append(box);
 const marker=crypto.randomUUID();
 const back=()=>{
  if(!box.open)return;
  if(box.querySelector('#libraryQuery'))return box.close();
  history.pushState({creations:marker},'');
  returnEditor();
 };
 function returnEditor(){
  if(editing?.slot)return drawPlan(editing.scroll);
  list();
 }
 box.oncancel=e=>{
  if(!box.querySelector('#libraryQuery')){e.preventDefault();returnEditor()}
 };
 box.onclose=()=>{
  window.removeEventListener('popstate',back);
  box.remove();
  if(history.state?.creations===marker)history.back();
 };
 // A slot owns a private draft. Saving one editor never edits its source model.
 let planner=null,editing=null;
 const uid=()=>crypto.randomUUID();
 const venues=()=>[...new Set([strideHome,...Object.keys(gyms).filter(k=>!gyms[k].archived)])];
 const places=place=>[...new Set([place,...venues()])].filter(Boolean).map(k=>
  '<option '+(place===k?'selected ':'')+'value="'+esc(k)+'">'+esc(k)+'</option>').join('');
 const newSlot=(m=registry.models[0],day=0)=>({model:m?structuredClone(m):null,place:m?.venueRef||d.gym||strideHome,day,minutes:30});
 const newWeek=()=>({phase:'Base',slots:[newSlot()]});
 function planEditor(plan,source,incoming=false){
  const calendar=plan?.schedule;
  const count=plan?.weeks.flat().length||0;
  const next=plan&&!incoming&&nextSlot(plan);
  const completed=plan&&!incoming?(next?next.slot+Number(!!latestAttempt(plan,next)):count):0;
  let position=0;
  planner={source:incoming?null:plan,received:incoming,completed,name:plan?.name||'',goal:calendar?.goal||'',start:calendar?.start||localDay(Date.now()),
   weeks:plan?plan.weeks.map((week,w)=>({
    phase:calendar?.weeks[w].phase||'Base',
    slots:week.map((key,i)=>({...newSlot(plan.registry.models.find(m=>m.id===key),i),
      day:calendar?.weeks[w].slots[i].day??i,minutes:calendar?.weeks[w].slots[i].minutes??30,
      locked:position<completed,finished:position++<(next?.slot??count)}))
   })):[{phase:'Base',slots:[newSlot(source)]}]};
  drawPlan();
 }
 function phasePanel(weeks){
  const first=weeks.findIndex(w=>!w.slots.some(s=>s.locked));
  if(first<0)return '';
  const ranges=[];
  weeks.forEach((week,i)=>{
   const last=ranges.at(-1);
   if(last?.name===week.phase)last.to=i+1;
   else ranges.push({name:week.phase,from:i+1,to:i+1});
  });
  return '<details id="phasePanel"><summary>Phases · '+ranges.length+'</summary>'+
   ranges.map(r=>'<p>S'+r.from+(r.from===r.to?'':' à S'+r.to)+' · '+esc(r.name)+'</p>').join('')+
   '<label>Nom de la phase<input id="phaseName" maxlength="60" placeholder="Ex. Endurance"></label>'+
   '<div class="doses">'+['Du début de S','À la fin de S'].map((label,i)=>
    '<label>'+label+'<input type="number" id="phase'+i+'" min="'+(first+1)+'" max="'+weeks.length+'" value="'+(i?weeks.length:first+1)+'"></label>').join('')+
   '</div><button data-op="apply-phase">Appliquer aux semaines</button></details>';
 }
 function applyPhase(weeks){
  const name=box.querySelector('#phaseName').value.trim(),from=box.querySelector('#phase0').valueAsNumber,to=box.querySelector('#phase1').valueAsNumber;
  if(!name||!integer(from,1,weeks.length)||!integer(to,from,weeks.length))fail('calendar');
  const range=weeks.slice(from-1,to);
  if(range.some(w=>w.slots.some(s=>s.locked)))fail('protected');
  for(const w of range)w.phase=name;
  drawPlan(box.scrollTop);
  box.querySelector('#phasePanel').open=true;
 }
 function drawPlan(focus=0){
  editing=null;draft=null;
  const p=planner;
  box.innerHTML='<h2>'+(p.source?'Modifier la suite':'Mon programme')+'</h2>'+
   (p.completed?'<p>'+p.completed+' étape(s) entamée(s) · calendrier verrouillé</p>':'')+
   '<label>Nom<input id="planName" maxlength="80" value="'+esc(p.name)+'"></label>'+
   '<label>Objectifs<textarea id="planGoal" maxlength="240" rows="2" placeholder="Ce que tu veux travailler">'+esc(p.goal)+'</textarea></label>'+
   '<div class="doses"><label>Début<input type="date" id="planStart" '+(p.completed?'disabled':'')+' value="'+esc(p.start)+'"></label>'+
   '<label>Durée (semaines)<input type="number" id="weekCount" min="1" max="52" value="'+p.weeks.length+'"></label></div>'+
   '<button data-op="resize">Appliquer la durée</button><p>Une phase regroupe les semaines consécutives portant le même nom. Les dates sont indicatives.</p>'+
   phasePanel(p.weeks)+'<div id="weeks">'+p.weeks.map((week,w)=>{
    const frozen=week.slots.some(s=>s.locked);
    return '<section data-week="'+w+'"><h3>Semaine '+(w+1)+'</h3>'+
     '<label>Phase<input data-plan="phase" maxlength="60" value="'+esc(week.phase)+'" '+(frozen?'disabled':'')+'></label>'+
     week.slots.map((s,i)=>slotMarkup(s,w,i)).join('')+
     (week.slots.length<7&&!week.slots.every(s=>s.locked)?'<button data-op="slot">Ajouter une séance</button>':'')+
     '<button data-op="repeat">Dupliquer en fin de programme</button>'+
     (!frozen&&p.weeks.length>1?'<button data-op="drop-week">Retirer la semaine</button>':'')+'</section>';
   }).join('')+'</div><button data-op="week">Ajouter une semaine</button>'+
   '<button class="primary" data-op="save-plan">Enregistrer le programme</button><button data-op="back">Retour sans enregistrer</button>';
  box.scrollTop=focus;
 }
 function slotMarkup(s,w,i){
  const m=s.model,date=day=>validDate(planner.start)?dateAt(planner.start,w*7+day):'Jour '+(day+1);
  if(s.locked)return '<p>'+(s.finished?'✓ ':'Interrompue · ')+date(s.day)+' · '+esc(m.draft.title)+' · '+esc(s.place)+' · '+s.minutes+' min</p>';
  const sameSnapshot=x=>x.id===m?.id&&x.venueRef===m.venueRef&&JSON.stringify(m.draft)===JSON.stringify(x.draft);
  const items=registry.models.map((x,j)=>'<option value="'+j+'" '+(sameSnapshot(x)?'selected':'')+'>'+esc(x.draft.title)+' · '+esc(x.venueRef)+' · nº '+(j+1)+'</option>').join('');
  const privateSlot=!registry.models.some(sameSnapshot);
  const problem=m&&atVenue(s.place,()=>m.draft.exercises.some(x=>!compatible(x)));
  return '<fieldset data-slot="'+i+'" style="min-width:0"><legend>Séance '+(i+1)+'</legend>'+
   '<label>Mes créations<select data-plan="model">'+(privateSlot?'<option value="">'+esc(m?.draft.title||'Nouvelle séance')+'</option>':'')+items+'</select></label>'+
   '<div class="doses"><label>Jour<select data-plan="day">'+Array.from({length:7},(_,j)=>'<option value="'+j+'" '+(s.day===j?'selected':'')+'>'+date(j)+'</option>').join('')+'</select></label>'+
   '<label>Minutes<input type="number" min="1" max="1440" data-plan="minutes" value="'+s.minutes+'"></label></div>'+
   '<label>Lieu<select data-plan="place">'+places(s.place)+'</select></label>'+
   (problem?'<p role="alert">Matériel incompatible · ouvre la séance pour choisir une alternative.</p>':'')+
   (m?'<button data-op="slot-edit">Modifier la séance</button>':'')+
   '<button data-op="slot-new">Créer ici</button>'+
   (planner.weeks[w].slots.length>1?'<button data-op="drop-slot">Retirer cette séance</button>':'')+'</fieldset>';
 }
 function scheduleInput(t){
  if(t.id==='planName')planner.name=t.value;
  if(t.id==='planGoal')planner.goal=t.value;
  if(t.id==='planStart')planner.start=t.value;
  if(!t.dataset.plan)return;
  const week=planner.weeks[Number(t.closest('[data-week]').dataset.week)];
  if(t.dataset.plan==='phase'){week.phase=t.value;return}
  const slot=week.slots[Number(t.closest('[data-slot]').dataset.slot)];
  if(slot.locked)return;
  if(t.dataset.plan==='minutes')slot.minutes=t.valueAsNumber;
  if(t.dataset.plan==='day')slot.day=Number(t.value);
  if(t.dataset.plan==='place')slot.place=t.value;
  if(t.dataset.plan==='model'&&t.value!==''){
   const model=registry.models[Number(t.value)];
   slot.model=structuredClone(model);slot.place=model.venueRef;
   const stored=planner.source?.registry.models.find(x=>x.id===model.id);
   if(stored&&JSON.stringify(stored)!==JSON.stringify(model))slot.model.id=uid();
  }
 }
 function editSlot(slot,create){
  if(slot.locked)fail('protected');
  editing={slot,scroll:box.scrollTop};venue=slot.place;id=uid();
  draft=create?{version:1,title:'',venueId:'current',exercises:[]}:structuredClone(slot.model.draft);
  edit();box.scrollTop=0;
 }
 function scheduleAction(op,t){
  const w=Number(t.closest('[data-week]')?.dataset.week),week=planner.weeks[w];
  const i=Number(t.closest('[data-slot]')?.dataset.slot);
  const weeks=planner.weeks,scroll=box.scrollTop;
  if(op==='apply-phase')return applyPhase(weeks);
  if(op==='slot-new'||op==='slot-edit')return editSlot(week.slots[i],op==='slot-new');
  if(op==='save-plan')return savePlan();
  if(op==='week'||op==='repeat'){
   if(weeks.length>=52)fail('calendar');
   const copy=op==='repeat'?structuredClone(week):newWeek();
   for(const s of copy.slots)s.locked=false;
   weeks.push(copy);
  }
  if(op==='resize'){
   const n=box.querySelector('#weekCount').valueAsNumber;
   if(!integer(n,1,52))fail('calendar');
   if(weeks.slice(n).some(x=>x.slots.some(s=>s.locked)))fail('protected');
   if(n<weeks.length&&!confirm('Retirer les semaines à partir de la semaine '+(n+1)+' du brouillon ?'))return;
   while(weeks.length<n)weeks.push(newWeek());
   weeks.length=n;
  }
  if(op==='slot'&&week.slots.length<7&&!week.slots.every(s=>s.locked))week.slots.push(newSlot(registry.models[0],Math.min(6,week.slots.at(-1).day+1)));
  if(op==='drop-slot'&&!week.slots[i].locked&&week.slots.length>1)week.slots.splice(i,1);
  if(op==='drop-week'&&!week.slots.some(s=>s.locked)&&weeks.length>1)weeks.splice(w,1);
  drawPlan(scroll);
  if(op==='repeat'||op==='week')box.querySelector('#weeks section:last-child').scrollIntoView();
 }
 function savePlan(){
  if(JSON.stringify(db.read())!==JSON.stringify(registry))fail('conflict');
  const p=planner,prior=p.source,models=new Map(),version=prior?planVersion(prior)+1:1;
  if(!p.name.trim())fail('invalid');
  if(box.querySelector('#weekCount').valueAsNumber!==p.weeks.length)fail('resize');
  const schedule={start:p.start,goal:p.goal.trim(),weeks:[]};
  const weeks=p.weeks.map((week,w)=>{
   schedule.weeks.push({phase:week.phase.trim(),slots:week.slots.map(({day,minutes})=>({day,minutes}))});
   return week.slots.map((slot,i)=>{
    if(!slot.model)fail('empty');
    const m=structuredClone(slot.model);
    // A reference selected before its library source changed is still private.
    if(!slot.locked&&models.has(m.id)&&JSON.stringify(models.get(m.id))!==JSON.stringify(m))m.id=uid();
    if(slot.locked){
     if(prior.weeks[w][i]!==m.id)fail('protected');
    }else{
     if(m.venueRef!==slot.place){m.venueRef=slot.place;m.id=uid()}
     try{inspectAt(owner,m)}catch(e){
      box.querySelector('[data-week="'+w+'"] [data-slot="'+i+'"]')?.scrollIntoView();
      throw e;
     }
    }
    models.set(m.id,m);
    return m.id;
   });
  });
  const updated={...(prior?.received||p.received)?{received:true}:{},id:prior?.id||uid(),version,name:p.name.trim(),weeks,schedule,
   registry:{version:1,owner,revision:version,models:[...models.values()]}};
  const plans=structuredClone(d.manualPlans||[]);
  if(prior){
   // Completed positions are the journal's immutable prefix. A past week
   // cannot acquire another slot and shift a later completed occurrence.
   const locked=prior.weeks.flat().slice(0,p.completed),nextOrder=weeks.flat();
   if(locked.some((key,i)=>key!==nextOrder[i])||
      (prior.schedule&&p.completed&&p.start!==prior.schedule.start))fail('protected');
   const index=plans.findIndex(x=>x.id===prior.id);
   if(index<0||JSON.stringify(plans[index])!==JSON.stringify(prior))fail('conflict');
   // Archive the prior definition once. Journal entries always own their logs.
   const {versions=[],...snapshot}=plans[index];
   updated.versions=[...versions,snapshot];
   plans[index]=updated;
  }else plans.push(updated);
  validatePlans(plans,owner);
  persist({...d,manualPlans:plans});db=library(owner,d);list(!prior);
 }
 function temporary(plan){
  const step=nextSlot(plan);
  if(!step)fail('conflict');
  editing={plan,step};venue=d.gym;id=step.model.id;draft=structuredClone(step.model.draft);
  edit();box.scrollTop=0;
 }
 function submitSlot(){
  const m={id,venueRef:venue,draft:validateDraft(draft,cat,()=>true)};
  const {slot,scroll,plan,step}=editing;
  const admitted=inspectAt(owner,m,plan?planVersion(plan):1);
  if(slot){slot.model=m;slot.place=venue;return drawPlan(scroll)}
  if(!confirm('Lancer cette adaptation à '+venue+' uniquement pour cette séance ? Le programme restera inchangé.'))return;
  start(admitted,{...planContext(plan,step),manualTemporary:true,manualPlannedVenue:step.model.venueRef,manualOriginalGym:d.gym});
 }
 function alternatives(x,i){
  const k=x.exercise;
  if(compatible(x))return '';
  const choices=Object.keys(cat).filter(key=>key!==k&&cat[key].mode===x.mode&&eligible(key));
  const similar=choices.filter(key=>E[k]&&(strideEquivalentFormat(k,key)||strideRouteMuscle(k)===strideRouteMuscle(key)));
  const matches=similar.length?similar:choices;
  return '<p role="alert">'+(E[k]&&eligible(k)?messages.load:'Matériel indisponible à '+esc(venue))+'</p>'+
   (matches.length?'<label>'+(similar.length?'Alternatives proches':'Autres mouvements disponibles, objectif à vérifier')+
    '<select data-replace="'+i+'">'+matches.map(key=>'<option value="'+esc(key)+'">'+esc(cat[key].title)+'</option>').join('')+
    '</select></label><button type="button" data-op="replace">Choisir ce mouvement</button>':'');
 }
 function replaceRow(i){
  const x=draft.exercises[i],key=box.querySelector('[data-replace="'+i+'"]').value;
  if(!cat[key]||!atVenue(venue,()=>eligible(key))||cat[key].mode!==x.mode)fail('unavailable');
  if(!confirm('Remplacer par '+cat[key].title+' ? Vérifie les séries et la charge remise à zéro.'))return;
  x.exercise=key;x.occurrence=uid();
  if(x.mode==='reps')for(const s of x.series)s.kg=0;
  edit();
 }
 function start(model,context){
  const run=()=>{
   if(!box.open)return;
   launch(owner,model,context);
   box.close();document.getElementById('goaldialog')?.remove();show('train');
  };
  if(context?.manualPlanId)return ownReader(owner,run);
  run();
 }
 function protectedPlan(plan){
  return d.active?.manualPlanId===plan.id||d.history.some(h=>h.manualPlanId===plan.id);
 }
 function structure(m,preview=false){
  const draft=m.draft;
  return '<details><summary>Structure · '+(draft.rounds??1)+' tour(s)</summary><ol>'+
   draft.exercises.map(x=>{
    const dose=s=>(x.mode==='timed'?s.seconds+' s':s.reps+' rép.'+(!preview&&s.kg!=null?' à '+s.kg+' kg':''))+' · repos '+s.rest+' s';
    const sets=x.series.map(dose);
    return '<li><b>'+esc(cat[x.exercise]?.title||x.exercise)+'</b><br>'+
     (new Set(sets).size===1?sets.length+' × '+sets[0]:sets.join('<br>'))+
     '<br>Après le mouvement · '+x.restAfter+' s</li>';
   }).join('')+'</ol></details>';
 }
 function actions(item,i,type){
  const favorite=d.manualFavorites?.includes(item.id);
  const target=' data-type="'+type+'" data-i="'+i+'"';
  return '<div class="collection"><button data-op="favorite"'+target+' aria-pressed="'+!!favorite+'">'+
   (favorite?'★ Retirer des favoris':'☆ Favori')+'</button>'+
   '<button data-op="duplicate"'+target+'>Dupliquer</button></div>'+
   '<button data-op="copy"'+target+'>Exporter une copie sans charges</button>'+
   (type==='program'&&protectedPlan(item)?'<small>Programme démarré · suppression verrouillée</small>':
    '<button data-op="erase"'+target+'>Supprimer</button>');
 }
 function erase(type,i){
  const program=type==='program',item=program?d.manualPlans[i]:registry.models[i];
  if(program&&protectedPlan(item))fail('protected');
  if(!confirm('Supprimer « '+(program?item.name:item.draft.title)+' » de Mes créations ? Les autres programmes et le Journal seront conservés.'))return;
  check(owner);
  if(JSON.stringify(db.read())!==JSON.stringify(registry))fail('conflict');
  const next={...d,manualFavorites:(d.manualFavorites||[]).filter(k=>k!==item.id)};
  if(program)next.manualPlans=d.manualPlans.filter(p=>p.id!==item.id);
  else{
   // Use the portable registry as authority so removal and unfavorite commit together.
   const value={...registry,revision:registry.revision+1,models:registry.models.filter(m=>m.id!==item.id)};
   next.manualLibrary=db.decode(JSON.stringify(value));
  }
  const migrate=!program&&!d.manualLibrary;
  persist(next);
  // Only retire the superseded sidecar after the full profile commit succeeds.
  if(migrate){
   try{localStorage.removeItem(db.key)}
   catch{alert('Suppression enregistrée. Une ancienne copie locale reste dans le stockage du navigateur.')}
  }
  db=library(owner,d);registry=db.read();list();
 }
 function duplicatePlan(plan){
  const copy=structuredClone(plan),keys=new Map();
  copy.id=uid();delete copy.versions;delete copy.received;
  copy.version=1;copy.registry.revision=1;copy.name=('Copie · '+plan.name).slice(0,80);
  for(const m of copy.registry.models){
   keys.set(m.id,uid());m.id=keys.get(m.id);
   for(const x of m.draft.exercises)x.occurrence=uid();
  }
  copy.weeks=copy.weeks.map(week=>week.map(k=>keys.get(k)));
  const plans=[...structuredClone(d.manualPlans||[]),copy];
  validatePlans(plans,owner);persist({...d,manualPlans:plans});db=library(owner,d);list(true);
 }
 // Search only business fields. Positions remain the source indices after sorting.
 let entries=[];
 function indexEntry(item,i,program){
  const models=program?item.registry.models:[item],name=program?item.name:item.draft.title;
  const places=models.map(m=>m.venueRef===strideHome?'home':'gym');
  const text=norm([name,item.schedule?.goal,...(item.schedule?.weeks||[]).map(w=>w.phase),
   ...models.flatMap(m=>[m.draft.title,m.venueRef,...m.draft.exercises.map(x=>cat[x.exercise]?.title||x.exercise)])].join(' '));
  return {item,i,name,places,text,type:program?'program':'session'};
 }
 function filterList(){
  const {libraryQuery,libraryType,libraryPlace,librarySort,onlyFavorites,onlyReceived}=filters;
  const words=norm(libraryQuery).split(/\s+/);
  const result=entries.filter(({item,type,places,text})=>
   (!libraryType||type===libraryType)&&(!libraryPlace||places.includes(libraryPlace))&&
   (!onlyReceived||item.received)&&(!onlyFavorites||d.manualFavorites?.includes(item.id))&&words.every(w=>text.includes(w)));
  const collator=new Intl.Collator('fr',{numeric:true,sensitivity:'base'});
  if(librarySort)result.sort((a,b)=>collator.compare(a.name,b.name)*(librarySort==='az'?1:-1));
  box.querySelector('#results').innerHTML=result.map(({item:m,i,type})=>{
   const label=(m.received?'Copie reçue · fichier local · ':'')+(type==='session'?'Séance':'Programme')+' nº '+(i+1);
   if(type==='program')return planCard(m,i,actions,structure,label);
   return '<section data-creation="'+m.id+'"><small>'+label+'</small><h3>'+esc(m.draft.title)+'</h3><p>'+esc(m.venueRef)+' · '+m.draft.exercises.length+' exercice(s)</p>'+
    structure(m)+'<div class="collection"><button data-op="edit" data-i="'+i+'">Modifier</button><button data-op="start" data-i="'+i+'">Lancer</button></div><button data-op="reuse" data-i="'+i+'">Créer un programme avec cette séance</button>'+actions(m,i,type)+'</section>';
  }).join('');
  box.querySelector('#emptyLibrary').textContent=!entries.length?'Bibliothèque vide. Crée une séance ou importe une copie.':
    result.length?result.length+' sur '+entries.length+' créations':'Aucun résultat. Essaie un autre filtre.';
  box.querySelector('[data-op=clear]').hidden=!Object.values(filters).some(Boolean);
 }
 function list(reset=false){
  draft=null;planner=null;editing=null;pending=null;received=false;
  if(reset){Object.assign(filters,defaults);scroll=0}
  entries=[...(d.manualPlans||[]).map((m,i)=>indexEntry(m,i,true)),...registry.models.map((m,i)=>indexEntry(m,i,false))];
  box.innerHTML='<h2>Mes créations</h2><p>'+esc(d.gym)+' · Sur cet appareil</p><div class="collection"><button class="primary" data-op="new">Créer une séance</button>'+
   '<button data-op="plan">Créer un programme</button></div>'+
   '<input hidden type="file" id="copyFile" accept=".json,application/json"><button data-op="import">Importer une copie</button>'+
   '<input type="search" id="libraryQuery" aria-label="Recherche" placeholder="Titre, exercice, lieu, phase…">'+
   '<div class="collection"><select id="libraryType" aria-label="Type"><option value="">Tous les types</option><option value="session">Mes séances</option><option value="program">Mes programmes</option></select>'+
   '<select id="libraryPlace" aria-label="Lieu"><option value="">Tous les lieux</option><option value="home">Maison</option><option value="gym">Salle</option></select>'+
   '<label><input type="checkbox" id="onlyFavorites" style="width:auto"> Mes favoris</label>'+
   '<label><input type="checkbox" id="onlyReceived" style="width:auto"> Copies reçues</label>'+
   '<select id="librarySort" aria-label="Tri"><option value="">Par type</option><option value="az">Titre A → Z</option><option value="za">Titre Z → A</option></select>'+
   '<button data-op="clear">Réinitialiser les filtres</button></div><p role="status" id="emptyLibrary"></p><div id="results"></div>'+
   '<details><summary>Sauvegarde privée</summary><p>Profil complet avec charges, santé et Journal. Garde ce fichier privé. Les verrous sont à recréer. La restauration ajoute des profils distincts.</p>'+
   '<button data-op="private-save">Sauvegarder mon profil</button><input hidden type="file" id="privateFile" accept=".json,application/json">'+
   '<button data-op="private-load">Restaurer dans un nouveau profil</button></details><button data-op="close">Retour aux objectifs</button>';
  for(const [key,value] of Object.entries(filters))box.querySelector('#'+key)[typeof value==='boolean'?'checked':'value']=value;
  filterList();box.scrollTop=scroll;
 }
 async function restorePrivate(input){
  const request=++fileRequest;
  const file=input.files?.[0];input.value='';
  if(!file)return;
  let payload;
  try{
   const x=JSON.parse(await file.text());
   if(x.kind===strideAllBackupKind)payload=x;
   else if(strideBackupKindAllowed(x.kind))payload={version:1,items:[{name:'Copie locale · '+(x.data?.name||'Profil').slice(0,60),data:x.data}]};
   else throw Error();
  }catch{if(request===fileRequest&&input.isConnected)alert('Sauvegarde incompatible. Aucun profil ajouté.');return}
  if(request!==fileRequest||!input.isConnected)return;
  writeLocked(box,owner,async()=>{
   try{
    if(request!==fileRequest||!input.isConnected)return;
    if(JSON.stringify(db.read())!==JSON.stringify(registry))return alert(messages.conflict);
    const before=profiles;
    await strideRestoreAll(payload);
    if(before!==profiles){box.close();alert('Restauration terminée. Choisis le profil ajouté.')}
   }catch(e){alert(e.name==='QuotaExceededError'?messages.quota:'Sauvegarde incompatible. Aucun profil ajouté.')}
  });
 }
 function options(){
  box.querySelector('[aria-label=Catalogue]').innerHTML=atVenue(venue,()=>findExercises(cat,k=>eligible(k)?'confirmed':'absent',{text:box.querySelector('#lookup').value}))
   .map(x=>'<option value="'+esc(x.key)+'">'+esc(x.title)+'</option>').join('');
 }
 function edit(){return atVenue(venue,renderEditor)}
 function renderEditor(){
  box.innerHTML='<h2>Ma séance · '+esc(venue)+'</h2>'+
   (received?'<p>Copie reçue sans charges. Vérifie tes valeurs. Enregistrer ajoute une séance indépendante, même si le nom existe déjà.</p>':'')+
   (editing?.plan?'<p>Adaptation ponctuelle · le modèle sera conservé.</p><label>Lieu de cette séance<select id="oncePlace">'+places(venue)+'</select></label>':'')+
   '<form><label>Nom<input required maxlength="80" id="manualName" value="'+esc(draft.title)+'"></label>'+
   '<label>Tours du circuit<input id="rounds" type="number" min="1" max="20" required value="'+(draft.rounds??1)+'"></label>'+
   '<p>Chaque tour reprend la liste dans l’ordre. Repos en secondes, 0 pour enchaîner.</p>'+
   draft.exercises.map((x,i)=>{
    const s=x.series[0],field=(label,key,value,min,max,step=1)=>'<label>'+label+'<input type="number" required data-key="'+key+'" min="'+min+'" max="'+max+'" step="'+step+'" value="'+esc(value)+'"></label>';
    return '<section data-i="'+i+'"><b>'+(i+1)+'. '+esc(cat[x.exercise]?.title||x.exercise)+'</b>'+alternatives(x,i)+
     '<div class="doses">'+field('Séries','count',x.series.length,1,10)+(x.mode==='timed'?field('Secondes','seconds',s.seconds,1,1800):
     field('Répétitions','reps',s.reps,1,50)+field('Charge (kg)','kg',s.kg,0,400,.5)+(strideHomeLoadOptions(x.exercise).length?'<small>Charges disponibles (kg) · '+esc(strideHomeLoadOptions(x.exercise).join(', '))+'</small>':''))+field('Entre séries (s)','rest',s.rest,0,MAX_REST)+field('Après (s)','restAfter',x.restAfter,0,MAX_REST)+'</div>'+
     (i?'<button type="button" data-op="up">Monter</button>':'')+'<button type="button" data-op="remove">Retirer</button></section>';
   }).join('')+'<input id="lookup" type="search" placeholder="Rechercher un exercice"><select aria-label="Catalogue"></select>'+
   '<button type="button" data-op="add">Ajouter</button><button type="submit" class="primary">'+(editing?.plan?'Confirmer et lancer':editing?'Valider dans le programme':'Enregistrer')+'</button></form><button data-op="back">Retour sans enregistrer</button>';
  options();
 }
 // A session remains a draft until the recipient chooses to save it.
 // A program is imported only after preview and local load selection.
 box.onchange=async e=>{
  const t=e.target;
  if(t.id==='oncePlace'){venue=t.value;return edit()}
  if(planner&&!editing&&(['model','place'].includes(t.dataset.plan)||t.id==='planStart')){
   scheduleInput(t);return drawPlan(box.scrollTop);
  }
  if(t.id==='privateFile')return restorePrivate(t);
  if(e.target.id!=='copyFile')return;
  const request=++fileRequest,file=e.target.files?.[0];
  e.target.value='';
  if(!file)return;
  let payload;
  try{
   if(file.size>4194304)throw Error();
   payload=JSON.parse(await file.text());
  }catch{if(request===fileRequest&&e.target.isConnected)alert(messages.copy);return}
  guard(()=>{
   if(request!==fileRequest||!box.open||!e.target.isConnected)return;
   check(owner);
   const inbound=parseCopy(payload);
   // Resolve foreign venues only in a local draft. Never change profile settings.
   const rooms=venues().filter(v=>v!==strideHome);
   if(payload.sessions.some(s=>s.place==='gym')&&(!rooms.includes(d.gym)||rooms.length>1)){
    if(!rooms.length)fail('gym');
    box.innerHTML='<h2>Salle de la copie</h2><p>Le lieu actif reste inchangé. Tu pourras adapter chaque étape du programme.</p>'+
     '<label>Salle locale<select id="copyGym">'+rooms.map(v=>'<option '+(v===d.gym?'selected ':'')+'value="'+esc(v)+'">'+esc(v)+'</option>').join('')+
     '</select></label><button data-op="bind-room">Vérifier la copie</button><button data-op="back">Retour sans enregistrer</button>';
    pending={payload,inbound};
    return;
   }
   previewCopy(inbound);
  });
 };
 function previewCopy(inbound){
   if(!inbound.weeks.length){
    const model=inbound.sessions[0];
    received=true;id=model.id;draft=model.draft;venue=model.venueRef;
    return edit();
   }
   pending=inbound;
   box.innerHTML='<h2>Programme reçu</h2><p>'+pending.weeks.length+' semaine(s) · Copie sans charges. Renseigne tes valeurs locales.</p>'+
    '<p>Cette copie sera ajoutée sans remplacer tes programmes. Un même numéro conserve les mêmes réglages à chaque passage.</p>'+
    '<ol id="copyWeeks">'+pending.weeks.map(week=>'<li>'+week.map(key=>esc(pending.sessions.find(m=>m.id===key).draft.title)).join(' → ')+'</li>').join('')+'</ol>'+
    '<label>Nom<input id="copyName" value="Programme reçu" maxlength="80"></label>'+
    pending.sessions.map((m,i)=>'<section><h3>'+esc(m.draft.title)+' · '+esc(m.venueRef)+'</h3>'+structure(m,true)+
     (atVenue(m.venueRef,()=>m.draft.exercises.some(x=>!eligible(x.exercise)))?'<p role="alert">Matériel incompatible. Adapte les séances avant de sauvegarder.</p>':'')+
     m.draft.exercises.map((x,j)=>'<p>'+esc(cat[x.exercise].title)+' · '+x.series.length+' × '+(x.series[0].seconds?x.series[0].seconds+' s':x.series[0].reps)+'</p>'+
      (x.mode==='reps'?'<label>Charge (kg)<input type="number" id="load-'+i+'-'+j+'" value="0" min="0" max="400" step="0.5" required></label>':'')).join('')+'</section>').join('')+
    '<button data-op="adapt-copy">Adapter le calendrier et les séances</button><button data-op="accept-copy" class="primary">Enregistrer la copie</button><button data-op="back">Retour sans enregistrer</button>';
 }
 function acceptCopy(adapt){
  if(JSON.stringify(db.read())!==JSON.stringify(registry))fail('conflict');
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
   if(!adapt)inspectAt(owner,m);
  }
  const plan={name,received:true,id:crypto.randomUUID(),weeks:pending.weeks,registry:copy};
  if(adapt)return planEditor(plan,null,true);
  const plans=[...structuredClone(d.manualPlans||[]),plan];
  validatePlans(plans,owner);persist({...d,manualPlans:plans});db=library(owner,d);list(true);
 }
 box.oninput=e=>{
  const t=e.target;
  if(planner&&!editing)return scheduleInput(t);
  if(Object.hasOwn(filters,t.id)){
   filters[t.id]=t.type==='checkbox'?t.checked:t.value;
   return filterList();
  }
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
  writeLocked(box,owner,()=>{
   if(editing)return submitSlot();
   if(!received&&venue!==d.gym)fail('venue');
   inspectAt(owner,{id,draft,venueRef:venue});
   const created=!registry.models.some(m=>m.id===id);
   registry=db.save({id,venueRef:venue,draft,received,expectedRevision:registry.revision});
   list(created);
  });
 };
 box.onclick=e=>{
  const t=e.target.closest('[data-op]');
  if(!t||!box.contains(t)||e.detail>1||box.dataset.pending)return;
  const run=()=>{if(box.contains(t))action(t)};
  if(box.querySelector('#libraryQuery'))scroll=box.scrollTop;
  if(['erase','save-plan','continue','start','favorite','accept-copy','duplicate'].includes(t.dataset.op))return writeLocked(box,owner,run);
  guard(run);
 };
 function action(t){
  const op=t.dataset.op,i=Number(t.closest('[data-i]')?.dataset.i),m=registry.models[i];
  if(op==='close')return box.close();
  if(op==='back')return returnEditor();
  if(op==='clear')return list(true);
  check(owner);
  if(box.querySelector('#libraryQuery')&&JSON.stringify(db.read())!==JSON.stringify(registry))fail('conflict');
  if(op==='erase')return erase(t.dataset.type,i);
  if(op==='private-save'){
   // The existing collection envelope can be restored directly at first launch.
   const {name,avatar}=profiles.items[owner];
   const item={id:owner,name,avatar,data:snapshot(owner,d)};
   return strideDownloadBackup({kind:strideAllBackupKind,version:1,items:[item]},'bibliotheque-privee');
  }
  if(op==='private-load')return box.querySelector('#privateFile').click();
  if(op==='import')return box.querySelector('#copyFile').click();
  if(op==='copy')return exportCopy(t.dataset.type==='program'?d.manualPlans[i]:m,t.dataset.type);
  if(op==='bind-room'){
   const room=box.querySelector('#copyGym').value;
   if(!venues().includes(room)||room===strideHome)fail('gym');
   const {payload,inbound}=pending;
   payload.sessions.forEach((s,i)=>{if(s.place==='gym')inbound.sessions[i].venueRef=room});
   pending=null;
   return previewCopy(inbound);
  }
  if(op==='accept-copy'||op==='adapt-copy')return acceptCopy(op==='adapt-copy');
  if(op==='favorite'||op==='duplicate'){
   const program=t.dataset.type==='program',item=program?d.manualPlans[i]:m;
   if(op==='favorite'){
    const favorites=new Set(d.manualFavorites||[]);
    if(!favorites.delete(item.id))favorites.add(item.id);
    persist({...d,manualFavorites:[...favorites]});db=library(owner,d);
    return list();
   }
   if(program)return duplicatePlan(item);
   venue=d.gym;
   if(item.venueRef!==venue&&!confirm('Créer une copie pour '+venue+' ? Vérifie les mouvements et les charges.'))return;
   id=crypto.randomUUID();draft=structuredClone(item.draft);
   draft.title=('Copie · '+draft.title).slice(0,80);
   for(const x of draft.exercises)x.occurrence=crypto.randomUUID();
   return edit();
  }
  if(op==='reuse')return planEditor(null,m);
  if(op==='plan')return planEditor();
  if(op==='edit-plan')return planEditor(d.manualPlans[i]);
  if(op==='temporary')return temporary(d.manualPlans[i]);
  if(op==='replace')return replaceRow(i);
  if(planner&&!editing)return scheduleAction(op,t);
  if(op==='continue'){
   const plan=d.manualPlans[i],step=nextSlot(plan);
   if(!step)fail('conflict');
   const h=latestAttempt(plan,step);
   if(canContinue(h)){
    const {model,context}=remainder(plan,step,h);
    return start(model,context);
   }
   return start(inspect(plan.registry,step.model.id),planContext(plan,step));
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
    const k=box.querySelector('[aria-label=Catalogue]').value;
    if(!k||!atVenue(venue,()=>eligible(k)))fail('unavailable');
    if(rows.length>=24)fail('invalid');
    const mode=cat[k].mode;
    rows.push({exercise:k,occurrence:crypto.randomUUID(),mode,restAfter:120,
     series:[{rest:120,...mode==='timed'?{seconds:30}:{kg:0,reps:10}}]});
   }
  }
  edit();
 }
 list();box.showModal();
 history.pushState({creations:marker},'');
 window.addEventListener('popstate',back);
})}
function verify(a){
 if(a.manualPlanId&&held?.owner!==profiles.current)fail('reader');
 if(a.manualOwner!==profiles.current)fail('profile');
 if(!Array.isArray(a.plan)||!Number.isInteger(a.i)||a.i<0||a.i>a.plan.length||!Array.isArray(a.logs))fail('invalid');
 if(a.manualSteps&&(!Array.isArray(a.manualSteps)||a.manualSteps.length!==(a.strideBonusBase??a.plan.length)))fail('invalid');
 if((a.manualTemporary?a.manualOriginalGym:a.gym)!==d.gym||a.gym!==strideHome&&(!gyms[a.gym]||gyms[a.gym].archived))fail('venue');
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
function resume(){
 if(d.active?.manualPlanId&&held?.owner!==profiles.current)return ownReader(profiles.current,()=>show('train'));
 show('train');
}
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
 const program=type==='program',used=program&&new Set(item.weeks.flat());
 const models=program?item.registry.models.filter(m=>used.has(m.id)):[item];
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
  !Array.isArray(payload.sessions)||!integer(payload.sessions.length,1,payload.type==='program'?364:1)||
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
 if(program&&new Set(weeks.flat()).size!==sessions.length)fail('copy');
 return {sessions,weeks};
}
messages.copy='Copie incompatible ou données privées détectées. Aucun import.';
messages.gym='Ajoute une salle avant d’importer une copie contenant des exercices en salle.';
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
  if(a.manualPlanId&&held?.owner!==profiles.current)fail('reader');
  const archived={...a,end:a.stoppedAt||Date.now()};
  persist({...d,active:null,history:[...d.history,archived]});
  if(a.manualPlanId)releaseReader();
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
  // Favorites refer to top-level creation IDs. Private program slots may repeat.
  const programs=new Set(data.manualPlans?.map(p=>p.id));
  if(data.manualLibrary.models.some(m=>programs.has(m.id)))fail('invalid');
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
  if(a.manualPlanId){
   const plan=data.manualPlans?.find(p=>p.id===a.manualPlanId);
   if(!plan||!integer(a.manualSlot,0,plan.weeks.flat().length-1)||
      plan.weeks.flat()[a.manualSlot]!==a.manualModelId||
      !integer(a.manualPlanVersion??1,1,planVersion(plan)))fail('invalid');
  }
  a.manualOwner=owner;
 }
}

return {open,journey,previewVenue,fromJourney,resume,options,ready,endRest,independentCopy,advance,finish,timer,journal,snapshot,rebind};
})();
