'use strict';
// Experimental adapter. Native r253 Journal entries do not establish these attestations.
// The optional second argument is an independently validated input, never a fallback
// reconstructed from the archive itself. No writes or prescriptions occur here.
function auditAnchor(session,key,proof=null){
 const deny=reason=>({admitted:false,reason});
 if(!session||typeof key!=='string'||!key||['resumeEvents','skipEvents'].some(field=>session[field]!=null&&
    (!Array.isArray(session[field])||session[field].some(value=>!value||typeof value!=='object'))))
  return deny('invalid_origin');
 const rows=(Array.isArray(session.logs)?session.logs:[]).filter(row=>row?.k===key);
 if(!rows.length)return deny('no_work');
 if(session.feedback?.stopReason||rows.some(row=>row.feel==='pain'||row.reason==='pain')||
    (session.skipEvents||[]).some(e=>['pain','malaise','restriction'].includes(e?.reason)))
  return deny('safety');
 if(session.closureKind!=='finished'||session.partial||session.shortened||session.once||session.supplemental||session.isSharedWorkout||
    !session.programId||typeof session.gym!=='string'||!session.gym.trim()||
    !Number.isFinite(session.start)||!Number.isFinite(session.end)||session.end<=session.start||
    !Array.isArray(session.originalPlan)||session.originalPlan.filter(k=>k===key).length!==1||
    (session.resumeEvents||[]).some(e=>e.fromGym!==e.toGym)||
    (session.skipEvents||[]).some(e=>e?.k===key||e?.replacement===key))
  return deny('non_comparable_origin');
 const dose=session.originalPrescription?.[key],m=/^(\d+)\s*[–-]\s*(\d+)$/.exec(String(dose?.reps??''));
 if(!m||Number(m[1])<3||Number(m[2])<=Number(m[1])||Number(m[2])>20||
    !Number.isInteger(dose.sets)||dose.sets<2||dose.sets>5||rows.length!==dose.sets||
    !Number.isFinite(dose.rest)||dose.rest<45||dose.strideForceRole||dose.techniqueIntro)
  return deny('non_comparable_dose');
 const kg=rows[0].kg;
 if(!Number.isFinite(kg)||kg<=0||
    rows.some((row,i)=>row.gym!==session.gym||row.status!=='complete'||row.setNumber!==i+1||
    row.kg!==kg||row.loadKind&&row.loadKind!=='external'||!Number.isInteger(row.reps)||row.reps<=0||row.reps>Number(m[2])||
    !['easy','normal','hard'].includes(row.feel)||row.durationSeconds||!Number.isFinite(row.date)||
    row.date<session.start||row.date>session.end||i>0&&row.date<=rows[i-1].date))
  return deny('non_comparable_work');
 if(!proof||proof.kind!=='verified-anchor-evidence-v1')return deny('missing_native_attestation');
 if(proof.key!==key||proof.programId!==session.programId||proof.start!==session.start||proof.end!==session.end||
    proof.venue!==session.gym||typeof proof.station!=='string'||!proof.station.trim()||proof.loadKind!=='external'||
    typeof proof.techniqueOk!=='boolean'||proof.plannedRest!==dose.rest||
    !Array.isArray(proof.sets)||proof.sets.length!==rows.length||
    proof.sets.some((p,i)=>!p||p.slot!==i+1||p.validatedAt!==rows[i].date||
      (i===0?p.observedRestSeconds!==null:(!Number.isFinite(p.observedRestSeconds)||p.observedRestSeconds<0||
       p.observedRestSeconds*1000>rows[i].date-rows[i-1].date))))
  return deny('foreign_or_invalid_attestation');
 // Planned rest is not completed rest. In this conservative pilot, do not
 // advise an increment after an observably shortened rest between sampled sets.
 if(proof.sets.slice(1).some(p=>p.observedRestSeconds<dose.rest))return deny('shorter_observed_rest');
 if(!session.feedback||!['normal','easy','hard','extreme'].includes(session.feedback.difficulty))
  return deny('missing_effort_feedback');
 const feel=session.feedback.fatigue==='high'||['hard','extreme'].includes(session.feedback.difficulty)||rows.some(row=>row.feel==='hard')?'hard':
  session.feedback.difficulty==='easy'&&rows.every(row=>row.feel==='easy')?'easy':'normal';
 return {admitted:true,reason:'explicitly_attested',anchor:{key,at:session.end,venue:session.gym,station:proof.station,
  sets:dose.sets,lo:+m[1],hi:+m[2],rest:dose.rest,direct:true,closed:true,loadKind:'external',kg,
  feel,techniqueOk:proof.techniqueOk,reps:rows.map(row=>row.reps)}};
}
module.exports={auditAnchor};
