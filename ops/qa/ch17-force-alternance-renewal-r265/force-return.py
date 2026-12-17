from pathlib import Path
from hashlib import sha256
import sys
p=Path(sys.argv[1])
raw=p.read_bytes()
assert sha256(raw).hexdigest()=="c130dd2c2186d6229194b3a2f830bab3979ed8499dcd12f824c1e4cbeac9c382"
s=raw.decode()
def change(old,new):
 global s
 assert s.count(old)==1, repr(old)
 s=s.replace(old,new,1)
mark="function strideForceLabPick(p,rows,now,opts,budget){"
change(mark, """// Normal working sets must not inherit the load from a distinct Force role.
 // Inspect exactly the memory entries the ordinary reader would use; keep the
 // established reader and its existing reset marker unchanged.
function strideForceReturnToOrdinary(p,row,k,now){
 if(d.active||!p?.id||p.id!==d.program?.id||p.completed!==d.program.completed||
    p.focus!=='strength'||p.trial||p.onceKind||strideAtHome()||strideJunior()||
    !['press','row','lat'].includes(k)||!row||row.strideForceRole||row.strideForceReset)return false;
 const gym=gymName(),remembered=strideSetMemory(k,strideDosePerSide(row),gym,false,null,true);
 if(!remembered)return false;
 const entries=new Set([...remembered].filter(([slot,m])=>slot<=row.sets&&
   !strideStaleSetEntry({coachRevision:strideCoachRevision},m,now)).map(([,m])=>m.entry));
 return entries.size>0&&(d.history||[]).some(h=>['force','technique'].includes(h?.originalPrescription?.[k]?.strideForceRole)&&
   Array.isArray(h.originalPlan)&&h.originalPlan.includes(k)&&Array.isArray(h.logs)&&h.logs.some(z=>entries.has(z)));
}
"""+mark)
change("strideApplyCycleStrategy(plan,details,p,phase.phase,now);\nreturn strideNoticeWithoutDirectTarget(",
"""strideApplyCycleStrategy(plan,details,p,phase.phase,now);
if(!opts.futurePreview&&!opts.forceCheck){
 for(const k of plan)if(strideForceReturnToOrdinary(p,details[k],k,now)){
  details[k].strideForceReset=true;
  details[k].strideForceContextBreak=true;
  warnings.push(strideExerciseTitle(k)+' : passage aux séries habituelles. La charge notée sur les séries de force et de technique n’est pas recopiée. Retrouve un réglage que tu maîtrises.');
 }
}
return strideNoticeWithoutDirectTarget(""")
change(" if(['assistpull','assistdip'].includes(k))return strideAssistanceCue(k,dose,p);",
""" if(dose?.strideForceContextBreak)return 'Passage aux séries habituelles : ton ancienne charge reste au Journal et n’est pas reprise ici. Choisis un réglage que tu maîtrises.';
 if(['assistpull','assistdip'].includes(k))return strideAssistanceCue(k,dose,p);""")
change(" if(forceCue)return forceCue;\n if(spec.homeStrengthLimited)",
""" if(forceCue)return forceCue;
 const returning=spec.plan.filter(k=>spec.details[k]?.strideForceContextBreak);
 if(returning.length)return '<section data-stride-force-return-reference><small>RETOUR AU REPÈRE</small><p>'+
   esc(returning.map(k=>strideExerciseTitle(k)).join(' · '))+' : passage aux séries habituelles. La charge des séries de force et de technique n’est pas reprise. Choisis ton réglage.</p></section>';
 if(spec.homeStrengthLimited)""")
p.write_bytes(s.encode())
print(sha256(p.read_bytes()).hexdigest())
