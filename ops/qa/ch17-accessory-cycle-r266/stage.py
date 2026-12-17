from pathlib import Path
import sys,subprocess
p=Path(sys.argv[1])
assert subprocess.check_output(['git','hash-object',str(p)],text=True).strip()=='e0c4583133787f910861fc69f2d048bf52c5aa9f'
s=p.read_text()
def once(x,y):
 global s
 assert s.count(x)==1,x
 s=s.replace(x,y)
once("function strideCycleTargetForRow(p,row,now){","""// Ordinary hypertrophy at additional, explicitly confirmed fixed stations.
const strideCycleHypertrophyStations=new Set(['lateral','hack']);
function strideCycleTargetForRow(p,row,now){""")
once("expanded=strideCycleAdditionalFixedStations.has(k);","""accessory=strideCycleHypertrophyStations.has(k)&&
   ['muscle','upper','chest','back','arms','shoulders','legs','glutes'].includes(p.focus)&&!p.secondary?.includes('strength'),
   expanded=strideCycleAdditionalFixedStations.has(k)||accessory;""")
once(""" return strideCycleWorkTarget({attempts,extras,key:k,dose:row,gym,program:p,now,phase:cyclePhase(p).phase,decision});
}""",""" const target=strideCycleWorkTarget({attempts,extras,key:k,dose:row,gym,program:p,now,phase:cyclePhase(p).phase,decision});
 if(!accessory)return target;
 // Advice, not a prescription: authorize one repetition only if that
 // exact slot already progressed. Never prescribe a higher load here.
 if(target.action!=='reps')return target.action==='hold'?target:null;
 const before=strideCycleSample(attempts[0],k,row,gym,p,false,false);
 const after=strideCycleSample(attempts[1],k,row,gym,p,false,false);
 const first=before?.[target.slot-1],second=after?.[target.slot-1];
 if(!first||!second||second.reps<=first.reps)return {action:'hold',reason:'maintain'};
 // The last two completed samples must both postdate any intervening,
 // explicitly reported partial fatigue stop for this planned station.
 const interrupted=recordedSessions(true).some(h=>{
  const prior=h.originalPrescription?.[k];
  return h.partial&&h.feedback?.stopReason==='fatigue'&&h.programId===p.id&&h.gym===gym&&
    h.end>attempts[0].h.end&&h.end<=now&&h.originalPlan?.includes(k)&&
    prior?.sets===row.sets&&prior.reps===row.reps&&prior.rest===row.rest&&
    h.logs.some(z=>z.status==='complete');
 });
 return interrupted?{action:'hold',reason:'recover'}:{...target,action:'reps_advisory'};
}""")
once("map(k=>({k,action:details[k].cycleTarget.action}));","map(k=>({k,action:details[k].cycleTarget.action==='reps_advisory'?'reps':details[k].cycleTarget.action}));")
once("function strideCycleTargetText(step){","""function strideCycleTargetText(step){
 if(step.action==='reps_advisory')return 'Option : une répétition de plus sur la série '+step.slot+' (cible '+step.target+') à la même charge, si le geste reste maîtrisé. Rien n’est imposé.';""")
once(" const lead=spec.plan.find(k=>spec.details[k]?.homeStrengthAnchor)||",""" const optionalAnchor=spec.plan.find(k=>spec.details[k]?.cycleTarget?.action==='reps_advisory');
 if(optionalAnchor)return '<section data-stride-progression data-stride-ch17-optional-anchor><small>TON REPÈRE · '+esc(strideExerciseTitle(optionalAnchor))+'</small><p>'+
  esc(strideCycleTargetText(spec.details[optionalAnchor].cycleTarget))+'</p></section>';
 const lead=spec.plan.find(k=>spec.details[k]?.homeStrengthAnchor)||""")
p.write_text(s)
