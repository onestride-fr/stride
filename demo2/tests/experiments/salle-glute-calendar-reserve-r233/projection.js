const strideGluteDraftToken={};
function strideGlutePairForecast(p,rows,now,mins){
 const days=strideCheckedWeekdays(p.strideWeekdays,2);
 if(days.length!==2||!days.includes(new Date(now).getDay())||!window.OneStrideWorkoutDays?.estimateLocalDay)return false;
 if(Math.min(Math.abs(days[0]-days[1]),7-Math.abs(days[0]-days[1]))<2)return false;
 const horizon=[];
 const expense=(items,at)=>({at,credits:items.reduce((total,r)=>{
  for(const [k,v] of Object.entries(muscleCredits(r.k)))total[k]=(total[k]||0)+v*r.sets;
  return total;
 },{})});
 horizon.push(expense(rows,now));
 for(let step=1;step<=2;step++){
  if(p.completed+step>=p.total)break;
  const projected=+window.OneStrideWorkoutDays.estimateLocalDay(new Date(now),step,days);
  if(!Number.isFinite(projected)||projected<=now)return false;
  const q={...p,completed:p.completed+step};
  const current=strideGymTargetWeeklyCounts(q,projected);
  // Deliberately include exercises near the edge of the rolling window; actual
  // completion can be later than the start by the whole chosen slot.
  for(const prior of horizon)if(prior.at+mins*60000>=projected-7*86400000){
   for(const [k,v] of Object.entries(prior.credits))current[k]=(current[k]||0)+v;
  }
  const spec=coachPrescription(mins,q,projected,{futurePreview:true,eventNow:projected,
    gluteShadow:{token:strideGluteDraftToken,counts:current}});
  if(!spec.valid||!['fullA','fullB'].includes(spec.kind)||!['hip','leg'].every(k=>spec.details?.[k]?.sets>=2))return false;
  horizon.push(expense(spec.plan.map(k=>({k,sets:spec.details[k].sets})),projected));
 }
 return horizon.length>1;
}
function strideGluteProtectedAccessory(p,baseline,pool,allocate,now,mins){
 const old=baseline.find(x=>x.k==='press');
 if(!old||baseline.some(x=>['abduct','incline','pec'].includes(x.k))||
    !pool.includes('press')||!baseline.some(x=>muscleFor(x.k)==='back'&&exercisePresent(x.k))||
    !['hip','leg','press','abduct'].every(k=>exercisePresent(k)&&safeAvailable(k))||
    !strideMannequinEntry('abduct')?.images?.length)return null;
 // Keep the existing A exposure, including chest; never infer it from a label.
 const h=(d.history||[]).filter(x=>x?.programId===p.id&&x.sessionNumber===p.completed&&!x.once&&!x.supplemental&&!x.isSharedWorkout);
 if(h.length!==1||h[0].closureKind!=='finished'||h[0].sessionKind!=='fullA'||h[0].partial||h[0].shortened||
    h[0].gym!==gymName()||h[0].originalGym&&h[0].originalGym!==gymName()||
    !Number.isFinite(h[0].end)||h[0].end<now-7*86400000||h[0].end>now||strideHistoryHealthSignal(h[0])||
    h[0].feedback?.fatigue==='high'||h[0].feedback?.stopReason||
    (h[0].resumeEvents||[]).some(e=>e.fromGym!==gymName()||e.toGym!==gymName())||
    !['hip','leg','press'].every(k=>{
     const n=h[0].originalPrescription?.[k]?.sets;
     return n>=2&&new Set(h[0].logs.filter(z=>z.k===k&&z.gym===gymName()&&z.status==='complete'&&
       ['normal','easy'].includes(z.feel)&&z.setNumber>=1&&z.setNumber<=n&&z.reps>0).map(z=>z.setNumber)).size===n;
    }))return null;
 const project=allocate(pool.filter(k=>k!=='abduct').map(k=>k==='press'?'abduct':k));
 const row=project.find(r=>r.k==='abduct');
 if(!row||row.sets<2||row.sets>old.sets||project.length!==baseline.length||project.some(r=>r.k==='press')||
    !baseline.filter(r=>r!==old).every(r=>project.some(x=>JSON.stringify(x)===JSON.stringify(r)))||
    project.reduce((n,r)=>n+r.minutes,0)>baseline.reduce((n,r)=>n+r.minutes,0))return null;
 if(strideGlutePairForecast(p,project,now,mins))return project;
 // The optional movement may use a smaller dose only when its usual
 // allocation would displace a protected exercise downstream.
 if(row.sets>2){
  const reduced=project.map(r=>r===row?{...r,sets:2,minutes:strideSeriesMinutes(2,r.rest,r.reps)}:r);
  if(strideGlutePairForecast(p,reduced,now,mins))return reduced;
 }
 return null;
}
