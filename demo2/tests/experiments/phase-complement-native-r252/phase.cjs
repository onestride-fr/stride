'use strict';
// Deliberately isolated: candidates are rows returned by the existing allocator;
// eligibility and credits must come from the real catalog/venue, not from tags in a journal.
const families=Object.freeze({
  fly:['pec','cablefly'], kneeFlex:['ham','lyingham','standingham'],
  kick:['kick','cablekick'], curl:['curl','preacher','cablecurl'],
  rear:['rear','facepull'], calf:['calf','seatedcalf']
});
const match=(a,b)=>a.sets===b.sets&&a.reps===b.reps&&a.rest===b.rest&&a.minutes===b.minutes;
const credits=(x)=>JSON.stringify(Object.entries(x||{}).sort(([a],[b])=>a.localeCompare(b)));
const validRow=x=>x&&typeof x.k==='string'&&Number.isInteger(x.sets)&&x.sets>=2&&x.sets<=4&&
 typeof x.reps==='string'&&x.reps.length>0&&Number.isFinite(x.rest)&&x.rest>0&&Number.isFinite(x.minutes)&&x.minutes>0;
function phaseComplement({week,cycleWeeks,slot,venue,baseline,anchors,history,eligible,meta,allocate,allowed,variationFamilies}){
 if(allowed!==true||![4,5,8,12].includes(cycleWeeks)||!Number.isInteger(week)||week<3||week>cycleWeeks||
    typeof slot!=='string'||!slot||!venue||!Array.isArray(baseline)||!Array.isArray(anchors)||!anchors.length||
    !Array.isArray(history)||!Array.isArray(variationFamilies)||!variationFamilies.length||typeof eligible!=='function'||typeof meta!=='function'||typeof allocate!=='function')return null;
 // For even weeks, start on the preceding odd week, not the current week.
 const block=cycleWeeks<=5?3:week%2===0?week-1:week;
 const keySet=new Set(baseline.map(r=>r?.k));
 if(keySet.size!==baseline.length||baseline.length<3||anchors.some(k=>!keySet.has(k)))return null;
 const prior=history.filter(h=>h?.week===block-1&&h.slot===slot&&h.venue===venue);
 const witnessed=e=>e&&e.complete===true&&e.comparable===true&&Array.isArray(e.rows)&&
   new Set(e.rows.map(r=>r?.k)).size===e.rows.length;
 if(prior.length!==1||!witnessed(prior[0]))return null;
 const continued=history.filter(h=>h?.week===block&&h.slot===slot&&h.venue===venue);
 if(week!==block&&(continued.length!==1||!witnessed(continued[0])))return null;
 if(week===block&&continued.length)return null;
 for(let i=1;i<baseline.length;i++){
   const old=baseline[i],m=old&&meta(old.k),choices=m&&families[m.family];
   if(!validRow(old)||!choices?.includes(old.k)||!variationFamilies.includes(m.family)||anchors.includes(old.k)||!eligible(old.k)||baseline.some((r,j)=>i!==j&&choices.includes(r?.k)))continue;
   const witnessFor=e=>e.rows.find(r=>choices.includes(r?.k)&&r.prescribed===true);
   let before=witnessFor(prior[0]);
   // One genuinely completed session can omit an accessory. Keep that fact
   // separate from an incomplete attempt, and look back by at most one slot.
   if(!before){
     const earlier=history.filter(h=>h?.week===block-2&&h.slot===slot&&h.venue===venue);
     if(earlier.length===1&&witnessed(earlier[0]))before=witnessFor(earlier[0]);
   }
   if(!before||before.complete!==true||!Number.isInteger(before.actualSets)||!Number.isInteger(before.expectedSets)||before.actualSets!==before.expectedSets||before.expectedSets<2||before.expectedSets>4)continue;
   const inBlock=continued[0]?.rows.find(r=>choices.includes(r?.k)&&r.prescribed===true)?.k;
   const ordered=week===block?choices.filter(k=>k!==before.k):[inBlock];
   // Later blocks can return to the original exercise without swapping.
   for(const k of ordered){
     if(!k)continue;
     if(k===old.k){if(week!==block||before.k!==k)return null;continue;}
     if(keySet.has(k)||!eligible(k))continue;
     const c=meta(k);
     if(!c||m.family!==c.family||!m.credits||!c.credits||!Object.keys(m.credits).length||
        credits(m.credits)!==credits(c.credits)||c.skill>m.skill||!Number.isFinite(c.skill)||!Number.isFinite(m.skill))continue;
     const candidate=allocate(old.k,k);
     if(!Array.isArray(candidate)||candidate.length!==baseline.length||
        !candidate.every((r,j)=>r?.k===(i===j?k:baseline[j].k)&&match(r,baseline[j])))continue;
     return {rows:candidate,from:old.k,to:k,block,
       compareLoad:false,reason:'Complément de phase : mêmes séries et même cible. Garde tes exercices repères ; règle la charge sur ce poste.'};
   }
 }
 return null;
}
module.exports={phaseComplement};
