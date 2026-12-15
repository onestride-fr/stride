"""Isolated test only; never use the public HTML as release input."""
from pathlib import Path
import sys
html=Path(sys.argv[1]).read_text()
model=Path(__file__).with_name('local-recovery.cjs').read_text().replace('module.exports = {localRecovery};','')
adapter=r"""
function strideTestLocalRecovery(p,opts,now,plan,details,kind){
 if(!p?.id||p.onceKind||p.trial||p.focus!=='muscle'||p.secondary?.some(x=>['strength','sport'].includes(x))||
    !Number.isInteger(p.completed)||p.completed<p.frequency*2||d.level!=='advanced'||
    strideAtHome()||strideJunior()||opts.futurePreview||opts.forceCheck||opts.chooseTraining||
    d.active||!d.strideGymConfirmed||!coachScreenAllows(d.coachScreen)||
    hardFatigue(now)||readinessState(now).factor!==1||eventContext(p,opts.eventNow||now).factor!==1||
    (d.painExcluded||[]).length||(d.coachRestrictions||[]).length||(d.movementRestrictions||[]).length)
   return null;
 const gym=gymName();
 for (const k of plan){
  const dose=details[k];
  if(isTimed(k)||strideCompound(k)||!exercisePresent(k)||!safeAvailable(k)||
    dose.strideForceRole||dose.strengthPhase||['assistpull','assistdip'].includes(k))continue;
  const attempts=strideRecentAttemptDays(k,now).map(({h,logs,interrupted})=>({
   at:h.end||h.start, gym:h.gym, programId:h.programId,kind:h.sessionKind,
   interrupted,health:strideHistoryHealthSignal(h),fatigue:h.feedback?.fatigue,
   adjusted:h.originalPrescription?.[k]?.strideLocalConsolidation,
   baseline:h.originalPrescription?.[k],
   logs:logs.map(z=>({...z,gym:Object.hasOwn(z,'gym')?z.gym:h.gym}))
  }));
  const r=localRecovery({...dose,now,gym,programId:p.id,kind,
    goalSince:Math.max(Number(p.started)||0,Number(p.strideVolumeGoalChangedAt)||0),attempts});
  if(!r)continue;
  const minutes=strideSeriesMinutes(r.sets,dose.rest,dose.reps);
  if(minutes>=dose.minutes) continue;
  details[k]={...dose,sets:r.sets,minutes,strideLocalConsolidation:true,
    intensity:'Tes deux dernières séances comparables ont été fatigantes et plusieurs séries sont restées sous la cible. Une série de moins ici, sans changer l’exercice.'};
  return {k,minutes:dose.minutes-minutes};
 }
 return null;
}
"""
anchor='function coachPrescription(mins,p,now=Date.now(),opts={})'
assert html.count(anchor)==1
html=html.replace(anchor,model+'\n'+adapter+'\n'+anchor)
tail="\nreturn {plan,details,kind,remaining,warnings,valid:true}}\nfunction recoveryAlternative"
assert html.count(tail)==1
html=html.replace(tail,"\nconst recoveryProbe=strideTestLocalRecovery(p,opts,now,plan,details,kind);\nif(recoveryProbe)remaining+=recoveryProbe.minutes;"+tail)
Path(sys.argv[2]).write_text(html)
