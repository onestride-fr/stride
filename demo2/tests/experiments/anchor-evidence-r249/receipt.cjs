'use strict';
// In-memory proof contract for a future Guide affordance. It cannot certify
// old sessions or turn timer settings, proof setup or machine labels into facts.
const MAX_GAP=14_400_000;
const good=x=>typeof x==='string'&&x.trim()===x&&x.length>0&&x.length<=120;
const time=x=>Number.isSafeInteger(x)&&x>0;
const same=(a,b)=>a&&b&&a.owner===b.owner&&a.programId===b.programId&&a.sessionNumber===b.sessionNumber&&a.workoutStart===b.workoutStart&&a.key===b.key&&a.venue===b.venue;
function createAnchorReceipt(ctx,events,archived){
 if(!ctx||!['owner','programId','key','venue'].every(k=>good(ctx[k]))||
   !Number.isSafeInteger(ctx.sessionNumber)||ctx.sessionNumber<1||!time(ctx.workoutStart)||
   !Number.isInteger(ctx.sets)||ctx.sets<2||ctx.sets>5||!Number.isInteger(ctx.rest)||ctx.rest<30||ctx.rest>600||
   !Array.isArray(events)||events.length!==2*ctx.sets+1||!archived||archived.active||
   archived.closureKind!=='finished'||archived.supplemental||archived.partial||archived.stoppedAt||
   archived.programId!==ctx.programId||archived.sessionNumber!==ctx.sessionNumber||
   archived.start!==ctx.workoutStart||archived.gym!==ctx.venue||!time(archived.end)||
   archived.end-ctx.workoutStart>MAX_GAP||!Array.isArray(archived.logs))return null;
 const claim=events[0];
 if(!same(ctx,claim)||claim.type!=='attest-station'||
   !good(claim.station)||claim.loadKind!=='external') return null;
 const rows=archived.logs.filter(x=>x?.k===ctx.key);
 if(rows.length!==ctx.sets||archived.skipEvents?.some(z=>z?.k===ctx.key||z?.replacement===ctx.key)||
   archived.resumeEvents?.length||archived.feedback?.stopReason||
   archived.logs.some(z=>z?.feel==='pain'||z?.reason==='pain'))return null;
 for(let j=0;j<events.length;j++){
  const ev=events[j];
  if(!same(ctx,ev)||!time(ev.at)||ev.at<ctx.workoutStart||ev.at>archived.end||
    j&&ev.at<=events[j-1].at)return null;
  if(j===0)continue;
  if(j===events.length-1){
   if(ev.type!=='confirm-technique' || ev.techniqueOk!==true)return null;
   continue;
  }
  const n=Math.floor((j+1)/2);
  if(j%2){
   const log=rows[n-1];
   if(ev.type!=='set-confirmed'||ev.number!==n||!log||log.setNumber!==n||
     log.status!=='complete'||log.gym!==ctx.venue||log.date!==ev.at||
     !Number.isFinite(log.kg)||log.kg<=0||log.loadKind&&log.loadKind!=='external'||log.reason||log.durationSeconds)return null;
  }else{
   if(ev.type!=='rest-elapsed'||ev.number!==n||ev.timerStartedAt<events[j-1].at||
     !time(ev.timerStartedAt)||ev.at-ev.timerStartedAt<ctx.rest*1000||
     (ev.dueAt===undefined?ev.at-ev.timerStartedAt!==ctx.rest*1000:ev.dueAt!==ev.timerStartedAt+ctx.rest*1000)||ev.skipped||
     ev.paused||ev.changed||ev.origin!=='exercise-rest')return null;
  }
 }
 return {ref:JSON.stringify([ctx.programId,ctx.sessionNumber,ctx.workoutStart,archived.end]),
  key:ctx.key,station:claim.station,venue:ctx.venue,restSeconds:ctx.rest,loadKind:'external',techniqueOk:true};
}
module.exports={createAnchorReceipt};

