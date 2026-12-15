'use strict';
const assert=require('node:assert/strict'),{test}=require('node:test');
const older=require('./codec-v3.cjs'),{encode,decode,bytes}=require('./codec-v4.cjs'),{fixture,NOW}=require('./fixture-data.cjs');
const normal=x=>JSON.parse(JSON.stringify(x));
test('bornes et rappels du véritable modèle, y compris les blocages de reprise',async()=>{
 const x=fixture(420).data;
 x.settings.press={note:'Réglage témoin',values:{seat:3}};
 x.program.changes=['Séance réalisée : haut du corps',{kind:'objectifs',date:NOW}];
 x.program.partialSessions=[{start:NOW-90000,validated:2,end:NOW,feedback:{stopReason:'pain',interpretation:{pain:true,healthKind:'current'}}}];
 x.coachScreen='review';x.active.feedback={interpretation:{pain:true},note:'Note fictive'};
 x.readiness=[{day:'2026-12-14',sleep:6,energy:'low',symptoms:'yes'}];
 x.active.originalPrescription.press.strideLocalConsolidation=true;
 x.active.closureKind='interrupted';
 await assert.rejects(older.encode(x,{now:NOW}),/Valeur non prise en charge|Fiche invalide/);
 const source=JSON.stringify(x),{envelope}=await encode(x,{now:NOW}),out=await decode(envelope);
 assert.equal(JSON.stringify(x),source);
 assert(bytes(JSON.stringify(envelope))<220000);
 for(const key of ['settings','program','readiness','coachScreen'])assert.deepEqual(normal(out.profile[key]),normal(x[key]));
 for(const key of ['prescription','feedback','originalPrescription','closureKind'])assert.deepEqual(normal(out.parked[key]),normal(x.active[key]));
 assert(!Object.hasOwn(out.profile,'active'));
 assert.doesNotMatch(JSON.stringify(out),/data:image/);
});
test('l’ancienne version reste relisible sans changer sa date ni son contenu',async()=>{
 const {envelope}=await older.encode(fixture().data,{now:NOW}),before=JSON.stringify(envelope);
 assert.deepEqual(normal(await decode(envelope)),normal(await older.decode(envelope)));
 assert.equal(JSON.stringify(envelope),before);
});
