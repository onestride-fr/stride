// Prove real user actions and durable native writes only. No persistence of proof.
let candidate=null,attempt=null;
const qaGuideReader=createGuideReceiptReader();
window.qaGuideReceipt=null;window.qaGuideTrace=[];
const trace=(event,reason='')=>window.qaGuideTrace.push({event,reason,at:Date.now()});
const discard=reason=>{if(candidate){candidate.bridge.invalidate();candidate=null;}trace('discard',reason);};
const norm=x=>JSON.stringify(x);
const saved=owner=>{try{return JSON.parse(localStorage.getItem(profileKey)).items[owner].data;}catch{return null;}};
const guards=(a,k)=>!!a&&a.gym===gymName()&&d.gym===a.gym&&d.strideGymConfirmed===true&&!strideAtHome()&&!strideJunior()&&
 coachScreenAllows(d.coachScreen)&&!strideRecentHealthSignal(Date.now())&&strideResistanceGuidanceSafe(k)&&
 exercisePresent(k)&&!d.painExcluded?.length&&!d.coachRestrictions?.length&&!d.movementRestrictions?.length;
function sameLive(){
 const a=d.active,c=candidate;
 if(!c||a!==c.a||profiles.current!==c.owner||!guards(a,c.key)||c.plan!==norm([a.plan,a.originalPlan,a.prescription])||
  c.venue!==gymName()||a.partial||a.stoppedAt||a.shortened||a.resumeEvents?.length)return false;
 return true;
}
const beforeGuide=strideOpenMovementGuide;
strideOpenMovementGuide=function(){
 beforeGuide();
 const dlg=document.getElementById('techdialog'),a=d.active;
 if(!dlg?.open||!a)return;
 if(candidate&&!sameLive())discard('context');
 const c=candidate,k=a.plan[a.i],previous=c&&a.i===c.index+1&&!a.rest&&c.n===c.dose.sets&&a.logs.at(-1)?.k===c.key;
 const first=!c&&a.i<a.plan.length-1&&['press','leg','row','lat','hip'].includes(k)&&
   a.s===0&&!a.logs.some(z=>z.k===k)&&!a.rest&&!strideIsAssistanceEntry(a,k)&&guards(a,k);
 dlg.querySelector('[data-qa-guide-attest]')?.remove();
 if(!first&&!previous)return;
 const f=document.createElement('fieldset');f.dataset.qaGuideAttest='';
 const legend=document.createElement('legend');legend.textContent=first?'Repère facultatif':'Confirmer le mouvement précédent';f.append(legend);
 const label=document.createElement('label'),input=document.createElement('input');
 input.type=first?'text':'checkbox';input.required=true;
 if(first){input.maxLength=48;label.append('Identifiant du poste utilisé',input);}
 else label.append(input,' Même poste '+c.station+' et charge externe ; technique maîtrisée sur '+strideExerciseTitle(c.key)+'.');
 f.append(label);
 const box=document.createElement('label'),external=document.createElement('input');external.type='checkbox';
 if(first){box.append(external,' J’utilise une charge externe, pas une assistance.');f.append(box);}
 const b=document.createElement('button');b.type='button';b.textContent=first?'Attester ce poste':'Confirmer la technique';f.append(b);
 if(previous){const changed=document.createElement('button');changed.type='button';changed.textContent='Poste ou type de charge changé';changed.onclick=e=>{if(e.isTrusted&&dlg.open){discard('station-or-load-changed');dlg.close();}};f.append(changed);}
 dlg.lastElementChild.before(f);
 let accepted=false;const owner=profiles.current;
 dlg.addEventListener('close',()=>{if(!accepted)discard('guide-closed');},{once:true});
 b.onclick=e=>{
  if(!e.isTrusted||profiles.current!==owner||a!==d.active||!dlg.open)return;
  if(first){
   const station=input.value.trim(),dose=a.prescription?.[k];
   if(!/^[A-Za-z0-9][A-Za-z0-9 -]{0,31}$/.test(station)||!external.checked||!guards(a,k)||norm(saved(owner)?.active)!==norm(a))return;
   const bridge=createNativeBridge(a,{owner,venue:gymName(),station,loadKind:'external',at:Date.now(),dose});
   if(!bridge)return;
   candidate={bridge,a,owner,venue:gymName(),station,key:k,index:a.i,dose,n:0,confirmed:false,plan:norm([a.plan,a.originalPlan,a.prescription])};
   trace('guide-station');
  }else {
   if(!input.checked||!sameLive()||norm(saved(owner)?.active)!==norm(a)||!c.bridge.technique(a,Date.now(),true,owner)){discard('bad-confirmation');return;}
   c.confirmed=true;trace('guide-technique');
  }
  accepted=true;dlg.close();
 };
};
const stockLog=log;
log=function(...args){
 const c=candidate,a=d.active;
 if(c&&!sameLive())discard('context');
 const n=a?.logs?.length||0,tracks=candidate&&a.plan[a.i]===c.key;
 const result=stockLog.apply(this,args);
 if(!candidate)return result;
 if(d.active!==a&&d.active?.start===a.start&&d.active?.programId===a.programId&&d.active?.sessionNumber===a.sessionNumber&&
    profiles.current===c.owner&&d.active.logs.length===n+1&&norm(saved(c.owner)?.active)===norm(d.active))c.a=d.active;
 if(d.active?.logs?.length===n){discard('work-not-committed');return result;}
 if(!sameLive()||norm(saved(c.owner)?.active)!==norm(d.active)){discard('work-persistence-or-context');return result;}
 if(tracks&&d.active.logs.length!==n){
  if(!c.bridge.log(d.active,c.owner)){discard('work');return result;}
  c.n++;trace('native-set');
 }
 return result;
};
const stockRest=strideFinishExerciseRest;
strideFinishExerciseRest=function(a,...args){
 const c=candidate,at=Date.now(),before=c?structuredClone(a):null;
 if(c&&!sameLive())discard('context');
 const result=stockRest.call(this,a,...args);
 if(!candidate)return result;
 if(!sameLive()||norm(saved(c.owner)?.active)!==norm(d.active)){discard('rest-persistence-or-context');return result;}
 if(before?.rest&&a.rest===0&&before.i===c.index&&before.s>0){
  if(!c.bridge.resume(before,a,at,c.owner)){discard('early-or-changed-rest');return result;}
  trace('native-rest');
 }
 return result;
};
function stageJournal(){
 const a=d.active,c=candidate,owner=profiles.current;
 const matches=attempt&&a&&attempt.owner===owner&&attempt.start===a.start&&attempt.programId===a.programId&&attempt.number===a.sessionNumber;
 if(!matches&&(!c?.confirmed||!sameLive()||norm(saved(owner)?.active)!==norm(a)))return null;
 if(!matches)attempt={owner,start:a.start,programId:a.programId,number:a.sessionNumber};
 return {owner,active:a,rollback:structuredClone(d),candidate:c};
}
function stageProof(tx,archived){
 const c=candidate;
 if(!tx||!c||c!==tx.candidate||!sameLive()||archived.partial||archived.supplemental)return null;
 const r=c.bridge.finish(archived,c.owner);
 if(!r)return null;
 // Deliberately minimal QA schema. It is not consumed for progression and not trusted across profiles/imports.
 return {v:1,exercise:r.key,station:r.station,venue:r.venue,external:true,restSeconds:r.restSeconds,techniqueAttested:true};
}
function commitNative(tx,archived,receipt){
 const item=profiles.items[tx.owner];
 try{
  if(profiles.current!==tx.owner||item?.data!==d||d.history.at(-1)!==archived||d.active)throw Error('stale workout');
  localStorage.setItem(profileKey,JSON.stringify(profiles));
 }catch{
  if(profiles.current===tx.owner&&item?.data===d){d=tx.rollback;item.data=d;}
  if(candidate)discard('journal-not-saved');
  alert('Bilan non enregistré : le stockage est indisponible. La séance et ses séries restent ouvertes.');
  return false;
 }
 window.qaGuideReceipt=receipt;
 if(receipt&&qaGuideReader.observe({owner:tx.owner,archive:archived,persisted:saved(tx.owner)?.history?.at(-1),origin:'native-atomic-closure'})){
  // QA probe only: current future proposal is explicitly synthetic, the archived history is from the native Bilan above.
  window.qaGuideReaderProbe=()=>{
   const k=receipt.exercise,owner=profiles.current,row=d.history.at(-1),start=archived.end+7*86400000;
   const active={...structuredClone(archived),sessionNumber:archived.sessionNumber+3,start,i:archived.plan.indexOf(k),s:0,rest:0,logs:[]};
   for(const field of ['strideQaGuideEvidenceV1','end','closureKind','feedback'])delete active[field];
   const request={owner,archive:row,active,exercise:k,stationId:receipt.station,venue:receipt.venue,loadKind:'external',now:start,guard:{medicalClear:true,inventoryConfirmed:true,sameStationAttested:true,stateUnchanged:true}};
   const frozen=JSON.stringify([d.program,d.history,d.active,localStorage.getItem(profileKey)]);
   const cases={match:qaGuideReader.cue(request),
    otherVenue:qaGuideReader.cue({...request,venue:'Autre salle'}),
    otherStation:qaGuideReader.cue({...request,stationId:'Presse B-01'}),
    assistance:qaGuideReader.cue({...request,loadKind:'assistance'}),
    otherProgram:qaGuideReader.cue({...request,active:{...active,programId:'autre'}}),
    otherOwner:qaGuideReader.cue({...request,owner:'autre'}),
    dose:qaGuideReader.cue({...request,active:{...active,prescription:{...active.prescription,[k]:{...active.prescription[k],sets:2}}}}),
    medical:qaGuideReader.cue({...request,guard:{...request.guard,medicalClear:false}}),
    imported:qaGuideReader.cue({...request,archive:structuredClone(row)}),
    alreadyStarted:qaGuideReader.cue({...request,active:{...active,s:1}})};
   return {...cases,readOnly:frozen===JSON.stringify([d.program,d.history,d.active,localStorage.getItem(profileKey)])};
  };
 }
 if(receipt)trace('native-journal');else trace('native-journal-without-proof');
 candidate=null;attempt=null;
 if(tx.owner==='initial')try{localStorage.setItem(key,JSON.stringify(d));}catch{}
 try{window.StrideBackupPilot?.queue();}catch{}
 try{window.StrideGooglePilot?.queue();}catch{}
 return true;
}
window.qaGuideTxn=Object.freeze({stageJournal,stageProof,commitNative});
const stockStop=stopSession;
stopSession=function(...args){if(candidate)discard('stop-requested');return stockStop.apply(this,args)};
const stockResume=resumeStopped;
resumeStopped=function(...args){if(candidate)discard('interrupted');return stockResume.apply(this,args)};
const stockSwitch=switchProfile;
switchProfile=function(...args){if(candidate)discard('profile-switch');window.qaGuideReceipt=null;attempt=null;return stockSwitch.apply(this,args)};
addEventListener('pagehide',()=>{if(candidate)discard('pagehide');window.qaGuideReceipt=null;});
