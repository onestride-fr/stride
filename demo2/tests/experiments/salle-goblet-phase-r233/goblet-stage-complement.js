// Rotate a redundant isolation slot only after there is evidence for both
// the measured primary lift and the familiar complementary squat.
function strideGobletStageDose(k,now,venue,program=null){
 const n=strideVolumeEvidence(k,now,venue,false,program);
 if(!Number.isInteger(n)||n<2||n>4)return 0;
 const pair=strideRecentAttemptDays(k,now);
 for(const {h,logs} of pair){
  const before=h.originalPrescription?.[k];
  if(h.closureKind!=='finished'||h.originalGym&&h.originalGym!==venue||
     (h.resumeEvents||[]).some(e=>e.fromGym!==venue||e.toGym!==venue)||
     before?.sets!==n||!/^(\d+)[–-](\d+)$/.test(String(before.reps||'').trim())||
     logs.some((z,i)=>z.setNumber!==i+1||z.loadKind==='assistance'||z.gym!==venue))return 0;
  const [lo,hi]=before.reps.split(/[–-]/).map(Number);
  if(lo<8||hi>15||lo>hi||logs.some(z=>z.reps<lo||z.reps>hi))return 0;
 }
 return n;
}
function strideSquatStageComplement(p,kind,mins,now,opts,factor,tired,ext,ready,event,baseline,pool,allocate){
 const venue=gymName(),g=gyms[venue],key='kbgoblet',phase=cyclePhase(p);
 if(!p||kind!=='lowerB'||![3,4].includes(p.frequency)||!['glutes','legs','muscle','balanced'].includes(p.focus)||
    (p.secondary||[]).some(x=>!['balanced','muscle','maintenance','glutes','legs'].includes(x))||
    !['build','progress'].includes(phase.phase)||p.trial||p.onceKind||strideAtHome()||strideJunior()||
    !(strideAge()>=18)||!['beginner','regular','advanced'].includes(d.level)||
    !(p.frequency===3?['lowerpriority'].includes(methodFor(p)):['lowerpriority','upperlower'].includes(methodFor(p)))||
    strideProgramLayout(p)||p.stridePendingLayout||mins<40||mins>60||!g||g.archived||
    d.strideGymConfirmed!==true||p.gym&&p.gym!==venue||
    String(p.sports||'').trim()||p.sportFrequency>0||p.eventName||p.eventDate||p.sportPriority&&p.sportPriority!=='auto'||
    !coachScreenAllows(d.coachScreen)||(d.painExcluded||[]).length||(d.coachRestrictions||[]).length||(d.movementRestrictions||[]).length||
    d.active||opts.forceCheck||opts.chooseTraining||factor!==1||tired||ext.hard||ext.muscles.size||
    ready.factor!==1||event.factor!==1||hardFatigue(now)||strideRecentHealthSignal(now))return null;
 const spare=baseline.find(r=>r.k==='legext'&&r.sets>=2),anchor=baseline.find(r=>r.k==='leg');
 if(!spare||!anchor||!exercisePresent('leg')||!safeAvailable('leg')||
    !exercisePresent(key)||!safeAvailable(key)||movementPatterns[key]!=='squat'||!E[key]||
    (strideMannequinEntry(key)?.images?.length||0)<2||
    baseline.some(r=>['hack','belt','smithsquat','strideSquat','reverse-lunge','split-squat',key].includes(r.k)))return null;
 const legEvidence=strideGobletStageDose('leg',now,venue,p);
 const squatEvidence=strideGobletStageDose(key,now,venue);
 if(legEvidence<2||squatEvidence<2)return null;
 const proposed=allocate(pool.filter(k=>k!==key).map(k=>k==='legext'?key:k));
 const squat=proposed.find(r=>r.k===key);
 if(!squat||proposed.length!==baseline.length||proposed.some(r=>r.k==='legext')||
    baseline.some(r=>r!==spare&&!proposed.some(x=>x.k===r.k&&x.sets===r.sets&&x.rest===r.rest&&x.reps===r.reps)))return null;
 // Preserve at most the familiar dose and don't make this a progression trigger.
 const n=Math.min(squat.sets,spare.sets,squatEvidence,legEvidence);
 const cost=strideSeriesMinutes(n,squat.rest,squat.reps);
 if(n<2||cost>squat.minutes)return null;
 const rows=proposed.map(r=>r===squat?{...r,sets:n,minutes:cost}:r);
 const minutes=x=>x.reduce((s,r)=>s+r.minutes,0);
 return minutes(rows)<=minutes(baseline)?rows:null;
}
