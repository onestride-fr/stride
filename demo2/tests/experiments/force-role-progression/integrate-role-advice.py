from pathlib import Path
import hashlib,sys
base=Path(sys.argv[1]);out=Path(sys.argv[2]);helper=Path(__file__).with_name('role-advice.cjs')
html=(base/'index.html').read_text()
assert hashlib.sha256((base/'index.html').read_bytes()).hexdigest()=='bd98fd939d5e8b5768fc3d5c019d98ce3535d1f493969367828209628b15b22d'
mod=(base/'stride-coach-force.js').read_text()
needle='module.exports={historyEvidence,decideFromHistory};'
assert mod.count(needle)==1
pure=helper.read_text().split('module.exports=')[0]
mod=mod.replace(needle,pure+'\nmodule.exports={historyEvidence,decideFromHistory,forceRoleAdvice};')
old="function strideNextProgression(p,spec){\n if(!spec?.valid||spec.supplemental)return '';"
new="""function strideForceUpcomingCue(p,spec){
 if(d.active||p!==d.program||p.onceKind||p.trial||strideAtHome()||strideJunior()||
    cyclePhase(p).phase!=='progress'||globalThis.forcePilot?.forceRoleAdvice==null)return '';
 const k=spec.plan.find(k=>spec.details[k]?.strideForceRole);
 if(!k||spec.details[k]?.strideForceReset)return '';
 const now=Date.now(),gym=gymName(),dose=spec.details[k];
 if(!safeAvailable(k)||!exercisePresent(k)||!coachScreenAllows(d.coachScreen)||
    (d.coachRestrictions||[]).length||(d.movementRestrictions||[]).length||(d.painExcluded||[]).length||
    hardFatigue(now)||readinessState(now).factor!==1||recentPainPatterns().has(movementPatterns[k])||
    strideRecentHealthSignal(now)||eventContext(p,now).stage!=='none'||
    strideExternalLocallyLoaded(Object.keys(muscleCredits(k)),now,externalSportEvents(now)))return '';
 const step=globalThis.forcePilot.forceRoleAdvice({key:k,dose,history:d.history,program:p,gym,now,dayKey:localDay,
    comparable:strideComparableProgramSample,healthSignal:strideHistoryHealthSignal});
 if(step.state!=='reps')return '';
 return '<section data-stride-progression data-stride-force-rep-cue><small>TON REPÈRE · '+esc(strideExerciseTitle(k))+
  '</small><p>Sur ce même appareil, tu as déjà gagné une répétition à charge égale. Si le geste reste maîtrisé, tu peux viser '+
  strideRepsForDisplay(step.target,dose)+' à la même charge. Rien n’est imposé.</p></section>';
}
function strideNextProgression(p,spec){
 if(!spec?.valid||spec.supplemental)return '';
 const forceCue=strideForceUpcomingCue(p,spec);
 if(forceCue)return forceCue;"""
assert html.count(old)==1
html=html.replace(old,new).replace('stride-coach-force.js?v=1"','stride-coach-force.js?v=role-cue-test"')
(out/'index.html').write_text(html)
(out/'stride-coach-force.js').write_text(mod)
