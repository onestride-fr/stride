'use strict';
const fs=require('node:fs'),path=require('node:path');
const f=process.argv[2];if(!f)throw Error('Use an isolated demo2/index.html copy only');
const key='let strideAutoLyingCurl=false;';
let html=fs.readFileSync(f,'utf8');
if(html.split(key).length!==2)throw Error('Unexpected allocator insertion site');
const source=fs.readFileSync(path.join(__dirname,'phase.cjs'),'utf8');
const scaffold=`
// QA ONLY: exercise the native allocation and journal. No public activation.
if(window.qaPhaseVariant===true && !d.active && p.id && p.frequency===3 &&
   p.focus==='glutes' && p.secondary?.includes('upper') &&
   kind==='upperA' && !p.trial && !p.onceKind && !p.stridePendingLayout &&
   !strideAtHome() && !strideJunior() && strideAge()>=18 && d.strideGymConfirmed &&
   !opts.futurePreview && !opts.chooseTraining && !opts.forceCheck &&
   factor===1 && ready.factor===1 && !tired && !ext.hard && !ext.muscles.size &&
   event.stage==='none' && coachScreenAllows(d.coachScreen) &&
   !d.painExcluded?.length && !d.coachRestrictions?.length && !d.movementRestrictions?.length &&
   !hardFatigue(now) && !strideRecentHealthSignal(now)){
 const phaseComplement=(()=>{const module={exports:{}};
${source}
 return module.exports.phaseComplement;})();
 const venue=gymName(),week=cyclePhase(p).week,slot=kind+':'+p.completed%p.frequency;
 const history=(d.history||[]).filter(h=>h?.programId===p.id&&h.gym===venue&&Number.isInteger(h.sessionNumber)&&
   h.sessionNumber>0&&h.sessionNumber<=p.completed && h.sessionKind===kind && (h.sessionNumber-1)%p.frequency===p.completed%p.frequency &&
   Number.isFinite(h.end)&&h.end<=now&&h.end>=Math.max(p.started||0,now-21*86400000))
 .map(h=>{
   const comparable=strideComparableProgramSample(h)&&!h.feedback?.stopReason&&h.feedback?.fatigue!=='high'&&
     (!h.originalGym||h.originalGym===venue)&&!(h.resumeEvents||[]).some(e=>e.fromGym!==venue||e.toGym!==venue);
   const rows=Object.entries(h.originalPrescription||{}).filter(([k])=>['pec','cablefly'].includes(k)).map(([k,r])=>{
     const logs=(h.logs||[]).filter(z=>z.k===k&&z.gym===venue&&z.status==='complete'&&['normal','easy'].includes(z.feel)&&
       Number.isInteger(z.reps)&&z.reps>0&&Number.isInteger(z.setNumber)&&z.setNumber>=1&&z.setNumber<=r.sets);
     const actualSets=new Set(logs.map(z=>z.setNumber)).size;
     return {k,expectedSets:r.sets,actualSets,prescribed:true,complete:logs.length===actualSets&&actualSets===r.sets};
   });
   return {week:cyclePhase(p,h.sessionNumber-1).week,slot,venue,complete:h.closureKind==='finished',comparable,rows};
 });
 const old=strideLowerRows;
 const decision=phaseComplement({week,cycleWeeks:p.weeks,slot,venue,baseline:old,anchors:['press','row'],
   history,variationFamilies:['fly'],allowed:true,
   eligible:k=>exercisePresent(k)&&safeAvailable(k),
   meta:k=>({family:movementPatterns[k],credits:muscleCredits(k),skill:1}),
   allocate:(x,y)=>pool.includes(x)&&!pool.includes(y)?allocateStrideLower(pool.map(k=>k===x?y:k)):null});
 window.qaPhaseProof={week,kind,old,decision:decision?{from:decision.from,to:decision.to,block:decision.block}:null,
   witnesses:history.map(x=>[x.week,x.complete,x.comparable,x.rows.map(r=>[r.k,r.actualSets,r.expectedSets])])};
 if(decision){strideLowerRows=decision.rows;warnings.push(decision.reason);}
}
`;
html=html.replace(key,scaffold+'\n'+key);
fs.writeFileSync(f,html);
