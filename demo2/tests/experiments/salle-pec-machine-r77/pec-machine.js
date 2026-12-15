// Experimental plan rotation for a new machine-based pectoral programme.
// A keeps the usual flat press; the alternate day may use a confirmed incline machine.
const STRIDE_PEC_MACHINE_WEEK='priority-pec-machine';
function stridePecMachineConcern(now){
 return (d.history||[]).some(h=>{
  const at=h?.end||h?.stoppedAt||h?.start;
  return Number.isFinite(at)&&at<=now&&at>=now-7*86400000&&
   (h.feedback?.stopReason||h.feedback?.interpretation?.pain||h.feedback?.fatigue==='high'||
    !!String(h.feedback?.note||'').trim()||(h.logs||[]).some(z=>z?.feel==='pain'||z?.reason==='pain')||
    (h.skipEvents||[]).some(z=>z?.reason==='pain'||!!String(z?.note||'').trim()));
 });
}
function stridePecMachineContext(p,now){
 return !!p&&[2,3].includes(p.frequency)&&p.focus==='chest'&&
  (p.secondary||[]).every(k=>['balanced','muscle','maintenance','fat'].includes(k))&&
  !p.coachSplit&&!p.stridePendingLayout&&!p.trial&&!p.onceKind&&!strideAtHome()&&strideAge()>=18&&d.strideGymConfirmed===true&&
  (d.level==='beginner'||d.level==='regular'&&['new','returning'].includes(d.strideResistanceExperience))&&
  (!p.gym||p.gym===gymName())&&!gyms[gymName()]?.archived&&!p.eventName&&!p.eventDate&&(!p.sportPriority||p.sportPriority==='auto')&&
  (!String(p.sports||'').trim()||strideFoundationSportReady(p,now))&&
  coachScreenAllows(d.coachScreen)&&!((d.coachRestrictions||[]).length||(d.movementRestrictions||[]).length||(d.painExcluded||[]).length)&&
  !hardFatigue(now)&&!stridePecMachineConcern(now)&&readinessState(now).factor===1&&!externalExposure(now).muscles.size&&
  ['press','incline'].every(k=>exercisePresent(k)&&safeAvailable(k));
}
function stridePecMachineChange(p,kind,mins,now,opts,factor,tired,ext,ready,event,baseline,pool,allocate){
 if(p.strideWeekStrategy!==STRIDE_PEC_MACHINE_WEEK||!['upperB','fullB'].includes(kind)||mins<45||mins>60||
    d.active||opts.chooseTraining||opts.forceCheck||factor!==1||tired||ext.hard||ext.muscles.size||ready.factor!==1||event.factor!==1||
    !stridePecMachineContext(p,now))return null;
 const old=baseline.find(r=>['barbench','dbpress'].includes(r.k)&&!exercisePresent(r.k));
 if(!old||baseline.some(r=>r.k==='incline')||!pool.includes(old.k)||!baseline.some(r=>muscleFor(r.k)==='back'))return null;
 const proposed=allocate(pool.filter(k=>k!=='incline').map(k=>k===old.k?'incline':k)), row=proposed.find(x=>x.k==='incline');
 if(!row||row.sets!==old.sets||proposed.length!==baseline.length||proposed.some(r=>r.k===old.k))return null;
 const differs=(a,b)=>a.sets!==b.sets||a.rest!==b.rest||a.reps!==b.reps;
 if(baseline.some(b=>b!==old&&!proposed.some(x=>x.k===b.k&&!differs(x,b))))return null;
 const minutes=a=>a.reduce((n,r)=>n+r.minutes,0);
 return minutes(proposed)<=minutes(baseline)?proposed:null;
}
