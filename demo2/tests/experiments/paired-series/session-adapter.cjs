'use strict';
// Experimental adapter. It creates a new in-memory active snapshot: the
// application still needs an explicitly reviewed UI and persistence wiring.
const pair=require('./pair-machine.cjs');
// Freezing or exiting a block never advances an exercise. Resume always rechecks.
const requiresEligible=type=>!['pause','pain','unusual_symptom','equipment_unavailable','leave'].includes(type);
function entry(active){
 if(!active||!Array.isArray(active.plan)||!Array.isArray(active.logs)||!Number.isSafeInteger(active.i))return null;
 const i=active.plan.indexOf(pair.KEYS[0]);
 if(i<0||active.plan[i+1]!==pair.KEYS[1]||new Set(active.plan).size!==active.plan.length)return null;
 const q=pair.KEYS.map((key,i)=>{
  const dose=active.prescription?.[key],input=String(dose?.reps||'').trim();
  const match=/^(\d{1,2})(?:\s*[-–]\s*(\d{1,2}))?(\s+par c[oô]t[eé])?$/.exec(input);
  const low=Number(match?.[1]),high=Number(match?.[2]||match?.[1]);
  if(!match||!!match[3]!==!!i||low<1||high<low||high>25)return null;
  return {key,format:'reps',sets:dose?.sets,basis:i?'per_side':'total',high};
 });
 if(q.some(x=>!x))return null;
 return {i,q};
}
function pairLogCounts(active,meta){
 const counts=[0,0];
 for(const row of active.logs){
  if(!row||!pair.KEYS.includes(row.k))continue;
  const i=pair.KEYS.indexOf(row.k);
  if(row.pairTicket!==meta.workoutId||row.setNumber!==counts[i]+1||row.repetitionBasis!==(i===1?'per_side':'total')||row.status!=='complete'||row.feel==='pain'||
     !Number.isSafeInteger(row.reps)||row.reps<=0||row.reps>50||!Number.isFinite(row.kg)||row.kg<0)return null;
  counts[i]++;
 }
 return counts;
}
function handoffRest(active,index,fallback){
 if(!active.plan[index+2])return 0;
 const rest=Number(active.prescription?.[pair.KEYS[1]]?.rest);
 return Number.isFinite(rest)&&rest>0&&rest<=600?Math.round(rest):fallback;
}
function estimate(active,plan,paired,available){
 const slots=pair.KEYS.map(k=>Number(active.prescription?.[k]?.minutes));
 if(!slots.every(n=>Number.isFinite(n)&&n>0)||!Number.isSafeInteger(available)||available<1)return null;
 // Loosely budget setup and all transitions, the two sides of the row,
 // and recoveries between rounds. This is planning, not a paced target.
 const work=3*plan.q[0].high+6*plan.q[1].high+8;
 const estimatedSeconds=90+paired.rounds*(work+paired.transitionSeconds)+(paired.rounds-1)*paired.restSeconds+handoffRest(active,plan.i,paired.restSeconds);
 return estimatedSeconds<=Math.min(available,Math.floor(slots.reduce((a,b)=>a+b,0)*60))?estimatedSeconds:null;
}
function attach(active,c){
 const plan=entry(active);
 if(!plan||active.i!==plan.i||active.s!==0||active.partial||active.rest||active.cardioTimer||
    active.once||active.isSharedWorkout||active.supplemental||active.coachPair||
    pair.KEYS.some(k=>active.pendingSets?.[k])||active.logs.some(x=>pair.KEYS.includes(x?.k)))return null;
 const paired=pair.start({...c,slots:plan.q});
 if(!paired)return null;
 const estimatedSeconds=estimate(active,plan,paired,c?.availableSeconds);
 if(estimatedSeconds===null)return null;
 return {...active,coachPair:{index:plan.i,workoutId:paired.workoutId,state:paired,estimatedSeconds,doseSignature:plan.q.map(x=>[x.key,x.sets,x.high,x.basis]).flat().join(':')}};
}
function apply(active,e,eligible){
 const reject=reason=>({ok:false,reason,active});
 const meta=active?.coachPair,layout=entry(active),st=meta?.state;
 if(!meta||!layout||meta.index!==layout.i||meta.workoutId!==st?.workoutId||!pair.stateOK(st)||active.partial||
    layout.q.some(x=>x.sets!==st.rounds)||typeof meta.doseSignature!=='string'||
    layout.q.map(x=>[x.key,x.sets,x.high,x.basis]).flat().join(':')!==meta.doseSignature)return reject('invalid_workout');
 const counts=pairLogCounts(active,meta);
 if(!counts||counts.some((n,i)=>n!==st.done[i]))return reject('journal_mismatch');
 if(active.i!==meta.index+st.next||active.s!==st.done[st.next])return reject('pointer_mismatch');
 if(typeof eligible!=='function')return reject('missing_safety_check');
 // Recheck the affected exercise on every attempt. A guard may stop the
 // pair, never silently change apparatus, bypass pain, or invent a series.
 if(requiresEligible(e?.type)){
  const unavailable=pair.KEYS.find((k,i)=>st.done[i]<st.rounds&&!eligible(k,e?.type));
  if(unavailable)return reject('recheck_or_stop');
 }
 const step=pair.advance(st,e);
 if(!step.ok)return reject(step.reason);
 const data={...active,logs:[...active.logs],pendingSets:{...active.pendingSets}};
 if(step.logged){
  const z=step.logged;
  data.logs.push({k:z.key,kg:z.kg,reps:z.reps,feel:z.feel,date:z.at,gym:active.gym,
   setNumber:z.set,status:'complete',repetitionBasis:z.basis,pairTicket:meta.workoutId,pairRound:z.round});
 }
 const next=step.state;
 data.coachPair={...meta,state:next};
 data.rest=Number.isSafeInteger(next.dueAt)?next.dueAt:0;
 if(next.phase==='blocked'){
  data.partial=true;data.stoppedAt=e.now;data.rest=0;data.i=meta.index+st.next;data.s=next.done[st.next];
  return {ok:true,active:data,action:step.action};
 }
 if(next.phase==='complete'){
  delete data.coachPair;data.i=meta.index+2;data.s=0;data.rest=0;
  const following=data.plan[data.i];
  if(following){
   // Leaving the paired block must not skip the following ordinary rest or
   // lose earlier set numbers on a deferred movement after the pair.
   const stockRest=handoffRest(active,meta.index,next.restSeconds);
   data.rest=e.now+Math.round(stockRest*1000);
   data.s=Math.max(0,Number(data.pendingSets[following])||0);
   delete data.pendingSets[following];
  }
  return {ok:true,active:data,action:step.action};
 }
 if(next.phase==='ordinary'){
  // Keep the remaining exercise order and completed set numbers. The UI
  // must explicitly review occupied/failed apparatus before applying this.
  const remaining=step.remaining;
  let index=remaining.length?pair.KEYS.indexOf(remaining[0].key):2;
  for(const x of remaining.slice(1))data.pendingSets[x.key]=x.nextSet-1;
  delete data.coachPair;data.i=meta.index+index;data.s=index<2?next.done[index]:0;data.rest=0;data.pairLeftAt=e.now;
  return {ok:true,active:data,action:step.action,remaining,needsReview:true};
 }
 data.i=meta.index+next.next;data.s=next.done[next.next];
 return {ok:true,active:data,action:step.action};
}
module.exports=Object.freeze({entry,estimate,attach,apply,requiresEligible});

