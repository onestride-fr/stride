'use strict';
let lease,pending=Promise.resolve();
const main=document.querySelector('main'),el=id=>document.getElementById(id);
function stop(msg){
 lease=null;main.replaceChildren();el('state').textContent=msg;
}
function fail(e){stop((e.name==='Error'?e.message:e.name)+' · écriture non confirmée · relire')}
async function openReader(){
 await pending;
 stop('Lecture');
 const h=await Journal.read();
 el('seed').hidden=!!h;
 if(!h)return;
 if(!Journal.coherent(h)){
  stop('LEGACY_DIVERGED · lecture seule');
  const pre=document.createElement('pre');pre.textContent=JSON.stringify(Journal.project(h),null,2);main.append(pre);
  return;
 }
 const frame=document.createElement('iframe');
 lease={frame,h,t:Journal.ticket(h)};
 el('state').textContent='Révision '+h.rev;
 frame.src='./frame.html';main.append(frame);
}
window.attachReader=w=>{
 const r=lease;
 if(!r||r.bound||w!==r.frame.contentWindow)throw Error('STALE');
 r.bound=true;
 return {bytes:JSON.stringify(Journal.project(r.h)),gyms:r.h.raw[2],write(bytes,kind){
  if(lease!==r)throw Error('STALE');
  r.frame.inert=true;el('state').textContent='Transaction en cours';
  const job=pending.then(async()=>{
   if(lease!==r)return false;
   const result=await Journal.commit(r.t,bytes,kind);
   if(lease!==r)return false;
   if(result.replay)throw Error('REPLAY_RELOAD');
   r.t=result.ticket;
   if(pending===job){
    r.frame.inert=false;
    el('state').textContent=result.event+' · '+r.t.rev;
   }
   return true;
  }).catch(e=>{if(lease===r)fail(e);return false});
  pending=job;
  return job;
 }};
};
el('seed').onclick=()=>Journal.seed().then(openReader).catch(fail);
el('read').onclick=()=>openReader().catch(fail);
window.addEventListener('storage',()=>openReader().catch(fail));
navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'}).then(()=>navigator.serviceWorker.ready).then(openReader).catch(fail);
