'use strict';
// Experimental read-only probe. No write to profile, programme, logs, or active workout.
// A caller must compare the predicted horizon with completed-step native replays.
// Dates are integer relative millis; credit units are quarter sets (pullH shoulder credit is .25).
function probeR237Horizon(p,minutes,now,current){
 if(!globalThis.__onestrideIsolatedReserveProbe||d.active||p?.focus!=='strength'||p.frequency!==3||
    p.onceKind||p.trial||!['regular','advanced'].includes(d.level)||d.strideResistanceExperience!=='familiar'||
    !d.strideGymConfirmed||strideAtHome()||strideJunior()||!(strideAge()>=18)||
    !coachScreenAllows(d.coachScreen)||strideRecentHealthSignal(now)||readinessState(now).factor!==1||
    hardFatigue(now)||externalExposure(now).muscles.size||
    (d.painExcluded||[]).length||(d.coachRestrictions||[]).length||(d.movementRestrictions||[]).length||
    strideCheckedWeekdays(p.strideWeekdays,p.frequency).length!==3||!current?.valid||current.supplemental)return null;
 const day=86400000, origin=now-7*day;
 const convert=credits=>Object.fromEntries(Object.entries(credits).map(([g,v])=>[g,v*4]));
 const input={},usage=[];
 function addCredits(to,k,sets){
  for(const [g,v] of Object.entries(muscleCredits(k))){input[g]=goalCap(p,g)*4;to[g]=(to[g]||0)+v*sets;}
 }
 for(const h of recordedSessions())for(const z of h.logs){
  const at=z.date||h.end;
  if(!Number.isSafeInteger(at)||at<origin||at>now||!strideSeriesLogged(z)||z.feel==='pain')continue;
  // A boundary set stamped at this very millisecond still counts.
  const credits={};addCredits(credits,z.k,1);usage.push({day:Math.min(now-origin-1,at-origin),credits:convert(credits)});
 }
 const requiredByKind={fullA:[['pushH','incline'],['pullH'],['squat']],fullB:[['pushH','incline'],['pullV'],['hinge','hipExt']]};
 const scoped=(spec,when)=>{
  const roles=requiredByKind[spec.kind]; if(!roles)return null;
  const required=[];
  for(const patterns of roles){
   const id=spec.plan.find(k=>patterns.includes(movementPatterns[k])&&strideCompound(k)&&Number(spec.details[k]?.sets)>=2&&exercisePresent(k)&&safeAvailable(k));
   if(!id)return null;
   required.push({role:patterns[0],sets:spec.details[id].sets,ids:[id]});
  }
  const pack=(id,plan)=>{
   const credits={};let time=0;for(const k of plan){
    const q=spec.details[k];
    if(!Number.isFinite(q?.minutes))return null;
    time+=q.minutes;
    if(!isTimed(k))addCredits(credits,k,q.sets);
   }
   return {id,minutes:Math.ceil(time),credits:convert(credits),eligible:plan.every(k=>safeAvailable(k)&&exercisePresent(k)),
    anchors:required.filter(r=>plan.includes(r.ids[0])).map(r=>({role:r.role,id:r.ids[0],sets:r.sets}))};
  };
  const selected=pack('as-prescribed',spec.plan); if(!selected)return null;
  // Cutting one movable secondary family does not select a new exercise or dose.
  const optional=spec.plan.filter(k=>!isTimed(k)&&!strideCompound(k)&&!required.some(r=>r.ids.includes(k)));
  const choices=[selected,...optional.map(k=>pack('without:'+k,spec.plan.filter(id=>id!==k)))];
  return {day:when-origin,minutes,required,options:choices.filter(Boolean)};
 };
 const slots=[scoped(current,now)];
 if(!slots[0])return {status:'current-anchor-incomplete'};
 for(let offset=1;offset<=2;offset++){
  const i=p.completed+offset, forecast=strideProjectedSessionDate(p,i,now);
  if(!Number.isFinite(forecast))return {status:'no-projected-date'};
  const projected=coachPrescription(minutes,{...p,completed:i},forecast,{futurePreview:true});
  if(!projected.valid||projected.supplemental)return {status:'future-not-eligible',offset};
  const s=scoped(projected,forecast);if(!s)return {status:'forecast-anchor-incomplete',offset};
  slots.push(s);
 }
 // Use inclusive rolling window and conservative same-time aggregate for planned slots.
 return reserveHorizon({slots,usage,caps:input,windowDays:7*day+1,maxNodes:2048});
}
