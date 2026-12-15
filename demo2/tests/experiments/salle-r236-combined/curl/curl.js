const strideCurlShadowToken={};
function strideCurlProtectedForecast(p,rows,now,mins){
 const days=strideCheckedWeekdays(p.strideWeekdays,p.frequency);
 if(days.length!==p.frequency||!days.includes(new Date(now).getDay())||!window.OneStrideWorkoutDays?.estimateLocalDay)return false;
 const credits=items=>items.reduce((total,r)=>{
  for(const [k,v] of Object.entries(muscleCredits(r.k)))total[k]=(total[k]||0)+v*r.sets;
  return total;
 },{});
 const forecast=[{at:now,credits:credits(rows)}];
 let protectedSlots=0;
 for(let step=1;step<=p.frequency&&p.completed+step<p.total;step++){
  const estimated=window.OneStrideWorkoutDays.estimateLocalDay(new Date(now),step,days),raw=+estimated;
  // Exact boundary: evaluate the B slot only after the current session's
  // estimated working window would have left the ledger. This is a
  // conditional forecast (not an appointment or a promise about an early start).
  const at=raw-now===604800000?raw+(mins+1)*60000:raw;
  if(estimated&&new Date(at).getDate()!==estimated.getDate())return false;
  if(!estimated||at<=now)return false;
  const q={...p,completed:p.completed+step},counts=strideGymTargetWeeklyCounts(q,at);
  // The selected movement must not increase load on the rolling ledger,
  // including a completed workout that falls near its seven-day boundary.
  for(const e of forecast)if(e.at+mins*60000>=at-604800000)
   for(const [k,v] of Object.entries(e.credits))counts[k]=(counts[k]||0)+v;
  const spec=coachPrescription(mins,q,at,{eventNow:at,futurePreview:true,curlShadow:{token:strideCurlShadowToken,counts}});
  if(!spec.valid)return false;
  if(['lowerA','lowerB'].includes(spec.kind)){
   if(!['hip','leg'].every(k=>spec.details[k]?.sets>=2))return false;
   protectedSlots++;
  }
  forecast.push({at,credits:credits(spec.plan.map(k=>({k,sets:spec.details[k].sets})))});
 }
 return protectedSlots===2;
}
function strideLyingCurlComplement(p,rows,pool,allocate,now,mins){
 if(!['hip','leg','ham','lyingham'].every(k=>exercisePresent(k)&&safeAvailable(k))||
    !strideMannequinEntry('lyingham')?.images?.length||
    JSON.stringify(muscleCredits('ham'))!==JSON.stringify(muscleCredits('lyingham')))return null;
 const old=rows.find(r=>r.k==='ham');
 if(!old||old.sets<2||!pool.includes('ham')||rows.some(r=>r.k==='lyingham')||
    !['hip','leg'].every(k=>rows.some(r=>r.k===k&&r.sets>=2)))return null;
 const schedule=strideCheckedWeekdays(p.strideWeekdays,p.frequency),clock=new Date(now);
 if(schedule.length!==p.frequency||!schedule.includes(clock.getDay()))return null;
 const dateKey=at=>new Date(at).setHours(0,0,0,0),previous=[];
 for(let i=0;i<7&&previous.length<2;i++){
  clock.setDate(clock.getDate()-1);
  if(schedule.includes(clock.getDay()))previous.push(dateKey(clock));
 }
 if(previous.length!==2)return null;
 const last=(d.history||[]).filter(h=>h?.programId===p.id&&h.sessionNumber===p.completed&&!h.once&&!h.supplemental&&!h.isSharedWorkout);
 if(last.length!==1||last[0].sessionKind!=='upperB'||last[0].closureKind!=='finished'||last[0].partial||last[0].shortened||
    last[0].gym!==gymName()||last[0].originalGym&&last[0].originalGym!==gymName()||
    last[0].feedback?.fatigue==='high'||last[0].feedback?.stopReason||strideHistoryHealthSignal(last[0])||
    !Number.isFinite(last[0].end)||dateKey(last[0].end)!==previous[0]||last[0].end>now||
    (last[0].resumeEvents||[]).some(e=>e.fromGym!==gymName()||e.toGym!==gymName()))return null;
 const session=p.completed-1;
 const h=(d.history||[]).filter(x=>x?.programId===p.id&&x.sessionNumber===session&&!x.once&&!x.supplemental&&!x.isSharedWorkout);
 if(h.length!==1)return null;
 const a=h[0],venue=gymName();
 if(a.sessionKind!=='lowerA'||a.closureKind!=='finished'||a.gym!==venue||a.originalGym&&a.originalGym!==venue||
    a.partial||a.shortened||a.feedback?.fatigue==='high'||a.feedback?.stopReason||strideHistoryHealthSignal(a)||
    !Number.isFinite(a.end)||dateKey(a.end)!==previous[1]||a.end>now||a.end<now-7*86400000||
    (a.resumeEvents||[]).some(e=>e.fromGym!==venue||e.toGym!==venue))return null;
 const expected=a.originalPrescription?.ham?.sets;
 if(!Number.isInteger(expected)||expected<2||new Set((a.logs||[]).filter(z=>z.k==='ham'&&z.status==='complete'&&
      z.gym===venue&&['normal','easy'].includes(z.feel)&&z.setNumber>=1&&z.setNumber<=expected&&z.reps>0).map(z=>z.setNumber)).size!==expected)return null;
 const next=allocate(pool.filter(k=>k!=='lyingham').map(k=>k==='ham'?'lyingham':k));
 const row=next.find(r=>r.k==='lyingham');
 if(!row||row.rest>old.rest||next.length!==rows.length||next.some(r=>r.k==='ham')||
    !rows.every(r=>r===old?JSON.stringify({...row,k:'ham',rest:old.rest,minutes:old.minutes})===JSON.stringify(r):next.some(x=>JSON.stringify(x)===JSON.stringify(r))))return null;
 // Keep the existing recovery allowance; a different machine is not a reason to rush.
 const keepRest=next.map(x=>x===row?{...x,rest:old.rest,minutes:old.minutes}:x);
 return strideCurlProtectedForecast(p,keepRest,now,mins)?keepRest:null;
}

