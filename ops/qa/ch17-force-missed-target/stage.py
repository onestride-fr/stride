from pathlib import Path
from hashlib import sha256
import sys
p=Path(sys.argv[1]);b=p.read_bytes()
assert sha256(b).hexdigest()=='f17eac3ddccd971c2743d5163617e3dfc2c3e3d543c97c715106c8e55ec5279e'
s=b.decode()
def one(a,b):
 global s
 assert s.count(a)==1,a
 s=s.replace(a,b,1)
one("  const slot=b.findIndex((r,i)=>a[i].feel==='hard'&&r.feel==='hard'&&r.reps<a[i].reps);",
"""  // A second comparable under-floor attempt is not a reason to prescribe
  // fewer reps outside the safe range or infer a new weight. Keep the repère.
  if(program.focus==='strength'&&bounds&&attempts.every(x=>x.h.feedback.difficulty==='hard'||x.h.feedback.fatigue==='high')){
   const floor=Number(bounds[1]);const misses=b.filter((r,i)=>a[i].feel==='hard'&&r.feel==='hard'&&a[i].reps<floor&&r.reps<floor);
   if(misses.length>=2)return {action:'hold',reason:'force_reestablish',floor,kg:b[0].kg};
  }
  if(program.focus==='strength'&&bounds&&attempts[1].h.originalPrescription?.[key]?.cycleTarget?.reason==='force_reestablish'&&
     attempts[0].hard&&a.filter(r=>r.feel==='hard'&&r.reps<Number(bounds[1])).length>=2&&
     !attempts[1].hard&&b.every(r=>r.reps>=Number(bounds[1])&&['normal','easy'].includes(r.feel)))
   return {action:'hold',reason:'force_reestablish',floor:Number(bounds[1]),kg:b[0].kg,confirmed:1};
  const slot=b.findIndex((r,i)=>a[i].feel==='hard'&&r.feel==='hard'&&r.reps<a[i].reps);""")
one(" if(!target||target.action==='hold')return target;",
""" if(!target||target.action==='hold'&&target.reason!=='force_reestablish')return target;""")
one(" const fresh=strideCycleTargetForRow(p,{...dose,k},now);",
""" const fresh=strideCycleTargetForRow(p,{...dose,k},now);
 if(target.reason==='force_reestablish')return fresh?.reason===target.reason&&fresh.floor===target.floor&&fresh.kg===target.kg&&fresh.confirmed===target.confirmed?target:hold;""")
one(" if(step.reason==='recover')return 'Difficulté ou récupération signalée : garde une marge et allège si nécessaire.';",
""" if(step.reason==='force_reestablish')return step.confirmed===1?'Premier passage de reprise confirmé sur ce poste. Garde encore ce réglage confortable : on réévalue après un deuxième passage comparable.':'Deux passages comparables difficiles sous le bas de la plage. Garde le même exercice repère. Repars sur le bas de la plage si tu gardes une marge ; allège toi-même si nécessaire. Pas de hausse avant deux nouveaux passages comparables.';
 if(step.reason==='recover')return 'Difficulté ou récupération signalée : garde une marge et allège si nécessaire.';""")
one(" if(step.state==='recover'&&dose?.cycleTarget?.action!=='ease')return",
""" if(dose?.cycleTarget?.reason==='force_reestablish'){
  const local=strideCycleLiveTarget(d.active,p,k,dose,now);
  if(local?.reason==='force_reestablish')return strideCycleTargetText(local);
 }
 if(step.state==='recover'&&dose?.cycleTarget?.action!=='ease')return""")
one(" const lead=spec.plan.find(k=>spec.details[k]?.homeStrengthAnchor)||spec.plan.find(k=>spec.details[k]?.doubleProgressionPriority)||spec.plan.find(k=>!isTimed(k)&&strideCompound(k));",
""" const lead=spec.plan.find(k=>spec.details[k]?.homeStrengthAnchor)||
  spec.plan.find(k=>spec.details[k]?.cycleTarget?.reason==='force_reestablish')||
  spec.plan.find(k=>spec.details[k]?.doubleProgressionPriority)||spec.plan.find(k=>!isTimed(k)&&strideCompound(k));""")
p.write_bytes(s.encode());print(sha256(p.read_bytes()).hexdigest())
