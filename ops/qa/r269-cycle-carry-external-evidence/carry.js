// Read-only handoff. Previous-cycle evidence is descriptive, never an input
// to the current cycle's load or dose decisions.
function strideCycleCarryReference(p,k,dose,now,gym){
 if(d.active||p!==d.program||!p?.id||p.trial||p.onceKind||p.closed||
    !Number.isInteger(p.completed)||p.completed<0||!Number.isInteger(p.frequency)||
    p.completed>=p.frequency||!Number.isFinite(p.started)||p.started>now||
    p.gym&&p.gym!==gym||!d.strideGymConfirmed||!safeAvailable(k)||
    !gyms[gym]?.present?.includes(k)||gyms[gym]?.absent?.includes(k)||
    !['press','row','leg','lat','ham','shoulder','hip'].includes(k)||
    !Number.isInteger(dose?.sets)||dose.sets<2||!Number.isInteger(dose.rest)||dose.rest<1||
    !/^\d+\s*[-–]\s*\d+$/.test(dose.reps)||dose.strideForceRole||dose.strengthPhase||
    ['reps','load','ease'].includes(dose.cycleTarget?.action)||dose.techniqueIntro||dose.techniqueGuidance||dose.techniqueHandoff||dose.replacementBaseline||
    !coachScreenAllows(d.coachScreen)||d.coachRestrictions?.length||d.movementRestrictions?.length||
    d.painExcluded?.length||hardFatigue(now)||readinessState(now).factor!==1||
    eventContext(p,now).stage!=='none'||strideRecentHealthSignal(now)||
    strideExternalLocallyLoaded(Object.keys(muscleCredits(k)),now,externalSportEvents(now)))return null;
 const history=d.history||[];
 // A skipped or replaced exercise is an actual exposure, even with no
 // original-station series. Do not ignore it to recover older good samples.
 const has=(h)=>h.originalPlan?.includes(k)||h.logs?.some(z=>z?.k===k)||
  h.skips?.includes(k)||h.skipEvents?.some(z=>z?.k===k);
 if(history.some(h=>h.programId===p.id&&has(h)))return null;
 const prev=d.programHistory?.at(-1);
 const day=86400000;
 const secondary=x=>Array.isArray(x)?[...new Set(x)].sort().join('|'):'';
 if(!prev?.id||prev.id===p.id||prev.trial||!Number.isFinite(prev.total)||prev.total<1||
    !Number.isInteger(prev.completed)||prev.completed<prev.total||!Number.isFinite(prev.closed)||
    prev.closed>p.started||now-prev.closed>14*day||prev.gym&&prev.gym!==gym||prev.focus!==p.focus||
    prev.frequency!==p.frequency||prev.method!==p.method||secondary(prev.secondary)!==secondary(p.secondary))return null;
 const actual=history.filter(h=>has(h)&&!h.once&&!h.supplemental&&!h.isSharedWorkout&&
   Number.isFinite(h.end||h.stoppedAt||h.start)&&(h.end||h.stoppedAt||h.start)<=now)
  .sort((a,b)=>(a.end||a.stoppedAt||a.start)-(b.end||b.stoppedAt||b.start)).slice(-2);
 if(actual.length!==2)return null;
 const [first,second]=actual;
 if(actual.some(h=>{const z=h.originalPrescription?.[k];return z?.techniqueGuidance||z?.techniqueIntro||z?.techniqueHandoff;}))return null;
 if(!(first.programId===prev.id&&second.programId===prev.id&&first.end<second.start&&
    second.end<=prev.closed&&now-second.end<=14*day&&second.end-first.end<=14*day&&
    localDay(first.end)!==localDay(second.end)))return null;
 // Work recorded since the reference takes precedence over that
 // reference, even if it did not move the program forward. A plan or
 // ordinary skip without any effort does not count as a new exposure.
 const moreRecentUncompared=history.some(h=>{
  if(h===second||h===first)return false;
  const when=h.end||h.stoppedAt||h.start;
  return Number.isFinite(when)&&when>second.end&&when<=now&&(
   h.logs?.some(z=>z?.k===k&&Number(z.reps)>0)||
   (has(h)&&strideHistoryHealthSignal(h))
  );
 });
 if(moreRecentUncompared)return null;
 const reps=/^(\d+)\s*[-–]\s*(\d+)$/.exec(dose.reps);
 const logs=actual.map(h=>strideCycleSample({h,logs:h.logs?.filter(z=>z?.k===k)||[],
   interrupted:strideHistoryHealthSignal(h),hard:h.logs?.some(z=>z?.k===k&&z.feel==='hard')},k,dose,gym,prev,false,false));
 if(logs.some(rows=>!rows?.length))return null;
 const [x,y]=logs;
 if(x.some((z,i)=>z.kg!==y[i].kg||z.reps<+reps[1]||y[i].reps<+reps[1]||
    z.reps>+reps[2]||y[i].reps>+reps[2]||y[i].reps<z.reps))return null;
 const previous=second.originalPrescription?.[k]?.cycleTarget;
 return {kg:y[0].kg,state:previous?.action==='reps'&&previous.kg===y[0].kg&&
  Number.isInteger(previous.target)&&y[previous.slot-1]?.reps<previous.target?'consolidate':'reference'};
}
