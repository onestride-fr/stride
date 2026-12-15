from pathlib import Path
import os, sys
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

# Admission is only compiled when the exact scoped classic rollback was verified.
receipt=os.environ.get('STRIDE_PAIR_CLASSIC_READER_RECEIPT','')
expected='3ac2fbef3c58e6f277957780432846145df7c7f6f01fdac695958eaf5841de03:4dc72c3f5e89ca691d4314ab13f0c0505e5b0e419f0f529da98846001a5b5d45'
safe_reader=receipt==expected
body=entry.read_text()
a=body.index('let announced=null,routeRead=null;')
z=body.index('const originalRouteAt=',a)
body=body[:a]+"""let routeRead=null;
const classicReaderVerified="""+str(safe_reader).lower()+""";
const localPairKey=()=> 'stride:r245-biset-intention:v1:'+profiles.current;
const planPilot=()=>classicReaderVerified&&ownProfile()&&d.program?.pairPreviewPilot===true;
const scope=(programId,slot,gym)=>[profiles.current,programId,slot,gym];
const scopeNow=()=>scope(d.program?.id,(d.program?.completed??-1)+1,gymName());
function readIntention(){
 if(!planPilot())return null;
 try{
  const raw=sessionStorage.getItem(localPairKey());
  if(typeof raw!=='string'||!raw.length||raw.length>16000)return null;
  const record=JSON.parse(raw),{at,offer,block}=record||{},age=Date.now()-at;
  if(record?.version!==1||!Number.isSafeInteger(at)||age<0||age>30*60000||
     JSON.stringify(record.scope)!==JSON.stringify(scopeNow())||
     typeof offer?.signature!=='string'||offer.signature!==block?.signature)return null;
  return record;
 }catch{return null;}
}
function writeIntention(candidate){
 if(!planPilot())return false;
 try{
  if(!candidate){sessionStorage.removeItem(localPairKey());return true;}
  sessionStorage.setItem(localPairKey(),JSON.stringify({version:1,scope:scopeNow(),...candidate}));
  return true;
 }catch{return false;}
}
function plannedFor(a){
 if(!a||JSON.stringify(scope(a.programId,a.sessionNumber,a.gym))!==JSON.stringify(scopeNow()))return null;
 const record=readIntention();
 return record&&matchesSchedule(record.block,record.offer,a)?record.block:null;
}
function readyForAnnounced(a){return !!plannedFor(a);}
"""+body[z:]
body=exact(body,' announced=null;\n const p=d.program', ' const p=d.program')
body=exact(body,"   announced=null;\n   button.textContent=", """   if(!writeIntention(null)){status.textContent='Impossible de retirer le choix sur cet appareil. Réessaie.';return;}
   button.textContent=""")
body=exact(body,"  announced=previewCandidate();\n  if(!announced){status.textContent='Cette option n’est plus disponible. Tes séries restent séparées.';return;}","""  const candidate=previewCandidate();
  if(!candidate){status.textContent='Cette option n’est plus disponible. Tes séries restent séparées.';return;}
  if(!writeIntention(candidate)){status.textContent='Impossible de conserver le choix dans cet onglet. Tes séries restent séparées.';return;}""")
body=exact(body,"  status.textContent='Option prévue pour cette séance. Tu confirmeras au poste si le banc est libre.';",
 """  status.textContent='Choix gardé dans cet onglet. Confirme sur place que le banc est libre.';""")
body=exact(body," note.dataset.stridePairPrescription=JSON.stringify(block);",
 """ note.dataset.stridePairPrescription=JSON.stringify(block);
 if(readIntention()?.block?.signature===block.signature){
  button.setAttribute('aria-pressed','true');
  button.textContent='Retirer l’option séries enchaînées';
  status.textContent='Choix gardé dans cet onglet. Confirme sur place que le banc est libre.';
 }""")
body=exact(body," admittedPlan:a=>planPilot()&&readyForAnnounced(a)?announced.block:null,",
 " admittedPlan:plannedFor, classicReady:()=>classicReaderVerified, needsLocalPlan:()=>true, clearLocalPlan:()=>writeIntention(null),")
entry.write_text(body)
body=runtime.read_text()
body=exact(body,"  if(!paired||!block)return paired;","  if(!paired||!block&&runtime.needsLocalPlan?.())return null;\n  if(!block)return paired;")
body=exact(body,"   const remember=keyFor(active),rev=store.read();","""   const remember=keyFor(active);
   if(runtime.needsLocalPlan?.()){
    const persisted=runtime.clearLocalPlan?.();
    declined=remember;
    if(!persisted){status.textContent='Impossible de retirer le choix durablement. Quitte l’onglet pour réinitialiser l’option.';}
    if(own()&&box.isConnected)mountPage(stock);
    return;
   }
   const rev=store.read();""")
body=exact(body,"   if(committed)return mountPage(stock);","   if(committed){runtime.clearLocalPlan?.();return mountPage(stock);}")
body=exact(body,"  if(!own()||runtime.page()!=='train')return stock();","  if(!own()||runtime.classicReady?.()===false||runtime.page()!=='train')return stock();")
body=exact(body,"const ownsActivePair=a=>!!a&&(!!a.coachPairReview||!!a.coachPair&&!stockHasProgress(a));","const ownsActivePair=a=>runtime.classicReady?.()!==false&&!!a&&(!!a.coachPairReview||!!a.coachPair&&!stockHasProgress(a));")
runtime.write_text(body)
