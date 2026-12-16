/* Salle : complementary loading of non-anchor work. No writes or dose rules. */
(function(factory){
 const api=Object.freeze(factory());
 if(typeof module==='object'&&module.exports)module.exports=api;
 else window.OneStrideSalleExerciseVariation=api;
})(function(){
 const pairs=Object.freeze({
  pec:['cableflylow','cablefly'],
  lateral:['dblateral'],
  rear:['facepull'],
  curl:['hammercurl','cablecurl'],
  tri:['overheadtri','cablebartri'],
  cablecrunch:['crunch'],
  calf:['seatedcalf']
 });
 const related=Object.freeze({
  fullA:['fullB'],fullB:['fullA'],upperA:['upperB'],upperB:['upperA'],
  push:['push'],pull:['pull'],lowerA:['lowerB'],lowerB:['lowerA']
 });
 const sorted=o=>Object.entries(o||{}).sort(([a],[b])=>a.localeCompare(b));
 const equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
 const doseWithoutKey=({k,...dose})=>dose;
 const station=f=>f.fromGym===f.toGym;
 function completed(h,key,venue){
  const n=h.originalPrescription?.[key]?.sets;
  if(!Number.isInteger(n)||n<2||n>6||!h.originalPlan?.includes(key))return false;
  const logs=(h.logs||[]).filter(z=>z?.k===key);
  const qualified=logs.filter(z=>z.status==='complete'&&z.gym===venue&&['normal','easy'].includes(z.feel)&&
   !z.durationSeconds&&Number.isInteger(z.reps)&&z.reps>0&&Number.isInteger(z.setNumber)&&z.setNumber>=1&&z.setNumber<=n);
  return qualified.length===n&&new Set(qualified.map(z=>z.setNumber)).size===n;
 }
 function practicedAtVenue(history,key,venue,now,health,dayKey){
  if(typeof dayKey!=='function')return false;
  const valid=history.filter(h=>h&&h.gym===venue&&(!h.originalGym||h.originalGym===venue)&&
   h.closureKind==='finished'&&!h.partial&&!h.shortened&&!h.supplemental&&!h.isSharedWorkout&&
   (h.resumeEvents||[]).every(f=>station(f)&&f.toGym===venue)&&!h.feedback?.stopReason&&
   h.feedback?.fatigue!=='high'&&['normal','easy'].includes(h.feedback?.difficulty)&&health(h)===false&&
   Number.isFinite(h.end)&&h.end<=now&&h.end>=now-28*86400000&&completed(h,key,venue));
  return new Set(valid.map(h=>dayKey(h.end))).size>=2;
 }
 function select({rows,pool,allocate,info,history,programId,venue,frequency,index,kind,now,since,health,dayKey}){
  if(!related[kind]||!programId||!venue||!Number.isInteger(frequency)||frequency<2||frequency>7||
    !Number.isInteger(index)||index<1||index%frequency===0||!Number.isFinite(since)||!Number.isFinite(now)||
    !Array.isArray(rows)||rows.length<3||!Array.isArray(pool)||!Array.isArray(history))return null;
  const week=Math.floor(index/frequency)*frequency;
  const records=history.filter(h=>h?.programId===programId&&!h.once&&!h.supplemental&&!h.isSharedWorkout);
  const local=(h,n)=>h&&h.sessionNumber===n&&h.closureKind==='finished'&&!h.partial&&!h.shortened&&
   h.gym===venue&&(!h.originalGym||h.originalGym===venue)&&
   (h.resumeEvents||[]).every(f=>station(f)&&f.toGym===venue)&&!h.feedback?.stopReason&&
   h.feedback?.fatigue!=='high'&&['normal','easy'].includes(h.feedback?.difficulty)&&health(h)===false&&
   Number.isFinite(h.end)&&h.end<=now&&h.end>=since&&h.end>=now-21*86400000;
  const stockKeys=rows.map(r=>r.k);
  // Current-slot duplicates or a previously established accessory forbid a change.
  if(records.some(h=>h.sessionNumber===index+1))return null;
  const oldSlot=records.filter(h=>Number.isInteger(h.sessionNumber)&&h.sessionNumber>0&&h.sessionNumber<=week&&
   (h.sessionNumber-1)%frequency===index%frequency);
  const earlier=records.filter(h=>Number.isInteger(h.sessionNumber)&&h.sessionNumber>week&&h.sessionNumber<=index&&
   h.end>=now-7*86400000&&related[kind].includes(h.sessionKind)&&local(h,h.sessionNumber)&&
   records.filter(q=>q.sessionNumber===h.sessionNumber).length===1);
  for(const old of rows.slice(1)){
   if(!pairs[old.k]||old.sets<2||old.strideForceRole||old.strengthPhase||old.techniqueIntro||
      old.techniqueGuidance||old.techniqueHandoff||!pool.includes(old.k))continue;
   const lowerAccessory=old.k==='calf';
   if(lowerAccessory&&(kind!=='lowerB'||records.some(h=>h.sessionKind==='lowerB'&&h.sessionNumber>week&&h.sessionNumber<=index)))continue;
   const source=info(old.k);
   if(!source?.allowed||source.compound||source.timed||source.perSide)continue;
   // Either prove that the identical loading was performed in another slot
   // of the current week, or keep the same already established variant.
   for(const k of pairs[old.k]){
    if(k==='overheadtri'&&(!['upperB','fullB'].includes(kind)||!practicedAtVenue(history,'overheadtri',venue,now,health,dayKey)))continue;
    const target=info(k);
    if(stockKeys.includes(k)||!target?.allowed||target.compound||target.timed||target.perSide||
      !target.media||!target.confirmed||source.pattern!==target.pattern||!equal(sorted(source.credits),sorted(target.credits)))continue;
    const established=lowerAccessory?
     records.filter(h=>h.sessionKind==='lowerB'&&Number.isInteger(h.sessionNumber)&&h.sessionNumber>0&&h.sessionNumber<=week):oldSlot;
    const retained=established.length>0&&established.every(h=>h.originalPlan?.includes(k)&&!h.originalPlan.includes(old.k));
    const lastMatches=established.filter(h=>lowerAccessory?h.sessionNumber>week-frequency:h.sessionNumber===index+1-frequency);
    const last=lastMatches.length===1?lastMatches[0]:null;
    if(established.length&&(!retained||!local(last,last?.sessionNumber)||!completed(last,k,venue)))continue;
    if((lowerAccessory||!retained)&&!earlier.some(h=>completed(h,old.k,venue)&&!h.originalPlan.includes(k)))continue;
    const alternate=allocate(old.k,k);
    const expected=stockKeys.map(x=>x===old.k?k:x);
    if(!Array.isArray(alternate)||!equal(alternate.map(x=>x.k),expected)||
       alternate.some((x,i)=>!equal(doseWithoutKey(x),doseWithoutKey(rows[i]))))continue;
    return {rows:alternate,key:k,replaces:old.k};
   }
  }
  return null;
 }
 function selectConfirmedPress({rows,pool,allocate,info,history,programId,venue,index,kind,focus,now,health,dayKey}){
  if(focus!=='chest'||!['upperA','upperB','fullA','fullB'].includes(kind)||!programId||!venue||
     !Array.isArray(rows)||!Array.isArray(pool)||!Array.isArray(history)||!Number.isInteger(index)||index<0||
     rows.some(r=>r.k==='dbpress')||!pool.includes('press'))return null;
  const old=rows.find(r=>r.k==='press');
  const source=info('press'),target=info('dbpress');
  if(!old||old.sets<2||old.strideForceRole||old.strengthPhase||old.techniqueIntro||old.techniqueGuidance||old.techniqueHandoff||
     !source?.allowed||!target?.allowed||!target.confirmed||!target.media||source.perSide||target.perSide||
     target.timed||source.pattern!==target.pattern||!equal(sorted(source.credits),sorted(target.credits)))return null;
  const atVenue=h=>h?.gym===venue&&(!h.originalGym||h.originalGym===venue)&&
   (h.resumeEvents||[]).every(f=>station(f)&&f.toGym===venue)&&Number.isFinite(h.end)&&h.end<=now;
  const current=history.filter(h=>h?.programId===programId&&!h.once&&!h.supplemental&&!h.isSharedWorkout);
  if(current.some(h=>h.sessionNumber===index+1))return null;
  const useCurrent=current.some(h=>atVenue(h)&&h.closureKind==='finished'&&!h.partial&&health(h)===false&&completed(h,'dbpress',venue));
  // Never demote an established machine reference, even if its status is
  // presently unconfirmed. Keep an already chosen dumbbell reference stable.
  if(history.some(h=>atVenue(h)&&h.originalPlan?.includes('press')&&h.logs?.some(z=>
      z.k==='press'&&z.gym===venue&&z.status==='complete'&&z.reps>0)))return null;
  if(!useCurrent&&(source.confirmed||current.some(h=>['upperA','upperB','fullA','fullB'].includes(h.sessionKind))||
      !practicedAtVenue(history,'dbpress',venue,now,health,dayKey)))return null;
  const next=allocate('press','dbpress'), keys=rows.map(r=>r.k==='press'?'dbpress':r.k);
  if(!Array.isArray(next)||!equal(next.map(r=>r.k),keys))return null;
  const valid=next.every((r,i)=>{
   const previous=rows[i];
   if(r.k!=='dbpress'||!useCurrent)return equal(doseWithoutKey(r),doseWithoutKey(previous));
   // An approved, already trained repère gets its own history-based dose.
   // Preserve the other rows, repetition format and rest; do not score
   // the branch against imaginary logged work on the unconfirmed machine.
   const steady=({k,sets,minutes,...dose})=>dose;
   return equal(steady(r),steady(previous))&&Number.isInteger(r.sets)&&r.sets>=previous.sets&&r.sets<=previous.sets+1;
  });
  return valid?{rows:next,key:'dbpress',replaces:'press'}:null;
 }
 return {select,selectConfirmedPress};
});
