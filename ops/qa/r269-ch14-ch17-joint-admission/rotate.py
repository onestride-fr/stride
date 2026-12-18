from pathlib import Path
import hashlib,re,subprocess,sys
p=Path(sys.argv[1]);data=p.read_bytes()
assert hashlib.sha256(data).hexdigest()=='0bb4ddb716305d93851506176fea6db3e02be773c365a037e9852bc95591787b'
s=data.decode()
def replace(a,b):
 global s
 assert s.count(a)==1,a
 s=s.replace(a,b,1)
line="function strideApplyCycleStrategy(plan,details,p,phase,now){"
replace(line,"""// A local lower accessory may share the same single optional progression
// budget if the last two comparable exposures were both deferred, rather
// than prescribe more work, advance the cycle or add an unplanned exercise.
function strideCycleLowerAccessoryTurn(anchors,details,p,phase,now,gym){
 if(phase!=='progress'||!p?.id||p.onceKind||p.trial||d.active)return anchors;
 const first=anchors.findIndex(x=>['reps','load'].includes(x.action));
 if(first<0||anchors[first].action!=='reps'||['calf','adduct'].includes(anchors[first].k)||
    anchors.some(x=>x.action==='ease'))return anchors;
 const turn=anchors.findIndex((x,i)=>{
  if(i<=first||x.action!=='reps'||!['calf','adduct'].includes(x.k))return false;
  const k=x.k,dose=details[k],attempts=strideRecentAttemptDays(k,now),day=86400000;
  if(!dose?.cycleTarget||!gyms[gym]?.present?.includes(k)||attempts.length!==2)return false;
  const [a,b]=attempts;
  if(!(a.h.end<b.h.start&&b.h.end<=now&&now-b.h.end<=14*day&&b.h.end-a.h.end<=14*day))return false;
  return attempts.every(a=>{
   const previous=a.h.originalPrescription?.[k]?.cycleTarget;
   if(previous?.action!=='hold'||previous.reason!=='cycle_consolidate')return false;
   const logs=strideCycleSample(a,k,dose,gym,p,false,false);
   return logs&&logs.every(z=>z.kg===dose.cycleTarget.kg);
  });
 });
 if(turn<0)return anchors;
 const order=[...anchors];const [choice]=order.splice(turn,1);order.splice(first,0,choice);
 return order;
}
"""+line)
line=" const strategy=strideCycleSessionStrategy(phase,order,k=>strideCycleEarnedTarget(k,details[k],p,now,gym));"
replace(line,""" const rotation=strideCycleLowerAccessoryTurn(order,details,p,phase,now,gym);
 // Keep the original allowance for a second optional repère; rotating cannot
 // create a second opening solely by changing who's chosen first.
 const baseline=strideCycleSessionStrategy(phase,order,k=>strideCycleEarnedTarget(k,details[k],p,now,gym));
 const strategy=strideCycleSessionStrategy(phase,rotation,k=>strideCycleEarnedTarget(k,details[k],p,now,gym));
 while(strategy.selected.size>baseline.selected.size)strategy.selected.delete([...strategy.selected].at(-1));""")
line=" const attempts=strideRecentAttemptDays(k,now);\n // Do not turn manual additions, substitutions"
replace(line,""" const attempts=strideRecentAttemptDays(k,now);
 // An older Journal may omit the skip/replacement event. For these confirmed
 // accessories, do not jump over a later planned exposure whose real sets
 // all concern another machine or were never validated.
 if(['calf','adduct'].includes(k)&&attempts.length===2&&recordedSessions(true).some(h=>{
  const at=h.end||h.start;
  return !h.once&&!h.supplemental&&!h.isSharedWorkout&&h.programId===p.id&&Number.isFinite(at)&&
   at>attempts[0].h.end&&at<=now&&Array.isArray(h.originalPlan)&&h.originalPlan.includes(k)&&
   !h.logs.some(z=>z?.k===k);
 }))return null;
 // Do not turn manual additions, substitutions""")
for m in re.finditer(r'<script(?:\s[^>]*)?>(.*?)</script>',s,re.S):
 code=m.group(1).strip()
 if code and '<script type="application/json"' not in m.group(0)[:50]:subprocess.run(['node','--check','--input-type=commonjs'],input=code,text=True,check=True)
p.write_text(s)
print('lower candidate source',hashlib.sha256(s.encode()).hexdigest())
