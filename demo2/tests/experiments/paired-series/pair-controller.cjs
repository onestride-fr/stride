'use strict';
// Experimental only: callers must provide an isolated store and the actual
// equipment/safety guard. No browser storage or training render is changed.
const machine=require('./pair-machine.cjs');
const adapter=require('./session-adapter.cjs');
const monotonicMs=x=>Number.isSafeInteger(x)&&x>=0&&x<Number.MAX_SAFE_INTEGER-120000;
function describe(active,now){
 if(!active||!monotonicMs(now))return null;
 const review=active.coachPairReview;
 if(review)return active.partial||!Array.isArray(review.remaining)||typeof review.id!=='string'?null:
  {kind:'review',ticket:review.id,remaining:structuredClone(review.remaining),message:'Vérifie le poste avant de reprendre en séries séparées.'};
 const pair=active.coachPair?.state;
 if(!machine.stateOK(pair))return null;
 if(pair.phase==='blocked')return {kind:'blocked',message:'Séance interrompue ; aucune reprise automatique.'};
 if(active.partial||['ordinary','complete'].includes(pair.phase))return null;
 if(active.i!==active.coachPair.index+pair.next||active.s!==pair.done[pair.next])return null;
 const timerMax=(pair.phase==='transition'?pair.transitionSeconds:pair.restSeconds)*1000;
 const left=pair.phase==='paused'?pair.leftMs:Number.isInteger(pair.dueAt)?Math.min(timerMax,Math.max(0,pair.dueAt-now)):0;
 return {
  kind:pair.phase,ticket:pair.workoutId+':'+pair.rev,key:machine.KEYS[pair.next],
  round:pair.done[pair.next]+1,rounds:pair.rounds,basis:pair.next===1?'per_side':'total',seconds:Math.ceil(left/1000),
  counters:[...pair.done],elapsed:left===0&&['transition','rest'].includes(pair.phase),
  totalSeconds:timerMax/1000,repsTarget:String(active.prescription?.[machine.KEYS[pair.next]]?.reps||'')
 };
}
function create(store,{clock,eligible}={}){
 if(!store||typeof store.read!=='function'||typeof store.compareAndSet!=='function'||
    typeof clock!=='function'||typeof eligible!=='function')throw TypeError('isolated store, clock and eligibility required');
 let changePending=false;
 const rejected=reason=>({ok:false,reason});
 const allowed=new Set(['set','pause','resume','continue','continue_early','pain','unusual_symptom','equipment_unavailable','finish_separately','leave','stop']);
 async function view(){
  const packet=await store.read();
  return describe(packet?.active,clock());
 }
 async function dispatch(ticket,event){
  if(changePending)return rejected('pending_write');
  if(!event||!allowed.has(event.type))return rejected('unknown_action');
  changePending=true;
  try{
   const packet=await store.read(),active=packet?.active,now=clock(),screen=describe(active,now);
   if(!screen?.ticket||screen.ticket!==ticket)return rejected('stale_view');
   let next,action;
   if(screen.kind==='review'){
    const remaining=active.coachPairReview.remaining;
    if(event.type==='finish_separately'){
     if(!remaining.every(({key})=>machine.KEYS.includes(key)&&eligible(key,event.type,active)))return rejected('station_not_ready');
     next={...active};delete next.coachPairReview;
     action='ordinary';
    }else if(['stop','pain','unusual_symptom'].includes(event.type)){
     next={...active,partial:true,rest:0,stoppedAt:now,pairStopReason:event.type};delete next.coachPairReview;
     action='stop';
    }else return rejected('review_required');
   }else{
    const p=active.coachPair.state;
    const type=event.type==='continue_early'?'continue':event.type;
    const outcome=adapter.apply(active,{...event,type,now,ticket:p.rev,workoutId:p.workoutId,
     earlyOptIn:event.type==='continue_early'&&event.confirmed===true,
     keepPairing:false},(key,action)=>eligible(key,action,active));
    if(!outcome.ok)return rejected(outcome.reason);
    next=outcome.active;action=outcome.action;
    if(outcome.needsReview)next.coachPairReview={id:screen.ticket+':review',remaining:structuredClone(outcome.remaining)};
    if(action==='stop')next.pairStopReason=event.type;
   }
   if(!await store.compareAndSet(packet.version,next))return rejected('storage_conflict');
   return {ok:true,action,view:describe(next,now)};
  }catch{return rejected('storage_failed');}
  finally{changePending=false;}
 }
 return Object.freeze({view,dispatch});
}
module.exports=Object.freeze({describe,create});
