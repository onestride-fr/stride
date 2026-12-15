// A supported hip hinge works the hamstrings, but is not a leg-curl equivalent.
function strideKnownHamstringHinge(k,now,venue){
 const allowed=strideVolumeEvidence(k,now,venue,false,null);
 if(!Number.isInteger(allowed)||allowed<2||allowed>4)return 0;
 const pair=strideRecentAttemptDays(k,now);
 for(const {h,logs} of pair){
  const before=h.originalPrescription?.[k];
  if(h.closureKind!=='finished'||h.originalGym&&h.originalGym!==venue||(h.resumeEvents||[]).some(e=>e.fromGym!==venue||e.toGym!==venue)||
     before?.sets!==allowed||!/^(\d+)[–-](\d+)$/.test(String(before.reps||'').trim())||
     logs.some((z,i)=>z.setNumber!==i+1||z.loadKind==='assistance'||z.gym!==venue))return 0;
  const [lo,hi]=before.reps.split(/[–-]/).map(Number);
  if(lo<8||hi>15||lo>hi||logs.some(z=>z.reps<lo||z.reps>hi))return 0;
 }
 return allowed;
}
function strideMissingHamstringStation(p,kind,mins,now,opts,factor,tired,ext,ready,event,baseline,pool,allocate){
 const venue=gymName(),g=gyms[venue],curls=['ham','lyingham','standingham'];
 if(!p||!['lowerB','lowerSplit'].includes(kind)||p.trial||p.onceKind||strideAtHome()||strideJunior()||
    !(strideAge()>=18)||!['regular','advanced'].includes(d.level)||p.focus!=='muscle'||
    (p.secondary||[]).some(x=>!['balanced','muscle','maintenance'].includes(x))||
    !(kind==='lowerSplit'?strideEligiblePPL(p):p.frequency===4&&methodFor(p)==='upperlower'&&!strideProgramLayout(p))||
    mins<35||mins>60||p.stridePendingLayout||d.strideGymConfirmed!==true||!g||g.archived||
    p.gym&&p.gym!==venue||!curls.every(k=>g.absent?.includes(k)&&!exercisePresent(k))||
    String(p.sports||'').trim()||p.sportFrequency>0||p.eventName||p.eventDate||p.sportPriority&&p.sportPriority!=='auto'||
    !coachScreenAllows(d.coachScreen)||(d.painExcluded||[]).length||(d.coachRestrictions||[]).length||(d.movementRestrictions||[]).length||
    d.active||opts.strideCurlProbe||opts.forceCheck||opts.chooseTraining||factor!==1||tired||ext.hard||ext.muscles.size||
    ready.factor!==1||event.factor!==1||hardFatigue(now)||strideRecentHealthSignal(now))return null;
 const spare=baseline.find(r=>r.k==='legext'&&r.sets>=2),anchor=baseline.find(r=>r.k==='leg');
 if(!spare||!anchor||!exercisePresent('leg')||!safeAvailable('leg')||baseline.some(r=>muscleFor(r.k)==='hamstrings'))return null;
 if(kind==='lowerB'){
  const week=weekKinds(p),i=week.indexOf('lowerA'),base=p.completed-p.completed%p.frequency;
  if(i<0||i>=p.completed%p.frequency)return null;
  const first=coachPrescription(mins,{...p,completed:base+i},now,{...opts,futurePreview:true,strideCurlProbe:true});
  if(!first.valid||first.plan.some(k=>!isTimed(k)&&muscleFor(k)==='hamstrings'))return null;
 }
 for(const key of ['kbdead','rdl']){
  if(!exercisePresent(key)||!safeAvailable(key)||movementPatterns[key]!=='hinge'||muscleFor(key)!=='hamstrings')continue;
  const established=strideKnownHamstringHinge(key,now,venue);
  if(established<2)continue;
  const proposed=allocate(pool.filter(k=>k!==key).map(k=>k==='legext'?key:k));
  const hinge=proposed.find(r=>r.k===key);
  if(!hinge||proposed.length!==baseline.length||proposed.some(r=>r.k==='legext')||
     baseline.some(r=>r!==spare&&!proposed.some(x=>x.k===r.k&&x.sets===r.sets&&x.rest===r.rest&&x.reps===r.reps)))continue;
  const n=Math.min(hinge.sets,spare.sets,established);
  if(n<2)continue;
  const cost=strideSeriesMinutes(n,hinge.rest,hinge.reps);
  if(cost>hinge.minutes)continue;
  return {rows:proposed.map(r=>r===hinge?{...r,sets:n,minutes:cost}:r),key};
 }
 return null;
}
