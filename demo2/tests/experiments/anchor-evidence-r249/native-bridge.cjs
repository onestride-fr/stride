'use strict';

const {createAnchorReceipt}=require('./receipt.cjs');
const goodText=x=>typeof x==='string'&&x.trim()===x&&x.length>0&&x.length<=120;
const time=x=>Number.isSafeInteger(x)&&x>0;
const pending=x=>Array.isArray(x)?x.length>0:!!x&&typeof x==='object'?Object.keys(x).length>0:!!x;

// Proof-only: a future Guide could instantiate this for one chosen anchor.
// Never use calculated draft, combined preview or recovered localStorage as native events.
function createNativeBridge(a,{owner,venue,station,loadKind,at,dose}){
 const index=a?.i,key=a?.plan?.[index];
 if(!a||![owner,venue,station,key,a.programId].every(goodText)||a.gym!==venue||
    !Number.isInteger(index)||!Number.isSafeInteger(a.sessionNumber)||a.sessionNumber<1||
    a.s!==0||a.rest||!time(a.start)||!time(at)||at<a.start||
    !Array.isArray(a.logs)||a.logs.some(row=>row?.k===key)||
    !Number.isInteger(dose?.sets)||dose.sets<2||dose.sets>5||
    !Number.isInteger(dose?.rest)||dose.rest<30||dose.rest>600||
    loadKind!=='external')return null;
 const ctx={owner,venue,programId:a.programId,sessionNumber:a.sessionNumber,workoutStart:a.start,key,sets:dose.sets,rest:dose.rest};
 const event=(type,at,detail={})=>({...ctx,type,at,...detail});
 const events=[event('attest-station',at,{station,loadKind})];
 let n=0,base=a.logs.length,deadline=0,complete=false,stopped=false,lastAt=at;
 const deny=()=>{stopped=true;return false};
 const clean=(x,liveOwner)=>!stopped&&liveOwner===owner&&x?.start===ctx.workoutStart&&x.programId===ctx.programId&&x.sessionNumber===ctx.sessionNumber&&x.gym===venue&&x.plan?.[index]===key&&
    !x.partial&&!x.shortened&&!x.stoppedAt&&!x.once&&!x.supplemental&&!x.resumedFrom&&
    !x.shared&&!x.sharedInviteId&&!x.feedback?.stopReason&&
    !['resumeEvents','setAdjustments','setOverrideEvents','pendingSets','busyUndo'].some(k=>pending(x[k]))&&
    Array.isArray(x.logs)&&!x.logs.some(log=>log?.feel==='pain'||log?.reason==='pain')&&
    !x.skipEvents?.some(z=>z?.k===key||z?.replacement===key)&&
    x.originalPlan?.[index]===key&&x.prescription?.[key]?.sets===ctx.sets&&x.prescription[key].rest===ctx.rest;
 if(!clean(a,owner))return null;
 return Object.freeze({
  log(x,liveOwner){
   if(!clean(x,liveOwner)||complete||deadline||n>=ctx.sets||x.logs.length!==base+n+1)return deny();
   const row=x.logs.at(-1),number=n+1,last=number===ctx.sets;
   if(row?.status!=='complete'||row.k!==key||row.gym!==venue||row.setNumber!==number||!time(row.date)||row.date<=lastAt||
      !Number.isFinite(row.kg)||row.kg<=0||row.loadKind&&row.loadKind!=='external'||row.reason||row.durationSeconds||
      (last?x.i!==index+1:x.i!==index||x.s!==number||!time(x.rest)||x.rest<row.date+ctx.rest*1000||x.rest>row.date+ctx.rest*1000+1000))return deny();
   events.push(event('set-confirmed',row.date,{number}));
   deadline=last?0:x.rest;
   n=number;lastAt=row.date;
   return true;
  },
  resume(before,after,at,liveOwner){
   if(!deadline||!clean(before,liveOwner)||!clean(after,liveOwner)||!time(at)||at<deadline||
      before.rest!==deadline||after.rest!==0||[before,after].some(x=>x.i!==index||x.s!==n||x.logs.length!==base+n)||
      before.logs.at(-1)?.date!==lastAt||after.logs.at(-1)?.date!==lastAt)return deny();
   // dueAt is known, but with r250 the athlete may wait longer and must tap.
   // Preserve the actual resume time. The receipt only requires a complete
   // minimum interval, not a fictional click at the precise due millisecond.
   events.push(event('rest-elapsed',at,{number:n,timerStartedAt:deadline-ctx.rest*1000,dueAt:deadline,origin:'exercise-rest'}));
   deadline=0;lastAt=at;
   return true;
  },
  technique(x,at,ok,liveOwner){
   if(!clean(x,liveOwner)||deadline||n!==ctx.sets||complete||!time(at)||at<=lastAt||ok!==true||x.i!==index+1||
      x.logs.length!==base+n||x.logs.at(-1)?.date!==lastAt)return deny();
   events.push(event('confirm-technique',at,{techniqueOk:true}));
   complete=true;
   return true;
  },
  finish(archived,liveOwner){
   if(!complete||!clean(archived,liveOwner))return null;
   return createAnchorReceipt(ctx,events,archived);
  },
  invalidate:deny
 });
}
module.exports={createNativeBridge};
