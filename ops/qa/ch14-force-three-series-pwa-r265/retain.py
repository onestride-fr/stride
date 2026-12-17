from pathlib import Path
import sys
p=Path(sys.argv[1]);s=p.read_text()
def put(a,b):
 global s
 assert s.count(a)==1,a
 s=s.replace(a,b,1)
put("  rows.push({k,n:0,desired,credits,rest,optional,seriesPreference,homeStrengthAnchor,techniqueIntro,techniqueHandoff,techniqueGuidance,reps,learning,score:strideSetPriority(p,primary)*10+(compound?3:0)});",
 """  // The two latest real, identical local prescriptions can preserve three
  // Force sets even at 6–7 reps. The generic volume rule begins at 8 reps:
  // don't use that policy to infer that these achieved sets disappeared.
  let forceThreeProven=false;
  if(doseContext?.forceLearning&&!opts.futurePreview&&!optional&&!perSide&&!techniqueIntro&&!techniqueGuidance&&
     reps==='6–8'&&rest===120&&exercisePresent(k)&&['press','row','leg','lat','hip','shoulder'].includes(k)){
   const venue=gymName(),pair=strideRecentAttemptDays(k,now,2);
   forceThreeProven=pair.length===2&&pair.every(a=>strideDoseContinuity(a,{p,k,now,gym:venue,reps,rest}))&&
    pair[0].logs[0].kg===pair[1].logs[0].kg;
   if(forceThreeProven)desired=Math.max(desired,3);
  }
  rows.push({k,n:0,desired,credits,rest,optional,seriesPreference,homeStrengthAnchor,techniqueIntro,techniqueHandoff,techniqueGuidance,reps,learning,forceThreeProven,score:strideSetPriority(p,primary)*10+(compound?3:0)});""")
put(" const homeAnchor=main.find(x=>x.homeStrengthAnchor);",""" // Reserve an established prescription before using leftover time for
 // contributions that had not previously fit. The same per-muscle budget
 // and target duration still veto a third set.
 for(const row of main){
  if(row.forceThreeProven&&main.filter(x=>x.n>0).length<maxExercises&&fits(row,3))assign(row,3);
 }
 const homeAnchor=main.find(x=>x.homeStrengthAnchor);""")
p.write_text(s)
