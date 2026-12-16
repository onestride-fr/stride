// Adapted from blueprint-core, atomic-templates and manual-admission-r240.
const StrideCreations=(()=>{
'use strict';
// Local draft only. A copy becomes an independent blueprint, never live state.
const plain=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const integer=(n,a,b)=>Number.isInteger(n)&&n>=a&&n<=b;
const id=x=>typeof x==='string'&&/^[A-Za-z0-9_-]{1,60}$/.test(x);
function validateDraft(d,catalog,eligible){
 if(!plain(d)||d.version!==1||typeof d.title!=='string'||!d.title.trim()||d.title.length>80||!id(d.venueId)||
    !Array.isArray(d.exercises)||d.exercises.length<1||d.exercises.length>24||typeof eligible!=='function')throw Error('Séance non valide');
 const used=new Set();
 const exercises=d.exercises.map(x=>{
  if(!plain(x)||!id(x.occurrence)||used.has(x.occurrence)||!id(x.exercise)||!Object.hasOwn(catalog,x.exercise)||
     !eligible(x.exercise,d.venueId)||!Array.isArray(x.series)||!integer(x.series.length,1,10)||
     !integer(x.restAfter,0,600))throw Error('Exercice ou occurrence non valide');
  const mode=catalog[x.exercise]?.mode;used.add(x.occurrence);
  if(!['reps','timed'].includes(mode))throw Error('Type de mouvement non pris en charge');
  const series=x.series.map(s=>{
   if(!plain(s)||!integer(s.rest,0,600)||!integer(mode==='reps'?s.reps:s.seconds,1,mode==='reps'?80:1800)||
      (s.kg!=null&&(!Number.isFinite(s.kg)||s.kg<0||s.kg>400)))throw Error('Série non valide');
   return {rest:s.rest,...mode==='reps'?{reps:s.reps}:{seconds:s.seconds},...(s.kg==null?{}:{kg:s.kg})};
  });
  return {occurrence:x.occurrence,exercise:x.exercise,mode,restAfter:x.restAfter,series};
 });
 return {version:1,title:d.title.trim(),venueId:d.venueId,exercises};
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
 return keys(d,['version','title','venueId','exercises'])&&Array.isArray(d.exercises)&&d.exercises.every(x=>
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
 return {key,read,save};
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
 if(!exactKeys(draft,['version','title','venueId','exercises'])||draft.version!==1)return stop('shape_or_version');
 if(!venue||typeof venue.ref!=='string'||!venue.ref.trim()||venue.ref!==venueRef||
    typeof draft.venueId!=='string'||!ID.test(draft.venueId)||venue.id!==draft.venueId||
    venue.selectable!==true)return stop('venue');
 if(typeof draft.title!=='string'||!draft.title.trim()||draft.title.length>80||
    !Array.isArray(draft.exercises)||draft.exercises.length<1||draft.exercises.length>24)return stop('shape');
 if(!catalogue||typeof catalogue!=='object'||typeof eligible!=='function')return stop('catalogue');
 const occurrences=new Set(),seen=new Set(),plan=[],details=Object.create(null),manualRules=Object.create(null);
 for(let i=0;i<draft.exercises.length;i++){
  const x=draft.exercises[i];
  if(!exactKeys(x,['exercise','occurrence','mode','series','restAfter'])||typeof x.occurrence!=='string'||
     !ID.test(x.occurrence)||occurrences.has(x.occurrence)||typeof x.exercise!=='string'||!ID.test(x.exercise))return stop('shape');
  const k=x.exercise;
  if(seen.has(k))return stop('occurrence_ids_required');
  if(!has(catalogue,k))return stop('removed_exercise');
  const native=catalogue[k]?.native;
  if(!['reps','hold','cardio'].includes(native)||x.mode!==(native==='reps'?'reps':'timed'))return stop('exercise_mode');
  try{if(eligible(k,venue.ref)!==true)return stop('unavailable');}catch{return stop('unavailable');}
  const integer=(n,a,b)=>Number.isInteger(n)&&n>=a&&n<=b;
  if(!Array.isArray(x.series)||!integer(x.series.length,1,10)||!integer(x.restAfter,0,600))return stop('dose');
  const durationKey=native==='reps'?'reps':'seconds',s=x.series[0],allowed=(v)=>exactKeys(v,has(v??{},'kg')?['rest',durationKey,'kg']:['rest',durationKey]);
  for(const z of x.series){
   if(!allowed(z)||!integer(z.rest,0,600)||!integer(z[durationKey],1,native==='reps'?50:1800)||
      (has(z,'kg')&&(native!=='reps'||!Number.isFinite(z.kg)||z.kg<0||z.kg>400)))return stop('dose');
   if(z.rest!==s.rest||z[durationKey]!==s[durationKey]||has(z,'kg')!==has(s,'kg')||z.kg!==s.kg)return stop('per_set_dose_required');
  }
  if(native==='cardio'&&x.series.length!==1)return stop('cardio_series_unsupported');
  occurrences.add(x.occurrence);seen.add(k);plan.push(k);
  details[k]={sets:x.series.length,rest:s.rest,...(native==='reps'?{reps:String(s.reps)}:
     native==='hold'?{holdSeconds:s.seconds}:{minutes:s.seconds/60})};
  // Separate explicit intent until shared player supports exact manual targets.
  manualRules[k]={restBetween:s.rest,restAfter:x.restAfter,...(has(s,'kg')?{plannedKg:s.kg}:{})};
 }
 return freeze({admissible:true,owner,revision,modelId,venueRef,title:draft.title,plan,details,manualRules});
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
function check(owner){
 if(!owner||owner!==profiles.current||profiles.items[owner]?.data!==d)fail('profile');
 if(d.active!=null)fail('active');
 const raw=localStorage.getItem(profileKey);
 let disk;
 try{disk=JSON.parse(raw)}catch{fail('unreadable')}
 if(disk?.current!==owner||JSON.stringify(disk.items?.[owner]?.data)!==JSON.stringify(d))fail('conflict');
}
function inspect(registry,id){
 const venue=d.gym;
 const result=admit({registry,owner:profiles.current,revision:registry.revision,modelId:id,
  venue:{ref:venue,id:'current',selectable:venue===strideHome||!!gyms[venue]&&!gyms[venue].archived},
  catalogue:catalogue(),eligible,active:d.active??null,adult:strideAge()>=18,
  safetyClear:coachScreenAllows(d.coachScreen)&&readinessState().level!=='stop'&&!strideRecentDistress()});
 if(!result.admissible)fail(messages[result.reason]?result.reason:'invalid');
 // r264 requires at least one strength log for completion and may extend short rests.
 if(!result.plan.some(k=>result.details[k].reps))fail('strength');
 for(const k of result.plan){
  const r=result.manualRules[k],loads=strideHomeLoadOptions(k);
  if(r.restBetween<120||r.restBetween!==r.restAfter||result.details[k].reps&&
    (!Number.isInteger(r.plannedKg*2)||loads.length&&!loads.includes(r.plannedKg)))fail('invalid');
 }
 return result;
}
messages.strength='Ajoute au moins un exercice en répétitions pour pouvoir clôturer la séance.';
function launch(owner,model){
 check(owner);
 const active={sessionKind:'manual',programId:null,manualModelId:model.modelId,manualTitle:model.title,
  manualOwner:owner,manualRevision:model.revision,gym:model.venueRef,start:Date.now(),
  plan:[...model.plan],prescription:structuredClone(model.details),manualRules:structuredClone(model.manualRules),
  i:0,s:0,rest:0,logs:[],skips:[],deferred:[],originalPrescription:structuredClone(model.details)};
 // Same canonical profile transaction as strideCommitLoggedWorkSet.
 const data={...d,active},next={...profiles,items:{...profiles.items,[owner]:{...profiles.items[owner],data}}};
 localStorage.setItem(profileKey,JSON.stringify(next));
 profiles=next;d=data;
}
function open(){guard(()=>{
 const owner=profiles.current;
 check(owner);
 const cat=catalogue(),db=store({storage:localStorage,owner,current:()=>profiles.current,catalogue:cat});
 let registry=db.read(),draft,id,venue;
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
 function list(){
  draft=null;
  box.innerHTML='<h2>Mes créations</h2><p>'+esc(d.gym)+' · Sur cet appareil</p><button class="primary" data-op="new">Créer une séance</button>'+
   registry.models.map((m,i)=>'<section><h3>'+esc(m.draft.title)+'</h3><p>'+esc(m.venueRef)+' · '+m.draft.exercises.length+' exercice(s)</p>'+
   '<button data-op="edit" data-i="'+i+'">Modifier</button><button data-op="start" data-i="'+i+'">Lancer</button></section>').join('')+
   '<button data-op="close">Retour aux objectifs</button>';
 }
 function options(){
  box.querySelector('select').innerHTML=findExercises(cat,k=>eligible(k)?'confirmed':'absent',{text:box.querySelector('#lookup').value})
   .filter(x=>!draft.exercises.some(y=>y.exercise===x.key)).map(x=>'<option value="'+esc(x.key)+'">'+esc(x.title)+'</option>').join('');
 }
 function edit(){
  box.innerHTML='<h2>Ma séance · '+esc(venue)+'</h2><form><label>Nom<input required maxlength="80" id="manualName" value="'+esc(draft.title)+'"></label>'+
   '<p>Séries identiques · repos de 120 à 600 s. Garde au moins un exercice en répétitions.</p>'+
   draft.exercises.map((x,i)=>{
    const s=x.series[0],field=(label,key,value,min,max,step=1)=>'<label>'+label+'<input type="number" required data-key="'+key+'" min="'+min+'" max="'+max+'" step="'+step+'" value="'+esc(value)+'"></label>';
    return '<section data-i="'+i+'"><b>'+(i+1)+'. '+esc(cat[x.exercise]?.title||x.exercise)+'</b>'+(!eligible(x.exercise)?' · Indisponible':'')+
     '<div class="doses">'+field('Séries','count',x.series.length,1,10)+(x.mode==='timed'?field('Secondes','seconds',s.seconds,1,1800):
     field('Répétitions','reps',s.reps,1,50)+field('Charge (kg)','kg',s.kg,0,400,.5)+(strideHomeLoadOptions(x.exercise).length?'<small>Charges disponibles (kg) · '+esc(strideHomeLoadOptions(x.exercise).join(', '))+'</small>':''))+field('Repos (s)','rest',s.rest,120,600)+'</div>'+
     (i?'<button type="button" data-op="up">Monter</button>':'')+'<button type="button" data-op="remove">Retirer</button></section>';
   }).join('')+'<input id="lookup" type="search" placeholder="Rechercher un exercice"><select aria-label="Catalogue"></select>'+
   '<button type="button" data-op="add">Ajouter</button><button type="submit" class="primary">Enregistrer</button></form><button data-op="back">Retour sans enregistrer</button>';
  options();
 }
 box.oninput=e=>{
  const t=e.target;
  if(t.id==='lookup')return options();
  if(t.id==='manualName')draft.title=t.value;
  if(!t.dataset.key)return;
  const x=draft.exercises[t.closest('section').dataset.i],v=t.valueAsNumber;
  if(t.dataset.key==='count'){
   if(t.validity.valid)x.series=Array.from({length:v},()=>({...x.series[0]}));
  }else{
   if(t.dataset.key==='rest')x.restAfter=v;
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
  if(op==='start'){
   const fresh=db.read();
   if(JSON.stringify(fresh)!==JSON.stringify(registry))fail('conflict');
   launch(owner,inspect(fresh,m.id));
   box.close();document.getElementById('goaldialog')?.remove();show('train');return;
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
    if(rows.length>=24||rows.some(x=>x.exercise===k))fail('invalid');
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
 if(a.gym!==d.gym||a.gym!==strideHome&&(!gyms[a.gym]||gyms[a.gym].archived))fail('venue');
 if(!(strideAge()>=18)||!coachScreenAllows(d.coachScreen)||readinessState().level==='stop'||strideRecentDistress())fail('safety');
 for(let i=a.i;i<a.plan.length;i++){
  const k=a.plan[i];
  if(!safeAvailable(k))fail('unavailable');
  // Explicit end-of-session additions keep the native BONUS-001 contract.
  if(Number.isInteger(a.strideBonusBase)&&i>=a.strideBonusBase)continue;
  if(!eligible(k))fail('unavailable');
  const dose=a.prescription?.[k],rule=a.manualRules?.[k],original=a.originalPrescription?.[k];
  if(!rule||!dose||!original||dose.reps!==original.reps||dose.holdSeconds!==original.holdSeconds||
    dose.sets!==(a.setAdjustments?.[k]?.sets??original.sets)||
    !integer(dose.sets,1,10)||!integer(dose.rest,120,600)||dose.rest!==rule.restBetween||
    (strideTimedSeries(k)?!integer(dose.holdSeconds,1,1800):
     !integer(Number(dose.reps),1,50)||!integer(rule.plannedKg*2,0,800)))fail('invalid');
  const loads=strideHomeLoadOptions(k);
  if(loads.length&&!loads.includes(rule.plannedKg))fail('unavailable');
 }
}
function resume(){guard(()=>{verify(d.active);show('train')})}
// Apply the saved defaults once per new reader form. Leave user edits intact.
new MutationObserver(()=>{
 const a=d.active;
 if(!a?.manualModelId)return;
 const reps=app.querySelector('#reps'),kg=app.querySelector('#kg');
 if(!reps||!kg||reps.dataset.manual)return;
 const k=a.plan[a.i];
 if(!a.manualRules?.[k]||!a.prescription?.[k]||Number.isInteger(a.strideBonusBase)&&a.i>=a.strideBonusBase)return;
 reps.dataset.manual='1';
 reps.value=a.prescription[k].reps;
 kg.value=a.manualRules[k].plannedKg;
 app.querySelector('[data-stride-reps-memory]')?.remove();
}).observe(app,{childList:true,subtree:true});
document.addEventListener('click',e=>{
 if(!d.active?.manualModelId||!e.target.closest(`[onclick*="show('train')"],[onclick^="start("],#strideWorkSetAction,[data-route="train"],[onclick*="resumeStopped"],[onclick*="strideCardioPrimary"]`))return;
 try{verify(d.active)}catch(err){e.preventDefault();e.stopImmediatePropagation();alert(messages[err.code]||messages.invalid)}
},true);
// Local export boundary only. No free text, venue, identity, loads or execution data.
function independentCopy(draft){
 const clean=validateDraft(draft,catalogue(),()=>true);
 return {version:1,exercises:clean.exercises.map(({exercise,mode,restAfter,series})=>({
  exercise,mode,restAfter,occurrence:crypto.randomUUID(),
  series:series.map(({rest,reps,seconds})=>({rest,...mode==='reps'?{reps}:{seconds}}))
 }))};
}
return {open,resume,independentCopy};
})();
