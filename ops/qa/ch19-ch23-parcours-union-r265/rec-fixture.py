import sys
from pathlib import Path
a,b=map(Path,sys.argv[1:])
s=a.read_text()
x="externalExposure=()=>({hard:externalHard}),weeklyCounts=()=>historyCounts;"
y="externalExposure=()=>({hard:externalHard}),weeklyCounts=()=>historyCounts,recordedSessions=()=>[{end:Date.now()-100,feedback:{fatigue:'high'}}];"
assert s.count(x)==1
s=s.replace(x,y)
x="extract('strideQaOrdinaryEligible')"
assert s.count(x)==1
s=s.replace(x,"extract('strideRecTrainingFatigue')+'\\n'+"+x)
b.write_text(s)
