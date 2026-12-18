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
 async function importOnce(build){
  const raw=readLegacy();
  need(raw.slice(0,2).some(Boolean)&&(!raw[0]||!raw[1]||raw[0]===raw[1]),'SOURCE_CONFLICT');
  const bytes=raw[0]||raw[1],profiles=source(bytes);
  const kind=mode(profiles.items.test.data);
  const proof={digest:await sha(bytes),length:new TextEncoder().encode(bytes).length,
   profiles:Object.keys(profiles.items).length,kind};
  return tx((s,h,f)=>{
   need(f?.build===build&&build===BUILD,'STALE_JS');
   need(!h,'ALREADY_IMPORTED');
   need(build>=7,'IMPORT_PHASE');
   need(equal(raw,readLegacy()),'SOURCE_CHANGED');
   need(equal(source(bytes),profiles),'INCOMPLETE');
   const next={profiles,rev:1,proof,raw,accepted:raw,lineage:crypto.randomUUID(),
    gyms:localStorage.getItem('stride-demo-web-v1-gyms')||'{}'};
   s.add(raw,'original');s.add(next,'head');s.add(next,'revision:1');
   return proof;
  });
 }
 const attempt=h=>data(h).active?.strideAttemptEpoch??data(h).active?.start??null;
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
 function advanced(a){
  return !!a&&(!!a.methodFollow||a.logs.some(z=>['biset','partner','technique','segment','movedFrom','afterIndex'].some(k=>k in z)));
 }
 function mode(d){
  const a=d.active;
  if(!a)return 'idle';
  need(Array.isArray(a.logs)&&Array.isArray(a.plan)&&Number.isSafeInteger(a.i)&&a.i>=0&&a.i<=a.plan.length&&Number.isSafeInteger(a.s)&&a.s>=0,'INCOMPLETE');
  if(advanced(a)){
   try{pair(a);return 'pair-readonly'}catch{return 'review'}
  }
  if(Object.keys(a.pendingSets||{}).length&&!a.strideRestInserted?.length&&!a.deferred?.length)return 'review';
  if(a.manualOwner||a.manualModelId||a.isSharedWorkout||a.shared||a.resumedFrom)return 'review';
  if(!Array.isArray(a.originalPlan))return 'review';
  if(!equal(a.plan,a.originalPlan)&&!a.strideBonusBase&&!a.strideRestInserted?.length&&!a.skipEvents?.length&&!a.deferred?.length)return 'review';
  return 'ordinary';
 }
 const writable=d=>['ordinary','idle'].includes(mode(d));
 function ensureLegacy(h){
  need(equal(readLegacy(),h.accepted),'LEGACY_CONFLICT');
 }
 function sameExcept(a,b,allowed){
  for(const k of new Set([...Object.keys(a),...Object.keys(b)])){
   if(!allowed.includes(k))need(equal(a[k],b[k]),'SCOPE:'+k);
  }
 }
 function validateTransition(d,next,reset){
  need(writable(d)&&writable(next),'READ_ONLY');
  const a=d.active,b=next.active;
  const closed=next.history.length===d.history.length+1;
  need(equal(d.history,closed?next.history.slice(0,-1):next.history),'JOURNAL');
  const fields=['active','strideOnce','strideRestartedAttempts','strideDismissedStarts','strideBackupRecovery'];
  if(closed)fields.push('history','coachLevel');
  if(closed||!a)fields.push('program');
  sameExcept(d,next,fields);
  if(closed){
   const last=next.history.at(-1);
   need(a&&!b&&last.start===a.start&&last.programId===a.programId&&equal(a.logs,last.logs)&&
    !d.history.some(x=>x.start===a.start&&x.programId===a.programId),'CLOSURE');
   need(last.partial||a.i===a.plan.length,'INCOMPLETE');
   if(d.program){
    const advance=next.program.completed-d.program.completed;
    need(next.program.id===d.program.id&&(advance===0||advance===1&&!a.once&&!a.supplemental),'PROGRESS');
   }
   return 'CLOSE';
  }
  if(!a){
   need(!b||(!b.logs.length&&b.start&&!d.history.some(z=>z.start===b.start)),'RESURRECTION');
   return b?'START':'IDLE';
  }
  if(!b){need(reset&&!a.logs.length,'LOSS');return 'CANCEL'}
  if(reset){
   need(!a.partial&&!a.logs.some(z=>z.feel==='pain')&&next.strideRestartedAttempts?.length,'RESET');
   if(a.start!==b.start){
    need(b.start>a.start&&!b.logs.length&&!b.rest&&!b.s&&!b.i&&equal(b.plan,a.originalPlan)&&
     equal(b.prescription,a.originalPrescription),'RESET_PLAN');
    return 'RESET';
   }
   const k=b.plan[b.i];
   need(k&&b.strideAttemptEpoch>(a.strideAttemptEpoch||a.start)&&!b.rest&&!b.s&&
    equal(b.logs,a.logs.filter(z=>z.k!==k)),'RESET_EXERCISE');
   return 'RESET_EXERCISE';
  }
  need(b.start===a.start&&b.programId===a.programId&&b.strideAttemptEpoch===a.strideAttemptEpoch,'ATTEMPT');
  need(equal(a.logs,b.logs.slice(0,a.logs.length)),'SERIES');
  need(b.logs.length<=a.logs.length+1,'BATCH');
  if(b.logs.length>a.logs.length){
   const z=b.logs.at(-1);
   need(z.k===a.plan[a.i]&&(!('kg'in z)||Number.isFinite(z.kg)&&z.kg>=0),'LOG');
  }
  return b.logs.length>a.logs.length?'LOG':'SESSION';
 }
 function project(h){
  return {current:'test',items:{test:structuredClone(h.profiles.items.test)}};
 }
 function save(ticket,bytes,reset=false){
  const t=structuredClone(ticket),proposal=source(bytes);
  need(equal(Object.keys(proposal.items),['test']),'OWNER');
  return tx((s,h,f)=>{
   guard(h,f,t);ensureLegacy(h);
   const item=proposal.items.test;
   sameExcept(h.profiles.items.test,item,['data']);
   const event=validateTransition(data(h),item.data,reset);
   h.profiles.items.test.data=item.data;
   h.lastEvent=event;
   persist(s,h);
   return {event,ticket:QA.ticket({h,f},BUILD,h.accepted)};
  });
 }
 function keep(ticket){
  const t=structuredClone(ticket);
  return tx((s,h,f)=>{
   guard(h,f,t);
   const current=readLegacy();
   need(equal(current,t.seen),'SOURCE_CHANGED');
   checkLegacyReview(h,current);
   h.accepted=current;
   return persist(s,h);
  });
 }
 async function backup(){
  const {h}=await read();need(h,'EMPTY');
  const payload=JSON.stringify({profiles:project(h),gyms:h.gyms||'{}',revision:h.rev,lineage:h.lineage||h.proof.digest});
  return JSON.stringify({format:'qa-r265-profile-1',digest:await sha(payload),payload});
 }
 async function inspect(text){
  const x=JSON.parse(text);
  need(x.format==='qa-r265-profile-1'&&typeof x.payload==='string','FORMAT');
  need(await sha(x.payload)===x.digest,'DIGEST');
  const doc=JSON.parse(x.payload);
  const profiles=source(JSON.stringify(doc.profiles));need(typeof doc.gyms==='string'&&JSON.parse(doc.gyms),'GYMS');
  need(equal(Object.keys(profiles.items),['test'])&&Number.isSafeInteger(doc.revision)&&doc.revision>0&&typeof doc.lineage==='string'&&doc.lineage,'SCOPE');
  return {...doc,kind:mode(profiles.items.test.data),digest:x.digest};
 }
 async function restore(text,ticket){
  const t=structuredClone(ticket),doc=await inspect(text);
  return tx((s,h,f)=>{
   need(f?.build===BUILD&&t.build===BUILD&&t.epoch===f.epoch,'STALE_JS');
   if(h){
    guard(h,f,t);ensureLegacy(h);
    need((h.lineage||h.proof.digest)===doc.lineage&&h.rev===doc.revision&&equal(project(h),doc.profiles),'RESTORE_CONFLICT');
    return 'IDENTICAL';
   }
   const raw=readLegacy();
   need(!t.rev&&!raw.some(Boolean),'NOT_EMPTY');
   const next={profiles:doc.profiles,rev:doc.revision,lineage:doc.lineage,raw,accepted:raw,
    proof:{kind:doc.kind,digest:doc.digest},gyms:doc.gyms,lastEvent:'RESTORE'};
   s.add(raw,'original');s.add(next,'head');s.add(next,'revision:'+next.rev);
   return 'RESTORED';
  });
 }
 const activate=build=>tx((s,h,f)=>{
  need([7,8,9].includes(build)&&(!f||build>f.build),'DOWNGRADE');
  s.put({build,epoch:crypto.randomUUID(),enabled:false},'fence');
 });
 if(typeof document==='undefined')return {activate};
 return {read,ticket,importOnce,save,keep,backup,inspect,restore,project,mode,writable,readLegacy,data,equal,favorite};
})();
