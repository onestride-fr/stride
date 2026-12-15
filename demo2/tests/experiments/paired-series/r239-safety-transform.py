"""Scratch-only changes to the r238 biset test bundle, never to the Demo files."""
from pathlib import Path
import sys
root=Path(sys.argv[1])
def change(file,*pairs):
 p=root/(file+'.cjs');s=p.read_text()
 for old,new in pairs:
  if s.count(old)!=1: raise ValueError(f'{file}: {s.count(old)} matches for {old}')
  s=s.replace(old,new)
 p.write_text(s)
change('pair-machine',
 ("e.type==='pain'||e.type==='unusual_symptom'","['stop','pain','unusual_symptom'].includes(e.type)"))
change('session-adapter',
 ("['pain','unusual_symptom','equipment_unavailable','leave']","['stop','pain','unusual_symptom','equipment_unavailable','leave']"),
 ("data.partial=true;data.stoppedAt=e.now;data.rest=0;data.i=meta.index+st.next;data.s=next.done[st.next];",
 """// A temporary stop returns to the ordinary cursor; never discard unfinished A.
  if(meta.stockProjection===1){
   applyStockProjection(data,meta,next);
   delete data.coachPair;data.pairLeftAt=e.now;
   data.pairStopKey=pair.KEYS[st.phase==='transition'||(st.phase==='paused'&&st.from==='transition')?0:st.next];
  }else{data.i=meta.index+st.next;data.s=next.done[st.next];}
  data.partial=true;data.stoppedAt=e.now;data.rest=0;"""))
change('pair-controller',
 ("new Set(['pain','unusual_symptom','equipment_unavailable','leave'])","new Set(['stop','pain','unusual_symptom','equipment_unavailable','leave'])"),
 ("withinTarget=()=>true","withinTarget=()=>true,healthHold=()=>false"),
 ("  return replacement?","  if(screen&&healthHold(packet.active)&&screen.kind!=='blocked')return {...screen,healthHold:true};\n  return replacement?"),
 ("   let next,action,beforeCommit;","   if(healthHold(active)&&!['stop','pain','unusual_symptom'].includes(event.type))return rejected('pair_health_hold');\n   let next,action,beforeCommit;"),
 ("next={...active,partial:true,rest:0,stoppedAt:now,pairStopReason:event.type};","next={...active,partial:true,rest:0,stoppedAt:now,pairStopReason:event.type,pairStopKey:active.plan[active.i]};"),
 ("if(!await store.compareAndSet(packet.version,next,beforeCommit))","const guard=beforeCommit;\n   beforeCommit=live=>(['stop','pain','unusual_symptom'].includes(event.type)||!healthHold(live))&&(!guard||guard(live));\n   if(!await store.compareAndSet(packet.version,next,beforeCommit))"))
change('pair-screen',
 ("const errors={","const errors={\n pair_health_hold:'Un signal de sécurité empêche de poursuivre. Les séries validées sont conservées.',"),
 ("let dead=false,working=false,state=null,built=false,builtTicket,","let dead=false,working=false,state=null,built=false,builtTicket,builtHold,"),
 ("state?.ticket===builtTicket){","state?.ticket===builtTicket&&state?.healthHold===builtHold){"),
 ("built=true;builtTicket=state?.ticket;","built=true;builtTicket=state?.ticket;builtHold=state?.healthHold;"),
 ("  if(state.kind==='review'){","  if(state.healthHold){\n   element(body,'h2','Séance à interrompre',{'data-pair-heading':''});\n   element(body,'p',errors.pair_health_hold);\n   act(body,'stop','Arrêter la séance',{type:'stop'});return;\n  }\n  if(state.kind==='review'){"),
 ("   act(body,'stop','Arrêter la séance',{type:'stop'});return;\n  }\n  const title=","   act(body,'stop','Arrêter la séance',{type:'stop'});return;\n  }\n  const title="), 
 ("  act(actions,'leave','Séries séparées',{type:'leave'});","  act(actions,'leave','Continuer en séries séparées',{type:'leave'});\n  act(actions,'stop','Arrêter la séance',{type:'stop'});"),
 ("&&state?.elapsed&&","&&state?.elapsed&&!state.healthHold&&"))
change('native-fixture-entry',
 (" withinTarget(a,at){"," healthHold(){return readinessState().level==='stop'||!coachScreenAllows(d.coachScreen)||!!strideRecentDistress()||!!strideRecentHealthSignal(Date.now());},\n withinTarget(a,at){"))
change('native-fixture-runtime',
 ("withinTarget:runtime.withinTarget,autoAdvance","withinTarget:runtime.withinTarget,healthHold:runtime.healthHold,autoAdvance"))
change('live-fixture-bridge',
 ("const k=first.active.coachPair?.stockProjection===1&&pair.stateOK(paired)?pair.KEYS[paired.next]:first.active.plan[first.active.i],at=active.stoppedAt;",
  "const k=active.pairStopKey||(first.active.coachPair?.stockProjection===1&&pair.stateOK(paired)?pair.KEYS[paired.next]:first.active.plan[first.active.i]),at=active.stoppedAt;"),
 ("completed:active.s,note","completed:pair.stateOK(paired)?paired.done[pair.KEYS.indexOf(k)]:active.s,note"))

change('native-fixture-entry',
 ("const stockHealthInterruption=strideInterruptedForHealth;", """const stockFinish=finish;
finish=function(){
 const blocked=ownProfile()&&active()?.partial&&strideInterruptedForHealth(active());
 const result=stockFinish();
 if(blocked){
  const dialog=document.getElementById('feedbackdialog');
  for(const action of dialog?.querySelectorAll('button')||[]){
   if(/^(resumeStopped|commitFeedback\\(true)/.test(action.getAttribute('onclick')||''))action.remove();
  }
 }
 return result;
};
const stockHealthInterruption=strideInterruptedForHealth;"""))
change('pair-screen',
 ("autoAttempted=null,autoFailed=null;","autoAttempted=null,autoFailed=null,manualTicket=null;"),
 ("nextButton.hidden=options?.autoAdvance===true&&autoFailed!==state.ticket;","nextButton.hidden=options?.autoAdvance===true&&autoFailed!==state.ticket&&manualTicket!==state.ticket;"),
 ("start.hidden=options?.autoAdvance===true&&autoFailed!==state.ticket;","start.hidden=options?.autoAdvance===true&&autoFailed!==state.ticket&&manualTicket!==state.ticket;"),
 ("  act(actions,'stop','Arrêter la séance',{type:'stop'});","  if(state.kind!=='work')act(actions,'stop','Arrêter la séance',{type:'stop'});"),
 (" const ready=paint();", """ function requireManual(){
  if(!state||!['transition','rest'].includes(state.kind))return;
  manualTicket=state.ticket;
  void paint();
 }
 const ready=paint().then(requireManual);
 doc.addEventListener('visibilitychange',requireManual);"""),
 ("autoAttempted!==state.ticket){","autoAttempted!==state.ticket&&manualTicket!==state.ticket){"),
 ("dead=true;clearInterval(ticker);","dead=true;clearInterval(ticker);doc.removeEventListener('visibilitychange',requireManual);"))
change('pair-controller',
 ("   const guard=beforeCommit;", """   if(action==='stop'&&event.type==='stop'&&healthHold(active))next.pairStopReason='health_hold';
   const guard=beforeCommit;"""))
change('native-fixture-entry',
 ("a?.pairStopReason==='unusual_symptom'||stockHealthInterruption(a)",
  "['unusual_symptom','health_hold'].includes(a?.pairStopReason)||stockHealthInterruption(a)"))
