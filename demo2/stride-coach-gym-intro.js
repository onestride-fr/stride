(()=>{
'use strict';
// Non-production candidate: only schedules availability, never prescribes
// sets, weights, repetitions, rest or training through a safety warning.
const key='gym-lifting-intro';
const allowed=new Set(['muscle','balanced','maintenance']);
const existing=(v)=>v==='new'||v==='returning';
function qualifies({p,age,level,experience,place,explicitLayout,safe,stations,active}={}){
 return !!(p&&[5,6].includes(p.frequency)&&!p.trial&&!p.onceKind&&!p.closed&&!p.stridePendingLayout&&
  ['muscle','balanced'].includes(p.focus)&&Array.isArray(p.secondary)&&p.secondary.every(x=>allowed.has(x))&&
  !String(p.sports||'').trim()&&!p.eventName&&!p.eventDate&&!(p.sportFrequency>0)&&(!p.sportPriority||p.sportPriority==='auto')&&
  Number.isInteger(age)&&age>=18&&['regular','advanced'].includes(level)&&existing(experience)&&place==='gym'&&
  explicitLayout===''&&safe===true&&stations===true&&active===false);
}
function slots(frequency,days,startDay){
 if(![5,6].includes(frequency))return null;
 const fallback=Array.from({length:frequency},(_,i)=>i);
 const valid=Array.isArray(days)&&days.length===frequency&&new Set(days).size===frequency&&
   days.every(i=>Number.isInteger(i)&&i>=0&&i<7)&&Number.isInteger(startDay)&&startDay>=0&&startDay<7;
 const rel=valid?days.map(i=>(i-startDay+7)%7).sort((a,b)=>a-b):fallback;
 let best=null,last=null;
 for(let b=1;b<frequency-1;b++)for(let c=b+1;c<frequency;c++){
  const gaps=[rel[b]-rel[0],rel[c]-rel[b],7+rel[0]-rel[c]];
  const rank=[Math.min(...gaps),-Math.max(...gaps),-Math.abs(gaps[0]-gaps[1]),-b,-c];
  if(!last||rank.some((v,i)=>v>last[i]&&rank.slice(0,i).every((a,j)=>a===last[j]))){best=[0,b,c];last=rank;}
 }
 return rel.map((_,i)=>best.includes(i)?(i===best[1]?'fullB':'fullA'):'recovery');
}
const api=Object.freeze({key,qualifies,slots});
if(typeof module==="object"&&module.exports)module.exports=api;else globalThis.OneStrideCoachGymIntro=api;
})();
