from pathlib import Path
import sys
p=Path(sys.argv[1])
s=p.read_text()
a="function strideSessionIntent(p,spec){"
assert s.count(a)==1
s=s.replace(a,'''function strideBackCoveragePreview(p,spec){
 if(!p||p.onceKind||p.trial||d.active||strideAtHome()||strideJunior()||
    !spec?.valid||spec.supplemental||!Array.isArray(spec.plan)||
    !['upperA','upperB','fullA','fullB','lowerFocus','pull'].includes(spec.kind)||
    ![p.focus,...(p.secondary||[])].includes('back'))return '';
 const direct=k=>!isTimed(k)&&muscleFor(k)==='back';
 const actual=spec.plan.filter(k=>direct(k)&&Number(spec.details?.[k]?.sets)>0);
 const suspected=actual.filter(k=>!exercisePresent(k));
 const render=(state,notice)=>'<p data-stride-back-evidence="'+state+'">'+esc(notice)+'</p>';
 // Existing CH15/CH23 material notices and strict 2-day advisory carry their own detail.
 if(!actual.length&&((spec.warnings||[]).some(w=>w.startsWith('Matériel déclaré : ')&&/dos/.test(w))||
    spec.priorityAdvisory?.notice?.includes('(dos)')))return '';
 if(suspected.length){
  const names=new Intl.ListFormat('fr',{style:'long',type:'conjunction'}).format(suspected.map(strideExerciseTitle));
  return render('presumed','Pour le dos, à vérifier sur place : '+names+'. '+(suspected.length===actual.length
    ?'Le travail direct prévu dépend de ce matériel.':'Le reste du travail direct prévu ne dépend pas de ces postes.'));
 }
 if(actual.length){
  return actual.every(k=>movementPatterns[k]==='pullover')
    ?render('extension','Le dos travaille ici par extension d’épaule, sans tirage horizontal ni vertical prévu.')
    :'';
 }
 const inventory=gyms[gymName()],confirmedRoom=d.strideGymConfirmed===true&&inventory&&!inventory.archived;
 const keys=Object.keys(E).filter(k=>direct(k)&&!k.startsWith('stride'));
 const declared=confirmedRoom&&keys.length&&keys.every(k=>(inventory.absent||[]).includes(k)||
   (equipmentDeps[k]||[]).some(dep=>!equipmentAvailable(dep)));
 const candidate=confirmedRoom&&keys.some(k=>exercisePresent(k)&&safeAvailable(k));
 const reason=declared?'Le matériel enregistré pour ce travail est déclaré absent dans cette salle. ':
   candidate?'Il existe du matériel confirmé et compatible, mais aucun exercice ciblé n’est prévu sur ce créneau. ':
   'Aucun poste compatible n’est confirmé pour ce travail dans l’inventaire actuel. ';
 return render(declared?'absent':candidate?'not-planned':'not-confirmed',
   'Pas de travail direct du dos prévu sur ce créneau. '+reason+'Les exercices proposés restent accessibles.');
}
'''+a)
a="+strideSessionIntent(p,spec)+(shortSummary?"
assert s.count(a)==1
s=s.replace(a,"+strideSessionIntent(p,spec)+strideBackCoveragePreview(p,spec)+(shortSummary?")
p.write_text(s)
