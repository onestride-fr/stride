'use strict';
// Experimental read-only admission. The future UI must supply a fresh,
// explicit confirmation of a shared station for this workout, not guessed
// from having gripped two dumbbells in other sessions.
const {KEYS}=require('./pair-machine.cjs');
const {attach}=require('./session-adapter.cjs');
const counts=(dose,basis)=>{
 const match=/^(\d{1,2})\s*[-–]\s*(\d{1,2})(\s+par c[oô]t[eé])?$/.exec(String(dose?.reps||'').trim());
 if(!match||!!match[3]!==basis||!Number.isInteger(dose.sets)||dose.sets<2||dose.sets>3||+match[1]<6||+match[2]>15||+match[2]<+match[1])return null;
 return {low:+match[1],high:+match[2],sets:dose.sets};
};
function demonstrated(k,i,active,{history,program,now,dayKey,healthEvidence}){
 const seen=new Set(),recent=[];
 const touches=h=>h?.logs?.some?.(z=>z?.k===k)||h?.skips?.includes?.(k)||h?.skipEvents?.some?.(z=>z?.k===k);
 for(const h of history.filter(touches).sort((a,b)=>(b.end||0)-(a.end||0))){
  if(!Number.isFinite(h.end)||h.end>now)return false;
  if(h.end<Math.max(program.started,now-28*86400000))break;
  const day=dayKey(h.end);
  // A second attempt on the same day is not an additional reliable proof;
  // ambiguity also prevents selecting an older success.
  if(!day||seen.has(day))return false;
  if(recent.length===2)break;
  seen.add(day);recent.push(h);
 }
 if(recent.length!==2)return false;
 return recent.every(h=>{
  if(h.gym!==active.gym||h.programId!==program.id||h.supplemental||h.partial||h.shortened||
     h.once||h.isSharedWorkout||h.cancelled||h.canceled||h.feedback?.stopReason||
     h.resumeEvents?.some?.(x=>x?.fromGym!==x?.toGym)||h.skips?.includes?.(k)||h.skipEvents?.some?.(z=>z?.k===k)||
     healthEvidence(h)!==false||h.feedback?.fatigue!=='normal'||!['normal','easy'].includes(h.feedback?.difficulty))return false;
  const prior=counts(h.originalPrescription?.[k],i===1),target=counts(active.prescription?.[k],i===1);
  if(!prior||!target||prior.sets!==target.sets||prior.low!==target.low||prior.high!==target.high)return false;
  const logs=(h.logs||[]).filter(z=>z?.k===k);
  return logs.length===prior.sets&&[...Array(prior.sets)].every((_,j)=>logs.filter(z=>z.setNumber===j+1).length===1)&&
    logs.every(z=>z.gym===h.gym&&z.status==='complete'&&['normal','easy'].includes(z.feel)&&
     Number.isFinite(z.kg)&&z.kg>0&&z.kg===logs[0].kg&&Number.isInteger(z.reps)&&z.reps>=prior.low&&z.reps<=prior.high&&
     (!Object.hasOwn(z,'repetitionBasis')||z.repetitionBasis===(i===1?'per_side':'total')));
 });
}
function requestPair(active,ctx={}){
 const {now,program,history,dayKey,healthEvidence,station,available}=ctx;
 if(!active||!Array.isArray(active.plan)||!Number.isSafeInteger(active.i)||!program?.id||active.programId!==program.id||!Array.isArray(history)||
   typeof dayKey!=='function'||typeof healthEvidence!=='function'||typeof available!=='function'||
   !Number.isSafeInteger(now)||!Number.isSafeInteger(active.start)||now<active.start||
   !Number.isFinite(program.started)||program.started>active.start||program.trial||program.onceKind||
   (program.secondary||[]).some(x=>['strength','sport','endurance','mobility'].includes(x)))return null;
 if(!station?.confirmed||station.gym!==active.gym||station.sessionStart!==active.start||
    !Number.isSafeInteger(station.confirmedAt)||station.confirmedAt<active.start||
    station.confirmedAt>now||now-station.confirmedAt>120000||
    station.sameBenchAndDumbbells!==true||!KEYS.every(k=>available(k)===true))return null;
 if(!KEYS.every((k,i)=>demonstrated(k,i,active,ctx)))return null;
 const paused=active.pausedMs==null?0:Number(active.pausedMs);
 if(!Number.isFinite(paused)||paused<0||paused>now-active.start)return null;
 const remaining=Number(active.targetMinutes)*60-Math.floor((now-active.start-paused)/1000);
 const tail=active.plan.slice(active.i+2).map(k=>Number(active.prescription?.[k]?.minutes));
 if(!tail.every(x=>Number.isFinite(x)&&x>0))return null;
 const availableSeconds=Math.floor(remaining-60*tail.reduce((a,b)=>a+b,0));
 return attach(active,{
  optIn:ctx.optIn===true,level:ctx.level,age:ctx.age,goal:program.focus,safety:ctx.safety,
  energy:ctx.energy,noUpcomingEvent:ctx.noUpcomingEvent,singleStationConfirmed:true,
  rounds:active.prescription?.[KEYS[0]]?.sets,familiar:[...KEYS],workoutId:ctx.workoutId,availableSeconds
 });
}
module.exports=Object.freeze({counts,demonstrated,requestPair});

