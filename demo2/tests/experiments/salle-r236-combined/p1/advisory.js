const stridePriorityAdvisoryRegions=Object.freeze({
 glutes:['glutes','fessiers'],chest:['chest','pectoraux'],back:['back','dos'],shoulders:['shoulders','épaules']
});
function strideNoticeWithoutDirectTarget(p,spec,mins,now,opts,factor,ready,event,tired,ext){
 const target=Object.hasOwn(stridePriorityAdvisoryRegions,p.focus)&&stridePriorityAdvisoryRegions[p.focus];
 if(!target||p.frequency!==2||!['fullA','fullB'].includes(spec.kind)||p.trial||p.onceKind||
    (p.secondary||[]).some(x=>!['balanced','muscle','maintenance'].includes(x))||
    opts.futurePreview||opts.forceCheck||opts.chooseTraining||d.active||strideAtHome()||strideJunior()||
    !(strideAge()>=18)||!['regular','advanced'].includes(d.level)||!d.strideGymConfirmed||
    d.painExcluded?.length||d.coachRestrictions?.length||d.movementRestrictions?.length||
    !coachScreenAllows(d.coachScreen)||strideRecentHealthSignal(now)||hardFatigue(now)||
    ext.hard||ext.muscles.size||tired||factor!==1||ready.factor!==1||event.stage!=='none'||
    !spec.valid||spec.supplemental||!spec.plan.some(k=>!isTimed(k))||!spec.plan.every(k=>safeAvailable(k)))return spec;
 const direct=k=>!isTimed(k)&&muscleFor(k)===target[0];
 if(spec.plan.some(direct))return spec;
 const directlyCompatible=Object.keys(E).some(k=>direct(k)&&exercisePresent(k)&&safeAvailable(k));
 if(!directlyCompatible)return spec; // do not change equipment fallback/limits
 const notice="Pas de travail direct pour ta priorité ("+target[1]+") dans la séance actuelle, avec la durée et le volume récents. Tu peux la faire telle quelle ou laisser ce créneau du programme en attente.";
 return {...spec,priorityAdvisory:{notice,alternative:recoveryAlternative(mins,p,now,opts.eventNow??now)},warnings:[notice,...spec.warnings]};
}
function stridePriorityAdvisoryStamp(spec){
 const a=spec.priorityAdvisory;
 return a?JSON.stringify([a.notice,spec.kind,spec.plan,spec.details,a.alternative?.plan,a.alternative?.details]):'';
}
function strideShowPriorityAdvisory(spec,partialChoice=null){
 document.getElementById('launchadvice')?.remove();
 const advisory=spec.priorityAdvisory,dlg=document.createElement('dialog');
 dlg.id='launchadvice';
 const owner=profiles.current,program=d.program,slot=program?.completed,venue=gymName();
 dlg.innerHTML='<h2>Séance adaptée</h2><p data-stride-priority-advice>'+esc(advisory.notice)+'</p>'+
  '<button class="primary" type="button" data-stride-priority-original>Faire cette séance telle quelle</button>'+
  (advisory.alternative?'<button type="button" data-stride-priority-independent>Faire une récupération indépendante</button><small>La récupération ne valide pas ce créneau du programme.</small>':'')+
  '<button type="button" data-stride-priority-close>Fermer</button>';
 const choose=mode=>{dlg.close();if(profiles.current===owner&&d.program===program&&d.program?.completed===slot&&!d.active&&gymName()===venue)start(mode,partialChoice,stridePriorityAdvisoryStamp(spec));};
 dlg.querySelector('[data-stride-priority-original]').onclick=()=>choose('priority_original');
 const independent=dlg.querySelector('[data-stride-priority-independent]');
 if(independent)independent.onclick=()=>choose('priority_independent');
 dlg.querySelector('[data-stride-priority-close]').onclick=()=>dlg.close();
 dlg.addEventListener('close',()=>dlg.remove(),{once:true});
 document.body.appendChild(dlg);dlg.showModal();
}

