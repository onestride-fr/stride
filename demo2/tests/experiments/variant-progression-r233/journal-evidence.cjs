'use strict';
const DAY=86400000;
function fail(reason){return {ok:false,reason};}
function text(s){return typeof s==='string'&&s.trim().length>0;}
function rounded(value,min,max){return Number.isInteger(value)&&value>=min&&value<=max;}
function setupCode(value){return typeof value==='string'&&/^[a-z0-9][a-z0-9_.-]{1,39}$/.test(value);}
function rowMetadata({workout:h,row,native,context:c,now}={}){
 if(!h||!row||!native||!c||!Number.isFinite(now))return fail('missing-context');
 if(!text(c.owner)||c.owner!==c.currentOwner||c.active!==false||c.ageKnownAdult!==true||
    c.safetyClear!==true||native.sessionCheck!=='complete'||native.healthCheck!=='clear'||
    h.partial||h.supplemental||h.once||h.isSharedWorkout||h.progressionAdvanced||
    h.resumeEvents?.length||!text(h.programId)||h.programId!==c.programId||!text(c.goalRevision)||
    c.goalRevisionVerified!==true||!text(c.venue)||c.venue!==h.gym)return fail('workout-not-comparable');
 if(!Number.isFinite(h.end)||h.end>now||now-h.end>2*DAY||!text(native.localDay))return fail('outside-review-window');
 const k=row.k,dose=h.originalPrescription?.[k];
 if(!text(k)||row.status!=='complete'||!Array.isArray(row.rows)||!dose||
    typeof dose.reps!=='string'||native.timed===true||native.perSide===true||
    ['assistance','time'].includes(native.unit)||h.skips?.includes(k)||h.skipEvents?.some(x=>x?.k===k))return fail('exercise-not-comparable');
 const mm=/^\s*(\d{1,2})(?:\s*[–-]\s*(\d{1,2}))?\s*$/.exec(dose.reps);
 if(!mm||!rounded(Number(mm[1]),1,50)||(mm[2]&&(!rounded(Number(mm[2]),1,50)||Number(mm[2])<Number(mm[1])))||
    !rounded(dose.sets,1,6)||row.rows.length!==dose.sets)return fail('unsupported-dose');
 const target=Number(mm[2]||mm[1]),loads=new Set(),setIds=new Set();
 for(const series of row.rows){
   if(!series||series.k!==k||series.status!=='complete'||series.gym!==h.gym||
      series.feel==='pain'||series.feel==='hard'||series.loadKind==='assistance'||
      !rounded(series.setNumber,1,dose.sets)||!rounded(series.reps,target,50)||
      !Number.isFinite(series.kg)||series.kg<0)return fail('series-not-comparable');
   loads.add(series.kg);setIds.add(series.setNumber);
 }
 if(loads.size!==1||setIds.size!==dose.sets)return fail('series-not-comparable');
 return {ok:true,k,dose,target};
}
function evidence(input,attestation={}){
 const review=rowMetadata(input);
 if(!review.ok)return review;
 const {workout:h,row,native,context:c}=input;
 if(attestation.technique!=='controlled-self-report'||attestation.tempo!=='controlled-self-report'||
    !rounded(attestation.rir,2,5)||!setupCode(attestation.setup))return fail('attestation-incomplete');
 if(attestation.workoutEnd!==h.end||attestation.exercise!==review.k||attestation.owner!==c.owner)return fail('stale-attestation');
 const stamp='explicit-controlled-v1';
 const draft={
   exercise:review.k,venue:c.venue,setting:attestation.setup,programId:c.programId,goalRevision:c.goalRevision,
   at:h.end,day:native.localDay,planned:true,complete:true,pain:false,technique:'controlled-self-report',
   tempoConfirmed:true,targetTempo:stamp,targetSets:review.dose.sets,
   series:row.rows.slice().sort((a,b)=>a.setNumber-b.setNumber).map(z=>({
    complete:true,unit:'reps',target:review.target,achieved:z.reps,rir:attestation.rir,tempo:stamp,
    loadContext:'kg:'+z.kg
   }))
 };
 return {ok:true,draft,kind:'self-report-only',persisted:false,activateVariant:false};
}
module.exports={evidence,rowMetadata};
