// A and B retain their cadence. Only the repeated last A can trade redundant assistance.
const STRIDE_BEGINNER_WEEK_COMPLEMENT='beginner-week-complement';
function strideBeginnerWeekComplementScope(p,now){
 return !!p&&[5,6].includes(p.frequency)&&['balanced','muscle'].includes(p.focus)&&
  (p.secondary||[]).every(k=>['balanced','muscle','maintenance'].includes(k))&&
  !p.trial&&!p.onceKind&&!strideAtHome()&&!strideProgramLayout(p)&&!p.stridePendingLayout&&
  d.level==='beginner'&&['new','returning'].includes(d.strideResistanceExperience)&&strideAge()>=18&&d.strideGymConfirmed===true&&
  (!p.gym||p.gym===gymName())&&!gyms[gymName()]?.archived&&!String(p.sports||'').trim()&&!(p.sportFrequency>0)&&
  !p.eventName&&!p.eventDate&&(!p.sportPriority||p.sportPriority==='auto')&&coachScreenAllows(d.coachScreen)&&
  !(d.coachRestrictions||[]).length&&!(d.movementRestrictions||[]).length&&!(d.painExcluded||[]).length&&
  !hardFatigue(now)&&!strideRecentHealthSignal(now)&&readinessState(now).factor===1&&!externalExposure(now).muscles.size&&
  ['press','row','leg','curl','calf'].every(k=>exercisePresent(k)&&safeAvailable(k));
}
function strideThirdAComplement(p,kind,mins,now,opts,factor,tired,ext,ready,event,baseline,pool,allocate){
 if(p.strideWeekStrategy!==STRIDE_BEGINNER_WEEK_COMPLEMENT||kind!=='fullA'||mins<45||mins>60||
    d.active||opts.strideThirdProbe||opts.forceCheck||opts.chooseTraining||factor!==1||tired||
    ext.hard||ext.muscles.size||ready.factor!==1||event.factor!==1||
    !strideBeginnerWeekComplementScope(p,now))return null;
 const week=weekKinds(p),days=week.flatMap((k,i)=>['fullA','fullB'].includes(k)?[i]:[]);
 const n=p.completed%p.frequency,base=p.completed-n;
 if(days.length!==3||n!==days[2]||week[days[0]]!=='fullA'||week[days[1]]!=='fullB'||
    baseline.some(x=>muscleFor(x.k)==='calves')||!['press','row','leg','curl'].every(k=>baseline.some(x=>x.k===k)))return null;
 for(let i=0;i<2;i++){
  const first=coachPrescription(mins,{...p,completed:base+days[i]},now,{...opts,futurePreview:true,strideThirdProbe:true});
  if(!first.valid||first.plan.some(k=>muscleFor(k)==='calves')||i===0&&!first.plan.includes('curl'))return null;
  if(opts.futurePreview)continue;
  const venue=gymName(),exact=(d.history||[]).filter(h=>h?.programId===p.id&&h.sessionNumber===base+days[i]+1&&!h.once&&!h.supplemental&&!h.isSharedWorkout);
  if(exact.length!==1)return null;
  const h=exact[0];
  if(h.sessionKind!==week[days[i]]||h.gym!==venue||h.originalGym&&h.originalGym!==venue||h.closureKind!=='finished'||
     h.partial||h.shortened||h.feedback?.stopReason||strideHistoryHealthSignal(h)||
     !Number.isFinite(h.end)||h.end>now||h.end<now-7*86400000||h.end<(Number(p.started)||0)||
     (h.resumeEvents||[]).some(e=>e.fromGym!==venue||e.toGym!==venue))return null;
  if(!Array.isArray(h.logs)||!h.logs.length||h.logs.some(z=>muscleFor(z.k)==='calves'&&z.status==='complete'))return null;
  if(i===0){
   const sets=h.originalPrescription?.curl?.sets;
   if(!Number.isInteger(sets)||sets<2||new Set(h.logs.filter(z=>z.k==='curl'&&z.status==='complete'&&z.gym===venue&&['normal','easy'].includes(z.feel)&&Number.isInteger(z.reps)&&z.reps>0&&Number.isInteger(z.setNumber)&&z.setNumber>=1&&z.setNumber<=sets).map(z=>z.setNumber)).size!==sets)return null;
  }
 }
 const old=baseline.find(r=>r.k==='curl'),proposed=allocate(pool.filter(k=>k!=='calf').map(k=>k==='curl'?'calf':k));
 const calf=proposed.find(x=>x.k==='calf'),minutes=x=>x.reduce((n,r)=>n+r.minutes,0);
 if(!calf||calf.sets!==old.sets||proposed.length!==baseline.length||minutes(proposed)>minutes(baseline)||
    proposed.some(x=>x.k==='curl')||baseline.some(x=>x!==old&&!proposed.some(y=>y.k===x.k&&y.sets===x.sets&&y.rest===x.rest&&y.reps===x.reps)))return null;
 return proposed;
}
