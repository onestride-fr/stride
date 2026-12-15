if(location.hostname==='127.0.0.1'){
 const stockGuide=strideOpenMovementGuide;
 strideOpenMovementGuide=function(){
  stockGuide();
  const box=document.querySelector('#techdialog[open] .techcoach');
  const a=d.active,k=a?.plan?.[a.i],p=d.program;
  const qa=window.strideQaOnlyComparable;
  if(!box||!qa||profiles.current!=='qa-double-progression'||!a||!p||a.programId!==p.id||
     a.once||a.supplemental||a.isSharedWorkout||a.partial||a.logs.some(x=>x.k===k)||a.s||!exercisePresent(k))return;
  box.querySelector('[data-qa-double]')?.remove();
  const dose=exerciseDose(k),bounds=/^(\d+)\s*[–-]\s*(\d+)$/.exec(String(dose.reps)),venue=gymName();
  if(!bounds||k!==qa.exercise||!qa.currentStation||qa.venue!==venue||dose.strideForceRole||dose.techniqueGuidance)return;
  const history=d.history.filter(h=>(h.logs||[]).some(z=>z.k===k)).map(h=>{
   const logs=h.logs.filter(z=>z.k===k);
   // Independent explicit QA attestations only; r240 does not record physical
   // machine identity and cannot prove technique or actual inter-set rest.
   const proof=qa.proofs[h.end], pd=h.originalPrescription?.[k];
   const clean=h.programId===p.id&&!h.partial&&!h.once&&!h.supplemental&&!h.isSharedWorkout&&
    h.closureKind==='finished'&&!strideTechniqueWasSubstituted(h,k)&&logs.every((z,i)=>z.setNumber===i+1&&z.status==='complete'&&z.gym===h.gym&&
    Number.isFinite(z.date)&&z.date>=h.start&&z.date<=h.end&&(!i||z.date>logs[i-1].date)&&z.kg===logs[0].kg&&z.loadKind==='external')&&
    proof?.knownRest===pd?.rest;
   return {key:k,at:h.end,venue:h.gym,station:proof?.station,sets:pd?.sets,lo:+bounds[1],hi:+bounds[2],rest:pd?.rest,
    closed:h.closureKind==='finished',direct:clean&&pd?.reps===dose.reps,loadKind:'external',kg:logs[0]?.kg,
    pain:strideHistoryHealthSignal(h),feel:h.feedback?.difficulty,techniqueOk:proof?.techniqueOk,reps:logs.map(z=>z.reps)};
  });
  const denied=!strideResistanceGuidanceSafe(k)||hardFatigue();
  const row=window.strideQaDouble.advise(history,{now:Date.now(),key:k,venue,station:qa.currentStation,sets:dose.sets,lo:+bounds[1],hi:+bounds[2],rest:dose.rest,experience:qa.experience,goal:p.focus,restricted:denied});
  const msgs={one_more_rep_same_load:'Même exercice, même poste et dose comparable : si le geste reste propre, essaie une répétition de plus à la même charge, sur une seule série.',
   consider_small_increment:'Plusieurs séances comparables au haut de la fourchette : tu peux envisager le plus petit incrément disponible, sans obligation.',
   recover_review:'Deux séances comparables difficiles : pas de hausse. Vérifie ton confort et ta récupération.',
   consolidate:'Consolide le repère avec une charge maîtrisée. Pas de hausse recommandée.',
   plateau_review:'Plusieurs passages comparables sans progression : vérifie les pauses et la récupération avant de modifier la charge ou le volume.'};
  if(!msgs[row.phase])return;
  const note=document.createElement('p');note.dataset.qaDouble=row.phase;note.textContent=msgs[row.phase];box.append(note);
 };
}
