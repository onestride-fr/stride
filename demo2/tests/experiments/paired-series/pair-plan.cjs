'use strict';
// Pilot planning only. A preview never establishes a confirmed free bench,
// alters the session, or admits execution. Runtime checks remain authoritative.
const {KEYS,eligibleProfile}=require('./pair-machine.cjs');
const {entry,estimate}=require('./session-adapter.cjs');
const {counts,demonstrated}=require('./pair-admission.cjs');
const otherGoal=k=>['strength','sport','endurance','mobility'].includes(k);
const fingerprint=(view,layout)=>JSON.stringify([
 view.programId,view.sessionNumber,view.gym,view.targetMinutes,view.plan.map(k=>[k,view.prescription[k]?.sets,
   view.prescription[k]?.reps,view.prescription[k]?.minutes,view.prescription[k]?.rest]),layout.i
]);
function proposePair(spec,ctx={}){
 const {program,history,dayKey,healthEvidence,stationListed,now,gym,minutes}=ctx;
 if(spec?.valid!==true||spec.supplemental||spec.once||spec.isSharedWorkout||!Array.isArray(spec.plan)||!spec.details||
    ctx.sessionOpen!==false||ctx.place!=='gym'||ctx.timeConstrained!==true||typeof gym!=='string'||!gym||
    !Number.isSafeInteger(minutes)||minutes<=0||
    ctx.liftingExperience==='new'||ctx.liftingExperience==='returning'||
    !program?.id||!Number.isSafeInteger(program.completed)||program.completed<0||program.trial||program.onceKind||!Array.isArray(program.secondary)||program.secondary.some(otherGoal)||
    !eligibleProfile({...ctx,goal:program.focus})||!Number.isSafeInteger(now)||!Number.isFinite(program.started)||program.started>now||
    !Array.isArray(history)||typeof dayKey!=='function'||typeof healthEvidence!=='function'||typeof stationListed!=='function')return null;
 const view={programId:program.id,sessionNumber:program.completed+1,gym,targetMinutes:minutes,plan:spec.plan,prescription:spec.details,logs:[],i:0};
 const layout=entry(view);
 if(!layout||!KEYS.every((k,i)=>stationListed(k)===true&&!!counts(spec.details[k],i===1)))return null;
 const rounds=layout.q[0].sets;
 if(layout.q.some(x=>x.sets!==rounds)||!KEYS.every((k,i)=>demonstrated(k,i,view,ctx)))return null;
 const ordinary=spec.plan.map(k=>spec.details[k]?.minutes);
 if(!ordinary.every(x=>typeof x==='number'&&Number.isFinite(x)&&x>0))return null;
 const allocated=Math.ceil(ordinary.reduce((a,b)=>a+b,0)*60-1e-8);
 if(allocated>minutes*60)return null;
 const blockSeconds=estimate(view,layout,{rounds,transitionSeconds:30,restSeconds:90},minutes*60);
 if(blockSeconds===null)return null;
 return Object.freeze({version:1,index:layout.i,moves:KEYS,rounds,blockSeconds,
   condition:'same_station_confirmation_required',signature:fingerprint(view,layout)});
}
function matchesPlan(proposal,active){
 const layout=entry(active);
 return !!layout&&!active.once&&!active.supplemental&&!active.isSharedWorkout&&proposal?.version===1&&proposal.condition==='same_station_confirmation_required'&&
   proposal.signature===fingerprint(active,layout);
}
module.exports=Object.freeze({proposePair,matchesPlan});
