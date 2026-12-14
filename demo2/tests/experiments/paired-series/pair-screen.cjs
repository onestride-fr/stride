'use strict';
// Experimental view: exercises and timers only. It never writes the store
// directly or opens any OneStride account.
const {create}=require('./pair-controller.cjs');
const labels={dbpress:'Développé haltères',dbrow:'Tirage haltère à un bras'};
const errors={
 timer_running:'Le temps prévu n’est pas terminé.',
 review_required:'Vérifie le poste avant de continuer.',
 ineligible:'Le prochain exercice est indisponible. Vérifie le poste ou passe en séries séparées.',
 station_not_ready:'Il reste un mouvement à vérifier. Ne commence pas avant.',
 storage_conflict:'La séance a changé ailleurs. Vérifie son état avant de continuer.',
 storage_failed:'La série n’a pas pu être enregistrée. Réessaie sans la refaire.',
 stale_view:'La page a changé. Vérifie la série affichée.',
 recheck_or_stop:'Un exercice n’est plus compatible. Arrête le bloc ou vérifie le poste.',
 invalid_set:'Indique un nombre de répétitions et une charge valides.',
 side_count_unconfirmed:'Fais les deux côtés avant de valider la série, ou arrête si nécessaire.'
};
function mount(root,store,options){
 const coach=create(store,options);
 const doc=root.ownerDocument;
 let dead=false,working=false,state=null,built=false,builtTicket,epoch=0,autoAttempted=null,autoFailed=null;
 const body=doc.createElement('section'),message=doc.createElement('p');
 body.dataset.pairView='';message.dataset.pairMessage='';message.setAttribute('role','status');
 root.replaceChildren(body,message);
 function element(parent,tag,value,attrs={}){
  const node=doc.createElement(tag);node.textContent=value;
  Object.entries(attrs).forEach(([key,v])=>node.setAttribute(key,v));parent.append(node);return node;
 }
 const act=(parent,id,content,event)=>{
  const button=element(parent,'button',content,{'data-pair-action':id,type:'button'});
  const ticket=state?.ticket;button.addEventListener('click',()=>submit(event,ticket));
  return button;
 };
 async function submit(event,ticket){
  if(working||dead||!ticket)return;
  working=true;
  const buttons=[...body.querySelectorAll('button')];buttons.forEach(x=>x.disabled=true);
  try{
   const r=await coach.dispatch(ticket,event);
   if(dead)return;
   if(event.automatic&&!r.ok)autoFailed=ticket;
   message.textContent=r.ok&&event.automatic?'':r.ok?r.action==='ordinary'?'Bloc terminé en alternance : reprends en séries séparées.':r.action==='stop'?'Séance interrompue. Aucune série supplémentaire.':'':
    errors[r.reason]||'Action non appliquée. Vérifie la séance.';
   await paint(true);
   if(r.ok&&['complete','ordinary'].includes(r.action))options?.onOrdinary?.();
   if(r.ok&&r.action==='stop')options?.onBlocked?.();
  }finally{working=false;}
 }
 function updateTimer(timer){
  timer.textContent=String(state.seconds);
  timer.parentElement.style.setProperty('--pair-remaining',String(Math.max(0,Math.min(1,state.seconds/Math.max(1,state.totalSeconds)))));
 }
 function displayTimer(){
  const ring=element(body,'div','',{'data-pair-ring':''});
  const timer=element(ring,'output','',{'data-pair-seconds':'','aria-label':'Secondes restantes'});
  updateTimer(timer);
 }
 async function paint(force=false){
  if(dead)return;
  let next;const revision=++epoch;
  try{next=await coach.view();}catch{
   if(!dead&&revision===epoch)message.textContent='Impossible de relire la séance. Ne poursuis pas tant que l’état n’est pas confirmé.';
   return;
  }
  if(dead||revision!==epoch)return;
  state=next;
  // Update the countdown without remounting form inputs or stealing focus.
  if(!force&&built&&state?.ticket===builtTicket){
   const timer=body.querySelector('[data-pair-seconds]'),nextButton=body.querySelector('[data-pair-action="continue"]');
   if(timer)updateTimer(timer);
   if(nextButton){
    nextButton.hidden=options?.autoAdvance===true&&autoFailed!==state.ticket;
    nextButton.disabled=!state.elapsed||working;
   }
   return;
  }
  built=true;builtTicket=state?.ticket;
  body.replaceChildren();
  if(!state){element(body,'h2','Déroulé normal');return;}
  if(state.kind==='blocked'){element(body,'h2','Séance arrêtée');element(body,'p',state.message);return;}
  if(state.kind==='review'){
   element(body,'h2','Reprendre en séries séparées ?');element(body,'p',state.message);
   const ul=element(body,'ul','');
   for(const row of state.remaining)element(ul,'li',(labels[row.key]||'Mouvement')+' : '+row.count+' série(s) restante(s)');
   act(body,'separate','Le poste est disponible · reprendre',{type:'finish_separately'});
   if(state.replacement)act(body,'replace','Presse à pectoraux libre · remplacer les séries restantes',{type:'replace_unfinished',key:state.replacement.key});
   act(body,'stop','Arrêter la séance',{type:'stop'});return;
  }
  const title=state.kind==='paused'?'Bloc en pause':state.kind==='transition'?'Transition':state.kind==='rest'?'Récupération du bloc':labels[state.key]||'Mouvement';
  const heading=element(body,'h2',title,{'data-pair-heading':''});
  if(force){heading.tabIndex=-1;heading.focus();}
  element(body,'p','Tour '+state.round+' sur '+state.rounds,{'data-pair-round':''});
  body.dataset.pairPhase=state.kind;
  if(state.kind==='work'){
   if(typeof options?.media==='function'){
    // Same trusted, local rendering function as the stock route; no
    // external illustration fallback is inserted by this fixture.
    const visual=element(body,'div','',{class:'routevisual','data-pair-exact-visual':state.key});
    visual.innerHTML=options.media(state.key);
   }
   const dose=state.repsTarget;
   if(dose)element(body,'p',String(dose).replace(/\s+par côté$/i,'')+(state.basis==='per_side'?' répétitions par côté':' répétitions'),{'data-pair-reps-target':''});
   const form=element(body,'form','');
   const reps=element(element(form,'label',state.basis==='per_side'?'Répétitions effectuées par côté ':'Répétitions effectuées '),'input','',{name:'reps',inputmode:'numeric',type:'number',min:'1',max:'50',required:''});
   const kg=element(element(form,'label','Charge par haltère (kg) '),'input','',{name:'kg',inputmode:'decimal',type:'number',min:'0',step:'0.25',required:''});
   const feel=element(element(form,'label','Comment était la série ? '),'select','');
   for(const [key,value] of [['normal','Bien dosée'],['easy','Facile'],['hard','Difficile']])element(feel,'option',value,{value:key});
   element(form,'button',state.basis==='per_side'?'Valider les deux côtés':'Valider la série',{type:'submit','data-pair-action':'validate'});
   const work=state;
   form.addEventListener('submit',event=>{
    event.preventDefault();
    submit({type:'set',key:work.key,set:work.round,reps:Number(reps.value),kg:Number(kg.value),feel:feel.value,bothSides:work.basis==='per_side'},work.ticket);
   });
  }else if(state.kind==='paused'){
   displayTimer();
   act(body,'resume','Reprendre le bloc',{type:'resume'});
  }else{
   element(body,'p','Prochain exercice : '+labels[state.key],{'data-pair-next':''});
   displayTimer();
   const start=act(body,'continue',options?.autoAdvance===true?'Vérifier et continuer':'Commencer quand je suis prêt',{type:'continue'});
   start.hidden=options?.autoAdvance===true&&autoFailed!==state.ticket;
   start.disabled=!state.elapsed;
  }
  const actions=element(body,'div','',{'data-pair-actions':''});
  if(state.kind==='work')act(actions,'equipment','Poste occupé',{type:'equipment_unavailable',key:state.key});
  if(state.kind!=='paused')act(actions,'pause','Mettre en pause',{type:'pause'});
  act(actions,'leave','Séries séparées',{type:'leave'});
  act(actions,'pain','Arrêter · douleur',{type:'pain'});
  act(actions,'symptom','Arrêter · malaise',{type:'unusual_symptom'});
 }
 const ready=paint();
 const ticker=setInterval(async()=>{
  if(working||dead||doc.hidden)return;
  await paint();
  // Presentation advances, not training records. Never fake a set or skip
  // eligibility, a paused session, or a stale view. A failed automatic
  // transition is offered as a manual retry only after the user can act.
  if(options?.autoAdvance===true&&!working&&!dead&&!doc.hidden&&state?.elapsed&&
     ['transition','rest'].includes(state.kind)&&autoAttempted!==state.ticket){
   autoAttempted=state.ticket;
   void submit({type:'continue',automatic:true},state.ticket);
  }
 },200);
 return Object.freeze({ready,refresh:()=>paint(),destroy:()=>{dead=true;clearInterval(ticker);}});
}
module.exports=Object.freeze({mount});
