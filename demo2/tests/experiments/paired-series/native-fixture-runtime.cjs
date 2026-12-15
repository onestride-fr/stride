'use strict';
// Experimental native train router, localhost + synthetic fixture only.
// No API calls, account, global synchronization or real-profile activation.
const {isolatedProfileStore}=require('./live-fixture-bridge.cjs');
const {requestPair}=require('./pair-admission.cjs');
const {stateOK,KEYS}=require('./pair-machine.cjs');
const {mount}=require('./pair-screen.cjs');
function install(storeAPI, runtime){
 const store=isolatedProfileStore(storeAPI);
 let view=null,admitting=false,declined=null;
 const own=()=>storeAPI.read().id===storeAPI.fixtureId;
 const now=()=>runtime.clock();
 function stopView(){if(view){view.destroy();view=null;}}
 function stationContext(active){
  const at=now();
  return {confirmed:true,gym:active.gym,sessionStart:active.start,confirmedAt:at,sameBenchAndDumbbells:true};
 }
 const keyFor=a=>JSON.stringify([a.start,a.gym,a.programId]);
 function candidate(active,station=null,workoutId='preview-no-write'){
  if(!own()||!active||!runtime.ready()||(active.pairOfferDeclined===true||declined===keyFor(active)))return null;
  const context=runtime.context(active,station||stationContext(active));
  if(!context||context.now==null)return null;
  return requestPair(active,{...context,optIn:true,workoutId});
 }
 function offer(active,stock){
  const box=document.createElement('section');box.className='stride-pair-offer';
  const heading=document.createElement('h2');heading.textContent='Séries enchaînées';
  const label=document.createElement('p');
  label.textContent='Développé puis tirage sur le même banc avec tes haltères. Le repos démarre après les deux exercices.';
  const ready=document.createElement('button');ready.type='button';
  ready.textContent='Même banc disponible · enchaîner';ready.dataset.stridePairOffer='';
  const decline=document.createElement('button');decline.type='button';decline.textContent='Garder mes séries séparées';
  decline.dataset.stridePairDecline='';
  const status=document.createElement('small');status.setAttribute('role','status');
  decline.onclick=async()=>{
   if(admitting||!own()||!box.isConnected||runtime.active()!==active)return;
   const remember=keyFor(active),rev=store.read();
   admitting=true;ready.disabled=true;decline.disabled=true;
   // Persist only the choice for this active workout, under the same lock
   // as acceptance and series logging. Never overwrite another tab.
   try{
    if(rev)await store.compareAndSet(rev.version,{...rev.active,pairOfferDeclined:true},live=>
      own()&&box.isConnected&&runtime.active()===live&&!live.coachPair&&!live.coachPairReview&&keyFor(live)===remember);
   }catch{}finally{admitting=false;}
   // Classic mode is always granted for this tab, even without storage.
   declined=remember;
   if(own()&&box.isConnected)mountPage(stock);
  };
  ready.onclick=async()=>{
   if(admitting||!own()||!box.isConnected||runtime.active()!==active)return;
   const station=stationContext(active),id=runtime.makeId(active);
   const rev=store.read(),paired=candidate(active,station,id);
   if(!rev||!paired){
    ready.hidden=true;status.textContent='Ce bloc n’est plus compatible. Les séries séparées restent disponibles.';return;
   }
   admitting=true;ready.disabled=true;decline.disabled=true;
   let committed=false;
   try{
    committed=await store.compareAndSet(rev.version,paired,live=>{
     if(!own()||!box.isConnected||runtime.active()!==live)return false;
     const checked=candidate(live,station,id);
     return checked?.coachPair?.doseSignature===paired.coachPair.doseSignature&&
      checked.coachPair.index===paired.coachPair.index&&checked.coachPair.estimatedSeconds===paired.coachPair.estimatedSeconds;
    });
   }catch{}
   finally{admitting=false;}
   if(committed)return mountPage(stock);
   if(box.isConnected){
    ready.disabled=false;decline.disabled=false;
    status.textContent='Impossible de préparer le bloc. Les séries séparées restent disponibles.';
   }
  };
  box.append(heading,label,ready,decline,status);return box;
 }
 function mountPage(stock){
  stopView();
  if(!own()||runtime.page()!=='train')return stock();
  const active=runtime.active();
  if(!active?.coachPair&&!active?.coachPairReview){
   // Only an eligible first move gets a compact choice; all other
   // workouts render normally, and choosing classic keeps the stock view.
   if(!candidate(active))return stock();
   runtime.trainPane();
   runtime.root.replaceChildren(offer(active,stock));return;
  }
  // Stock tick and listeners never run while a block owns the native pane.
  runtime.trainPane();
  if(active.coachPairReview==null&&!stateOK(active.coachPair?.state)){
   runtime.root.textContent='Bloc non reconnu : la séance est conservée. Ne valide aucune série tant que l’état n’est pas confirmé.';
   return;
  }
  const node=document.createElement('section');node.className='stride-pair-live';
  const heading=document.createElement('h2');heading.textContent='Séries enchaînées';
  const target=document.createElement('div');node.append(heading,target);runtime.root.replaceChildren(node);
  view=mount(target,store,{
   clock:now,eligible:runtime.eligible,autoAdvance:true,media:runtime.media,resolveReplacement:runtime.resolveReplacement,
   onOrdinary:()=>queueMicrotask(()=>mountPage(stock)),
   onBlocked:()=>mountPage(stock)
  });
  if(active.partial){
   const b=document.createElement('button');b.type='button';b.textContent='Enregistrer la séance partielle';
   b.dataset.stridePairFinish='';b.onclick=()=>runtime.finish(active);node.append(b);
  }
 }
 return Object.freeze({mountPage,stopView,admitting:()=>admitting});
}
module.exports=Object.freeze({install});
