#!/usr/bin/env python3
"""Stage the CH17 interrupted-attempt evidence guard on exact QA HTML only."""
from hashlib import sha256
from pathlib import Path
import sys
file=Path(sys.argv[1])
raw=file.read_bytes()
assert sha256(raw).hexdigest()=="edb4d427c6a1c9eda8165fc4d2c055f400be94d0b78351f02f9ae9bb0a6c74d5"
s=raw.decode()
def change(old,new):
    global s
    assert s.count(old)==1, repr(old)
    s=s.replace(old,new,1)
change("function strideCycleWorkTarget({attempts,key,dose,gym,program,now,phase,decision,extras=[]}){",
"""function strideCyclePlannedFatigueBreak(history,firstEnd,now,p,k,dose,gym){
 if(!Array.isArray(history))return false;
 // An incomplete workout not reaching this station is not a failed attempt.
 // Its explicit fatigue stop can nevertheless interrupt a progression proof
 // already in flight, if this was the same planned station/dose and location.
 return history.some(h=>{
  if(h?.programId!==p.id||h.supplemental||h.once||h.isSharedWorkout||h.cancelled||h.canceled||
     h.closureKind!=='interrupted'||h.partial!==true||h.feedback?.stopReason!=='fatigue'||
     !Number.isFinite(h.start)||!Number.isFinite(h.end)||h.start>=h.end||h.end<=firstEnd||h.end>now||
     h.gym!==gym||(h.originalGym!==undefined&&h.originalGym!==gym)||
     h.resumeEvents!==undefined&&(!Array.isArray(h.resumeEvents)||h.resumeEvents.some(e=>e?.fromGym!==gym||e?.toGym!==gym))||
     !Array.isArray(h.originalPlan)||h.originalPlan.filter(z=>z===k).length!==1||
     h.strideRestInserted!=null&&(!Array.isArray(h.strideRestInserted)||h.strideRestInserted.includes(k))||!Array.isArray(h.logs)||h.logs.some(z=>z?.k===k))return false;
  const prior=h.originalPrescription?.[k];
  return prior?.sets===dose.sets&&prior.reps===dose.reps&&prior.rest===dose.rest&&
    h.logs.some(z=>z?.gym===gym&&z.status==='complete'&&(z.reps>0||z.durationSeconds>0));
 });
}

function strideCycleWorkTarget({attempts,key,dose,gym,program,now,phase,decision,extras=[],history=[]}){""")
change(" if(b.some((r,i)=>r.reps<a[i].reps))return hold('maintain');\n if(decision.state==='load')",
""" if(b.some((r,i)=>r.reps<a[i].reps))return hold('maintain');
 if(strideCyclePlannedFatigueBreak(history,first.end,now,program,key,dose,gym))return hold('recent_planned_fatigue');
 if(decision.state==='load')""")
change(" const target=strideCycleWorkTarget({attempts,extras,key:k,dose:row,gym,program:p,now,phase:cyclePhase(p).phase,decision});",
" const target=strideCycleWorkTarget({attempts,extras,key:k,dose:row,gym,program:p,now,phase:cyclePhase(p).phase,decision,history:d.history});")
change(" if(step.reason==='cycle_repeated_unmet')return",
" if(step.reason==='recent_planned_fatigue')return 'Tu as signalé un arrêt pour fatigue depuis tes derniers repères. Retrouve une charge confortable sur ce mouvement ; le programme reste disponible tel quel.';\n if(step.reason==='cycle_repeated_unmet')return")
file.write_bytes(s.encode())
print(sha256(file.read_bytes()).hexdigest())
