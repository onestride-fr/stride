/* UX QA only: inject into an isolated r265 stage, never ship this script. */
(()=>{
 const stock=goalEditor;
 const css=document.createElement('style');
 css.textContent=[
  '#qaObjectives,#goaldialog[data-qa-objectifs]{width:min(92vw,540px);max-height:calc(100dvh - 24px);margin:auto;overflow:auto}',
  '.qa-goal-stack{display:grid;gap:12px}.qa-goal-stack>[hidden]{display:none}',
  '.qa-goal-card{display:grid;gap:8px;padding:14px;border:1px solid #527268;border-radius:17px;background:#203632}',
  '.qa-goal-card h3,.qa-goal-card p{margin:0}.qa-goal-card small{color:#b9cbc7}',
  '.qa-goal-actions,.qa-goal-days{display:flex;gap:8px;flex-wrap:wrap}.qa-goal-actions button{flex:1;min-height:44px}',
  '.qa-goal-days label{min-height:44px;display:flex!important;gap:6px;align-items:center;margin:0;padding:0 8px}',
  '.qa-goal-kicker{color:#b8dba8;letter-spacing:.08em;text-transform:uppercase}.qa-goal-card:focus{outline:2px solid #b8dba8}',
  '@media(orientation:landscape) and (max-height:500px){#qaObjectives,#goaldialog[data-qa-objectifs]{width:min(92vw,680px);padding:14px}}'
 ].join('');
 document.head.append(css);
 const node=(tag,text,cls)=>{const n=document.createElement(tag);n.textContent=text||'';if(cls)n.className=cls;return n};
 const button=(text,go,primary=false)=>{const b=node('button',text,primary?'primary':'');b.type='button';b.onclick=go;return b};
 const card=(title,note)=>{const n=node('section','','qa-goal-card');n.append(node('h3',title));if(note)n.append(node('p',note));return n};
 function view(){
  document.getElementById('qaObjectives')?.remove();
  const owner=profiles.current,p=d.program,active=!!d.active;
  const dlg=node('dialog');dlg.id='qaObjectives';dlg.setAttribute('aria-label','Objectifs');dlg.addEventListener('close',()=>dlg.remove(),{once:true});
  dlg.append(node('small','Maquette · Démo r265 · aucune écriture','qa-goal-kicker'),node('h2','Objectifs'));
  const main=node('div','','qa-goal-stack');
  const c=card('Avec le Coach');
  const choose=mode=>{if(profiles.current!==owner||d.active)return;dlg.close();editor(mode)};
  if(p){
   const summary=card('Mon programme',goalNames[p.focus]||p.name||'Programme en cours');
   summary.append(node('small',((p.completed||0)+' séance(s) validée(s) · '+p.frequency+' / semaine · '+strideRouteTarget()+' min')),node('small',strideGymLabel(gymName())));
   if(active)summary.append(node('p','Séance en cours : ton programme reste inchangé. Reprends ta séance avant de modifier tes objectifs.'));
   else summary.append(button('Modifier mes objectifs',()=>choose('edit'),true));
   c.append(summary);
  }else if(!active)c.append(button('Créer mon programme',()=>choose('new'),true));
  else c.append(node('p','Termine ou reprends la séance en cours avant de préparer un autre entraînement.'));
  if(!active)c.append(button('Séance ponctuelle',()=>{if(profiles.current!==owner||d.active)return;dlg.close();strideOnceDialog()}));
  const solo=card('En autonomie','Séances et programmes personnalisés : à venir dans cette édition.');
  const discipline=card('Disciplines');discipline.append(node('p','Muscu / Fitness · disponible'),node('small','Calisthénie · prochainement'));
  const actions=node('div','','qa-goal-actions');actions.append(button('Retour',()=>dlg.close()));
  main.append(c,solo,discipline,actions);dlg.append(main);document.body.append(dlg);dlg.showModal();
 }
 function editor(mode){
  if(d.active)return;
  const owner=profiles.current;stock(false);
  const dlg=document.getElementById('goaldialog');dlg.dataset.qaObjectifs=mode;
  if(!dlg.querySelector('[data-stride-intake]'))strideOrganizeGoals(dlg,false);
  const sections=[...dlg.querySelectorAll('[data-stride-intake]')];
  if(sections.length!==3){dlg.remove();view();return}
  const analyse=dlg.querySelector('#aibutton'),free=dlg.querySelector('#goaltext'),status=dlg.querySelector('#aistatus');
  if(analyse&&free&&status){
   analyse.onclick=()=>{
    const g=localGoalSuggestions(free.value);
    status.textContent=g.length?'Suggestion locale : '+g.map(x=>goalNames[x]||x).join(', ')+'. Confirme ton choix dans les listes.':'Précise ton objectif ou choisis dans les listes.';
   };
  }
  const preview=dlg.querySelector('[data-stride-week-example]').closest('section');
  const nativeRun=preview.querySelector('[onclick="strideGoalWeekPreview(this)"]');
  const current=d.program,editing=mode==='edit'&&current;
  const panels=[sections[0],sections[1],preview];
  panels.forEach((x,i)=>x.dataset.qaStep=String(i+1));
  const profileDetails=node('details');profileDetails.append(node('summary','Relire le profil utilisé (lecture seule)'));
  const profile=sections[2];profileDetails.append(profile);
  // Real controls keep their initial, saved values. Show a read-only copy
  // rather than ask users to requalify themselves during programme editing.
  for(const n of profile.querySelectorAll('input,select,button'))n.disabled=true;
  sections[1].append(profileDetails);
  const days=node('details');days.append(node('summary','Jours souhaités (facultatif)'));
  const daysRow=node('div','','qa-goal-days');
  const f=dlg.querySelector('#preferredfreq'),savedDays=d.stridePreferredWeekdays||[];
  const hint=node('small',editing?'Tes jours et ton rythme actuels restent inchangés pour cette mise à jour.':'Si des jours sont cochés, leur nombre doit correspondre au rythme choisi.');
  ['Lun','Mar','Mer','Jeu','Ven','Sam','Dim'].forEach((name,i)=>{
   const l=node('label'),box=document.createElement('input');box.type='checkbox';box.value=i;
   box.checked=savedDays.includes(i);box.disabled=!!editing;box.setAttribute('aria-label',name);
   l.append(box,document.createTextNode(name));daysRow.append(l);
  });
  days.append(daysRow,hint);sections[1].append(days);
  function setDays(){dlg.dataset.strideWeekdays=JSON.stringify([...daysRow.querySelectorAll('input:checked')].map(x=>Number(x.value)))}
  if(!editing){days.addEventListener('change',setDays);setDays()}
  else{f.disabled=true;const duration=dlg.querySelector('#strideIntakeDuration');if(duration)duration.disabled=true}
  // Native sharing remains accessible from the dedicated ponctuelle flow.
  // Native save buttons are never exposed in the prototype.
  const header=node('header');
  const kicker=node('small',editing?'Modification ciblée · Maquette':'Programme Coach · Maquette','qa-goal-kicker');
  const heading=node('h2');heading.tabIndex=-1;header.append(kicker,heading);
  const alert=node('p');alert.id='qaGoalGuard';alert.setAttribute('role','status');
  const stamp=node('small','L’aperçu utilise le Coach Démo en lecture seule. Aucune confirmation n’écrit dans cette maquette.','qa-goal-kicker');
  const review=node('p');review.id='qaGoalReview';preview.prepend(review);
  const actions=node('footer','','qa-goal-actions');
  const flow=node('div','','qa-goal-stack');flow.append(header,...panels,alert,stamp,actions);dlg.replaceChildren(flow);
  dlg.setAttribute('aria-label',editing?'Modifier mes objectifs':'Créer mon programme');
  const titles=['But et priorités','Organisation','Récapitulatif et aperçu'];
  const good=()=>{if(profiles.current===owner&&!d.active)return true;alert.textContent='Séance en cours ou profil changé : aucune modification.';return false};
  const organisation=()=>{
   if(!good())return;
   const selected=daysRow.querySelectorAll('input:checked').length;
   if(!editing&&selected&&Number(f.value)!==selected){
    hint.textContent='Vérifie la fréquence : '+selected+' jour(s) sélectionné(s).';
    alert.textContent='Les jours et la fréquence ne correspondent pas encore.';days.open=true;return;
   }
   stage(2);
  };
  function stage(i){
   if(!good())return;
   alert.textContent='';
   heading.textContent=(i+1)+' / 3 · '+titles[i];panels.forEach((x,n)=>x.hidden=n!==i);
   actions.replaceChildren(button('Annuler',()=>{dlg.remove();view()}));
   if(i)actions.append(button('Retour',()=>stage(editing?0:i-1)));
   if(i===0)actions.append(button(editing?'Voir l’impact':'Continuer',()=>editing?stage(2):stage(1),true));
   if(i===1)actions.append(button('Voir l’aperçu',organisation,true));
   if(i===2){
    const focus=dlg.querySelector('#focus').value;
    const length=dlg.querySelector('#strideIntakeDuration')?.value||strideRouteTarget();
    review.textContent=(goalNames[focus]||focus)+' · '+(editing?current.frequency:Number(f.value)||'rythme recommandé')+' séance(s) / semaine · '+length+' min. '+(editing?'L’impact concerne la suite du cycle, sans réécrire le passé.':'Vérifie la proposition avant de créer ton programme.');
    nativeRun.click();
    actions.append(button('Terminer l’essai',()=>{dlg.remove();view()},true));
   }
   heading.focus({preventScroll:true});dlg.scrollTop=0;
  }
  dlg.addEventListener('close',()=>dlg.remove(),{once:true});
  stage(0);
 }
 goalEditor=function(onboarding=false){return onboarding?stock(true):view()};
})();
