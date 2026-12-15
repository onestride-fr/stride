'use strict';
// A weekly balance correction, not a way to increase total weekly volume.
const family=new Map(Object.entries({
 leg:'knee',hack:'knee',belt:'knee',strideSquat:'knee',
 hip:'hip',hipglute:'hip',glutebridge:'hip',rdl:'hip',kbdead:'hip',
 ham:'flexion',lyingham:'flexion',standingham:'flexion',calf:'calf',seatedcalf:'calf'
}));
const desired=['knee','hip','flexion','calf'];
function recentExposure({history,programId,sessionNumber,venue,now,since,health}){
 if(!Array.isArray(history)||typeof health!=='function'||!Number.isFinite(since)||!venue)return null;
 const matches=history.filter(h=>h?.programId===programId&&h.sessionNumber===sessionNumber&&!h.supplemental&&!h.once&&!h.isSharedWorkout);
 if(matches.length!==1)return null;
 const h=matches[0];
 if(h.sessionKind!=='lowerA'||(h.closureKind&&h.closureKind!=='finished')||h.partial||h.shortened||h.cancelled||h.canceled||h.oneOff||h.shared||
    !Number.isFinite(h.end)||h.end>now||h.end<since||h.end<now-7*86400000||h.gym!==venue||
    h.originalGym&&h.originalGym!==venue||Array.isArray(h.resumeEvents)&&h.resumeEvents.some(x=>x?.fromGym!==venue||x?.toGym!==venue)||
    h.feedback?.stopReason||!['normal','easy'].includes(h.feedback?.difficulty)||h.feedback?.fatigue==='high'||
    !Array.isArray(h.logs)||!h.logs.length||health(h)!==false)return null;
 const sets={};
 for(const z of h.logs){
  if(!z||!family.has(z.k)||z.status!=='complete'||z.gym!==venue||!['normal','easy'].includes(z.feel)||
     !Number.isInteger(z.reps)||z.reps<1||z.reps>50||!Number.isInteger(z.setNumber)||z.setNumber<1||z.setNumber>4||
     !Number.isFinite(z.kg)||z.kg<0||z.loadKind==='assistance'||z.durationSeconds)continue;
  const goal=h.originalPrescription?.[z.k];
  if(!Number.isInteger(goal?.sets)||z.setNumber>goal.sets)continue;
  (sets[z.k]??=new Set()).add(z.setNumber);
 }
 if(Object.values(sets).reduce((n,s)=>n+s.size,0)<2)return null;
 return Object.fromEntries(desired.map(m=>[m,Object.entries(sets).reduce((c,[k,s])=>c+(family.get(k)===m?s.size:0),0)]));
}
function chooseComplement({history,programId,sessionNumber,venue,now,since,health,baseline,pool,allocate,allowed}){
 if(!programId||!Number.isSafeInteger(sessionNumber)||sessionNumber<1||!Number.isFinite(now)||
    !Number.isFinite(since)||!Array.isArray(pool)||!Array.isArray(baseline)||!baseline.length||typeof allocate!=='function'||typeof allowed!=='function')return null;
 const observed=recentExposure({history,programId,sessionNumber,venue,now,since,health});
 if(!observed)return null;
 const valid=rows=>Array.isArray(rows)&&rows.every(x=>typeof x?.k==='string'&&Number.isInteger(x.sets)&&x.sets>0&&x.sets<=4&&Number.isFinite(x.minutes)&&x.minutes>0);
 if(!valid(baseline)||new Set(pool).size!==pool.length||!pool.includes(baseline[0].k))return null;
 const counts=rows=>Object.fromEntries(desired.map(m=>[m,observed[m]+rows.reduce((n,r)=>n+(family.get(r.k)===m?r.sets:0),0)]));
 const original=counts(baseline);
 const total=(rows,key)=>rows.reduce((n,r)=>n+r[key],0);
 const compare=(x,y)=>x.reps===y.reps&&x.rest===y.rest&&x.sets===y.sets;
 for(const missing of desired.filter(m=>original[m]<2)){
  for(const key of pool.filter(k=>family.get(k)===missing&&allowed(k))){
   // Never reorder the primary anchor. Put only the compatible complement
   // directly after it and use the exact same existing planner for the rest.
   const anchor=baseline[0].k;
   if(key===anchor)continue;
   const candidate=allocate([anchor,key,...pool.filter(k=>k!==key&&k!==anchor)]);
   if(!valid(candidate)||candidate[0]?.k!==anchor||!compare(candidate[0],baseline[0])||
      candidate.length>baseline.length||total(candidate,'sets')>total(baseline,'sets')||total(candidate,'minutes')>total(baseline,'minutes'))continue;
   if(candidate.some(r=>{const b=baseline.find(x=>x.k===r.k);return b&&r.k!==key&&!compare(r,b);}))continue;
   if(candidate.filter(r=>!baseline.some(x=>x.k===r.k)).some(r=>r.k!==key))continue;
   const after=counts(candidate);
   if(after[missing]<2||desired.some(m=>Math.min(after[m],2)<Math.min(original[m],2)))continue;
   return {rows:candidate,key,missing};
  }
 }
 return null;
}
module.exports={chooseComplement,recentExposure};