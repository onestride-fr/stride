'use strict';
// Bound by build-native-fixture.py to the real r233 page, localhost only.
const {install}=require('./native-fixture-runtime.cjs');
const {proposePair,matchesPlan}=require('./pair-plan.cjs');
const active=()=>d.active;
const ownProfile=()=>profiles.current==='pair-fixture';
// This experimental prerequisite applies only to the route-fixture cases.
// The original live-runtime test cases remain as independent witnesses.
let announced=null,routeRead=null;
const planPilot=()=>ownProfile()&&d.program?.pairPreviewPilot===true;
// A preview option is issued for the first active workout after choosing
// it. An identical later program slot is not the same workout.
function trackAnnounced(a){
 if(!announced)return;
 if(!ownProfile()||!planPilot()){announced=null;return;}
 if(!a){if(announced.boundStart!==undefined)announced=null;return;}
 if(a.partial||!Number.isSafeInteger(a.start)){announced=null;return;}
 if(announced.boundStart===undefined)announced.boundStart=a.start;
 else if(announced.boundStart!==a.start)announced=null;
}
function readyForAnnounced(a){
 if(!planPilot())return true;
 if(announced?.boundStart!==a?.start)return false;
 const elapsed=Date.now()-announced?.at;
 return elapsed>=0&&elapsed<=30*60000&&matchesPlan(announced?.offer,a);
}
const originalRouteAt=strideRouteProgramAt;
strideRouteProgramAt=function(p,i,m){
 const spec=originalRouteAt(p,i,m);
 if(routeRead&&p===routeRead.program&&i===routeRead.index)routeRead.spec={spec,minutes:m};
 return spec;
};
const originalUpcoming=strideUpcomingSession;
strideUpcomingSession=function(i=d.program?.completed){
 if(!planPilot())return originalUpcoming(i);
 announced=null;
 const p=d.program, capture={program:p,index:i,spec:null};
 routeRead=capture;
 try {originalUpcoming(i);} finally {routeRead=null;}
 const dialog=document.getElementById('strideUpcomingSession');
 if(d.active||i!==p.completed||!capture.spec||!dialog?.open)return;
 // The option is available only in the synthetic route fixture. Opening
 // a preview never authorizes or schedules an exercise transition.
 const previewCandidate=()=>{
  if(!ownProfile()||d.program!==p||d.active||i!==p.completed||!dialog.open||!choice.isConnected)return null;
  const at=Date.now(),gym=gymName();
  const offer=proposePair(capture.spec.spec,{now:at,gym,minutes:capture.spec.minutes,program:p,history:d.history,
   dayKey:localDay,healthEvidence:strideHistoryHealthSignal,
   stationListed:k=>exercisePresent(k)&&safeAvailable(k),level:d.level,age:strideAge(),
   safety:['none','cleared'].includes(d.coachScreen)&&!strideRecentDistress()&&!strideRecentHealthSignal(at)&&
    !(d.coachRestrictions||[]).length&&!(d.movementRestrictions||[]).length&&!(d.painExcluded||[]).length?'clear':'review',
   energy:readinessState().factor===1&&!hardFatigue(at)?'ready':'tired',
   noUpcomingEvent:eventContext(p).stage==='none',place:strideAtHome()?'home':'gym',
   liftingExperience:d.strideResistanceExperience,timeConstrained:true,sessionOpen:false});
  return offer?{offer,at}:null;
 };
 const host=dialog.querySelector('header');
 if(!host)return;
 const choice=document.createElement('div');choice.className='stride-pair-preview-choice';
 const note=document.createElement('p');note.dataset.stridePairPreview='';
 note.textContent='Option séries enchaînées : développé haltères puis tirage sur le même banc, avec un repos après les deux mouvements. Les séries et les répétitions ne changent pas.';
 const status=document.createElement('small');status.setAttribute('role','status');
 const button=document.createElement('button');button.type='button';button.dataset.stridePairRequest='';
 button.setAttribute('aria-pressed','false');
 button.textContent='Prévoir les séries enchaînées';
 button.addEventListener('click',()=>{
  if(!choice.isConnected||!dialog.open)return;
  if(button.getAttribute('aria-pressed')==='true'){
   announced=null;
   button.textContent='Prévoir les séries enchaînées';
   button.setAttribute('aria-pressed','false');
   status.textContent='Séries séparées prévues.';
   return;
  }
  announced=previewCandidate();
  if(!announced){status.textContent='Cette option n’est plus disponible. Tes séries restent séparées.';return;}
  button.textContent='Retirer l’option séries enchaînées';
  button.setAttribute('aria-pressed','true');
  status.textContent='Option prévue pour cette séance. Tu confirmeras au poste si le banc est libre.';
 });
 choice.append(note,button,status);host.after(choice);
 if(!previewCandidate())choice.remove();
};

