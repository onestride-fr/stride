const stridePrimaryRouteRegions=Object.freeze({
 glutes:['glutes','fessiers'],chest:['chest','pectoraux'],back:['back','dos'],shoulders:['shoulders','épaules']
});
function stridePrimaryRouteHold(p,kind,now,mins,opts,factor,ready,event,tired,ext,rows){
 const target=Object.hasOwn(stridePrimaryRouteRegions,p.focus)&&stridePrimaryRouteRegions[p.focus];
 if(!target||p.frequency!==2||!['fullA','fullB'].includes(kind)||p.trial||p.onceKind||
    (p.secondary||[]).some(x=>!['balanced','muscle','maintenance'].includes(x))||
    opts.futurePreview||opts.forceCheck||opts.chooseTraining||d.active||strideAtHome()||strideJunior()||
    !(strideAge()>=18)||!['regular','advanced'].includes(d.level)||!d.strideGymConfirmed||
    d.painExcluded?.length||d.coachRestrictions?.length||d.movementRestrictions?.length||
    !coachScreenAllows(d.coachScreen)||strideRecentHealthSignal(now)||hardFatigue(now)||
    ext.hard||ext.muscles.size||tired||factor!==1||ready.factor!==1||event.stage!=='none')return null;
 if(rows.some(r=>r.sets>0&&!isTimed(r.k)&&muscleFor(r.k)===target[0]))return null;
 const directlyCompatible=Object.keys(E).some(k=>!isTimed(k)&&muscleFor(k)===target[0]&&exercisePresent(k)&&safeAvailable(k));
 const why=directlyCompatible?
  "Le Coach n’a pas pu prévoir de travail direct pour ta priorité ("+target[1]+") dans ce créneau, avec la durée et le volume récents.":
  "Aucun exercice ciblant directement ta priorité ("+target[1]+") n’est confirmé et compatible dans cette salle.";
 const note=why+" Ta séance du programme reste à faire ; aucun créneau n’est déplacé.";
 // Existing optional supplemental flow (not an automatic program replacement).
 const alternative=recoveryAlternative(mins,p,now,opts.eventNow??now);
 return {plan:[],details:{},kind,remaining:mins,warnings:[note],valid:false,reason:'priority_unavailable',alternative};
}
