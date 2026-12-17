from hashlib import sha256
from pathlib import Path
import sys
p=Path(sys.argv[1]); html=p/'index.html'; sw=p/'sw.js'; s=html.read_text()
assert sha256(html.read_bytes()).hexdigest()=='fc20a7d641371ab516fd2921f2186ac3d77903fd8e6a5a96b1709af0c4d6aee2'
assert sha256(sw.read_bytes()).hexdigest()=='66a628dba40a95640052e35613403e64131efcfc31fb9afd2b9307b3c1924f58'
def one(a,b):
 global s
 assert s.count(a)==1,(a,s.count(a))
 s=s.replace(a,b,1)
helper="""// Conservative backport of CH15 phase-complement contract. No persisted state.
function strideR84PhaseComplement(p,kind,phase,now,rows,allocate){
 const gym=gymName(),id=p?.id,n=p?.frequency,i=p?.completed;
 if(!id||id!==d.program?.id||i!==d.program.completed||d.active||d.pendingGoalReview||
    strideAtHome()||strideJunior()||!(strideAge()>=18)||!d.strideGymConfirmed||gyms[gym]?.archived||
    p.trial||p.onceKind||p.closed||p.gym&&p.gym!==gym||!['regular','advanced'].includes(d.level)||
    (d.coachRestrictions||[]).length||(d.movementRestrictions||[]).length||(d.painExcluded||[]).length||
    ![3,4].includes(n)||![5,6,8,12].includes(p.weeks)||phase.phase!=='progress'||
    Object.keys(d.strideSessionOrders||{}).length)return null;
 const pair=p.focus==='chest'&&['upperA','upperB','fullA','fullB','push'].includes(kind)?['pec','cableflylow']:
   p.focus==='glutes'&&['lowerA','lowerB','fullA','fullB'].includes(kind)?['kick','cablekick']:null;
 if(!pair)return null;
 const [base,to]=pair;
 if([base,to].some(k=>!E[k]||!exercisePresent(k)||!safeAvailable(k)||strideCompound(k)||strideUsesEffortClock(k))||
   movementPatterns[base]!==movementPatterns[to]||Boolean(String(E[base][2]).match(/par côté/))!==Boolean(String(E[to][2]).match(/par côté/))||
   JSON.stringify(muscleCredits(base))!==JSON.stringify(muscleCredits(to))||
   !strideMannequinEntry(to)?.images?.length)return null;
 const pos=rows.findIndex(r=>r.k===base);
 if(pos<=0||rows[pos].sets<2||rows.some(r=>r.k===to)||
  !rows.slice(0,pos).some(r=>r.sets>0&&strideCompound(r.k)&&exercisePresent(r.k)&&
   (p.focus==='chest'?muscleFor(r.k)==='chest':['quads','hamstrings','glutes'].includes(muscleFor(r.k)))))return null;
 const history=Array.isArray(d.history)?d.history:[],current=i+1,records=history.filter(h=>h?.programId===id);
 if(records.some(h=>h.sessionNumber===current))return null;
 const start=Math.max(0,Number(p.started)||0,Number(p.strideVolumeGoalChangedAt)||0);
 const valid=h=>h&&h.gym===gym&&(!h.originalGym||h.originalGym===gym)&&!h.once&&!h.trial&&!h.supplemental&&!h.isSharedWorkout&&
  !h.partial&&!h.shortened&&!h.cancelled&&!h.canceled&&h.closureKind==='finished'&&
  (!h.resumeEvents||Array.isArray(h.resumeEvents)&&h.resumeEvents.every(z=>z?.fromGym===gym&&z?.toGym===gym))&&
  !h.skips?.length&&!h.skipEvents?.length&&h.feedback&&!h.feedback.stopReason&&!h.feedback.pain&&!h.feedback.interpretation?.pain&&
  ['low','medium'].includes(h.feedback.fatigue)&&['normal','easy'].includes(h.feedback.difficulty)&&
  Number.isFinite(h.end)&&h.end<=now&&h.end>=now-28*86400000;
 const done=(h,k)=>{
  if(!valid(h)||!h.originalPlan?.includes(k))return false;
  const plan=h.originalPrescription?.[k],logs=h.logs?.filter(z=>z.k===k);
  return plan?.sets>=2&&logs?.length===plan.sets&&logs.every(z=>z.gym===gym&&z.status==='complete'&&
    Number.isFinite(z.kg)&&z.kg>0&&Number.isInteger(z.reps)&&z.reps>0&&['normal','easy'].includes(z.feel))&&
    Array.from({length:plan.sets},(_,j)=>j+1).every(j=>logs.some(z=>z.setNumber===j));
 };
 const slot=(number,k)=>{
  const sample=records.filter(h=>h.sessionNumber===number);
  return sample.length===1&&sample[0].sessionKind===kind&&sample[0].end>=start&&done(sample[0],k)?sample[0]:null;
 };
 const first=Math.ceil(p.weeks*.45)*n+i%n+1;
 if(current===first){
  const a=slot(current-n,base),b=slot(current-2*n,base);
  if(!a||!b||localDay(a.end)===localDay(b.end)||new Set(history.filter(h=>done(h,to)).map(h=>localDay(h.end))).size<2)return null;
 }else if(!slot(current-n,to))return null;
 const next=allocate(base,to),expected=rows.map(r=>r.k===base?to:r.k);
 const dose=({k,...d})=>JSON.stringify(d);
 if(next.length!==expected.length||next.some((r,j)=>r.k!==expected[j]||dose(r)!==dose(rows[j])))return null;
 return {rows:next,key:to};
}
"""
one("function coachPrescription(mins,p,now=Date.now(),opts={}){", helper+"function coachPrescription(mins,p,now=Date.now(),opts={}){")
a=s.index("for(const row of strideSeriesBudget(p,pool,now,{counts,recent,factor,protectRecent,strength,chooseTraining,strideOrdinaryVolume:")
b=s.index(")){add(row.k",a)
selection=s[a+len("for(const row of strideSeriesBudget(p,pool,now,"):b]
replacement="""const phaseOptions="""+selection+""";
const baselineRows=strideSeriesBudget(p,pool,now,phaseOptions);
const swap=(keys,a,b)=>keys.filter(k=>k!==b).map(k=>k===a?b:k);
const phaseComplement=factor===1&&ready.factor===1&&event.stage==='none'&&!tired&&!protectRecent&&!chooseTraining&&
 !hardFatigue(now)&&!ext.hard&&!ext.muscles.size?strideR84PhaseComplement(p,kind,phase,now,baselineRows,
  (a,b)=>strideSeriesBudget(p,swap(pool,a,b),now,{...phaseOptions,extraPool:swap(extraPool,a,b)})):null;
if(phaseComplement)warnings.push('Complément déjà pratiqué ici : '+strideExerciseTitle(phaseComplement.key)+
 '. Tes exercices repères, séries, répétitions et repos restent les mêmes. Pas de transfert de charge.');
for(const row of phaseComplement?.rows||baselineRows"""
s=s[:a]+replacement+s[b+1:]
# The current preview and the actual launch share the same generator.
a=s.index('function strideUpcomingSession(')
raw="const spec=strideRouteProgramAt(current,i,target);"
k=s.index(raw,a)
s=s[:k]+s[k:].replace(raw,"""const stock=strideRouteProgramAt(current,i,target);
 const ordinary=!future&&strideQaOrdinaryChoice(stock,target,p);
 const spec=ordinary?.warnings?.some(w=>w.startsWith('Complément déjà pratiqué ici :'))?
  strideRouteOrdered(ordinary,key,strideRouteFull(ordinary)):stock;""",1)
mark="const entries=strideRouteRows(spec,editable);"; j=s.index(mark,a)
s=s[:j]+s[j:].replace(mark,mark+"const phaseCue=(spec.warnings||[]).filter(w=>w.startsWith('Complément déjà pratiqué ici :')).map(w=>'<p data-stride-r84-phase>'+esc(w)+'</p>').join('');",1)
j=s.index("dlg.innerHTML=",j)
k=s.index("(entries?",j)
s=s[:k]+ "phaseCue+"+s[k:]
html.write_text(s)
# Temporary QA cache identity only; app, storage and worker logic unchanged.
sw.write_text(sw.read_text().replace("const C='","const C='qa-r84-phase-",1))
print(sha256(html.read_bytes()).hexdigest(),sha256(sw.read_bytes()).hexdigest())
