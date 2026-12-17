/* QA only. No product route and no persistence, confirmation or apply action. */
(() => {
 'use strict';
 const issue=(code,reason,evidence={})=>({status:'hold',code,reason,evidence});
 const n=(x,a,b)=>Number.isInteger(x)&&x>=a&&x<=b;
 const iso=xs=>JSON.stringify(xs||[]);
 const slot=(p,i)=>({
  index:i,week:cyclePhase(p,i).week,position:i%p.frequency+1,
  label:sessionName({...p,completed:i},i)||'Séance prévue',
  phase:cyclePhase(p,i).label
 });
 function proof(p,weeks,frequency,days,target,now){
  if(!p||p.closed||p.trial||p.onceKind||!n(p.weeks,4,12)||!n(p.frequency,1,7)||
     !n(p.total,1,84)||!n(p.completed,0,p.total-1)||!p.id)return issue('shape','Programme non admissible.');
  if(!n(weeks,4,12)||!n(frequency,1,7)||!n(target,15,120))return issue('limits','Durée ou rythme non admissible.');
  const current=slot(p,p.completed);
  if(weeks<current.week||weeks*frequency<=p.completed)return issue('rewind','La réduction supprimerait des étapes ou la semaine déjà atteinte.',{current});
  const old=structuredClone(p);
  const knownDays=strideCheckedWeekdays(days,frequency);
  if(knownDays.length!==frequency)return issue('days','Choisis explicitement autant de jours que de créneaux, avant tout aperçu.');
  const pPlanEntries=Object.keys(d.strideSessionOrders||{}).filter(key=>{try {const a=JSON.parse(key);return a[0]==='program'&&a[1]===old.id;}catch{return false;}});
  const attempt=Array.isArray(d.history)&&d.history.some(x=>x.programId===old.id&&!x.supplemental&&!x.once&&!x.isSharedWorkout);
  if(d.active||p.completed||p.sessions?.length||p.partialSessions?.length||attempt){
   // Diagnostic of stock projection only. Never queued as an actual mixed-cadence draft.
   const projected=strideSetupProjection(old,weeks,frequency);
   const next=(Math.floor(old.completed/old.frequency)+1)*old.frequency;
   return issue(d.active?'active':'cadence',
    d.active?'La séance ouverte et la semaine actuelle restent intactes. Pas de nouvelle cadence sûre avec le moteur r267.':
    'Le moteur déduit la semaine à partir d’une fréquence unique. Aucun aperçu fiable d’un changement en cours de cycle.',
    {current,naive:slot(projected,p.completed),nextSafe:slot(old,next),naiveAtNextSafe:slot(projected,next),
     orderKeys:pPlanEntries,weekdaysRetainedInBlindProjection:projected.strideWeekdays||[],
     validWeekdayCountInBlindProjection:strideCheckedWeekdays(projected.strideWeekdays,frequency).length});
  }
  if(pPlanEntries.length)return issue('personalised-order','Une séance à venir utilise un ordre personnalisé. Le brouillon ne devine pas comment le transposer.');
  if(!Array.isArray(d.history)||strideGymJournalIssue(p)||p.stridePendingLayout||d.pendingGoalReview||
     p.focus!==(d.focus||'balanced')||iso(p.secondary)!==iso(d.secondary)||
     iso(knownDays)!==iso(strideCheckedWeekdays(d.stridePreferredWeekdays,frequency)))
   return issue('input-mismatch','Préférences divergentes, changement en attente ou historique incomplet. Aucun aperçu.');
  const draft=strideProgramDraft(weeks,frequency,p.coachSplit,now,'qa-adjust-draft-'+p.id);
  if(draft.focus!==p.focus||iso(draft.secondary)!==iso(p.secondary)||iso(draft.strideWeekdays)!==iso(knownDays)||
     (p.coachSplit&&draft.coachSplit!==p.coachSplit))return issue('structure','Le Coach ne peut pas conserver les objectifs, disponibilités ou la stratégie explicitement choisie.');
  const view=p=>{
   const w=Math.min(p.weeks,5);
   const indices=[...new Set([...Array.from({length:p.frequency},(_,i)=>i),(w-1)*p.frequency,p.total-1])];
   const entries=indices.map(i=>{
    const real=strideRouteProgramAt(p,i,target);
    const kind=stridePlannedRecovery(p,i)?'recovery':'training';
    return {...slot(p,i),kind,valid:!!real?.valid,effectiveName:real?.name||'',
      exercises:(real?.plan||[]).map(k=>({key:k,name:strideRouteExerciseName(k),dose:real.details?.[k]||null})),
      ...strideEstimateTarget(real,target)};
   });
   return {id:p.id,weeks:p.weeks,frequency:p.frequency,steps:p.total,days:[...(p.strideWeekdays||[])],
    recovery:Array.from({length:p.total},(_,i)=>i).filter(i=>stridePlannedRecovery(p,i)).length,entries};
  };
  const before=view(old),after=view(draft);
  if([...before.entries,...after.entries].some(x=>!x.valid||!x.exercises.length||!x.planned))
   return issue('unavailable','Le Coach ne peut pas calculer toutes les séances témoins avec ce matériel ou ces restrictions.');
  return {status:'preview',before,after,notice:'Exemple calculé avec tes jours choisis. Les séances futures sont des estimations, le Coach les vérifie au lancement. Aucun changement appliqué.'};
 }
 function render(data,out){
  out.replaceChildren();
  const el=(name,value)=>Object.assign(document.createElement(name),{textContent:value});
  if(data.status==='hold'){
   out.append(el('p',data.reason));
   if(data.evidence.nextSafe)out.append(el('p','Point de reprise attendu : semaine '+data.evidence.nextSafe.week+', créneau '+data.evidence.nextSafe.position+'. Cette reprise n’est pas calculable par le moteur actuel.'));
   return;
  }
  out.append(el('p',data.notice));
  for(const [label,x] of [['Avant',data.before],['Simulation',data.after]]){
   const section=el('section','');
   section.append(el('h3',label+' · '+x.weeks+' semaines · '+x.frequency+' créneaux par semaine'));
   section.append(el('p',x.steps+' étapes, dont '+x.recovery+' récupérations facultatives selon le plan.'));
   const list=el('ul','');
   for(const e of x.entries)list.append(el('li','S'+e.week+' · '+e.phase+' · '+(e.effectiveName||e.label)+' · ≈ '+Math.round(e.planned)+' min : '+e.exercises.map(v=>v.name).join(', ')));
   section.append(list);out.append(section);
  }
 }
 window.OneStrideAdjustmentQA={proof,render};
})();
