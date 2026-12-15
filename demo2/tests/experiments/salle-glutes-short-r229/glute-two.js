function strideTwoSessionGluteBalance(p,kind,mins,now,opts,factor,tired,ext,ready,event,baseline,pool,allocate){
 if(kind!=='fullB'||p.frequency!==2||p.focus!=='glutes'||!p.secondary?.includes('balanced')||
    p.secondary.some(x=>!['balanced','muscle','maintenance'].includes(x))||p.trial||p.onceKind||strideProgramLayout(p)||
    p.stridePendingLayout||strideAtHome()||!(strideAge()>=18)||!['beginner','regular'].includes(d.level)||
    !d.strideGymConfirmed||d.active||opts.strideGluteBalanceProbe||opts.forceCheck||opts.chooseTraining||
    factor!==1||tired||ext.hard||ext.muscles.size||ready.factor!==1||event.factor!==1||hardFatigue(now)||
    strideRecentHealthSignal(now)||!coachScreenAllows(d.coachScreen)||(d.painExcluded||[]).length||
    (d.coachRestrictions||[]).length||(d.movementRestrictions||[]).length||p.completed%2!==1||
    baseline.some(x=>muscleFor(x.k)==='quads'))return null;
 const hip=baseline.find(x=>x.k==='hip'),press=baseline.find(x=>x.k==='press'),leg=pool.find(k=>k==='leg'&&exercisePresent(k)&&safeAvailable(k));
 if(!hip||!press||!leg||!baseline.some(x=>muscleFor(x.k)==='back')||
    !exercisePresent(hip.k)||!exercisePresent(press.k))return null;
 const first=coachPrescription(mins,{...p,completed:p.completed-1},now,{...opts,futurePreview:true,strideGluteBalanceProbe:true});
 if(!first.valid||!first.plan.includes('press')||!first.plan.includes('hip')||first.plan.some(k=>muscleFor(k)==='quads'))return null;
 // A current second session requires comparable work from the actual first session;
 // a preview can show the same plan on the stated assumption.
 if(!opts.futurePreview){
  const venue=gymName(),records=(d.history||[]).filter(h=>h?.programId===p.id&&h.sessionNumber===p.completed&&!h.once&&!h.supplemental&&!h.isSharedWorkout);
  if(records.length!==1)return null;
  const h=records[0];
  if(h.sessionKind!=='fullA'||h.gym!==venue||h.originalGym&&h.originalGym!==venue||h.closureKind!=='finished'||
     h.partial||h.shortened||h.feedback?.stopReason||strideHistoryHealthSignal(h)||
     !Number.isFinite(h.end)||h.end>now||h.end<now-7*86400000||h.end<(Number(p.started)||0)||
     (h.resumeEvents||[]).some(e=>e.fromGym!==venue||e.toGym!==venue))return null;
  if((h.logs||[]).some(z=>muscleFor(z.k)==='quads'&&z.status==='complete'))return null;
  for(const k of ['press','hip']){
   const sets=h.originalPrescription?.[k]?.sets;
   if(!Number.isInteger(sets)||sets<2||new Set((h.logs||[]).filter(z=>z.k===k&&z.status==='complete'&&z.gym===venue&&['normal','easy'].includes(z.feel)&&Number.isInteger(z.reps)&&z.reps>0&&Number.isInteger(z.setNumber)&&z.setNumber>=1&&z.setNumber<=sets).map(z=>z.setNumber)).size!==sets)return null;
  }
 }
 const proposed=allocate(pool.filter(k=>k!=='leg').map(k=>k==='press'?leg:k));
 const dosage=(a,b)=>a&&b&&a.sets===b.sets&&a.reps===b.reps&&a.rest===b.rest;
 const total=x=>x.reduce((n,r)=>n+r.sets,0);
 if(!proposed.some(x=>x.k===leg&&x.sets>=2)||proposed.length!==baseline.length||total(proposed)>total(baseline)||
    proposed.some(x=>x.k!=='leg'&&!dosage(x,baseline.find(b=>b.k===x.k)))||
    proposed.some(x=>x.k==='press')||baseline.some(x=>x.k!=='press'&&!proposed.some(z=>z.k===x.k)))return null;
 return proposed;
}
