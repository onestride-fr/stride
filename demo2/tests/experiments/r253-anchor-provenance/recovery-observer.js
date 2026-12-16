'use strict';
// QA-only: measures the observable time from saved set to UI reopening of
// the same movement, not muscle recovery, technique or actual time at rest.
(function(root) {
 const create=({wall,mono,visible})=>{
  const states=new WeakMap();
  let epoch=0;
  const invalidate=()=>{epoch++;root.qaRestTrace?.push(['invalidate']);};
  const samples=(a,key)=>states.get(a)?.rows.filter(r=>r.key===key).map(r=>({...r}))??[];
  const validClock=(x,y)=>Number.isFinite(x)&&Number.isFinite(y)&&x>=0&&y>=0;
  const accepted=(a,key,row,previous=a)=>{
   if(!a||!row||row.status!=='complete'||row.feel==='pain'||row.reason||row.k!==key||
      !Number.isInteger(row.setNumber)||row.setNumber<1||!Number.isFinite(row.date)||a.logs?.at(-1)!==row)return;
   const now=wall(),m=mono(),inView=visible();
   let s=states.get(previous);
   if(!s)s={rows:[]};
   if(previous!==a)states.delete(previous);
   states.set(a,s);
   const {opened}=s;
   root.qaRestTrace?.push(['accepted',key,row.setNumber,now,m,inView,a.rest,a.i,a.s,opened?.slot,opened?.resumedAt]);
   s.opened=s.pending=null;
   if(opened&&inView&&opened.epoch===epoch&&key===opened.key&&row.setNumber===opened.slot&&
      now>=opened.resumedAt&&m>=opened.resumedMono&&row.date>=opened.resumedAt&&
      Math.abs((now-opened.resumedAt)-(m-opened.resumedMono))<=500){
    s.rows.push({key,slot:row.setNumber,validatedAt:row.date,elapsedUiSeconds:opened.elapsedUiSeconds,
     resumedAt:opened.resumedAt});
   }
   if(inView&&validClock(now,m)&&a.rest>now&&a.plan?.[a.i]===key&&a.s===row.setNumber){
    s.pending={owner:a,key,slot:row.setNumber+1,index:a.i,deadline:a.rest,epoch,beganAt:now,beganMono:m};
   }
  };
  const reopened=(a,deadline)=>{
   const s=states.get(a);root.qaRestTrace?.push(['reopened',wall(),mono(),visible(),deadline,a.rest,a.i,a.s,s?.pending?.key,s?.pending?.deadline]);if(!s?.pending)return;
   const {pending}=s;
   s.opened=s.pending=null;
   const now=wall(),m=mono(),elapsed=now-pending.beganAt,elapsedMono=m-pending.beganMono;
   if(!visible()||pending.epoch!==epoch||pending.owner!==a||pending.deadline!==deadline||
      a.rest!==0||a.plan?.[a.i]!==pending.key||a.i!==pending.index||a.s+1!==pending.slot||
      !validClock(elapsed,elapsedMono)||Math.abs(elapsed-elapsedMono)>500)return;
   s.opened={...pending,resumedAt:now,resumedMono:m,elapsedUiSeconds:Math.floor(Math.min(elapsed,elapsedMono)/1000)};
  };
  return {accepted,reopened,samples,invalidate};
 };
 if(typeof module==='object'&&module.exports)module.exports={create};
 else {
  const pilot=create({wall:()=>Date.now(),mono:()=>performance.now(),visible:()=>document.visibilityState==='visible'});
  document.addEventListener('visibilitychange',pilot.invalidate);
  window.addEventListener('pagehide',pilot.invalidate);
  root.strideQaRecoveryObserver=pilot;
 }
})(typeof globalThis==='undefined'?this:globalThis);
