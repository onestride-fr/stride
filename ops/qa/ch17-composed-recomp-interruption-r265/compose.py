#!/usr/bin/env python3
from pathlib import Path
from hashlib import sha256
import sys
a, b = [Path(p) for p in sys.argv[1:]]
mixed, fatigue = a.read_bytes(), b.read_bytes()
assert sha256(mixed).hexdigest()=="418ce2ff3cf8004776a1f196a806569da4f2801521b4c3560fed3f4d4ff98a02"
assert sha256(fatigue).hexdigest()=="5ee8cbea6f840353fec5be3cbbc75395d084957078ba7d65bee9ee7b2e6c7b4b"
raw=fatigue.decode()
s=mixed.decode()
def change(old,new):
    global s
    assert s.count(old)==1, repr(old)
    s=s.replace(old,new,1)
helper=raw[raw.index("function strideCyclePlannedFatigueBreak("):raw.index("function strideCycleWorkTarget(")]
assert helper.count("function ")==1
marker="function strideCycleWorkTarget("
change(marker, helper+marker)
line=next(x for x in raw.splitlines() if x.startswith(" if(step.reason==='recent_planned_fatigue')"))
marker2=" if(step.reason==='cycle_repeated_unmet')return"
change(marker2,line+"\n"+marker2)
# Reuse the interruption witness only when a genuine increase would otherwise
# be shown. This keeps the ordinary and mixed-goal empty states intact and
# preserves both the result for old saved sessions and the separate Force path.
marker3=" const target=strideCycleWorkTarget({attempts,extras,key:k,dose:row,gym,program:p,now,phase:cyclePhase(p).phase,decision});"
change(marker3, marker3+"""
 if(['load','reps','reps_advisory'].includes(target.action)&&
    strideCyclePlannedFatigueBreak(d.history,attempts[0].h.end,now,p,k,row,gym))
  return {action:'hold',reason:'recent_planned_fatigue'};""")
a.write_bytes(s.encode())
print(sha256(a.read_bytes()).hexdigest())
