'use strict';
const Journal=(()=>{
 const owner='qa-actual',json=JSON.stringify,need=(x,msg)=>{if(!x)throw Error(msg)};
 const legacy=()=>['stride-demo-web-v1-profiles','coach-pessac-demo2-web-v1-profiles','stride-demo-web-v1-gyms'].map(k=>localStorage.getItem(k));
 const database=new Promise((resolve,reject)=>{
  const req=indexedDB.open('qa-c1-r276-atomic',1);
  req.onupgradeneeded=()=>req.result.createObjectStore('state');
  req.onsuccess=()=>resolve(req.result);
  req.onerror=()=>reject(req.error);
 });
 async function tx(mode,key,fn){
  const db=await database;
  return new Promise((resolve,reject)=>{
   const t=db.transaction('state',mode,{durability:'strict'}),s=t.objectStore('state');
   let result,error;
   const prior=s.get(key),head=s.get('head');
   head.onsuccess=()=>{try{result=fn(s,head.result,prior.result)}catch(e){error=e;t.abort()}};
   t.oncomplete=()=>resolve(result);
   t.onabort=()=>reject(error||t.error);
  });
 }
 const read=()=>tx('readonly','head',(_,h)=>h);
 const data=h=>h.doc.items[owner].data;
 const ticket=h=>({owner,line:h.line,rev:h.rev,attempt:h.attempt});
 const coherent=h=>json(h.raw)===json(legacy());
 const project=h=>({current:owner,items:{[owner]:structuredClone(h.doc.items[owner])}});
 function seed(){
  const raw=legacy(),doc=JSON.parse(raw[0]);
  need(doc?.current===owner&&doc.items[owner].name==='Fictif'&&doc.items.neighbor.name==='Voisin'&&
   Object.keys(doc.items).length===2&&!raw[1]&&raw[2],'FIXTURE');
  const h={raw,doc,line:crypto.randomUUID(),rev:1,attempt:null,event:'SEED'};
  need(!data(h).active&&data(h).history.length===1&&data(h).program.completed===1,'BASE');
  return tx('readwrite','head',(s,prev)=>{
   need(!prev&&coherent(h),'IMPORT_REFUSED');
   s.add(h,'v1');s.add(h,'head');return ticket(h);
  });
 }
 function sameExcept(a,b,allowed){
  for(const k of new Set([...Object.keys(a),...Object.keys(b)]))
   if(!allowed.includes(k))need(json(a[k])===json(b[k]),'SCOPE_'+k);
 }
 function transition(h,next,kind){
  const d=data(h),a=d.active,b=next.active;
  const close=kind==='close',reset=kind==='reset';
  const fields=['active','strideOnce','history'];
  if(close)fields.push('program','coachLevel');
  if(reset)fields.push('strideRestartedAttempts','strideDismissedStarts','strideBackupRecovery');
  if(!a)fields.push('program','lastDuration');
  sameExcept(d,next,fields);
  need(json(d.history)===json(close?next.history.slice(0,-1):next.history),'HISTORY');
  if(close){
   const z=next.history.at(-1);
   need(a&&!b&&a.logs.length&&z.start===a.start&&z.programId===a.programId&&
    z.strideAttemptEpoch===a.strideAttemptEpoch&&json(z.logs)===json(a.logs)&&json(z.plan)===json(a.plan)&&
    json(z.once)===json(a.once)&&!!z.partial===!!a.partial&&!a.shared&&!a.once?.incomingId,'CLOSURE');
   need(!d.history.some(x=>x.start===a.start)&& (a.partial||a.i===a.plan.length),'DUPLICATE');
   if(a.once){
    need(json(d.program)===json(next.program)&&next.strideOnce.done&&next.strideOnce.start===a.start,'ONCE');
   }else{
    need(!a.partial&&!a.supplemental&&a.programId===d.program.id&&next.program.id===d.program.id&&
     next.program.completed===d.program.completed+1,'PROGRESS');
   }
   h.attempt=null;
   return a.once?(a.partial?'ONCE_PARTIAL':'ONCE'):'PROGRAM';
  }
  if(!a){
   need(!reset&&next.program.id===d.program.id&&next.program.completed===d.program.completed,'PROGRAM');
   if(!b)return 'IDLE';
   need(b.start&&!b.logs.length&&!d.history.some(x=>x.start===b.start),'RESURRECTION');
   h.attempt=crypto.randomUUID();return 'START';
  }
  need(b&&b.programId===a.programId&&json(a.once)===json(b.once),'SESSION');
  if(reset){
   need(!a.partial&&!a.logs.some(z=>z.feel==='pain')&&next.strideRestartedAttempts?.length&&
    !b.s&&!b.rest,'RESET');
   if(b.start===a.start){
    need(b.strideAttemptEpoch>(a.strideAttemptEpoch||a.start)&&b.plan[b.i]&&
     json(b.logs)===json(a.logs.filter(z=>z.k!==b.plan[b.i])),'EXERCISE');
   }else need(b.start>a.start&&!b.i&&!b.logs.length&&json(b.plan)===json(a.originalPlan)&&
     json(b.prescription)===json(a.originalPrescription),'RESTART');
   h.attempt=crypto.randomUUID();return 'RESET';
  }
  need(b.start===a.start&&b.strideAttemptEpoch===a.strideAttemptEpoch,'ATTEMPT');
  need(json(a.logs)===json(b.logs.slice(0,a.logs.length))&&b.logs.length<=a.logs.length+1,'SERIES');
  if(b.logs.length>a.logs.length){
   const z=b.logs.at(-1);
   need(z.k===a.plan[a.i]&&!['biset','partner','movedFrom','afterIndex','technique'].some(k=>k in z),'LOG');
   return 'LOG';
  }
  return 'SESSION';
 }
 function commit(token,bytes,kind){
  const t=structuredClone(token),proposal=JSON.parse(bytes);
  need(['save','reset','close'].includes(kind)&&t.owner===owner&&proposal.current===owner&&
   json(Object.keys(proposal.items))===json([owner]),'OWNER');
  const key='close:'+json([t.line,t.owner,t.attempt]);
  return tx('readwrite',key,(s,h,receipt)=>{
   need(h.line===t.line&&h.doc.current===owner,'LINEAGE');
   need(coherent(h),'LEGACY_DIVERGED');
   if(kind==='close'&&receipt){
    need(receipt.bytes===bytes&&receipt.parent===t.rev,'CONTENT_CONFLICT');
    return {receipt,replay:true};
   }
   need(t.rev===h.rev,'REVISION');
   need(t.attempt===h.attempt,'ATTEMPT');
   sameExcept(h.doc.items[owner],proposal.items[owner],['data']);
   h.event=transition(h,proposal.items[owner].data,kind);
   h.doc.items[owner]=proposal.items[owner];
   h.rev++;
   const result={ticket:ticket(h),event:h.event};
   if(kind==='close'){
    const r={key,bytes,parent:t.rev,rev:h.rev,event:h.event};
    s.add(r,key);h.lastReceipt=key;result.receipt=r;
   }
   s.add(h,'v'+h.rev);s.put(h,'head');
   return result;
  });
 }
 return {seed,read,commit,project,coherent,ticket,data};
})();
