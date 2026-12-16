from pathlib import Path
import sys
root=Path(sys.argv[1])
p=root/'r239-safety-transform.py'
with p.open('a') as f:
 f.write(r"""
change('pair-screen',
 ("  act(actions,'pain','Arrêter · douleur',{type:'pain'});",'''  act(actions,'pain',state.kind==='work'?'Arrêter · douleur sur ce mouvement':'Arrêter · douleur',
   {type:'pain',movement:state.kind==='work'?state.key:null});'''))
change('pair-controller',
 ("   pendingSafetyStop={identity:safetyIdentity(active),type:event.type};",'''   const movement=event.type==='pain'?(pending?pending.movement||null:
     (screen.kind==='work'&&event.movement===screen.key&&machine.KEYS.includes(screen.key)?screen.key:null)):null;
   pendingSafetyStop={identity:safetyIdentity(active),type:event.type,movement};'''),
 ("   const guard=beforeCommit;",'''   if(action==='stop'&&event.type==='pain'){
    const key=pendingFor(active)?.movement;
    delete next.pairPainMovement;
    if(machine.KEYS.includes(key))next.pairPainMovement=key;
   }
   const guard=beforeCommit;'''))
change('live-fixture-bridge',
 ("  if(['pain','unusual_symptom'].includes(active.pairStopReason)){",'''  const explicitPain=active.pairStopReason==='pain'&&pair.KEYS.includes(active.pairPainMovement);
  if(explicitPain||active.pairStopReason==='unusual_symptom'){'''),
 ("   const k=active.pairStopKey||", "   const k=(explicitPain?active.pairPainMovement:null)||active.pairStopKey||"),
 ("  // Serialize just once into the app's local profile record.",'''  if(active.pairStopReason==='pain'&&!explicitPain){
   const at=active.stoppedAt;
   if(!Number.isSafeInteger(at)||at<=0)return false;
   // Stop this attempt and require the existing profile safety check before
   // any new workout. This is neither a diagnosis nor a targeted exclusion.
   data.active={...data.active,skipEvents:[...(data.active.skipEvents||[]),
    {reason:'restriction',healthReview:'health_review_required_v1',date:at}]};
   if(!data.coachScreen||['unknown','none','cleared'].includes(data.coachScreen))data.coachScreen='review';
  }
  // Serialize just once into the app's local profile record.'''))
""")
