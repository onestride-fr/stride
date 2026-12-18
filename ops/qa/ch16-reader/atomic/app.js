'use strict';
let checkedController,controllerReady=false,lease,pending=Promise.resolve();
const main=document.querySelector('main'),el=id=>document.getElementById(id);
function stop(msg){
 lease=null;main.replaceChildren();el('state').textContent=msg;
}
function fail(e){stop((e.name==='Error'?e.message:e.name)+' · écriture non confirmée · relire')}
async function openReader(){
 await pending;
 stop('Lecture');
 const h=await Journal.read();
 if(!controllerReady||navigator.serviceWorker.controller!==checkedController)return;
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
// An offline return already has a controller. Re-registering would require a network fetch.
async function controlled(){
 const sw=navigator.serviceWorker;
 if(!sw.controller)await sw.register('./sw.js',{updateViaCache:'none'});
 await sw.ready;
 const controller=sw.controller;
 if(!controller)throw Error('NO_CONTROLLER');
 const channel=new MessageChannel();
 const verified=await new Promise(resolve=>{
  const timer=setTimeout(()=>resolve(false),3000);
  channel.port1.onmessage=e=>{clearTimeout(timer);resolve(e.data==='C1-ATOMIC-1')};
  controller.postMessage('QA_READER',[channel.port2]);
 });
 channel.port1.close();
 if(!verified||controller!==sw.controller)throw Error('WORKER_MISMATCH');
 checkedController=controller;controllerReady=true;
 sw.addEventListener('controllerchange',()=>{
  controllerReady=false;
  el('seed').hidden=true;
  el('seed').onclick=el('read').onclick=null;
  stop('Version modifiée · recharger');
 });
 el('seed').onclick=()=>Journal.seed().then(openReader).catch(fail);
 el('read').onclick=()=>openReader().catch(fail);
 window.addEventListener('storage',()=>{if(controllerReady)openReader().catch(fail)});
 await openReader();
}
controlled().catch(fail);
