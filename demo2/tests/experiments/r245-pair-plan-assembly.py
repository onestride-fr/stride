from pathlib import Path
import sys
work=Path(sys.argv[1])
def exact(s,a,b):
 if s.count(a)!=1: raise ValueError('Stale plan anchor '+a)
 return s.replace(a,b)
plan=work/'pair-plan.cjs'
planner=plan.read_text()
planner=exact(planner,'module.exports=Object.freeze({proposePair,matchesPlan});',"""// A real one-block schedule derived from the verified native prescription.
function prescribePair(spec,ctx){
 const offer=proposePair(spec,ctx);
 if(!offer||spec.executionBlocks?.length)return spec;
 const dose=Object.freeze(offer.moves.map((key,i)=>Object.freeze({
  key,sets:spec.details[key].sets,reps:spec.details[key].reps,basis:i?'per_side':'total'
 })));
 const schedule=Object.freeze({schema:'stride-training-block-v1',technique:'biset',
  index:offer.index,rounds:offer.rounds,dose,transitionSeconds:offer.transitionSeconds,
  restBetweenRoundsSeconds:offer.restSeconds,worstCaseBlockSeconds:offer.blockSeconds,signature:offer.signature});
 return {...spec,executionBlocks:Object.freeze([schedule]),pairAdmission:offer};
}
function matchesSchedule(block,offer,active){
 return !!block&&block.schema==='stride-training-block-v1'&&block.technique==='biset'&&
  block.rounds===offer?.rounds&&block.index===offer.index&&block.signature===offer.signature&&
  block.transitionSeconds===offer.transitionSeconds&&block.restBetweenRoundsSeconds===offer.restSeconds&&offer.blockSeconds===block.worstCaseBlockSeconds&&
  Array.isArray(block.dose)&&block.dose.length===KEYS.length&&block.dose.every((row,i)=>
   row.key===KEYS[i]&&row.basis===(i?'per_side':'total')&&row.sets===active?.prescription?.[row.key]?.sets&&
   row.reps===active?.prescription?.[row.key]?.reps)&&matchesPlan(offer,active);
}
module.exports=Object.freeze({proposePair,matchesPlan,prescribePair,matchesSchedule});""")
plan.write_text(planner)
entry=work/'native-fixture-entry.cjs'
body=entry.read_text()
body=exact(body,"const {proposePair,matchesPlan}=require('./pair-plan.cjs');","const {prescribePair,matchesSchedule}=require('./pair-plan.cjs');")
body=exact(body,'matchesPlan(announced?.offer,a)','matchesSchedule(announced?.block,announced?.offer,a)')
body=exact(body,'const offer=proposePair(capture.spec.spec,','const scheduled=prescribePair(capture.spec.spec,')
body=exact(body,'return offer?{offer,at}:null;',"""const block=scheduled?.executionBlocks?.[0],offer=scheduled?.pairAdmission;
  return block&&offer?{offer,block,at}:null;""")
body=exact(body,"choice.append(note,button,status);host.after(choice);\n const current=previewCandidate();\n if(!current){choice.remove();return;}\n note.textContent+=' Gain estimé : environ '+Math.floor(current.offer.savedSeconds/60)+' min par rapport aux séries séparées, si le même banc reste disponible. Pause du bloc : '+current.offer.restSeconds+' s.';","""choice.append(note,button,status);host.after(choice);
 const candidate=previewCandidate();
 if(!candidate){choice.remove();return;}
 const block=candidate.block;
 note.dataset.stridePairPrescription=JSON.stringify(block);
 note.textContent='Biset : '+block.rounds+' tours · '+block.dose[0].reps+' au développé, puis '+block.dose[1].reps+' au tirage · '+block.restBetweenRoundsSeconds+' s de repos entre les tours.';""")
body=exact(body,' root:app,active,page:()=>page,clock:Date.now,eligible,media:key=>art(key),',
 """ root:app,active,page:()=>page,clock:Date.now,eligible,media:key=>art(key),
 admittedPlan:a=>planPilot()&&readyForAnnounced(a)?announced.block:null,""")
entry.write_text(body)
runtime=work/'native-fixture-runtime.cjs'
body=runtime.read_text()
body=exact(body,'return requestPair(active,{...context,optIn:true,workoutId});',"""const paired=requestPair(active,{...context,optIn:true,workoutId});
  const block=runtime.admittedPlan?.(active);
  if(!paired||!block)return paired;
  const state=paired.coachPair.state;
  if(state.rounds!==block.rounds||state.transitionSeconds!==block.transitionSeconds||
     state.restSeconds!==block.restBetweenRoundsSeconds||paired.coachPair.index!==block.index||
     paired.coachPair.estimatedSeconds!==block.worstCaseBlockSeconds)return null;
  return {...paired,coachPair:{...paired.coachPair,prescribedBlock:block}};""")
runtime.write_text(body)
