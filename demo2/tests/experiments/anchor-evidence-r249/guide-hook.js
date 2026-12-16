if(location.hostname==='127.0.0.1'){
 const stockGuide=strideOpenMovementGuide;
 strideOpenMovementGuide=function(){
  stockGuide();
  const a=d.active,k=a?.plan?.[a.i],p=d.program,qa=window.strideQaOnlyComparable;
  const box=document.querySelector('#techdialog[open] .techcoach');
  if(!box||!qa||profiles.current!=='qa-double-progression'||!a||!p||a.programId!==p.id||
     a.once||a.supplemental||a.isSharedWorkout||a.partial||a.logs.some(x=>x.k===k)||a.s||!exercisePresent(k))return;
  box.querySelector('[data-qa-double]')?.remove();
  const dose=exerciseDose(k),venue=gymName();
  if(k!==qa.exercise||qa.venue!==venue||dose.strideForceRole||dose.techniqueGuidance)return;
  const restricted=!strideResistanceGuidanceSafe(k)||hardFatigue();
  const row=window.strideAnchorEvidence.evidence(d.history,{now:Date.now(),key:k,venue,station:qa.currentStation,
   programId:p.id,nextNumber:p.completed+1,dose,experience:qa.experience,goal:p.focus,restricted},qa.receipts);
  const words={one_more_rep_same_load:'Option : une répétition de plus, à la même charge.',
   recover_review:'Deux séances comparables difficiles : pas de hausse.',consolidate:'Garde la charge maîtrisée.',
   consider_small_increment:'Si tu le souhaites, envisage le plus petit incrément disponible.'};
  if(!words[row.phase])return;
  const note=document.createElement('p');note.dataset.qaDouble=row.phase;note.textContent=words[row.phase];box.append(note);
 };
}