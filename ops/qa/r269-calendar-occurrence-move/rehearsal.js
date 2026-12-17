/* Synthetic QA drawer: no route into the installed app; no durable success state. */
(function(root){
'use strict';
const label={occupied:'Jour déjà occupé. Échanger deux séances du Coach n’est pas encore possible.',
 'would-cross-session-order':'Ce déplacement changerait l’ordre des séances. Choisis un jour libre entre les séances voisines.',
 'other-week':'Choisis un jour dans cette semaine.',
 'session-already-started-or-logged':'Cette séance est commencée ou enregistrée dans le Journal.',
 'source-in-past':'Cette date est passée.','target-in-past':'Cette date est passée.',
 'timed-slot-not-admitted':'Les rendez-vous avec une heure précise ne sont pas déplaçables ici.',
 'calendar-unverified':'Une date d’origine vérifiée est nécessaire.','unchanged':'Choisis un autre jour.',
 'unplanned-day':'Un jour libre n’est pas une séance de récupération à déplacer.',
 'stale-review':'La semaine a changé. Ferme l’aperçu et vérifie les dates.'};
const weekdays=['Lun.','Mar.','Mer.','Jeu.','Ven.','Sam.','Dim.'];
function mount(parent,readCalendar){
 const api=root.OneStrideMoveQa;
 const el=(name,value)=>Object.assign(document.createElement(name),value?{textContent:value}:{});
 const btn=(title,fn)=>{const b=el('button',title);b.type='button';b.onclick=fn;return b};
 const heading=el('h2','Planning · répétition QA');const rail=el('div'),form=el('div'),report=el('p'),output=el('div');
 rail.className='qa-rail';report.setAttribute('role','status');
 parent.append(heading,rail,form,report,output);
 let selection=null,ghost=null,anchor=null;
 function describeDate(d){return weekdays[(new Date(d+'T00:00:00Z').getUTCDay()+6)%7]+' '+d.slice(8);}
 function select(ordinal,source){selection=ordinal;anchor=source;report.textContent='Choisis une destination dans la même semaine.';chooser();}
 function clear(){selection=null;ghost=null;form.replaceChildren();anchor?.focus({preventScroll:true});}
 function preview(ordinal,date){
  const res=api.proposal(readCalendar(),ordinal,date);
  report.textContent=res.status==='review'?'Déplacer dans l’aperçu du '+describeDate(res.intent.from.date)+' au '+describeDate(res.intent.to.date)+' ?':label[res.reason]||'Aperçu indisponible.';
  if(res.status!=='review'){ghost=null;return;}
  ghost=res.intent;
  const confirm=btn('Confirmer l’aperçu',()=>{
   const r=api.replay(readCalendar(),ghost);
   report.textContent=r.notice||label[r.reason]||'Aperçu indisponible.';
   output.replaceChildren();
   if(r.status==='preview-only')output.append(el('p','Projection : '+r.slots.map(s=>'n°'+s.ordinal+' le '+describeDate(s.date)).join(' · ')));
   clear();
  });
  const cancel=btn('Annuler le déplacement',()=>{report.textContent=api.cancel().notice;output.replaceChildren();clear();});
  form.replaceChildren(confirm,cancel);confirm.focus({preventScroll:true});
 }
 function chooser(){
  const c=readCalendar(),lab=el('label','Jour proposé '),target=el('select');target.setAttribute('aria-label','Jour proposé');
  for(let i=0;i<7;i++){
   const date=api.add(c.weekStart,i),r=api.proposal(c,selection,date);
   if(r.status==='review')target.append(new Option(describeDate(date),date));
  }
  lab.append(target);
  const review=btn('Voir l’aperçu',()=>{if(target.value)preview(selection,target.value)});
  review.disabled=!target.options.length;
  const cancel=btn('Annuler le déplacement',()=>{report.textContent=api.cancel().notice;output.replaceChildren();clear();});
  form.replaceChildren(lab,review,cancel);target.focus({preventScroll:true});
 }
 function render(){
  const c=readCalendar();rail.replaceChildren();
  if(!api.verify(c)){report.textContent=label['calendar-unverified'];return;}
  for(let j=0;j<7;j++){
   const date=api.add(c.weekStart,j),s=c.slots.find(x=>x.date===date);
   const item=el('section');item.dataset.qaDay=date;item.append(el('b',describeDate(date)),el('p',s?(s.kind==='recovery'?'Récupération':'Séance')+' n°'+s.ordinal:'Libre'));
   if(s){
    const move=btn('Déplacer n°'+s.ordinal,()=>select(s.ordinal,move));move.dataset.qaDrag=String(s.ordinal);
    if(s.ordinal<=c.completedThrough||s.ordinal===c.activeOrdinal||c.journalOrdinals.includes(s.ordinal)||s.date<c.today)move.disabled=true;
    let down=null,suppress=false;
    move.onpointerdown=e=>{
     if(e.button!==0||move.disabled)return;
     down={x:e.clientX,y:e.clientY,id:e.pointerId};
     move.setPointerCapture(e.pointerId);
    };
    move.onpointercancel=()=>{down=null;};
    move.addEventListener('click',e=>{if(suppress){e.preventDefault();e.stopImmediatePropagation();suppress=false;}},true);
    move.onpointerup=e=>{
     if(!down||e.pointerId!==down.id)return;
     const moved=Math.hypot(e.clientX-down.x,e.clientY-down.y)>15;down=null;
     if(!moved)return;
     suppress=true;setTimeout(()=>{suppress=false;},0);
     const tile=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-qa-day]');
     if(tile){anchor=move;selection=s.ordinal;preview(s.ordinal,tile.dataset.qaDay);}
    };
    item.append(move);
   }
   rail.append(item);
  }
 }
 render();
 return {render};
}
root.OneStrideMoveQaUi=Object.freeze({mount});
})(globalThis);
