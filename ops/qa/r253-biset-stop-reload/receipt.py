from pathlib import Path
import os,sys
root=Path(sys.argv[1])
mode=os.environ['CONDITION']
assert mode in ('memory-only','canonical-only','all-local-storage')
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
# Native pain is already represented durably by the old writer. For unusual
# symptom, include the same schema understood by the exact r253 reader.
p=root/'r240-classic-health-compat.py'
s=p.read_text()
before="if(active.pairStopReason==='health_hold'){"
assert s.count(before)==1
p.write_text(s.replace(before,"if(['health_hold','unusual_symptom'].includes(active.pairStopReason)){"))
