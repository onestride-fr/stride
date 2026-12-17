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
  tri:['cablebartri'],
  cablecrunch:['crunch']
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
 function select({rows,pool,allocate,info,history,programId,venue,frequency,index,kind,now,since,health}){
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
   const source=info(old.k);
   if(!source?.allowed||source.compound||source.timed||source.perSide)continue;
   // Either prove that the identical loading was performed in another slot
   // of the current week, or keep the same already established variant.
   for(const k of pairs[old.k]){
    const target=info(k);
    if(stockKeys.includes(k)||!target?.allowed||target.compound||target.timed||target.perSide||
      !target.media||!target.confirmed||source.pattern!==target.pattern||!equal(sorted(source.credits),sorted(target.credits)))continue;
    const retained=oldSlot.length>0&&oldSlot.every(h=>h.originalPlan?.includes(k)&&!h.originalPlan.includes(old.k));
    const lastMatches=oldSlot.filter(h=>h.sessionNumber===index+1-frequency);
    const last=lastMatches.length===1?lastMatches[0]:null;
    if(oldSlot.length&&(!retained||!local(last,index+1-frequency)||!completed(last,k,venue)))continue;
    if(!retained&&!earlier.some(h=>completed(h,old.k,venue)&&!h.originalPlan.includes(k)))continue;
    const alternate=allocate(old.k,k);
    const expected=stockKeys.map(x=>x===old.k?k:x);
    if(!Array.isArray(alternate)||!equal(alternate.map(x=>x.k),expected)||
       alternate.some((x,i)=>!equal(doseWithoutKey(x),doseWithoutKey(rows[i]))))continue;
    return {rows:alternate,key:k,replaces:old.k};
   }
  }
  return null;
 }
 // Easy preparation, not a second endurance prescription. Stable by slot;
 // a never-confirmed device is not used to justify a change of support.
 function warmup({kind,index,frequency,level,experience,eligible}){
  const options=kind==='lowerA'?['walkmill','bike','ergellip']:
   kind==='lowerB'?['bike','walkmill','ergellip']:
   kind==='upperB'||kind==='pull'?(experience==='familiar'&&level!=='beginner'?['ergellip','walkmill','bike','ergrow']:['walkmill','bike','ergellip']):
   kind==='fullA'||kind==='fullB'?(index%frequency===0?['bike','walkmill','ergellip']:['walkmill','ergellip','bike']):
   ['bike','walkmill','ergellip'];
  return options.find(eligible)||null;
 }
 const complementary=Object.freeze({
  // These source stations have unambiguous support in the active catalogue.
  pec:['cableflylow','cablefly'],
  curl:['hammercurl','cablecurl']
 });
 const stationFamily=Object.freeze({pec:'machine',cableflylow:'pulley',cablefly:'pulley',lateral:'free',
   dblateral:'free',curl:'machine',hammercurl:'free',cablecurl:'pulley',tri:'pulley',
   cablebartri:'pulley',cablecrunch:'pulley',crunch:'machine',cablepress:'pulley',dbpress:'free',dbshoulder:'free',
   barbench:'bar',overheadtri:'pulley',facepull:'pulley',cablebarcurl:'pulley',cableezcurl:'pulley',
   cableflyhigh:'pulley',plank:'body',dead:'body',bird:'body',pal:'pulley'});
 function selectComplement({rows,pool,allocate,info,weights,history,programId,venue,frequency,index}){
  if(!Array.isArray(rows)||rows.length<3||!Array.isArray(history)||!Number.isInteger(index)||index<0||
     !Number.isInteger(frequency)||frequency<2||frequency>7||!programId||!venue)return null;
  const records=history.filter(h=>h?.programId===programId&&!h.once&&!h.supplemental&&!h.isSharedWorkout);
  // Never introduce a swap after a slot has been used unless all recorded
  // prescriptions for that slot already used exactly that variant.
  const observed=records.filter(h=>Number.isInteger(h.sessionNumber)&&h.sessionNumber>0&&
    (h.sessionNumber-1)%frequency===index%frequency);
  if(observed.some(h=>h.sessionNumber>=index+1||h.partial||h.shortened||h.gym!==venue||
     h.originalGym&&h.originalGym!==venue||!Array.isArray(h.originalPlan)))return null;
  if(index>=frequency&&!observed.length)return null;
  const keys=rows.map(r=>r.k);
  for(const old of rows.slice(1).filter(r=>complementary[r.k]).sort((a,b)=>
   (weights[info(b.k)?.muscle]||0)-(weights[info(a.k)?.muscle]||0))){
   const source=info(old.k);
   if(!source?.allowed||!source.confirmed||source.compound||source.timed||source.perSide||
      (weights[source.muscle]||0)<3||!keys.some(k=>info(k)?.compound&&Number(info(k)?.credits?.[source.muscle])>0)||
      !pool.includes(old.k)||old.strideForceRole||old.strengthPhase||old.techniqueIntro||old.techniqueGuidance||old.techniqueHandoff)continue;
   for(const k of complementary[old.k]){
    const target=info(k);
    if(keys.includes(k)||keys.some(x=>stationFamily[x]===stationFamily[k]&&info(x)?.muscle===source.muscle)||
       !target?.allowed||!target.confirmed||!target.media||target.compound||target.timed||target.perSide||
       source.pattern!==target.pattern||!equal(sorted(source.credits),sorted(target.credits))||
       observed.some(h=>h.originalPlan.includes(old.k)||!h.originalPlan.includes(k)))continue;
    const alternate=allocate(old.k,k);
    const expected=keys.map(x=>x===old.k?k:x);
    if(!Array.isArray(alternate)||!equal(alternate.map(x=>x.k),expected)||
       alternate.some((x,i)=>!equal(doseWithoutKey(x),doseWithoutKey(rows[i]))))continue;
    return {rows:alternate,key:k,replaces:old.k};
   }
  }
  return null;
 }
 return {select,warmup,selectComplement};
});
