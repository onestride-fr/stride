from pathlib import Path
import sys
p=Path(sys.argv[1]);s=p.read_text()
def put(a,b):
 global s
 assert s.count(a)==1,a
 s=s.replace(a,b,1)
put(" const forceLearning=opts.strength&&p?.focus==='strength'&&[2,3,4].includes(p.frequency)&&",
    " const forceLearning=!opts.strideKeepExistingForce&&opts.strength&&p?.focus==='strength'&&[2,3,4].includes(p.frequency)&&")
put(" const anchor=rows.find(x=>x.n===3&&!x.optional&&x.reps==='6–8'&&strideStrengthPhaseAnchors.has(x.k));", """ // An established, comparable Force dose is not a reason to raise caps.
 // If the novice caps displace it, rerun the ordinary existing allocator
 // with exactly the same live inputs. Its safety, time and load still apply.
 if(doseContext?.forceLearning&&rows.some(x=>x.forceThreeProven&&x.n<3))
  return strideSeriesBudget(p,pool,now,{...opts,strideKeepExistingForce:true});
 const anchor=rows.find(x=>x.n===3&&!x.optional&&x.reps==='6–8'&&strideStrengthPhaseAnchors.has(x.k));""")
p.write_text(s)
