import pathlib,sys
f=pathlib.Path(sys.argv[1])/'index.html';s=f.read_text()
def repl(a,b):
 global s
 assert s.count(a)==1,a
 s=s.replace(a,b,1)
repl("function strideRecentAttemptDays(k,now,limit=2,{windowDays=28,station=null}={}){","function strideRecentAttemptDays(k,now,limit=2,{windowDays=28,station=null,accept=null}={}){")
repl("if(!Number.isFinite(at)||at>now||at<now-windowDays*86400000||(station&&h.gym!==station)||h.supplemental||h.once||h.isSharedWorkout)continue;","if(!Number.isFinite(at)||at>now||at<now-windowDays*86400000||(station&&h.gym!==station)||h.supplemental||h.once||h.isSharedWorkout||(accept&&!accept(h,k)))continue;")
repl("function strideLiftTechniqueState(p,k,now,opts,perSide=false){","""// An exercise appended at the end has an originalPrescription entry but
// no originalPlan membership. Do not equate bonus effort with Force familiarity.
function strideForceTechniqueSource(h,k){
 return Array.isArray(h?.originalPlan)&&h.originalPlan.includes(k)&&
  !strideTechniqueWasSubstituted(h,k)&&h.originalPrescription?.[k]&&
  (h.logs||[]).some(z=>z?.k===k);
}
function strideLiftTechniqueState(p,k,now,opts,perSide=false){""")
repl("opts.futurePreview?[]:strideRecentAttemptDays(k,now)","opts.futurePreview?[]:strideRecentAttemptDays(k,now,2,{station,accept:strideForceTechniqueSource})")
f.write_text(s)
