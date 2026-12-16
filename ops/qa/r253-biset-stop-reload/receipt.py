from pathlib import Path
import os,sys
root=Path(sys.argv[1])
mode=os.environ['CONDITION']
assert mode in ('memory-only','canonical-only','all-local-storage','browser-tab-closed','classic-before-retry','ordinary-resume')
if mode=='memory-only':
    raise SystemExit(0)
with (root/'r239-safety-transform.py').open('a') as f:
 f.write(r"""
change('pair-controller',
 ("const pendingFor=a=>pendingSafetyStop&&pendingSafetyStop.identity===safetyIdentity(a)?pendingSafetyStop:null;",'''const receiptKey=a=>':biset-stop-receipt:v1:pair-fixture:'+safetyIdentity(a);
 function fromReceipt(a){
  if(!a||!(a.coachPair||a.coachPairReview))return null;
  try{
   const x=JSON.parse(globalThis.localStorage?.getItem(receiptKey(a))||'null');
   return x&&Object.keys(x).length===1&&['pain','unusual_symptom'].includes(x.type)?{identity:safetyIdentity(a),type:x.type}:null;
  }catch{return null}
 }
 const pendingFor=a=>pendingSafetyStop&&pendingSafetyStop.identity===safetyIdentity(a)?pendingSafetyStop:fromReceipt(a);'''),
 ("if(['pain','unusual_symptom'].includes(event.type))pendingSafetyStop={identity:safetyIdentity(active),type:event.type};",'''if(['pain','unusual_symptom'].includes(event.type)){
   pendingSafetyStop={identity:safetyIdentity(active),type:event.type};
   // Best-effort independent receipt, never a success signal for canonical stop.
   // If this write is denied too, only the existing in-memory hold is possible.
   try{globalThis.localStorage?.setItem(receiptKey(active),JSON.stringify({type:event.type}));}catch{}
  }'''),
 ("if(action==='stop'&&pendingFor(active))pendingSafetyStop=null;",'''if(action==='stop'&&pendingFor(active)){
   pendingSafetyStop=null;
   try{globalThis.localStorage?.removeItem(receiptKey(active));}catch{}
  }'''))
""")
# Preserve the exact receipt marker after the native symptom branch sets its
# readiness entry and replaces data.active; never remove native evidence.
with (root/'r239-safety-transform.py').open('a') as f:
 f.write("""
change('live-fixture-bridge',
 ("  // Serialize just once into the app's local profile record.",'''  if(active.pairStopReason==='unusual_symptom'){
   const at=active.stoppedAt;
   if(!Number.isSafeInteger(at)||at<=0)return false;
   data.active={...data.active,skipEvents:[...(data.active.skipEvents||[]),
    {reason:'restriction',healthReview:'health_review_required_v1',date:at}]};
  }
  // Serialize just once into the app's local profile record.'''))
""")
