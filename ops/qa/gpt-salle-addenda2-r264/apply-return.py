from pathlib import Path
import sys
p=Path(sys.argv[1]);s=p.read_text()
old="function strideNormalTechniqueCue(k){\n"
new="function strideNormalTechniqueCue(k){\n const returnMovement={\n  kbgoblet:'retrouve ta profondeur confortable sans perdre tes appuis et garde la charge près du buste.',\n  hack:'repère les butées et retrouve une amplitude contrôlée sans décoller ton bassin du dossier.',\n  kbdead:'retrouve le mouvement des hanches vers l’arrière et garde la charge près du corps, sans forcer l’amplitude.'\n };\n if(returnMovement[k])return 'Technique d’abord : '+returnMovement[k];\n"
assert s.count(old)==1,old
s=s.replace(old,new,1)
old="function strideNormalTechniqueHistory("
new="// A recorded gap is a product threshold for a reminder, not a medical or\n// physiological conclusion. It cannot infer an interruption on its own.\nfunction strideBilateralReturnReview({attempts,station,declaration,needsTechnique,now,ambiguous}){\n if(declaration!=='returning'||typeof station!=='string'||!station||ambiguous||!Number.isFinite(now)||\n    !Array.isArray(attempts)||attempts.length<2||typeof needsTechnique!=='function')return false;\n if(attempts.some(a=>!Number.isFinite(a?.at)||a.at>now||a.gym!==station))return false;\n const day=86400000, rows=[...attempts].sort((a,b)=>a.at-b.at);\n const distinct=rows.every((a,i)=>i===0||rows[i-1].at<a.at);\n if(!distinct)return false;\n const ok=pair=>pair.length===2&&pair[1].at-pair[0].at<=28*day&&\n  !needsTechnique({declaration,station,attempts:pair});\n for(let i=rows.length-1;i>=1;i--){\n  const next=rows[i+1]?.at??now;\n  if(next-rows[i].at>=56*day&&ok(rows.slice(i-1,i+1))){\n   // In the first week, a lone new record is not a two-exposure confirmation.\n   return !ok(rows.slice(i+1).slice(-2));\n  }\n }\n return false;\n}\nfunction strideNormalTechniqueHistory("
assert s.count(old)==1,old
s=s.replace(old,new,1)
old="  return strideNormalTechniqueHistory({attempts,station,declaration,needsTechnique,ambiguous})==='intro'?'intro':'';"
new="  const history=strideNormalTechniqueHistory({attempts,station,declaration,needsTechnique,ambiguous});\n  if(history==='familiar'&&opts.strideCheckBilateralReturn&&['kbgoblet','hack','kbdead'].includes(k)&&\n    strideBilateralReturnReview({attempts,station,declaration,needsTechnique,now,ambiguous}))return 'return-technique';\n  return history==='intro'?'intro':'';"
assert s.count(old)==1,old
s=s.replace(old,new,1)
old="  const bilateralState=!perSide&&compound?strideLiftTechniqueState(p,k,now,opts):'';"
new="  const checkReturn=!perSide&&compound&&!opts.strength&&!optional&&firstWeekGymLearning&&\n   d.strideResistanceExperience==='returning'&&['kbgoblet','hack','kbdead'].includes(k);\n  const bilateralState=!perSide&&compound?strideLiftTechniqueState(p,k,now,checkReturn?{...opts,strideCheckBilateralReturn:true}:opts):'';"
assert s.count(old)==1,old
s=s.replace(old,new,1)
old="  const techniqueGuidance=(!opts.strength||unilateralScope)&&technical==='intro';"
new="  const techniqueGuidance=(!opts.strength||unilateralScope)&&['intro','return-technique'].includes(technical);"
assert s.count(old)==1,old
s=s.replace(old,new,1)
p.write_text(s)
