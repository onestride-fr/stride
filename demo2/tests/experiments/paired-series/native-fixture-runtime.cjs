'use strict';
// Experimental native train router, localhost + synthetic fixture only.
// No API calls, account, global synchronization or real-profile activation.
const {isolatedProfileStore}=require('./live-fixture-bridge.cjs');
const {requestPair}=require('./pair-admission.cjs');
const {stateOK,KEYS}=require('./pair-machine.cjs');
const {mount}=require('./pair-screen.cjs');
function install(storeAPI, runtime){
 const store=isolatedProfileStore(storeAPI);
 let view=null;
 const own=()=>storeAPI.read().id===storeAPI.fixtureId;
 const now=()=>runtime.clock();
 function stopView(){if(view){view.destroy();view=null;}}
 function stationContext(active){
  const at=now();
  return {confirmed:true,gym:active.gym,sessionStart:active.start,confirmedAt:at,sameBenchAndDumbbells:true};
 }
 function candidate(active,confirmed=false){
  if(!own()||!active||!runtime.ready())return null;
  // Only called to test a hypothetical offer before consent. The
  // caller will recheck the same active object and explicit yes to commit.
  const context=runtime.context(active,stationContext(active));
  if(!context||context.now==null)return null;
  return requestPair(active,{...context,optIn:true,workoutId:confirmed?runtime.makeId(active):'preview-no-write'});
 }
 function activateOffer(button,active,originalRender){
  if(!own()||runtime.active()!==active||!runtime.ready())return;
  const ready=candidate(active);
  if(!ready)return;
  // One explicit opt-in after all other conditions, never when the
  // ordinary course is requested or when an existing set is under way.
  const parent=button.parentElement;
  const explanation=document.createElement('p');
  explanation.textContent='Enchaîne les deux exercices sur le même banc avec tes haltères, puis récupère. Tu peux revenir aux séries séparées à tout moment.';
  const opt=document.createElement('button');opt.type='button';opt.textContent='Confirmer le banc et commencer le bloc';opt.dataset.stridePairConfirm='';
  const cancel=document.createElement('button');cancel.type='button';cancel.textContent='Garder mes séries séparées';
  cancel.onclick=()=>mountPage(originalRender);
  opt.onclick=async()=>{
   if(!own()||runtime.active()!==active||!runtime.ready())return mountPage(originalRender);
   const rev=store.read(),paired=candidate(active,true);
   if(!rev||!paired)return mountPage(originalRender);
   try{
    if(await store.compareAndSet(rev.version,paired))return mountPage(originalRender);
   }catch{}
   explanation.textContent='Impossible de sauvegarder le bloc. Tes séries ordinaires restent disponibles.';
  };
  parent.replaceChildren(explanation,opt,cancel);
 }
 function mountPage(stock){
  stopView();
  if(!own()||runtime.page()!=='train')return stock();
  const active=runtime.active();
  if(!active?.coachPair&&!active?.coachPairReview){
   stock();
   // If the normal view has a recoverable rest / no pair, nothing is
   // appended. A version upgrade never affects active ordinary workouts.
   if(!candidate(active))return;
   const box=document.createElement('section');
   box.className='stride-pair-offer';
   const button=document.createElement('button');button.type='button';button.textContent='Essayer les séries enchaînées';
   button.dataset.stridePairOffer='';button.onclick=()=>activateOffer(button,active,stock);
   box.append(button);runtime.root.append(box);return;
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
 return Object.freeze({mountPage,stopView});
}
module.exports=Object.freeze({install});
