'use strict';
const assert=(ok,msg)=>{if(!ok)throw Error(msg)};
function test({normalize,pair,analyze},capture){
 const row=(ids)=>({plan:ids,muscles:Object.fromEntries(ids.map(i=>[i,'chest'])),setRepsRest:Object.fromEntries(ids.map(i=>[i,[2,'8–12',90]]))});
 const a=normalize(row(['press','pec','row'])), b=normalize(row(['press','row','pec']));
 assert(!pair(a,b).sameOrder&&pair(a,b).sameMembership&&pair(a,b).samePrescription,'Reordering is not new exercise coverage');
 assert(pair(a,normalize(row(['press','pec']))).kind==='removal-only','Shortening is not a substitution');
 assert(pair(a,normalize(row(['press','fly','row']))).kind==='equal-count-substitution','True substitution');
 assert(!pair(a,normalize(row(['incline','pec','row']))).sameFirstMovement,'First move changed');
 const rx=row(['press','pec','row']);rx.setRepsRest.press=[2,'10–12',90];
 assert(!pair(a,normalize(rx)).samePrescription&&pair(a,normalize(rx)).sameOrder,'Prescription can progress with stable exercises');
 let threw=false;try{analyze({...capture,stock:capture.stock.slice(1)})}catch{threw=true};assert(threw,'No silent incomplete data');
 const r=analyze(capture);
 assert(Object.values(r.summary).every(s=>s.pairs===12&&s.identicalOrder===3&&s.identicalMembership===3&&s.identicalPrescription===3&&s.stableFirstMovements===12&&s.matchPreviewCount===15),'Replay totals');
 assert(r.differences.neutral.length===1&&r.differences.neutral[0].session===8&&r.differences.neutral[0].removed[0]==='pec'&&r.differences.neutral[0].added[0]==='cablefly'&&r.differences.missing.length===0,'Neutral experiment and equipment fallback');
 assert(Object.values(r.summary).every(s=>s.weekly.every(v=>v.glutes===6)),'Priority volume in the captured prescriptions');
 return 9;
}
if(typeof require!=='undefined'&&typeof module!=='undefined'&&require.main===module) console.log(test(require('./replay.cjs'),require('./capture.json'))+' checks passed');
