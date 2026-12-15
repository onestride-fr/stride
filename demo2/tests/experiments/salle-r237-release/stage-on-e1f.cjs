'use strict';
const fs=require('node:fs'),crypto=require('node:crypto'),assert=require('node:assert/strict');
const [src,out]=process.argv.slice(2);
let html=fs.readFileSync(src,'utf8');
assert.equal(crypto.createHash('sha256').update(html).digest('hex'),'54806b6b80273390cac74c5570b08757ec0a453c7adbf77a810568d5a67be130');
const replace=(a,b)=>{assert.equal(html.split(a).length,2,a);html=html.replace(a,()=>b);};
replace("   !program.secondary?.includes('strength')&&!d.active&&!strideAtHome()&&!strideJunior();",`   !program.secondary?.includes('strength')&&!strideAtHome()&&!strideJunior();
 if(continuity&&d.active){
  const active=d.active;
  // Match the exact resumed workout; do not transfer the plan's momentum
  // to a shared/supplemental workout or to a different machine/location.
  if(active.programId!==program.id||active.gym!==gym||active.once||active.supplemental||active.isSharedWorkout||
     (active.resumeEvents||[]).some(e=>e.fromGym!==e.toGym))
   return {state:'reference',trainingContextChanged:true};
  if(active.partial||strideHistoryHealthSignal(active)||
     (active.logs||[]).some(z=>z.k===k&&['hard','pain'].includes(z.feel)))
   return {state:'recover'};
 }`);
replace("function strideSeriesBudget(p,pool,now,opts={}){",`function strideDoubleProgressionHold({p,k,desired,rest,reps,opts,now}){
 // Preserve a single previously tolerated dose instead of adding a set
 // just as an actionable repetition/load cue has been earned.
 if(![3,4].includes(desired)||!['press','row','leg','hip','lat'].includes(k)||
    !p?.id||!['muscle','upper','chest','back','arms','shoulders','legs','glutes'].includes(p.focus)||
    p.onceKind||p.trial||p.frequency!==4||!['progress','build'].includes(cyclePhase(p).phase)||
    p.secondary?.includes('strength')||['two','three'].includes(d.strideSeriesPreference)||d.active||
    strideAtHome()||strideJunior()||!exercisePresent(k)||!safeAvailable(k)||
    opts.home||opts.futurePreview||opts.strength||opts.chooseTraining||opts.protectRecent||(opts.factor??1)!==1||
    !coachScreenAllows(d.coachScreen)||(d.coachRestrictions||[]).length||(d.movementRestrictions||[]).length||(d.painExcluded||[]).length||
    strideRecentHealthSignal(now)||hardFatigue(now)||readinessState(now).factor!==1||
    eventContext(p,opts.eventNow??now).stage!=='none'||externalExposure(now).hard)return false;
 const prior=desired-1,old={sets:prior,reps,rest},gym=gymName();
 if(strideVolumeEvidence(k,now,gym,false,p)!==prior)return false;
 const pair=strideRecentAttemptDays(k,now);
 if(pair.length!==2||pair.some(({h})=>!Number.isInteger(h.originalPrescription?.[k]?.rest)||
    h.originalPrescription[k].rest!==rest||(h.resumeEvents||[]).some(e=>e.fromGym!==e.toGym)))return false;
 const answer=strideProgressionDecision(k,old,now,gym,p,externalSportEvents(now));
 return ['reps','load','stable_reps'].includes(answer.state);
}
function strideSeriesBudget(p,pool,now,opts={}){`);
replace('if(recoveryProbe)remaining+=recoveryProbe.minutes;\nreturn strideNoticeWithoutDirectTarget(p,{plan,details,kind,remaining,warnings,valid:true},mins,now,opts,factor,ready,event,tired,ext)}',`if(recoveryProbe)remaining+=recoveryProbe.minutes;
const heldAnchor=!recoveryProbe&&plan.find(k=>{
 const row=details[k];
 return row&&!row.strengthPhase&&!row.strideForceRole&&!row.techniqueIntro&&!row.techniqueHandoff&&
    strideDoubleProgressionHold({p,k,desired:row.sets,rest:row.rest,reps:row.reps,opts:strideLowerOptions,now});
});
if(heldAnchor){
 const row=details[heldAnchor],prior=row.sets-1,shorter=strideSeriesMinutes(prior,row.rest,row.reps);
 if(shorter>0&&shorter<=row.minutes){
  remaining+=row.minutes-shorter;
  details[heldAnchor]={...row,sets:prior,minutes:shorter,doubleProgressionPriority:true};
 }
}
return strideNoticeWithoutDirectTarget(p,{plan,details,kind,remaining,warnings,valid:true},mins,now,opts,factor,ready,event,tired,ext)}`);
replace(' const lead=spec.plan.find(k=>spec.details[k]?.homeStrengthAnchor)||spec.plan.find(k=>!isTimed(k)&&strideCompound(k));',
 ' const lead=spec.plan.find(k=>spec.details[k]?.homeStrengthAnchor)||spec.plan.find(k=>spec.details[k]?.doubleProgressionPriority)||spec.plan.find(k=>!isTimed(k)&&strideCompound(k));');
fs.writeFileSync(out,html,{flag:'wx'});

