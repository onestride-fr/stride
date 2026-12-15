'use strict';
// Development-only: predict a run from a copied state, never commit or call the player.
function rollForward({profile,slots,read,simulate,clone=structuredClone}){
 if(!profile?.program||profile.active||!Array.isArray(profile.history)||
    !Array.isArray(profile.program.sessions)||!Array.isArray(slots)||!slots.length||slots.length>24)throw Error('invalid fixture');
 const copy=clone(profile),allocations=[],startIndex=copy.program.completed;
 if(!Number.isSafeInteger(startIndex)||startIndex<0||!copy.program.id)throw Error('invalid programme');
 let until=Math.max(0,...copy.history.map(h=>Number(h?.end)||0));
 for(const {at,minutes} of slots){
  if(!Number.isSafeInteger(at)||at<=until||!Number.isFinite(minutes)||minutes<15||minutes>120)return {status:'invalid-calendar',allocations};
  const n=copy.program.completed;
  if(Number.isSafeInteger(copy.program.total)&&n>=copy.program.total)return {status:'complete',allocations};
  const plan=read(clone(copy),at,minutes);
  if(!plan?.valid||plan.supplemental)return {status:'coach-hold',allocations};
  if(!Array.isArray(plan.plan)||!plan.plan.length||new Set(plan.plan).size!==plan.plan.length||
   plan.plan.some(k=>typeof k!=='string'||!(Number.isSafeInteger(plan.details?.[k]?.sets)&&plan.details[k].sets>0)))return {status:'invalid-prescription',allocations};
  const entry=simulate(clone(copy),clone(plan),at,minutes);
  if(!entry||entry.programId!==copy.program.id||entry.sessionNumber!==n+1||entry.start!==at||
   !Number.isSafeInteger(entry.end)||entry.end<=at||entry.partial||!Array.isArray(entry.logs)||
   !entry.logs.length||entry.logs.some(z=>!Number.isSafeInteger(z?.date)||z.date<at||z.date>entry.end))return {status:'invalid-assumption',allocations};
  const keys=new Set(plan.plan);
  if(typeof copy.gym!=='string'||entry.gym!==copy.gym||entry.originalGym!==copy.gym||
     JSON.stringify(entry.originalPlan)!==JSON.stringify(plan.plan)||
     JSON.stringify(entry.originalPrescription)!==JSON.stringify(plan.details)||
     entry.logs.some(z=>!keys.has(z.k)||z.gym!==entry.gym||z.status!=='complete'||z.feel==='pain')||
     plan.plan.some(k=>{
      const logs=entry.logs.filter(z=>z.k===k),dose=plan.details[k];
      if(logs.length===1&&logs[0].durationSeconds>0)return dose.sets===1&&Number.isFinite(logs[0].durationSeconds)?false:true;
      return logs.length!==dose.sets||logs.some((z,i)=>z.setNumber!==i+1||!Number.isFinite(z.reps)||z.reps<=0);
     }))return {status:'invalid-assumption',allocations};
  const next={...clone(entry),forecastOnly:true,forecastSource:'local-test-completed-as-planned'};
  copy.history.push(next);
  copy.program.sessions.push(next);
  copy.program.completed++;
  until=next.end;
  allocations.push({at,minutes,sessionNumber:n+1,plan:clone(plan),provenance:'hypothetical-completed-as-planned'});
 }
 return {status:'forecast',allocations};
}
module.exports={rollForward};
