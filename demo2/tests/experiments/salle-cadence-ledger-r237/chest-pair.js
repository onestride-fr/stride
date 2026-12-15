const stridePecPairProbe={};
function stridePecPairForecast(p,original,varied,now,mins){
 const days=strideCheckedWeekdays(p.strideWeekdays,p.frequency);
 if(days.length!==2||!window.OneStrideWorkoutDays?.estimateLocalDay||!days.includes(new Date(now).getDay()))return false;
 const gap=Math.abs(days[0]-days[1]);
 if(Math.min(gap,7-gap)<2)return false;
 const calc=rows=>rows.reduce((sum,r)=>{
  for(const [k,v] of Object.entries(muscleCredits(r.k)))sum[k]=(sum[k]||0)+r.sets*v;
  return sum;
 },{});
 const safe=(rows,reduceWithOther)=>{
  const list=[{at:now,credits:calc(rows)}],tracks=[];
  for(let i=1;i<=2;i++){
   const at=+window.OneStrideWorkoutDays.estimateLocalDay(new Date(now),i,days);
   if(!Number.isFinite(at)||at<=now)return null;
   const q={...p,completed:p.completed+i},counts=strideGymTargetWeeklyCounts(q,at);
   for(const h of list)if(h.at+mins*60000>=at-604800000)
    for(const [k,v] of Object.entries(h.credits))counts[k]=(counts[k]||0)+v;
   const plan=coachPrescription(mins,q,at,{futurePreview:true,eventNow:at,pecProbe:{token:stridePecPairProbe,counts}});
   if(!plan.valid||!plan.details.press||plan.details.press.sets<2)return null;
   const protectedMoves=plan.plan.filter(k=>!isTimed(k)&&strideCompound(k));
   const anchor=plan.details.press;
   tracks.push({kind:plan.kind,press:[anchor.sets,anchor.reps,anchor.rest],other:protectedMoves});
   list.push({at,credits:calc(plan.plan.map(k=>({k,sets:plan.details[k].sets})))});
  }
  return tracks;
 };
 const before=safe(original),after=safe(varied);
 return !!before&&JSON.stringify(before)===JSON.stringify(after);
}
function stridePecPairComplement(p,rows,pool,allocate,now,mins){
 const venue=gymName(),days=strideCheckedWeekdays(p.strideWeekdays,2),clock=new Date(now);
 if(days.length!==2||!days.includes(clock.getDay())||!['press','pec'].every(k=>exercisePresent(k)&&safeAvailable(k))||
    !strideMannequinEntry('pec')?.images?.length||movementPatterns.press===movementPatterns.pec)return null;
 const prior=new Date(now);
 for(let j=0;j<7;j++){prior.setDate(prior.getDate()-1);if(days.includes(prior.getDay()))break;}
 const midnight=t=>new Date(t).setHours(0,0,0,0);
 const records=(d.history||[]).filter(h=>h?.programId===p.id&&h.sessionNumber===p.completed&&!h.once&&!h.supplemental&&!h.isSharedWorkout);
 if(records.length!==1)return null;
 const h=records[0],prev=h.originalPrescription?.press?.sets;
 if(h.sessionKind!=='fullA'||h.gym!==venue||h.originalGym&&h.originalGym!==venue||h.closureKind!=='finished'||
    h.partial||h.shortened||h.feedback?.stopReason||h.feedback?.fatigue==='high'||strideHistoryHealthSignal(h)||
    !Number.isFinite(h.end)||h.end>now||midnight(h.end)!==midnight(prior)||h.end<(Number(p.started)||0)||
    !Number.isInteger(prev)||prev<2||(h.resumeEvents||[]).some(e=>e.fromGym!==venue||e.toGym!==venue)||
    new Set((h.logs||[]).filter(z=>z.k==='press'&&z.gym===venue&&z.status==='complete'&&z.reps>0&&
      ['normal','easy'].includes(z.feel)&&Number.isInteger(z.setNumber)&&z.setNumber>=1&&z.setNumber<=prev).map(z=>z.setNumber)).size!==prev) return null;
 if((h.logs||[]).some(z=>z.k!=='press'&&!isTimed(z.k)&&muscleFor(z.k)==='chest'&&z.status==='complete'))return null;
 const old=rows.find(r=>r.k==='tri');
 if(!old||!pool.includes('tri')||rows.filter(r=>muscleFor(r.k)==='chest').map(r=>r.k).join(',')!=='press'||
   !['shoulder','lat','leg'].every(k=>rows.some(r=>r.k===k)&&exercisePresent(k)&&safeAvailable(k)))return null;
 const proposed=allocate(pool.filter(k=>k!=='pec').map(k=>k==='tri'?'pec':k)),row=proposed.find(r=>r.k==='pec');
 if(!row||row.sets<2||row.sets>old.sets||proposed.length!==rows.length||proposed.some(r=>r.k==='tri')||
    !rows.filter(r=>r!==old).every(r=>proposed.some(x=>JSON.stringify(x)===JSON.stringify(r)))||
    proposed.reduce((n,r)=>n+r.minutes,0)>rows.reduce((n,r)=>n+r.minutes,0))return null;
 if(stridePecPairForecast(p,rows,proposed,now,mins))return proposed;
 if(row.sets>2){
  const trim=proposed.map(r=>r===row?{...r,sets:2,minutes:strideSeriesMinutes(2,r.rest,r.reps)}:r);
  if(stridePecPairForecast(p,rows,trim,now,mins))return trim;
 }
 return null;
}
