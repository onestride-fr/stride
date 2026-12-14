'use strict';
// Local test adapter only. No writes. The age/restriction/visit guards
// below come from the deployed training view, not from self-rated fitness.
const {movementPractice,guidance}=require('./movement-familiarity.cjs');
const oldMarkup=strideOtherStationRecallMarkup;
strideOtherStationRecallMarkup=function(a,k,entry){
 const prior=oldMarkup(a,k,entry);
 const context=window.oneStrideFamiliarityFixture;
 if(!context||context!==Object(context)||profiles.current!=='fixture'||!a||a.s!==0||a.once||a.isSharedWorkout||
    a.partial||!a.coachRevision||!(strideAge()>=18)||strideAtHome()||entry||!strideStationVenueBound(k))return prior;
 if(!['returning','new'].includes(context.strengthExperience))return prior;
 const now=Date.now();
 if(!['none','cleared'].includes(d.coachScreen)||hardFatigue(now)||strideRecentDistress()||
    strideRecentHealthSignal(now)||(d.coachRestrictions||[]).length||(d.movementRestrictions||[]).length||
    (d.painExcluded||[]).length||!exercisePresent(k)||!safeAvailable(k))return prior;
 const dose=a.prescription?.[k],side=x=>strideDosePerSide(x)?'per_side':'total';
 const history=d.history.map(h=>h&&({
  origin:h,end:h.end,gym:h.gym,logs:h.logs,skips:h.skipEvents,
  doses:h.originalPrescription?.[k]?{[k]:side(h.originalPrescription[k])}:null
 }));
 const signal=movementPractice({key:k,gym:a.gym,basis:side(dose),history,now,safe:true,
  okSession:x=>strideComparableProgramSample(x.origin),okSet:strideIsMemorySet,dayKey:localDay});
 const cue=guidance(signal.state,context.strengthExperience);
 // Keep the existing foreign-station warning as the primary instruction.
 if(prior||!cue)return prior;
 return '<small class="stride-coach-recall" data-stride-familiarity-fixture>'+esc(cue)+'</small>';
};
