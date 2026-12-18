'use strict';
const el=id=>document.getElementById(id);
const raw=()=>['stride-demo-web-v1-profiles','coach-pessac-demo2-web-v1-profiles','stride-demo-web-v1-gyms'].map(k=>localStorage.getItem(k));
const eq=(x,y)=>JSON.stringify(x)===JSON.stringify(y);
const requireQA=(x,code)=>{if(!x)throw Error(code)};
function profile(doc){
 requireQA(doc?.current==='qa-actual'&&doc.items?.['qa-actual']?.name==='Fictif','PROFIL_REFUSE');
 const data=doc.items['qa-actual'].data;
 requireQA(Array.isArray(data?.history),'HISTORIQUE_ILLISIBLE');
 return {current:doc.current,items:{[doc.current]:doc.items[doc.current]}};
}
async function inspectCopy(){
 const dbName='qa-c1-r276-atomic';
 if(!(await indexedDB.databases()).some(d=>d.name===dbName))return null;
 const db=await new Promise((ok,no)=>{
  const r=indexedDB.open(dbName);
  r.onupgradeneeded=()=>r.transaction.abort();
  r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error);
 });
 try{
  requireQA(db.version===1,'VERSION_REFUSEE');
  return await new Promise((ok,no)=>{
   const tx=db.transaction('state','readonly'),s=tx.objectStore('state');
   const head=s.get('head');
   let version,receipt,parent;
   head.onsuccess=()=>{
    const h=head.result;
    if(!h)return;
    version=s.get('v'+h.rev);
    if(typeof h.lastReceipt==='string'){
     receipt=s.get(h.lastReceipt);
     receipt.onsuccess=()=>{
      if(receipt.result)parent=s.get('v'+receipt.result.parent);
     };
    }
   };
   tx.onabort=()=>no(tx.error||Error('LECTURE_REFUSEE'));
   tx.oncomplete=()=>ok({h:head.result,v:version?.result,r:receipt?.result,p:parent?.result});
  });
 }finally{db.close()}
}
function check(pair){
 const {h,v,r,p}=pair;
 requireQA(h&&Number.isSafeInteger(h.rev)&&h.rev>0&&eq(h,v),'VERSION_INCOHERENTE');
 const visible=profile(h.doc);
 if(h.rev===1){
  requireQA(!r&&!h.lastReceipt&&eq(h.doc,JSON.parse(h.raw[0])),'CAPTURE_INCOHERENTE');
  return visible;
 }
 // Deliberately limited to a head that is itself a closed session.
 requireQA(r&&p&&r.rev===h.rev&&p.rev+1===h.rev&&r.parent===p.rev&&
  h.line===p.line&&p.attempt&&h.attempt===null&&r.event===h.event&&
  r.key===h.lastReceipt&&r.key==='close:'+JSON.stringify([p.line,'qa-actual',p.attempt])&&
  eq(h.raw,p.raw)&&eq(h.doc.items.neighbor,p.doc.items.neighbor)&&
  eq(h.doc.items.neighbor,JSON.parse(h.raw[0]).items.neighbor)&&
  JSON.stringify(visible)===r.bytes,'RECU_INCOHERENT');
 const a=profile(p.doc).items['qa-actual'].data,b=visible.items['qa-actual'].data;
 const last=b.history.at(-1);
 requireQA(a.active&&!b.active&&eq(a.history,b.history.slice(0,-1))&&
  a.active.start===last?.start&&eq(a.active.plan,last.plan)&&eq(a.active.logs,last.logs),
  'CLOTURE_INCOHERENTE');
 return visible;
}
let serial=0;
async function review(){
 const n=++serial;
 el('state').textContent='Lecture en cours';
 el('copy').textContent=el('old').textContent='';
 try{
  const src=raw();
  requireQA(src[0]&&(!src[1]||src[0]===src[1]),'SOURCE_REFUSEE');
  const old=profile(JSON.parse(src[0]));
  const pair=await inspectCopy();
  if(n!==serial)return;
  requireQA(eq(src,raw()),'RELIRE');
  el('old').textContent=JSON.stringify(old,null,2);
  if(!pair?.h){el('state').textContent='Aucune capture confirmée · activation refusée';return}
  el('copy').textContent=JSON.stringify(check(pair),null,2);
  el('state').textContent=eq(pair.h.raw,src)?'Source inchangée depuis la capture · exclusivité inconnue':'Divergence détectée · aucune fusion';
 }catch(e){if(n===serial)el('state').textContent='Lecture refusée · '+e.message}
}
el('read').onclick=review;
window.addEventListener('storage',review);
review();
