from pathlib import Path
import sys
p=Path(sys.argv[1]);src=p.read_text()
def replace(old,new):
 global src
 assert src.count(old)==1,old
 src=src.replace(old,new,1)
replace("    exercisePresent('press')||!safeAvailable('press')||!safeAvailable('cablepress'))return null;", "    !safeAvailable('cablepress'))return null;")
replace(""" const current=baseline.find(r=>r.k==='press');
 if(!current||current.sets<2""",""" const current=baseline.find(r=>r.k==='press');
 if(!current||JSON.stringify(muscleCredits(current.k))!==JSON.stringify(muscleCredits('cablepress'))||
    movementPatterns[current.k]!==movementPatterns.cablepress||current.sets<2""")
replace(""" if(history.some(h=>h.logs.some(z=>z?.k==='press'&&strideSeriesLogged(z)&&
    (!(z.gym||h.gym)||(z.gym||h.gym)===venue))))return null;
 const bouts=""",""" const actualPress=history.filter(h=>h.logs.some(z=>z?.k==='press'&&strideSeriesLogged(z)&&
    (!(z.gym||h.gym)||(z.gym||h.gym)===venue)));
 const bouts=""")
replace(""" const local=bouts.filter(h=>h.programId===p.id&&!h.once&&h.sessionKind===kind&&
    Number.isSafeInteger(h.sessionNumber)&&h.sessionNumber<=p.completed).at(-1);
 // Only the existing CH14 evidence may justify extra allocated volume.""",""" const currentVenue=bouts.filter(h=>h.programId===p.id&&!h.once&&
    Number.isSafeInteger(h.sessionNumber)&&h.sessionNumber<=p.completed&&
    h.end>=Math.max(Number(p.started)||0,Number(p.strideVolumeGoalChangedAt)||0));
 const local=currentVenue.filter(h=>h.sessionKind===kind).at(-1);
 const lastVenue=currentVenue.at(-1);
 // Admission still needs a presumed press. Keeping a locally established
 // cable reference is independent of a later press inventory confirmation.
 // An actually trained, later press is a new reference; do not override it.
 if((exercisePresent('press')||actualPress.length)&&
    (!lastVenue||actualPress.some(h=>!Number.isFinite(h.end)||h.end>=lastVenue.end)))return null;
 const lastAttempt=strideRecentAttemptDays('cablepress',now,1,{station:venue}).at(-1);
 if(local&&lastAttempt&&(lastAttempt.interrupted||lastAttempt.hard||lastAttempt.h?.programId!==p.id))return null;
 // Only the existing CH14 evidence may justify extra allocated volume.""")
replace(""" if(next.length!==expected.length)return null;
 const ok=next.every((r,i)=>{
  const old=expected[i];
  if(r.k!=='cablepress'||!local)return JSON.stringify(r)===JSON.stringify(old);
  return JSON.stringify(withoutSet(r))===JSON.stringify(withoutSet(old))&&
    r.sets>=Math.min(current.sets,local.originalPrescription.cablepress.sets)&&
    (r.sets<=current.sets||proof&&r.sets<=proof+1);
 });
 return ok?next:null;""",""" const ok=next.length===expected.length&&next.every((r,i)=>{
  const old=expected[i];
  if(r.k!=='cablepress'||!local)return JSON.stringify(r)===JSON.stringify(old);
  return JSON.stringify(withoutSet(r))===JSON.stringify(withoutSet(old))&&
    r.sets>=Math.min(current.sets,local.originalPrescription.cablepress.sets)&&
    (r.sets<=current.sets||proof&&r.sets<=proof+1);
 });
 if(ok)return next;
 // Changing exercise identity is not a reason to recalculate all neighbors.
 // On this same exercise and role, hold the last *completed original* dose
 // when it fits the already-allocated equivalent row. Same muscle credits,
 // no more sets, no different reps/rest or extra minutes. No growth here.
 const held=local?.originalPrescription?.cablepress;
 if(!held||!Number.isSafeInteger(held.sets)||held.sets<2||held.sets>current.sets||
    held.reps!==current.reps||held.rest!==current.rest||
    held.minutes!==strideSeriesMinutes(held.sets,held.rest,held.reps)||
    held.minutes>current.minutes)return null;
 return expected.map(r=>r.k==='cablepress'?{...r,sets:held.sets,minutes:held.minutes}:r);""")
replace("Elle est confirmée ici ; même dose, sans reprendre la charge d’une autre machine.","Elle est confirmée ici. La dose suit tes passages sur ce poste, sans reprendre la charge d’une autre machine.")
replace("""  strideLowerRows=localCable;
  warnings.push('Tu as déjà pratiqué la poussée double poulie dans ce lieu.""","""  strideLowerRows=localCable;
  pool=pool.map(k=>k==='press'?'cablepress':k);
  warnings.push('Tu as déjà pratiqué la poussée double poulie dans ce lieu.""")
assert src.count('function strideLocalCablePush(')==1
assert src.count('function strideDosePlannedEvidence(')==1
p.write_text(src)
