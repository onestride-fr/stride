from pathlib import Path
import subprocess, sys
p=Path(sys.argv[1]); s=p.read_text()
assert subprocess.check_output(['git','hash-object',str(p)],text=True).strip()=='e0c4583133787f910861fc69f2d048bf52c5aa9f'
old="""function strideNextProgression(p,spec){
 if(!spec?.valid||spec.supplemental)return '';"""
assert s.count(old)==1
s=s.replace(old,"""// Reacclimation is a short explanation for an upcoming known station, not a load,
// new stored state, technique admission, or a change to the currently open session.
function strideCycleReturnWitness(p,k,dose,now=Date.now()){
 const day=86400000,gym=gymName();
 if(p!==d.program||!p?.id||d.active||p.onceKind||p.trial||p.closed||
    !['muscle','upper','chest','back','arms','shoulders','legs','glutes'].includes(p.focus)||
    p.secondary?.includes('strength')||!(goalMuscles[p.focus]||[]).includes(muscleFor(k))||!['build','progress'].includes(cyclePhase(p).phase)||
    strideJunior()||strideAtHome()||!(strideAge()>=18)||!d.strideGymConfirmed||!gyms[gym]?.present?.includes(k)||
    gyms[gym]?.absent?.includes(k)||!['press','row','leg','lat','ham','shoulder','hip'].includes(k)||
    !safeAvailable(k)||!coachScreenAllows(d.coachScreen)||hardFatigue(now)||readinessState(now).factor!==1||
    d.coachRestrictions?.length||d.movementRestrictions?.length||d.painExcluded?.length||
    strideRecentHealthSignal(now)||eventContext(p,now).stage!=='none'||
    strideExternalLocallyLoaded(Object.keys(muscleCredits(k)),now,externalSportEvents(now))||
    !dose||!Number.isInteger(dose.sets)||dose.sets<2||dose.techniqueIntro||dose.techniqueGuidance||
    dose.techniqueHandoff||dose.strideForceRole||dose.strengthPhase||dose.replacementBaseline||
    dose.cycleTarget&&['reps','load','ease','reps_advisory'].includes(dose.cycleTarget.action))return '';
 const attempts=strideRecentAttemptDays(k,now,3,{windowDays:56});
 const last=attempts.at(-1)?.h;
 if(!last||!Number.isFinite(last.end)||!Number.isFinite(now)||now<last.end)return '';
 const recent=now-last.end<=14*day;
 const n=recent?3:2;
 if(attempts.length<n)return '';
 const selected=attempts.slice(-n), samples=selected.map(a=>strideCycleSample(a,k,dose,gym,p,false,false));
 if(samples.some(x=>!x?.length)||samples[0][0].kg!==samples[1][0].kg||
    samples[1].some((row,i)=>row.reps<samples[0][i].reps))return '';
 const [a,b,c]=selected.map(x=>x.h);
 if(!(a.end<b.start&&b.end-a.end<=14*day))return '';
 const gap=recent?c.start-b.end:now-b.end;
 if(!(gap>14*day&&gap<=35*day)||recent&&!(c.start<c.end&&c.end<=now))return '';
 return recent?'second':'first';
}
function strideCycleReturnPreview(p,spec){
 const now=Date.now();
 for(const k of spec.plan){
  const state=strideCycleReturnWitness(p,k,spec.details[k],now);
  if(!state)continue;
  const text=state==='first'
   ?'Cela fait plus de deux semaines depuis ton dernier passage comparable sur ce poste. Retrouve un repère confortable ; le Coach réévaluera après deux passages rapprochés.'
   :'Tu as déjà repris ce mouvement depuis la pause. Garde un repère confortable sur ce deuxième passage ; le Coach réévaluera ensuite avec les deux résultats comparables.';
  return '<section data-stride-progression data-stride-cycle-return="'+state+'" data-stride-cycle-return-key="'+esc(k)+'"><small>TON REPÈRE · '+esc(strideExerciseTitle(k))+'</small><p>'+esc(text)+'</p></section>';
 }
 return '';
}
function strideNextProgression(p,spec){
 if(!spec?.valid||spec.supplemental)return '';""")
const_anchor=" if(forceCue)return forceCue;"
assert s.count(const_anchor)==1
s=s.replace(const_anchor,const_anchor+"\n const returnNote=strideCycleReturnPreview(p,spec);\n if(returnNote)return returnNote;")
p.write_text(s)
