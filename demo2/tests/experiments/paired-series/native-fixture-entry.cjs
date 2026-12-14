'use strict';
// Bound by build-native-fixture.py to the real r217 page, localhost only.
const {install}=require('./native-fixture-runtime.cjs');
const active=()=>d.active;
const ownProfile=()=>profiles.current==='pair-fixture';
const eligible=(k,action,a)=>{
 if(!ownProfile()||!['none','cleared'].includes(d.coachScreen)||readinessState().factor!==1||
    hardFatigue(Date.now())||!!strideRecentDistress()||!!strideRecentHealthSignal(Date.now())||
    (d.coachRestrictions||[]).length||(d.movementRestrictions||[]).length||(d.painExcluded||[]).length||
    strideJunior()||strideAtHome()||gymName()!==a.gym||
    eventContext(d.program).stage!=='none'||!exercisePresent(k)||!safeAvailable(k))return false;
 return true;
};
const runtime={
 root:app,active,page:()=>page,clock:Date.now,eligible,ready:()=>!!navigator.locks&&active()?.coachRevision==='0.3.114'&&
  !active().pairLeftAt&&['dbpress','dbrow'].every(k=>eligible(k,'attach',active())),
 context(a,station){
  return {now:Date.now(),program:d.program,history:d.history,dayKey:localDay,healthEvidence:strideHistoryHealthSignal,
   station,available:k=>eligible(k,'attach',a),level:d.level,age:strideAge(),safety:'clear',energy:'ready',
   noUpcomingEvent:eventContext(d.program).stage==='none'};
 },
 makeId:a=>'pair-fixture-'+a.start+'-'+Date.now(),
 trainPane(){
  clearInterval(tick);clearInterval(strideDurationTicker);
  document.body.dataset.page='train';
  document.body.classList.add('training');
 },
 finish(a){
  if(active()!==a||!a.partial)return;
  finish();
  const reason=document.getElementById('stopreason');
  if(reason&&a.pairStopReason==='pain')reason.value='pain';
  if(reason&&a.pairStopReason==='unusual_symptom')reason.value='other';
  if(['pain','unusual_symptom'].includes(a.pairStopReason)){
   const dialog=document.getElementById('feedbackdialog');
   for(const action of dialog?.querySelectorAll('button')||[]){
    if(/^(resumeStopped|commitFeedback\(true)/.test(action.getAttribute('onclick')||''))action.remove();
   }
   if(a.pairStopReason==='unusual_symptom'){
    const message=document.createElement('p');message.textContent=strideDistressNotice();
    dialog?.querySelector('h2')?.after(message);
   }
  }
 }
};
const storeAPI={
 origin:location.protocol+'//'+location.hostname,fixtureId:'pair-fixture',dayKey:localDay,
 read:()=>({raw:localStorage.getItem(profileKey),id:profiles.current,profile:profiles.items[profiles.current],active:active()}),
 withLock:task=>navigator.locks.request(profileKey+':pair-fixture',task),
 write(text,next,data){
  if(window.pairFailWrite)throw new DOMException('Stockage de test indisponible','QuotaExceededError');
  localStorage.setItem(profileKey,text);profiles=next;d=data;
 }
};
const integration=install(storeAPI,runtime);
const stockRender=render;
render=function(){return integration.mountPage(stockRender)};
// Keep a direct stale stock callback from consuming a second series while
// the paired pane owns the active workout. The guard affects fixtures only.
const stockLog=log;
log=function(){
 if(ownProfile()&&(active()?.coachPair||active()?.coachPairReview))return;
 return stockLog();
};
const stockHealthInterruption=strideInterruptedForHealth;
strideInterruptedForHealth=function(a){
 return Boolean(ownProfile()&&a?.pairStopReason==='unusual_symptom'||stockHealthInterruption(a));
};
const stockFinishRest=strideFinishExerciseRest;
strideFinishExerciseRest=function(a,repaint){
 if(ownProfile()&&(a?.coachPair||a?.coachPairReview))return;
 return stockFinishRest(a,repaint);
};
window.pairNativeFixture={
 get:()=>structuredClone(d),
 refresh:()=>render(),
 inventory(present,absent){
  if(!ownProfile())return;
  gyms[gymName()]={present,absent};
  persistProfiles();
 }
};
