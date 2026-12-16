'use strict';
// Proof-only adapter. No persistence, no profile access, no implicit machine inference.
const {advise,DAY}=require('./anchor.cjs');
const goodText=x=>typeof x==='string'&&x.trim()===x&&x.length>0&&x.length<=120;
const doseKey=p=>p&&Number.isInteger(p.sets)&&Number.isFinite(p.rest)&&typeof p.reps==='string'?
 JSON.stringify([p.sets,p.reps,p.rest]):null;
const ref=h=>JSON.stringify([h.programId,h.sessionNumber,h.start,h.end]);
function evidence(history,ctx,receiptList=[]){
 if(!ctx||!goodText(ctx.key)||!goodText(ctx.programId)||!goodText(ctx.venue)||!goodText(ctx.station)||
   !Number.isFinite(ctx.now)||!Number.isInteger(ctx.nextNumber)||ctx.nextNumber<2||!Array.isArray(history)||
   !Array.isArray(receiptList)||!doseKey(ctx.dose))return {phase:'abstain',evidence:0};
 const {key,now,venue,station,programId,nextNumber,dose}=ctx;
 const band=/^(\d+)\s*[–-]\s*(\d+)$/.exec(dose.reps);
 if(!band)return {phase:'abstain',evidence:0};
 const [,lo,hi]=band.map(Number),rows=[],seen=new Set(),ordinals=new Set();
 const denies=h=>h.partial||h.shortened||h.stoppedAt||h.cancelled||h.canceled||h.once||h.oneOff||
   h.supplemental||h.shared||h.isSharedWorkout||h.sharedInviteId||h.sharedPeer||
   h.feedback?.stopReason||h.originalGym&&h.originalGym!==venue||
   (Array.isArray(h.resumeEvents)&&h.resumeEvents.some(z=>z?.fromGym!==venue||z?.toGym!==venue))||
   (Array.isArray(h.skipEvents)&&h.skipEvents.some(z=>z?.k===key||z?.replacement===key));
 const flags=h=>h.feedback?.stopReason==='pain'||h.feedback?.stopReason==='malaise'||
  h.logs.some(z=>z?.feel==='pain'||z?.reason==='pain');
 for(const h of history){
  if(!h||!Array.isArray(h.logs)||!h.logs.some(z=>z?.k===key))continue;
  if(h.programId!==programId)continue;
  if(!Number.isFinite(h.end)||h.end>now)return {phase:'abstain',evidence:0};
  if(h.end<now-56*DAY)continue;
  if(flags(h)&&h.end>=now-28*DAY)return {phase:'safety',evidence:0};
  const r=ref(h),logs=h.logs.filter(z=>z?.k===key);
  if(seen.has(r)||ordinals.has(h.sessionNumber))return {phase:'abstain',evidence:0};
  seen.add(r);ordinals.add(h.sessionNumber);
  // A recent non-comparable attempt stops a consecutive evidence run; do not skip it.
  const row={key,at:h.end,venue:h.gym,closed:false};rows.push(row);
  if(h.gym!==venue||!Number.isFinite(h.start)||h.start>=h.end||!Number.isInteger(h.sessionNumber)||
    h.sessionNumber<1||h.sessionNumber>=nextNumber||h.closureKind!=='finished'||denies(h)||
    doseKey(h.originalPrescription?.[key])!==doseKey(dose)||logs.length!==dose.sets)continue;
  const receipts=receiptList.filter(x=>x&&x.ref===r&&x.key===key);
  if(receipts.length!==1)continue;
  const proof=receipts[0];
  if(proof.station!==station||proof.venue!==venue||proof.restSeconds!==dose.rest||
    proof.loadKind!=='external'||typeof proof.techniqueOk!=='boolean')continue;
  const kg=logs[0]?.kg;
  const reported=logs.map(z=>z.feel).concat(h.feedback?.difficulty||[]);
  const ordered=['easy','normal','hard'];
  if(reported.some(x=>!ordered.includes(x))||!Number.isFinite(kg)||kg<=0||
    logs.some((z,i)=>z.setNumber!==i+1||z.status!=='complete'||z.gym!==venue||
      z.loadKind&&z.loadKind!=='external'||z.durationSeconds||z.reason||
      !Number.isInteger(z.reps)||z.reps<1||z.reps>hi||z.kg!==kg||
      !Number.isFinite(z.date)||z.date<h.start||z.date>h.end||
      i>0&&z.date<=logs[i-1].date))continue;
  Object.assign(row,{closed:true,direct:true,station,sets:dose.sets,lo,hi,rest:dose.rest,loadKind:'external',kg,
    pain:false,feel:ordered[Math.max(...reported.map(x=>ordered.indexOf(x)))],
    techniqueOk:proof.techniqueOk,reps:logs.map(z=>z.reps)});
 }
 // This adapter is read-only and its answer is advisory; it does not allocate or log sets.
 return advise(rows,{now,key,venue,station,sets:dose.sets,lo,hi,rest:dose.rest,experience:ctx.experience,
  restricted:ctx.restricted,goal:ctx.goal,active:ctx.active});
}
module.exports={evidence,ref};
