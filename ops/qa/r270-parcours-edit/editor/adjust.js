function strideParcoursAdjust(source){
 const p=d.program,owner=profiles.current;
 if(!p||!owner||document.getElementById('osAdjustProgramme'))return;
 const initial=JSON.stringify(p),current=+p.frequency;
 const enabled=()=>!d.active&&!d.pendingGoalReview&&!p.closed&&!p.trial&&!p.onceKind&&p.completed<p.total;
 const canChangeRhythm=()=>enabled()&&strideUntouchedProgram(p)&&!Object.keys(d.strideSessionOrders||{}).some(k=>{try{const [kind,id]=JSON.parse(k);return kind==="program"&&id===p.id;}catch{return true;}});
 const minimum=Math.floor(p.completed/current)+1;
 const dlg=document.createElement('dialog');dlg.id='osAdjustProgramme';dlg.className='os-par-info os-adjust-program';
 dlg.setAttribute('aria-labelledby','osAdjustTitle');
 dlg.innerHTML='<header><button type="button" aria-label="Retour" data-adjust-close>‹</button><h2 id="osAdjustTitle">Ajuster mon programme</h2><p>'+esc(p.name||'Mon programme')+'</p></header>'+
 '<form><div class="os-adjust-fields"><label>Durée totale du programme <select name="weeks"></select></label>'+
 '<fieldset><legend>Séances par semaine</legend><div class="os-adjust-rhythm"></div></fieldset></div>'+
 '<div class="os-adjust-summary" aria-live="polite"><span class="os-adjust-summary-title">Nouveaux paramètres</span><div><strong data-weeks></strong> <span>semaines</span></div><div><strong data-frequency></strong> <span>séances / semaine</span></div></div>'+
 '<p class="os-adjust-note" role="status"></p><button class="primary" type="submit">Ajuster mon programme</button></form>';
 const form=dlg.querySelector('form'),weeks=form.elements.weeks,group=dlg.querySelector('.os-adjust-rhythm'),note=dlg.querySelector('.os-adjust-note'),submit=form.querySelector('button');
 const durations=[...new Set([4,5,6,8,12,+p.weeks])].filter(n=>Number.isSafeInteger(n)&&n>=1).sort((a,b)=>a-b);
 for(const n of durations){const opt=new Option(n+' semaines',n,false,n===+p.weeks);opt.disabled=n<minimum;weeks.add(opt);}
 let frequency=current;
 for(let n=1;n<=7;n++){
  const label=document.createElement('label'),choice=document.createElement('input'),value=document.createElement('span');
  choice.type='radio';choice.name='frequency';choice.value=n;choice.checked=n===frequency;choice.disabled=!canChangeRhythm();
  choice.setAttribute('aria-label',n===1?'1 séance par semaine':n+' séances par semaine');
  value.textContent=n;label.append(choice,value);group.append(label);
 }
 weeks.disabled=!enabled();
 const defaultNote=()=>d.active?'Termine ta séance en cours avant d’ajuster ton programme.':!enabled()?'Ce programme ne peut pas être ajusté ici.':!canChangeRhythm()?'Tu peux ajuster la durée. Pour le moment, le rythme d’un programme commencé reste inchangé pour préserver son planning.':'Le Coach ajuste les séances à venir sans changer tes objectifs.';
 function update(){frequency=Number(form.querySelector('input:checked')?.value)||current;
  form.querySelector('[data-weeks]').textContent=weeks.value;
  form.querySelector('[data-frequency]').textContent=frequency;
  submit.disabled=!enabled()||(+weeks.value===+p.weeks&&frequency===current);
  note.textContent=defaultNote();
 }
 form.addEventListener('change',update);
 form.addEventListener('submit',e=>{
  e.preventDefault();
  const nextWeeks=+weeks.value,changed=frequency!==current;
  if(!enabled()||d.program!==p||owner!==profiles.current||JSON.stringify(p)!==initial||
     !durations.includes(nextWeeks)||nextWeeks<minimum||!Number.isInteger(frequency)||frequency<1||frequency>7||
     changed&&!canChangeRhythm()||!changed&&nextWeeks===+p.weeks){
   note.textContent='Aucun changement enregistré. Rouvre cet écran pour voir les réglages actuels.';return;
  }
  if(changed&&!confirm('Changer le rythme à '+frequency+' séances par semaine ? Les jours précédemment sélectionnés devront être choisis à nouveau s’ils ne correspondent plus.'))return;
  const next={...p,weeks:nextWeeks,frequency,total:nextWeeks*frequency,
   changes:[...(p.changes||[]),'Programme ajusté : '+nextWeeks+' semaines, '+frequency+' séances par semaine.']};
  if(changed){
   const layout=strideProgramLayout(p);
   if(layout&&!strideValidProgramLayout(next,layout)){note.textContent='Cette fréquence ne correspond pas à ta répartition actuelle. Aucun changement enregistré.';return;}
   delete next.strideWeekdays;delete next.strideWeekStrategy;delete next.stridePriorityCalendarV1;
   delete next.stridePendingLayout;delete next.strideUpperRoles;delete next.strideCompactOppositeV1;
   if(strideIntroCandidate(next))next.strideWeekStrategy=strideGymIntro.key;
   else if(strideRecommendBalancedFive(next))next.strideWeekStrategy='balanced-five';
   else if(strideRecommendFullPaired(next))next.strideWeekStrategy='full-paired';
   const calendar=strideDraftPriorityCalendar(next);if(calendar)next.stridePriorityCalendarV1=calendar;
   const compact=strideCompactOppositeGoal(next);if(compact&&strideCompactOppositeContext(next))next.strideCompactOppositeV1={main:next.focus,complement:compact};
   const roles=strideNewUpperRoles(next);if(roles)next.strideUpperRoles=roles;
   next.method=methodFor(next);
  }
  try{strideResetCommit(owner,d,{program:next});}
  catch{note.textContent='Aucun changement enregistré. Vérifie le stockage ou rouvre cet écran si le programme a changé ailleurs.';return;}
  if(owner==='initial')try{localStorage.setItem(key,JSON.stringify(d))}catch{}
  try{window.StrideBackupPilot?.queue();window.StrideGooglePilot?.queue();}catch{}
  const roadmap=source?.closest('#strideProgramRoadmap');
  dlg.close();if(roadmap?.open)roadmap.close();
  render();if(roadmap)strideProgramRoadmap();
 });
 dlg.querySelector('[data-adjust-close]').onclick=()=>dlg.close();
 dlg.addEventListener('close',()=>{dlg.remove();if(source?.isConnected)source.focus({preventScroll:true});},{once:true});
 document.body.append(dlg);update();dlg.showModal();
}
