'use strict';
const assert=require('node:assert/strict'),{test}=require('node:test'),{createGuideReceiptReader}=require('./reader.cjs');
function fixture(){
 const start=1800000000000,dose={sets:2,reps:'8–12',rest:90},k='press',venue='Salle fictive',owner='owner-a';
 const row={start,end:start+360000,closureKind:'finished',gym:venue,programId:'test',sessionNumber:2,plan:[k],originalPlan:[k],prescription:{[k]:dose},originalPrescription:{[k]:dose},
 logs:[1,2].map(n=>({k,gym:venue,status:'complete',setNumber:n,kg:23.75,date:start+n*100000})),
 strideQaGuideEvidenceV1:{v:1,exercise:k,station:'Presse A-01',venue,external:true,restSeconds:90,techniqueAttested:true}};
 const rx=structuredClone(row.prescription),active={start:row.end+7*86400000,gym:venue,programId:'test',sessionNumber:5,plan:[k],originalPlan:[k],prescription:rx,originalPrescription:structuredClone(rx),i:0,s:0,rest:0,logs:[]};
 return {owner,archive:row,active,exercise:k,stationId:'Presse A-01',venue,loadKind:'external',now:active.start+1000,guard:{medicalClear:true,inventoryConfirmed:true,sameStationAttested:true,stateUnchanged:true}};
}
const observe=(reader,r)=>reader.observe({owner:r.owner,archive:r.archive,persisted:structuredClone(r.archive),origin:'native-atomic-closure'});
test('qualified output is pure read only, qualitative, and keeps all current doses',()=>{
 const r=fixture(),h=createGuideReceiptReader(),before=JSON.stringify(r);assert.equal(observe(h,r),true);
 assert.equal(h.cue(r).kind,'same-context-technique');assert(!JSON.stringify(h.cue(r)).includes('23.75'));assert.equal(before,JSON.stringify(r));});
test('archive bytes are not a proof; JSON restore and manual origin cannot attest',()=>{
 const r=fixture(),h=createGuideReceiptReader();assert.equal(h.cue(r),null);
 assert.equal(h.observe({owner:r.owner,archive:r.archive,persisted:r.archive,origin:'import'}),false);
 assert.equal(observe(h,r),true);assert.equal(h.cue({...r,archive:structuredClone(r.archive)}),null);
 assert.equal(createGuideReceiptReader().cue(r),null);r.archive.logs[0].reps=6;assert.equal(h.cue(r),null);});
for(const [name,patch] of Object.entries({
 owner:r=>({...r,owner:'owner-b'}),station:r=>({...r,stationId:'Presse B-01'}), venue:r=>({...r,venue:'autre salle'}),
 program:r=>({...r,active:{...r.active,programId:'autre'}}),exercise:r=>({...r,exercise:'row'}),
 dose:r=>({...r,active:{...r.active,prescription:{press:{sets:3,reps:'8–12',rest:90}}}}),
 alreadyStarted:r=>({...r,active:{...r.active,s:1}}), old:r=>({...r,active:{...r.active,start:r.archive.end+40*86400000},now:r.archive.end+40*86400000}),
 health:r=>({...r,guard:{...r.guard,medicalClear:false}}), equipment:r=>({...r,guard:{...r.guard,inventoryConfirmed:false}}),
 unknown:r=>({...r,guard:undefined}), assistance:r=>({...r,loadKind:'assistance'}), unconfirmedSame:r=>({...r,guard:{...r.guard,sameStationAttested:false}}),
 closed:r=>({...r,active:{...r.active,closureKind:'finished'}})
}))test(name+' returns no cue and never edits the session',()=>{const h=createGuideReceiptReader(),r=fixture();assert(observe(h,r));const p=patch(r),bytes=JSON.stringify(p);assert.equal(h.cue(p),null);assert.equal(JSON.stringify(p),bytes);});
