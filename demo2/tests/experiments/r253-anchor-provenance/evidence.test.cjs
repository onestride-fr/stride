'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {auditAnchor}=require('./evidence.cjs');
const valid=()=>{
 const common={k:'row',gym:'Synthetic gym',kg:25,reps:9,status:'complete',feel:'normal'};
 const session={programId:'fixture',start:100000,end:500000,gym:common.gym,closureKind:'finished',
  feedback:{difficulty:'normal'},originalPlan:['row'],originalPrescription:{row:{reps:'8–12',sets:2,rest:75}},
  logs:[{...common,date:200000,setNumber:1},{...common,date:300000,setNumber:2}]};
 const proof={kind:'verified-anchor-evidence-v1',key:'row',programId:session.programId,start:session.start,
  end:session.end,venue:session.gym,station:'Synthetic row A',loadKind:'external',techniqueOk:true,plannedRest:75,
  sets:[{slot:1,validatedAt:200000,observedRestSeconds:null},{slot:2,validatedAt:300000,observedRestSeconds:78}]};
 return {session,proof};
};
test('native planned rest, timestamp interval, and location cannot stand in for attestation',()=>{
 const {session}=valid();
 session.logs[1].date=380000;
 assert.deepEqual(auditAnchor(session,'row'),{admitted:false,reason:'missing_native_attestation'});
 const inline={...session,station:'A',techniqueOk:true,rest:75};
 assert.equal(auditAnchor(inline,'row').admitted,false);
});
test('explicit synthetic control succeeds, no source changes even under frozen proof',()=>{
 const {session,proof}=valid();
 const before=JSON.stringify([session,proof]);
 const out=auditAnchor(session,'row',Object.freeze(proof));
 assert.equal(out.admitted,true);assert.equal(out.anchor.station,proof.station);
 assert.deepEqual(out.anchor.reps,[9,9]);assert.equal(out.anchor.lo,8);assert.equal(out.anchor.hi,12);
 assert.equal(JSON.stringify([session,proof]),before);
});
test('a different program, session, venue, set, or movement cannot reuse attestation',()=>{
 for(const patch of [{programId:'other'},{start:99999},{end:500001},{venue:'Other gym'},{key:'lat'},
  {plannedRest:61},{techniqueOk:null},{station:''},{loadKind:'assistance'},
  {sets:[{slot:1,validatedAt:200000,observedRestSeconds:null},{slot:2,validatedAt:300001,observedRestSeconds:78}]}]){
  const {session,proof}=valid();assert.equal(auditAnchor(session,'row',{...proof,...patch}).reason,'foreign_or_invalid_attestation');
 }
});
test('rest is independently measured; elapsed time includes effort and cannot prove it',()=>{
 const {session,proof}=valid();
 for(const [seconds,reason] of [[15,'shorter_observed_rest'],[74,'shorter_observed_rest'],[101,'foreign_or_invalid_attestation'],[-1,'foreign_or_invalid_attestation'],[75,'explicitly_attested']]){
   const sets=[proof.sets[0],{...proof.sets[1],observedRestSeconds:seconds}];
   assert.equal(auditAnchor(session,'row',{...proof,sets}).reason,reason);
 }
});
test('stop, changed gym, incomplete work and malformed legacy rows fail closed',()=>{
 const {session,proof}=valid();
 assert.equal(auditAnchor({...session,feedback:{stopReason:'malaise'}},'row').reason,'safety');
 assert.equal(auditAnchor({...session,skipEvents:[{k:'row',reason:'pain'}]},'row').reason,'safety');
 for(const patch of [{partial:true},{once:true},{isSharedWorkout:true},{originalPlan:['row','row']},
  {resumeEvents:[{fromGym:'A',toGym:'B'}]},{skipEvents:[{k:'row',replacement:'lat'}]}])
  assert.equal(auditAnchor({...session,...patch},'row',proof).reason,'non_comparable_origin');
 assert.equal(auditAnchor({...session,skipEvents:{}},'row',proof).reason,'invalid_origin');
 assert.equal(auditAnchor({...session,logs:session.logs.slice(1)},'row',proof).reason,'non_comparable_dose');
 assert.equal(auditAnchor({...session,logs:[session.logs[0],{...session.logs[1],kg:100}]},'row',proof).reason,'non_comparable_work');
});
test('hard work cannot be treated as easy with an otherwise valid attestation',()=>{
 const {session,proof}=valid(); session.logs[1].feel='hard';
 assert.equal(auditAnchor(session,'row',proof).anchor.feel,'hard');
});
