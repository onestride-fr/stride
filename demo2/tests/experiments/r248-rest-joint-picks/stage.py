from pathlib import Path
import sys
p=Path(sys.argv[1]); s=p.read_text()
a=s.index('function strideRestProgramCandidates(')
b=s.index('function strideRecoveryDialog(',a)
fn=s[a:b]
q=' const score=strideRestComplementScores(a,p);'
assert fn.count(q)==1
fn=fn.replace(q, q+'''
 // After preferred matches, fill only from the
 // original session's other directly trained muscles; never offer random work.
 const sessionMuscles=new Map();
 for(const k of new Set(a.originalPlan||a.plan)){
  const m=muscleFor(k);
  if(m&&!strideUsesEffortClock(k))sessionMuscles.set(m,(sessionMuscles.get(m)||0)+(Number(a.originalPrescription?.[k]?.sets)||1));
 }
 const fallback=k=>{const m=muscleFor(k),units=sessionMuscles.get(m)||0;return units?(goalMuscles[p.focus]||[]).includes(m)?100+units:units:0;};
''')
i=fn.index(' const aligned=')
j=fn.index(' const ext=',i)
filters=fn[i:j].replace('score(k)>0','ranking(k)>0').replace('score(y)-score(x)','ranking(y)-ranking(x)')
fn=fn[:i]+fn[j:]
i=fn.index(' const rows=[];')
fn=fn[:i]+'''
 function shortlist(ranking){
  const families=new Set(seen),liveCounts={...counts};
'''+filters.replace('!seen.has','!families.has')+fn[i:]
fn=fn.replace('if(seen.has(family))continue;', 'if(families.has(family))continue;').replace('counts:{...counts},factor','counts:{...liveCounts},factor').replace('seen.add(family);rows.push(row);','''families.add(family);rows.push(row);
  for(const [m,v] of Object.entries(muscleCredits(k)))liveCounts[m]=(liveCounts[m]||0)+v*row.sets;
''')
fn=fn.replace('if(rows.length>=strideBonusSlots(a))','if(rows.length>=strideRestInsertSlots(a))')
fn=fn.replace(" if(!rows.length)outcome.reason=", " const reason=").replace(' return rows;\n}', ''' return {rows,reason};
 }
 // Each displayed choice is affordable together with all preceding choices.
 // Filtering to a subset on confirm keeps its native disclosed one-series dose.
 const joint=shortlist(k=>score(k)>0?1000+score(k):fallback(k));
 if(!joint.rows.length)outcome.reason=joint.reason;
 return joint.rows;
}''')
s=s[:a]+fn+s[b:]
a=s.index('function strideApplyRestInsert(');b=s.index(' const keys=validated.map',a)
fn=s[a:b]
old=""" const validated=[];
 for(const expected of candidates){
  const k=expected?.k;
  if(typeof k!=='string')return false;
  const [row]=strideRestProgramCandidates(a,now,{},k,validated);
  if(!row||['sets','reps','rest','minutes'].some(field=>row[field]!==expected[field]))return false;
  validated.push(row);
 }
"""
new=""" // Preserve canonical choices, then check the whole selection cumulatively.
 const fresh=new Map(strideRestProgramCandidates(a,now).map(row=>[row.k,row])),validated=[],selected=new Set();
 for(const expected of candidates){
  const k=expected?.k,[row]=strideRestProgramCandidates(a,now,{},k,validated);
  if(selected.has(k)||!fresh.has(k)||!row||['sets','reps','rest','minutes'].some(field=>row[field]!==expected[field]))return false;
  selected.add(k);validated.push(row);
 }
"""
assert fn.count(old)==1
s=s[:a]+fn.replace(old,new)+s[b:]
a=s.index('function strideRestProgramContext(')
b=s.index('function strideActiveRestSlots(',a)
block=s[a:b].replace('strideBonusSlots(a)','strideRestInsertSlots(a)')
s=s[:a]+'''function strideRestInsertSlots(a){
 const base=Number.isSafeInteger(a.strideBonusBase)?a.strideBonusBase:a.plan.length;
 const legacy=Math.max(0,a.plan.length-base);
 const usedAtEnd=Number.isSafeInteger(a.strideBonusAddedCount)?a.strideBonusAddedCount:legacy;
 return Math.max(0,Math.min(5-(a.strideRestInserted?.length||0)-usedAtEnd,80-a.plan.length));
}
'''+block+s[b:]
p.write_text(s)
