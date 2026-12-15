'use strict';
// Isolated prototype: use matching completed exercise sets for the exact station.
const {chooseForceRoles}=require('./phase.cjs');
const roleFor={upperA:'force',upperB:'technique'};
const isArray=Array.isArray;
const list=x=>isArray(x)?x:[];
const venueChange=(events,venue)=>list(events).some(e=>!e||e.fromGym!==venue||e.toGym!==venue);
function historyEvidence({history,plan,stationKey,dayKey,healthSignal}) {
 if(!Array.isArray(history)||typeof dayKey!=='function'||!stationKey||!plan?.venue||!plan?.programId)return [];
 // A recent attempt cannot be skipped to resurrect an older success.
 const skip=h=>list(h?.skipEvents).some(x=>x?.k===stationKey)||list(h?.skips).includes(stationKey);
 const touching=history.filter(h=>list(h?.logs).some(l=>l?.k===stationKey)||skip(h)||
   list(h?.originalPlan).includes(stationKey)||Object.hasOwn(h?.originalPrescription||{},stationKey));
 const stamped=touching.map(h=>({h,at:Number.isFinite(h.end)?h.end:Number.isFinite(h.start)?h.start:null}));
 // An undated attempt in this cycle can't be assigned to the pair. Ignore
 // explicitly different old cycles without any date, not current unknowns.
 if(stamped.some(({h,at})=>at>plan.now||at===null&&(!h.programId||h.programId===plan.programId)))return [];
 return stamped.filter(x=>x.at!==null).sort((a,b)=>b.at-a.at).slice(0,2).reverse().map(({h})=>{
  const dose=h.originalPrescription?.[stationKey],event=h.end;
  const eligibleKind=['upperA','upperB'].includes(h.sessionKind);
  const venueIsStable=(!h.originalGym||h.originalGym===h.gym)&&!venueChange(h.resumeEvents,h.gym);
  const role=dose?.strideForceRole;
  const roleWellFormed=role===undefined||role===roleFor[h.sessionKind];
  const logs=list(h.logs).filter(l=>l?.k===stationKey);
  const reps=String(dose?.reps||''), bounds={'6–8':[6,8],'5–7':[5,7],'8–10':[8,10]}[reps];
  const matchedKg=logs.length===3&&logs.every(l=>Number.isFinite(l.kg)&&l.kg>0&&l.kg===logs[0].kg);
  const logsComplete=logs.length===3&&[1,2,3].every(n=>logs.some(l=>l.setNumber===n))&&logs.every(l=>l.status==='complete'&&l.gym===h.gym&&(!l.loadKind||l.loadKind==='external')&&['normal','easy'].includes(l.feel)&&Number.isInteger(l.reps));
  const finished=Boolean(Number.isFinite(event)&&eligibleKind&&venueIsStable&&roleWellFormed&&!skip(h)&&!h.shortened&&!h.feedback?.stopReason&&!h.supplemental&&!h.isSharedWorkout&&logsComplete&&dose?.sets===3&&!h.partial&&!h.cancelled&&!h.canceled&&!h.shared&&!h.oneOff&&h.once!==true);
  const healthClear=Boolean(finished&&h.feedback?.fatigue==='normal'&&['normal','easy'].includes(h.feedback?.difficulty)&&!h.feedback?.pain&&!h.feedback?.interpretation?.pain&&!h.pain&&typeof healthSignal==='function'&&healthSignal(h)===false&&matchedKg);
  return {slot:h.sessionKind,programId:h.programId,venue:h.gym,station:stationKey,unit:bounds&&!dose?.assist?'reps':null,timestamp:event,day:Number.isFinite(event)?dayKey(event):null,finished,healthClear,series:logs.length,effort:healthClear?'normal':'hard',kg:matchedKg?logs[0].kg:null,reachedTop:Boolean(bounds&&logsComplete&&logs.every(l=>l.reps>=bounds[1])),reachedTarget:Boolean(bounds&&logsComplete&&logs.every(l=>l.reps>=bounds[0]&&l.reps<=bounds[1])),reps,role};
 });
}
function decideFromHistory(input){
 const {plan,activation}=input;
 if(!plan||plan.station!==input.stationKey||(!activation&&plan.slot!=='upperA'))return null;
 const exposures=historyEvidence(input);
 if(exposures.length!==2||exposures[0].timestamp>=exposures[1].timestamp||(!activation&&exposures[0].slot===exposures[1].slot))return null;
 return chooseForceRoles({plan,activation,exposures});
}
module.exports={historyEvidence,decideFromHistory};
