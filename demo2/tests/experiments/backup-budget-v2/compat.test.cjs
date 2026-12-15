'use strict';
const assert=require('node:assert/strict'),{test}=require('node:test');
const old=require('./codec.cjs'),next=require('./codec-v3.cjs'),{fixture,NOW}=require('./fixture-data.cjs');
const simplify=x=>JSON.parse(JSON.stringify(x));
test('le format historique se lit sans migration ni modification du fichier',async()=>{
 const data=fixture(420).data,previous=await old.encode(data,{now:NOW}),copy=JSON.stringify(previous.envelope);
 const a=await old.decode(previous.envelope),b=await next.decode(previous.envelope);
 assert.deepEqual(simplify(a),simplify(b));assert.equal(JSON.stringify(previous.envelope),copy);
});
test('un report et une reprise multi-salles gardent leurs séries, évènements et prescriptions',async()=>{
 const data=fixture(420).data;
 data.active.deferred=['row'];data.active.pendingSets={row:2};data.active.originalGym='Salle A';
 data.active.programName='Cycle fictif';data.active.programNumber=2;data.active.programTotal=32;
 data.active.resumeEvents=[{date:NOW-60000,fromGym:'Salle A',toGym:'Salle B',
 feedback:{difficulty:'normal',fatigue:'normal'},skips:['row'],skipEvents:[{k:'row',reason:'still_occupied',completed:2}]}];
 // Shape observed in the real Demo's resume action; retain distinct prescriptions.
 data.active.originalPrescription.press.strideForceRole='force';
 data.active.prescription=structuredClone(data.active.originalPrescription);
 delete data.active.prescription.press.strideForceRole;data.active.prescription.press.strideForceReset=true;
 const before=JSON.stringify(data),p=await next.encode(data,{now:NOW});
 assert.equal(p.envelope.schema,'onestride-local-envelope-3');
 const {parked,profile}=await next.decode(p.envelope);
 for(const k of ['deferred','pendingSets','resumeEvents','originalGym','programName','programNumber','programTotal','originalPrescription','prescription','logs','rest'])assert.deepEqual(simplify(parked[k]),simplify(data.active[k]));
 assert(!Object.hasOwn(profile,'active'));assert.equal(JSON.stringify(data),before);
 await assert.rejects(old.decode(p.envelope),/incompatible/);
});
test('la mention partagée ne divulgue pas la clé, l’expéditeur ni les photos',async()=>{
 const data=fixture().data;
 data.history[0].sharedInviteId='private-fixture-key';data.history[0].sender='private-user';
 data.history[1].once={focus:'upper',incomingId:'private-other-key',shared:true};
 const p=await next.encode(data,{now:NOW}),out=await next.decode(p.envelope);
 assert(out.profile.history.slice(0,2).every(h=>h.isSharedWorkout));
 assert.doesNotMatch(JSON.stringify(out),/private-fixture-key|private-user|private-other-key|data:image/);
});
test('l’ancienne et la nouvelle enveloppe illisibles n’écrivent rien',async()=>{
 const data=fixture().data;const before=JSON.stringify(data);
 const {envelope}=await old.encode(data,{now:NOW});
 await assert.rejects(next.decode({...envelope,schema:'future'}),/incompatible/);
 await assert.rejects(next.decode({...envelope,payload:'AAAA'}));assert.equal(JSON.stringify(data),before);
});