// Fixture transaction witness: regular writes from an older tab must
// not silently replace a newer paired session. Keep the existing app's
// sync functions disconnected here; the witness queue is synthetic.
const readRaw=()=>localStorage.getItem(profileKey);
let observedRaw=readRaw();
const backupWitness=[];
function notePersisted(raw){
 observedRaw=raw;
 backupWitness.push(raw);
}
const stockPersistProfiles=persistProfiles;
persistProfiles=function(){
 if(!ownProfile())return stockPersistProfiles();
 const raw=readRaw();
 if(raw!==observedRaw)throw new DOMException('Une version plus récente du profil est ouverte. Recharge cet onglet.', 'InvalidStateError');
 const result=stockPersistProfiles();
 const committed=readRaw();
 if(committed!==raw)notePersisted(committed);
 return result;
};

const eligible=(k,action,a)=>{
 if(!ownProfile()||!['none','cleared'].includes(d.coachScreen)||readinessState().factor!==1||
    hardFatigue(Date.now())||!!strideRecentDistress()||!!strideRecentHealthSignal(Date.now())||
    (d.coachRestrictions||[]).length||(d.movementRestrictions||[]).length||(d.painExcluded||[]).length||
    strideJunior()||strideAtHome()||gymName()!==a.gym||
    eventContext(d.program).stage!=='none'||!exercisePresent(k)||!safeAvailable(k))return false;
 return true;
};
const runtime={
 root:app,active,page:()=>page,clock:Date.now,eligible,media:key=>art(key),
 resolveReplacement(a){
  if(!ownProfile()||runtime.active()?.start!==a.start||!strideEquivalentFormat('dbpress','press')||
     strideRouteMuscle('dbpress')!==strideRouteMuscle('press')||
     (a.temporaryUnavailable||[]).includes('press')||(a.busyAlternativeExclusions||[]).includes('press')||
     a.occupiedGroupStage?.press)return null;
  const dose=strideReplacementDose('dbpress','press',a.prescription.dbpress,a.s);
  return dose?{key:'press',dose}:null;
 },ready:()=>!!navigator.locks&&active()?.coachRevision==='0.3.126'&&readyForAnnounced(active())&&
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
  localStorage.setItem(profileKey,text);profiles=next;d=data;notePersisted(text);
 }
};
const integration=install(storeAPI,runtime);
const stockRender=render;
render=function(){trackAnnounced(active());return integration.mountPage(stockRender)};
// Keep a direct stale stock callback from consuming a second series while
// the paired pane owns the active workout. The guard affects fixtures only.
const stockLog=log;
log=function(){
 if(ownProfile()&&(integration.admitting()||active()?.coachPair||active()?.coachPairReview))return;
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
 backupWitness:()=>structuredClone(backupWitness),
 tryStaleStockWrite(){
  const previous=d.name;
  try{d.name='Écriture fictive obsolète';persistProfiles();return 'saved';}
  catch(e){return e.name;}
  finally{d.name=previous;}
 },

 refresh:()=>render(),
 renderClassicControl(){if(ownProfile()&&!active()?.coachPair)stockRender();},
 inventory(present,absent){
  if(!ownProfile())return;
  gyms[gymName()]={present,absent};
  persistProfiles();
 }
};
