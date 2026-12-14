/* OneStride — deterministic aerobic history and decision, isolated from storage and UI. */
(function(root){
 'use strict';
function collect({programId,key,now,venue,sessions,dayKey,requiresReview}){
 const day=86400000, byDay=new Map();
 if(!programId||!key||!Number.isFinite(now)||!Array.isArray(sessions)||typeof dayKey!=='function'||typeof requiresReview!=='function')return [];
 for(const h of sessions){
  if(!h||!Array.isArray(h.logs))continue;
  const at=h.end||h.start,f=h.feedback;
  if(!Number.isFinite(at)||at>now||at<now-56*day||h.programId!==programId||
     !['endurance','combined'].includes(h.sessionKind)||h.once||h.supplemental||h.partial||h.shortened||
     !f||f.stopReason||requiresReview(f)||h.logs.some(z=>z?.feel==='pain'||z?.reason==='pain')||
     (Array.isArray(h.skipEvents)?h.skipEvents:[]).some(z=>['pain','restriction'].includes(z?.reason)))continue;
  const rows=h.logs.filter(z=>z?.k===key&&(z.gym||h.gym)===venue&&z.status==='complete'&&
    Number.isFinite(z.plannedSeconds)&&z.plannedSeconds>=600&&z.plannedSeconds<=3000&&
    Number.isFinite(z.durationSeconds)&&z.durationSeconds>=z.plannedSeconds-1&&
    z.durationSeconds<=7200&&!z.selfReported);
  if(rows.length!==1)continue;
  const log=rows[0],good=['normal','easy'].includes(f.difficulty)&&f.fatigue!=='high'&&
    ['normal','easy'].includes(log.feel);
  const hard=['hard','extreme'].includes(f.difficulty)||f.fatigue==='high'||log.feel==='hard';
  const date=dayKey(at),x={at,minutes:Math.floor(log.plannedSeconds/60),good,hard},prior=byDay.get(date);
  // One observation per day; a difficult block dominates any easier repeat.
  if(!prior||x.hard&&!prior.hard||x.hard===prior.hard&&x.at>prior.at)byDay.set(date,x);
 }
 return [...byDay.values()].sort((a,b)=>a.at-b.at);
}
function decide({level,now,phase,history,canIncrease}){
 const cap=level==='beginner'?30:50,start=level==='beginner'?15:20;
 const last=history.at(-1),prev=history.at(-2);
 if(!last||now-last.at>21*86400000)return {minutes:start,state:'reference'};
 const base=Math.min(cap,last.minutes);
 if(last.hard)return {minutes:Math.max(10,base-Math.max(1,Math.min(3,Math.floor(base*.15)))),state:'recover'};
 const canBuild=['progress','build'].includes(phase)&&last.good&&prev?.good&&
  canIncrease()&&prev.minutes>=base-1&&last.at-prev.at<=21*86400000;
 const minutes=canBuild?Math.min(cap,base+Math.max(1,Math.min(3,Math.floor(base*.1)))):base;
 return {minutes,state:minutes>base?'increase':'hold'};
}

 const api=Object.freeze({collect,decide});
 if(typeof module==='object'&&module.exports)module.exports=api;
 else Object.defineProperty(root,'OneStrideCoachAerobic',{value:api,writable:false});
})(globalThis);
