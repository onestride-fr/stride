import pathlib,sys
f=pathlib.Path(sys.argv[1])/'index.html'
s=f.read_text()
def repl(a,b):
 global s
 assert s.count(a)==1,a
 s=s.replace(a,b,1)
repl("function performanceHistory(k,now=Date.now(),gym=gymName(),scope={}){","""// Separate equal-station familiarisation evidence from records kept for
// Journal/statistics. Bonus, substitutes, and unknown provenance do not
// establish performance on the originally prescribed movement.
function strideHistoryPrescribedWork(h,k){
 return Array.isArray(h?.originalPlan)&&h.originalPlan.includes(k)&&
  !(h.skipEvents||[]).some(z=>z?.replacement===k&&z.k!==k);
}
function performanceHistory(k,now=Date.now(),gym=gymName(),scope={}){""")
repl("at<now-84*86400000||!strideComparableProgramSample(h)||","at<now-84*86400000||!strideComparableProgramSample(h)||!strideHistoryPrescribedWork(h,k)||")
repl("const logs=h.logs.filter(z=>(Object.hasOwn(z,'gym')?z.gym:h.gym||'Pessac')===gym&&z.k===k&&Number.isFinite(z.kg)&&z.kg>=0&&Number.isInteger(z.reps)&&z.reps>=1&&z.reps<=50&&","""const logs=h.logs.filter(z=>(Object.hasOwn(z,'gym')?z.gym:h.gym)===gym&&z.k===k&&z.status==='complete'&&
   (['assistpull','assistdip'].includes(k)?z.loadKind==='assistance':z.loadKind!=='assistance')&&Number.isFinite(z.kg)&&z.kg>=0&&Number.isInteger(z.reps)&&z.reps>=1&&z.reps<=50&&""")
repl("const attempts=strideRecentAttemptDays(k,now).map(({h,logs,interrupted})=>({","const attempts=strideRecentAttemptDays(k,now).filter(({h})=>strideHistoryPrescribedWork(h,k)).map(({h,logs,interrupted})=>({")
f.write_text(s)
