'use strict';
// Fictional test profile only. Never write a legacy key.
const QA=(()=>{
 const keys=['stride-demo-web-v1-profiles','coach-pessac-demo2-web-v1-profiles'];
 // Preserve sidecars verbatim. Keep the two-slot shape for older heads without one.
 const readLegacy=()=>{
  const raw=keys.map(key=>localStorage.getItem(key));
  const names=Object.keys(localStorage).filter(k=>k.startsWith('onestride.manual.templates.v1:')).sort();
  if(names.length)raw.push(names.map(k=>[k,localStorage.getItem(k)]));
  return raw;
 };
 const equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
 const need=(v,code)=>{if(!v)throw Error(code)};
 const sha=async s=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s))),b=>b.toString(16).padStart(2,'0')).join('');
 const database=new Promise((resolve,reject)=>{
  const r=indexedDB.open('qa-ch16-iso',1);
  r.onupgradeneeded=()=>r.result.createObjectStore('state');
  r.onerror=()=>reject(r.error);
  r.onsuccess=()=>resolve(r.result);
 });
 // Read the writer fence, compare the revision and persist under one IDB lock.
 async function tx(fn,mode='readwrite',receiptKey){
  const db=await database;
  return new Promise((resolve,reject)=>{
   const t=db.transaction('state',mode,{durability:'strict'}),s=t.objectStore('state');
   let value,error;
   t.oncomplete=()=>resolve(value);
   t.onabort=()=>reject(error||t.error||Error('ABORT'));
   const receipt=receiptKey?s.get(receiptKey):null;
   const fence=s.get('fence'),head=s.get('head');
   head.onsuccess=()=>{
    try{value=fn(s,head.result,fence.result,receipt?.result)}
    catch(e){error=e;t.abort()}
   };
  });
 }
 const read=()=>tx((s,h,f)=>({h,f}),'readonly');
 const data=h=>h.profiles.items.test.data;
 function source(raw){
  const p=JSON.parse(raw);
  need(p?.current==='test'&&Object.hasOwn(p.items,'test')&&p.items.test.name==='Test','QA_ONLY');
  for(const item of Object.values(p.items))need(Array.isArray(item.data.history),'INCOMPLETE');
  return p;
 }
 // Narrow supported case: single first-round move with no preceding permutation.
 function pair(a){
  const z=a.logs.at(-1),i=z?.afterIndex,j=z?.movedFrom;
  const original=a.originalPlan;
  need(Array.isArray(original)&&new Set(original).size===original.length&&
   Number.isSafeInteger(i)&&Number.isSafeInteger(j)&&i>=0&&j>i+1&&j<original.length&&i===a.i&&
   original[i]===z.k&&original[j]===z.partner&&z.k!==z.partner,'PROVENANCE');
  const plan=original.slice();
  plan.splice(i+1,0,...plan.splice(j,1));
  [plan[i],plan[i+1]]=[plan[i+1],plan[i]];
  need(equal(plan,a.plan)&&z.biset==='A'&&['super','biset'].includes(z.technique)&&z.status==='complete'&&
   z.setNumber===1&&a.s===0&&Number.isFinite(z.kg)&&z.kg>0&&
   a.prescription[z.k].sets>1&&a.prescription[z.partner].sets>1&&
   equal(a.pendingSets,{[z.k]:1})&&a.logs.slice(0,-1).every(x=>![z.k,z.partner].includes(x.k)&&
    !('movedFrom'in x)&&!('afterIndex'in x)&&!x.biset),'PAIR');
  return z;
 }
 function classify(a){
  if(!a)return 'idle';
  need(Array.isArray(a.logs)&&Array.isArray(a.plan)&&Array.isArray(a.originalPlan)&&
   Number.isSafeInteger(a.i)&&a.i>=0&&a.i<=a.plan.length&&Number.isSafeInteger(a.s)&&a.s>=0,'INCOMPLETE');
  if(a.logs.some(x=>'movedFrom'in x||'afterIndex'in x||x.biset||x.partner)||
     Object.keys(a.pendingSets||{}).length||!equal(a.plan,a.originalPlan)){pair(a);return 'pair'}
  return 'ordinary';
 }
 async function importOnce(build){
  const raw=readLegacy();
  need(raw.slice(0,2).some(Boolean)&&(!raw[0]||!raw[1]||raw[0]===raw[1]),'SOURCE_CONFLICT');
  const bytes=raw[0]||raw[1],profiles=source(bytes);
  const kind=classify(profiles.items.test.data.active);
  const proof={digest:await sha(bytes),length:new TextEncoder().encode(bytes).length,
   profiles:Object.keys(profiles.items).length,kind};
  return tx((s,h,f)=>{
   need(f?.build===build&&build===BUILD,'STALE_JS');
   need(!h,'ALREADY_IMPORTED');
   need(build===4,'IMPORT_PHASE');
   need(equal(raw,readLegacy()),'SOURCE_CHANGED');
   need(equal(source(bytes),profiles),'INCOMPLETE');
   const next={profiles,rev:1,proof,raw,accepted:raw};
   s.add(raw,'original');s.add(next,'head');s.add(next,'revision:1');
   return proof;
  });
 }
 function reduce(d,cmd,enabled){
  const a=d.active;
  need(a&&!a.partial&&!a.stoppedAt&&!a.logs.some(z=>z.feel==='pain'||z.reason==='pain')&&
   d.coachScreen==='none'&&!d.painExcluded?.length,'REVIEW');
  const z=a.logs.at(-1);
  if(cmd==='B1'){
   need(enabled,'DISABLED');pair(a);
   a.logs.push({k:z.partner,partner:z.k,technique:z.technique,biset:'B',status:'complete',
    kg:6,reps:9,setNumber:1,date:Date.now(),feel:'normal',gym:a.gym});
   [a.plan[a.i],a.plan[a.i+1]]=[z.k,z.partner];
   a.pendingSets={[z.partner]:1};a.s=1;
   a.rest=Date.now()+1000*Math.max(a.prescription[z.k].rest,a.prescription[z.partner].rest);
   return;
  }
  need(!a.once&&!a.supplemental&&!a.shared&&a.programId===d.program.id&&
   a.sessionNumber===d.program.completed+1&&classify(a)==='ordinary','UNSUPPORTED');
  if(cmd==='RESET'){
   need(a.originalPrescription&&a.originalPlan.every(k=>a.originalPrescription[k]),'INCOMPLETE');
   // Only the two-exercise QA plan is supported.
   need(equal(a.originalPlan,['dbpress','dbrow']),'UNSUPPORTED');
   d.active={start:Date.now(),gym:a.gym,programId:a.programId,sessionNumber:a.sessionNumber,
    coachRevision:a.coachRevision,plan:a.originalPlan.slice(),originalPlan:a.originalPlan,
    prescription:structuredClone(a.originalPrescription),originalPrescription:a.originalPrescription,
    mins:a.mins,targetMinutes:a.targetMinutes,i:0,s:0,logs:[],rest:0,skipEvents:[],skips:[],deferred:[],videoOpened:{}};
   return;
  }
  if(cmd==='EXTRA'){
   need(z?.status==='complete'&&a.rest>0&&z.k===a.plan[a.i]&&z.setNumber===a.s,'REST');
   a.prescription[z.k].sets++;return;
  }
  need(cmd==='CLOSE'&&a.i===a.plan.length&&a.plan.length>0&&new Set(a.plan).size===a.plan.length,'INCOMPLETE');
  for(const k of a.plan){
   const rows=a.logs.filter(r=>r.k===k);
   need(rows.length>0&&rows.length===a.prescription[k].sets&&rows.every((r,i)=>r.status==='complete'&&r.setNumber===i+1),'INCOMPLETE');
  }
  need(!d.history.some(h=>h.start===a.start&&h.programId===a.programId),'DUPLICATE');
  d.history.push({...a,end:Date.now(),closureKind:'finished'});
  d.program.completed++;d.active=null;
 }
 const attempt=h=>data(h).active?.start??null;
 const ticket=({h,f},build,seen=readLegacy())=>({
  build,epoch:f?.epoch,rev:h?.rev,owner:h?.profiles.current,attempt:h?attempt(h):null,seen
 });
 function guard(h,f,t){
  need(f&&f.build===t.build&&f.epoch===t.epoch&&t.build===BUILD,'STALE_JS');
  need(h&&h.profiles.current==='test'&&t.owner===h.profiles.current,'OWNER');
  need(h.rev===t.rev,'CONFLICT');
  need(t.attempt===attempt(h),'ATTEMPT');
 }
 function persist(s,h){
  h.rev++;
  s.add(h,'revision:'+h.rev);s.put(h,'head');
  return h.rev;
 }
 function outsideSession(raw){
  const copy=source(raw);
  const d=copy.items.test.data;
  copy.items.test.data=Object.fromEntries(Object.entries(d).filter(([k])=>k.startsWith('manual')));
  return copy;
 }
 function checkLegacyReview(h,current){
  // A session decision cannot dismiss another profile or library change.
  need(equal(current[2],h.accepted[2]),'LIBRARY_DIVERGED');
  for(const i of [0,1]){
   if(current[i]===h.accepted[i])continue;
   need(current[i]&&h.accepted[i]&&equal(outsideSession(current[i]),outsideSession(h.accepted[i])),'OWNER_DIVERGED');
   need(equal(source(current[i]).items.test.data.history,source(h.accepted[i]).items.test.data.history),'JOURNAL_DIVERGED');
  }
 }
 const commit=(ticket,cmd)=>writeSession(structuredClone(ticket),cmd);
 const writeSession=(token,cmd)=>tx((s,h,f)=>{
  guard(h,f,token);
  const current=readLegacy();
  if(cmd==='KEEP'){
   need(equal(current,token.seen),'SOURCE_CHANGED');
   checkLegacyReview(h,current);
   h.accepted=current;
  }else{
   need(equal(current,h.accepted),'LEGACY_CONFLICT');
   const d=data(h),prior=JSON.stringify(d.history);
   need(!d.active?.sharedPeer&&!d.active?.isSharedWorkout&&!d.active?.resumedFrom&&
    !d.active?.resumeEvents?.length&&!d.coachRestrictions?.length&&!d.movementRestrictions?.length,'REVIEW');
   reduce(d,cmd,f.enabled);
   need(JSON.stringify(cmd==='CLOSE'?d.history.slice(0,-1):d.history)===prior,'JOURNAL');
  }
  return persist(s,h);
 });
 // Codex 2 QA adapter. No caller-supplied profile, path or patch is accepted.
 async function favorite(token,request){
  const t=structuredClone(token),op=structuredClone(request);
  const id=x=>typeof x==='string'&&/^[A-Za-z0-9_-]{1,60}$/.test(x);
  need(op&&equal(Object.keys(op).sort(),['id','operation','selected'])&&
   id(op.id)&&id(op.operation)&&typeof op.selected==='boolean','SHAPE');
  const key='favorite:'+op.operation;
  const signature=[t.owner,t.epoch,t.rev,t.attempt,op.id,op.selected];
  return tx((s,h,f,receipt)=>{
   if(receipt){
    need(f?.build===BUILD&&t.build===BUILD&&t.epoch===f.epoch,'STALE_JS');
    need(equal(receipt.signature,signature),'OPERATION_REUSED');
    return {rev:receipt.rev,replayed:true};
   }
   guard(h,f,t);
   need(equal(readLegacy(),h.accepted),'LEGACY_CONFLICT');
   const d=data(h),library=d.manualLibrary;
   need(library&&library.owner===t.owner&&Array.isArray(library.models)&&
    library.models.filter(m=>m.id===op.id).length===1&&!d.manualPlans?.some(p=>p.id===op.id),'MODEL');
   need(d.manualFavorites===undefined||Array.isArray(d.manualFavorites),'LIBRARY');
   const next=new Set(d.manualFavorites??[]);
   need(next.size===(d.manualFavorites?.length??0)&&[...next].every(id),'LIBRARY');
   if(op.selected)next.add(op.id);else next.delete(op.id);
   d.manualFavorites=[...next];
   const rev=persist(s,h);
   s.add({signature,rev},key);
   return {rev,replayed:false};
  },'readwrite',key);
 }
 async function backup(){
  const {h}=await read();
  need(h,'EMPTY');
  const payload=JSON.stringify(h);
  return JSON.stringify({format:'qa-ch16-v2',payload,digest:await sha(payload)});
 }
 async function inspect(text){
  const x=JSON.parse(text);
  if(x.format==='qa-ch16-v2'){
   need(typeof x.payload==='string'&&await sha(x.payload)===x.digest,'DIGEST');
   const h=JSON.parse(x.payload);
   source(JSON.stringify(h.profiles));
   return {format:x.format,rev:h.rev,data:data(h),readonly:true};
  }
  if(x.format==='stride-demo-1'){
   need(Array.isArray(x.data?.history),'INCOMPLETE');
   const a=x.data.strideBackupRecovery?.state;
   let kind;
   try{kind=classify(a)}catch{kind='inconsistent'}
   return {format:x.format,kind,data:x.data,readonly:true};
  }
  return {format:'legacy',profiles:source(text),readonly:true};
 }
 const activate=build=>tx((s,h,f)=>{
  need(build===4||((build===5||build===6)&&f?.build>=4),'READER_FIRST');
  need(!f||build>f.build,"DOWNGRADE");
  s.put({build,epoch:crypto.randomUUID(),enabled:build===5},"fence");
 });
 if(typeof document==="undefined")return {activate};
 return {read,ticket,importOnce,commit,favorite,backup,inspect,pair,sha,readLegacy,data,equal};
})();
