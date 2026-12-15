'use strict';
const assert=require('node:assert/strict');
const {createHash}=require('node:crypto');
const {NOW,fixture}=require('./fixture-data.cjs');
const {encode,decode,project,bytes}=require('./codec-v4.cjs');
(async()=>{
 const samples=[];
 for(const n of [42,420,780,1560]){
  const original=fixture(n).data;
  for(let i=0;i<original.history.length;i++){
   const h=original.history[i];
   // Reproducible, varied tokens to avoid a bench of identical user notes.
   h.feedback.notes='Témoin fictif '+createHash('sha256').update('journal '+i).digest('hex');
   for(const z of h.logs)if(z.reps){z.reps=5+i%8;z.kg=10+(i*3+z.setNumber)%35;}
  }
  original.gym='Salle fictive — Démo';
  original.gymSettings={'Salle fictive — Démo':{press:{note:'Réglage fictif',values:{seat:2}}}};
  original.program.strideWeekdays=[0,2,4,6];
  original.program.strideWeekStrategy='full-paired';
  original.avatar='data:image/png;base64,IMAGE_AVATAR_FICTIVE';
  original.credential='FICTIF_NON_TRANSFERE';
  original.settings.photo='https://invalid.invalid/no-export.jpg';
  original.history[0].arbitraryPhoto='data:image/png;base64,IMAGE_SEANCE_FICTIVE';
  const keep=JSON.stringify(original),r=await encode(original,{now:NOW}),encoded=JSON.stringify(r.envelope);
  const x=await decode(JSON.parse(encoded));
  const durable=JSON.stringify(x);
  assert(!/data:image|IMAGE_|FICTIF_NON_TRANSFERE|invalid\.invalid/.test(durable));
  assert.equal(keep,JSON.stringify(original));
  assert.equal(x.capturedAt,NOW);
  assert.deepEqual(x.profile.health,original.health);
  assert.deepEqual(x.profile.history[0].logs.at(-1),original.history[0].logs.at(-1));
  assert.equal(x.profile.history[0].isSharedWorkout,original.history[0].isSharedWorkout);
  assert.equal(x.profile.history.length,n);
  assert.equal(x.profile.strideSeriesPreference,'three');
  assert.deepEqual(x.profile.program.changes,original.program.changes);
  assert.deepEqual(x.profile.program.strideWeekdays,original.program.strideWeekdays);
  assert.equal(x.profile.program.strideWeekStrategy,original.program.strideWeekStrategy);
  assert.deepEqual(x.parked.cardioTimer,original.active.cardioTimer);
  assert.equal(x.parked.rest,original.active.rest);
  assert.equal(Object.hasOwn(x.profile,'active'),false);
  assert( bytes(encoded)<=220000 );
  await assert.rejects(encode(original,{now:NOW,limit:bytes(encoded)-1}),/taille|limite/);
  const repeated=await encode(original,{now:NOW,limit:bytes(encoded)});
  assert.equal(bytes(JSON.stringify(repeated.envelope)),bytes(encoded));
  samples.push({sessions:n,localJSON:bytes(keep),envelope:bytes(encoded)});
 }
 const p=fixture(6).data;
 const withoutImages=project(p);
 assert.throws(()=>project({...p,program:{...p.program,changes:'format inconnu'}}),/Liste.*invalide/);
 p.settings.avatar='blob:http://unused.invalid/never-sent';
 assert.deepEqual(project(p),withoutImages);
 p.history[0].feedback.notes='data:image/png;base64,abc';
 await assert.rejects(encode(p),/inchangé/);
 await assert.rejects(decode({schema:'stride-demo-1'}),/incompatible/);
 console.log(JSON.stringify({samples,photosExcluded:true,explicitLimitFailure:true,parkedActive:true,oldReaderUnchanged:true,schema:'experimental-4',transportCalled:false,devicesTested:['Node']}));
})().catch(err=>{console.error(err);process.exitCode=1;});
