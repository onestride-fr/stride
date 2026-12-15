'use strict';
const {validateDraft}=require('./blueprint.cjs');
const VERSION=1,MAX_MODELS=12,MAX_BYTES=65536;
const ID=/^[A-Za-z0-9_-]{1,60}$/;
const KEY_PREFIX='onestride.manual-editor-fixture.templates.v1:';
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
  try{return storage.getItem(key);}catch{fail('unavailable');}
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
  try{storage.setItem(key,raw);}catch(e){fail(e?.name==='QuotaExceededError'?'quota':'unavailable');}
  return next;
 }
 return {key,read,save};
}
module.exports={store,VERSION,MAX_MODELS,MAX_BYTES,KEY_PREFIX};
