'use strict';
// Experimental only: callers must provide an isolated store and the actual
// equipment/safety guard. No browser storage or training render is changed.
const machine=require('./pair-machine.cjs');
const adapter=require('./session-adapter.cjs');
const exitWithoutEquipment = new Set(['pain','unusual_symptom','equipment_unavailable','leave']);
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
// A deliberately narrow one-way fallback: a bilateral horizontal press
// may replace only the unfinished bilateral press, never the unilateral row.
function ordinaryReplacement(active,eligible,resolve){
 const remaining=active?.coachPairReview?.remaining;
 if(!Array.isArray(remaining)||remaining.length<1||remaining.length>2)return null;
 const [first,...rest]=remaining, source=active.prescription?.dbpress;
 if(first?.key!=='dbpress'||first.unavailable!==true||active.plan?.[active.i]!=='dbpress'||
    !Number.isSafeInteger(active.s)||active.s<0||first.nextSet!==active.s+1||
    !Number.isSafeInteger(first.count)||first.count<1||first.count!==source?.sets-active.s||
    active.plan.includes('press')||active.logs?.some(x=>x?.k==='press')||
    rest.some(x=>x?.key!=='dbrow'||x.unavailable===true||!eligible(x.key,'replace_unfinished',active))||
    !eligible('press','replace_unfinished',active))return null;
 const c=resolve(active);
 if(c?.key!=='press'||c.dose?.sets!==first.count||!/^[0-9]+(?:[–-][0-9]+)?$/.test(String(c.dose.reps))||
    !Number.isFinite(c.dose.minutes)||c.dose.minutes<=0||c.dose.minutes>source.minutes)return null;
 return c;
}
function create(store,{clock,eligible,resolveReplacement=()=>null}={}){
 if(!store||typeof store.read!=='function'||typeof store.compareAndSet!=='function'||
    typeof clock!=='function'||typeof eligible!=='function')throw TypeError('isolated store, clock and eligibility required');
 let changePending=false;
 const rejected=reason=>({ok:false,reason});
 const allowed=new Set(['set','pause','resume','continue','continue_early','pain','unusual_symptom','equipment_unavailable','finish_separately','replace_unfinished','leave','stop']);
 async function view(){
  const packet=await store.read();
  const screen=describe(packet?.active,clock());
  const replacement=screen?.kind==='review'&&ordinaryReplacement(packet.active,eligible,resolveReplacement);
  return replacement?{...screen,replacement:{key:replacement.key,count:replacement.dose.sets}}:screen;
 }
 async function dispatch(ticket,event){
  if(changePending)return rejected('pending_write');
  if(!event||!allowed.has(event.type))return rejected('unknown_action');
  changePending=true;
  try{
   const packet=await store.read(),active=packet?.active,now=clock(),screen=describe(active,now);
   if(!screen?.ticket||screen.ticket!==ticket)return rejected('stale_view');
   let next,action,beforeCommit;
   if(screen.kind==='review'){
    const remaining=active.coachPairReview.remaining;
    if(event.type==='finish_separately'){
     if(!remaining.every(({key})=>machine.KEYS.includes(key)&&eligible(key,event.type,active)))return rejected('station_not_ready');
     beforeCommit=live=>live.coachPairReview?.remaining?.every(({key})=>machine.KEYS.includes(key)&&eligible(key,event.type,live))===true;
     next={...active};delete next.coachPairReview;
     action='ordinary';
    }else if(event.type==='replace_unfinished'){
     const choice=ordinaryReplacement(active,eligible,resolveReplacement);
     if(!choice||event.key!==choice.key)return rejected('station_not_ready');
     const dose={...choice.dose};delete dose.onceKg;
     next={...active,plan:[...active.plan],s:0,pendingSets:{...active.pendingSets},
      prescription:{...active.prescription,[choice.key]:dose},
      originalPrescription:{...active.originalPrescription,[choice.key]:{...dose}},
      temporaryUnavailable:[...new Set([...(active.temporaryUnavailable||[]),'dbpress'])],
      skipEvents:[...(active.skipEvents||[]),{k:'dbpress',reason:'still_occupied',note:'Poste toujours occupé',
       replacement:choice.key,completed:active.s,date:now}]};
     beforeCommit=live=>{
      const current=ordinaryReplacement(live,eligible,resolveReplacement);
      return current?.key===choice.key&&JSON.stringify(current.dose)===JSON.stringify(choice.dose);
     };
     next.plan[active.i]=choice.key;delete next.pendingSets.dbpress;delete next.coachPairReview;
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
    if(!exitWithoutEquipment.has(type))beforeCommit=live=>{
     const current=live.coachPair?.state;
     return machine.stateOK(current)&&machine.KEYS.every((key,i)=>current.done[i]>=current.rounds||eligible(key,type,live));
    };
    next=outcome.active;action=outcome.action;
    if(outcome.needsReview)next.coachPairReview={id:screen.ticket+':review',remaining:structuredClone(outcome.remaining)};
    if(action==='stop')next.pairStopReason=event.type;
   }
   if(!await store.compareAndSet(packet.version,next,beforeCommit))return rejected('storage_conflict');
   return {ok:true,action,view:describe(next,now)};
  }catch{return rejected('storage_failed');}
  finally{changePending=false;}
 }
 return Object.freeze({view,dispatch});
}
module.exports=Object.freeze({describe,create});
