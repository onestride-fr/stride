from pathlib import Path
import sys
p=Path(sys.argv[1]);s=p.read_text()
def put(a,b):
 global s
 assert s.count(a)==1,a
 s=s.replace(a,b,1)
# A row-for-row equivalence probe has ceilings on candidate rows, but must
# use the same allocation policy. Do not confuse it with a cold-policy gate.
put("""return strideSeriesBudget(p,mapSlot(rankedPool,from,to),now,
         {...strideLowerOptions,qaColdCeil:{...(strideLowerOptions.qaColdCeil||{}),...ceilings},""",
 """return strideSeriesBudget(p,mapSlot(rankedPool,from,to),now,
         {...strideLowerOptions,strideBackVariantCeil:ceilings,""")
put("""  rows.push({k,n:0,desired,credits,rest,optional,seriesPreference,homeStrengthAnchor,techniqueIntro,techniqueHandoff,techniqueGuidance,reps,learning,forceThreeProven,""",
 """  if(Number.isSafeInteger(opts.strideBackVariantCeil?.[k]))desired=Math.min(desired,opts.strideBackVariantCeil[k]);
  rows.push({k,n:0,desired,credits,rest,optional,seriesPreference,homeStrengthAnchor,techniqueIntro,techniqueHandoff,techniqueGuidance,reps,learning,forceThreeProven,""")
p.write_text(s)
