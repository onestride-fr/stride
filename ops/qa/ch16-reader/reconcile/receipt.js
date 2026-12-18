// Installed by the QA runner only. Never update product storage.
async () => {
 const db=await new Promise((ok,no)=>{
  const r=indexedDB.open('qa-ch16-receipt-review',1);
  r.onupgradeneeded=()=>r.result.createObjectStore('audit');
  r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error);
 });
 const owner='qa-actual',lineage='fixture-276',json=JSON.stringify;
 const need=(ok,reason)=>{if(!ok)throw Error(reason)};
 const sha=async s=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s))),b=>b.toString(16).padStart(2,'0')).join('');
 const source=()=>localStorage.getItem(profileKey);
 function parse(raw){
  const doc=JSON.parse(raw);
  need(doc.current===owner&&doc.items[owner].name==='Fictif','OWNER');
  const d=doc.items[owner].data;
  need(d.program?.id&&Array.isArray(d.history),'FORMAT');
  const siblings=Object.fromEntries(Object.entries(doc.items).filter(([k])=>k!==owner));
  return {d,siblings};
 }
 function identity(x){
  need(x.programId&&Number.isSafeInteger(x.start)&&Number.isSafeInteger(x.sessionNumber),'SESSION');
  const attempt=x.strideAttemptEpoch??x.start;
  need(Number.isSafeInteger(attempt),'ATTEMPT');
  return [lineage,owner,x.programId,x.sessionNumber,x.start,attempt];
 }
 function transact(mode,key,fn){
  return new Promise((resolve,reject)=>{
   const t=db.transaction('audit',mode,{durability:'strict'}),s=t.objectStore('audit');
   let result,error;
   const prior=s.get(key),head=s.get('head');
   head.onsuccess=()=>{try{result=fn(s,head.result,prior.result)}catch(e){error=e;t.abort()}};
   t.oncomplete=()=>resolve(result);t.onabort=()=>reject(error||t.error);
  });
 }
 const read=()=>transact('readonly','head',(_,h)=>h);
 async function snapshot(raw=source()){
  const {d,siblings}=parse(raw);
  need(!d.active,'ACTIVE_CONFLICT');
  const ids=new Set();
  for(const x of d.history){
   const id=json(identity(x));
   need(!ids.has(id),'DUPLICATE');ids.add(id);
   need(x.programId===d.program.id&&Array.isArray(x.logs)&&x.logs.length&&x.end>=x.start,'CLOSURE');
   need(!x.logs.some(z=>['movedFrom','afterIndex','biset','partner'].some(k=>k in z)),'ADVANCED_REVIEW');
  }
  need(d.history.length===d.program.completed,'COUNT');
  return {raw,digest:await sha(raw),siblings:json(siblings),d};
 }
 async function observe(expected,active){
  const x=await snapshot(),last=x.d.history.at(-1);
  const id=await sha(json(identity(last))),content=await sha(json(last));
  const key='receipt:'+id;
  return transact('readwrite',key,(s,h,r)=>{
   need(source()===x.raw,'RACE');
   if(r){
    need(expected===r.revision-1||expected===h.revision,'REVISION');
    need(r.content===content,'CONTENT_CONFLICT');
    need(h.digest===x.digest,'STALE_REPLAY');
    return r;
   }
   need((h?.revision??0)===expected,'REVISION');
   if(!h)need(x.d.history.length===1&&!active,'BASE');
   else{
    need(x.siblings===h.siblings,'NEIGHBOR');
    need(json(x.d.history.slice(0,-1))===json(h.d.history),'HISTORY');
    need(last.sessionNumber===h.d.program.completed+1,'SEQUENCE');
    need(active&&json(identity(active))===json(identity(last)),'ATTEMPT');
    need(json(active.logs)===json(last.logs)&&json(active.plan)===json(last.plan),'SERIES');
   }
   const receipt={id,content,revision:expected+1,parent:h?.digest??null,digest:x.digest};
   const next={...x,revision:receipt.revision,receipt};
   s.add(receipt,key);s.add(next,'revision:'+next.revision);s.put(next,'head');
   return receipt;
  });
 }
 async function review(raw=source()){
  const h=await read();need(h,'EMPTY');
  const {d,siblings}=parse(raw);
  need(json(siblings)===h.siblings,'NEIGHBOR');
  if(d.active){
   if(h.d.history.some(z=>z.start===d.active.start&&z.programId===d.active.programId))throw Error('RESURRECTION');
   throw Error('ACTIVE_CONFLICT');
  }
  const x=await snapshot(raw);
  const last=x.d.history.at(-1);
  if(last&&await sha(json(identity(last)))===h.receipt.id)
   need(await sha(json(last))===h.receipt.content,'CONTENT_CONFLICT');
  need(x.digest===h.digest,'DIVERGED');
  need((await read()).revision===h.revision,'REVISION');
  need(raw===source(),'STALE_RESTORE');
  return {revision:h.revision,digest:h.digest,id:h.receipt.id};
 }
 window.audit={read,observe,review,source};
}
