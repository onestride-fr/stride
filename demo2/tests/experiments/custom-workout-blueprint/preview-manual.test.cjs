'use strict';
const assert=require('node:assert/strict');
const {previewManual,recheckManual}=require('./preview-manual.cjs');
const clean=()=>({
 owner:'p1',revision:4,modelId:'manual1',active:null,adult:true,safetyClear:true,
 catalogue:{press:{native:'reps'},plank:{native:'hold'},bike:{native:'cardio'}},
 venue:{id:'local',ref:'Club Fictif',selectable:true},eligible:(k,v)=>v==='Club Fictif',
 registry:{version:1,owner:'p1',revision:4,models:[{id:'manual1',venueRef:'Club Fictif',draft:{
  version:1,title:'Séance fictive',venueId:'local',exercises:[
   {exercise:'press',occurrence:'a',mode:'reps',restAfter:23,series:[{reps:9,kg:22.5,rest:62},{reps:9,kg:22.5,rest:62}]},
   {exercise:'plank',occurrence:'b',mode:'timed',restAfter:17,series:[{seconds:42,rest:51},{seconds:42,rest:51}]},
   {exercise:'bike',occurrence:'c',mode:'timed',restAfter:0,series:[{seconds:37,rest:0}]}
  ]
 }}]}
});
const draft=x=>x.registry.models[0].draft;
const ok=x=>previewManual(x);
const tests=[
 ['profile',x=>x.owner='p2'],
 ['version',x=>x.registry.version=2],
 ['revision',x=>x.revision=3],
 ['active',x=>x.active={partial:true}],
 ['active',x=>delete x.active],
 ['safety',x=>x.adult=false],
 ['safety',x=>x.safetyClear=false],
 ['registry',x=>x.registry.models=Array(13).fill(x.registry.models[0])],
 ['model',x=>x.registry.models.push(x.registry.models[0])],
 ['venue',x=>x.venue.ref='Autre Club'],
 ['venue',x=>x.venue.selectable=false],
 ['venue',x=>x.venue.id='autre'],
 ['shape_or_version',x=>draft(x).version=2],
 ['shape_or_version',x=>draft(x).circuit=['a','b']],
 ['shape',x=>draft(x).exercises[1].occurrence='a'],
 ['occurrence_ids_required',x=>{draft(x).exercises[1].exercise='press';}],
 ['removed_exercise',x=>delete x.catalogue.plank],
 ['exercise_mode',x=>x.catalogue.plank.native='reps'],
 ['unavailable',x=>x.eligible=k=>k!=='plank'],
 ['unavailable',x=>x.eligible=()=>{throw Error('catalogue non chargé');}],
 ['dose',x=>draft(x).exercises[0].series[0].reps=51],
 ['dose',x=>draft(x).exercises[2].series[0].kg=0],
 ['dose',x=>draft(x).exercises[0].series[0].seconds=42],
 ['per_set_dose_required',x=>draft(x).exercises[0].series[1].kg=24],
 ['per_set_dose_required',x=>draft(x).exercises[1].series[1].seconds=37],
 ['cardio_series_unsupported',x=>draft(x).exercises[2].series.push({...draft(x).exercises[2].series[0]})]
];
for(const [reason,change] of tests){
 const a=clean();change(a);const stored=JSON.stringify(a.registry);
 assert.deepEqual(ok(a),{admissible:false,launchEnabled:false,reason});
 assert.equal(JSON.stringify(a.registry),stored);
}
const a=clean(),before=JSON.stringify(a.registry),p=ok(a);
assert.equal(p.admissible,true);assert.equal(p.launchEnabled,false);
assert.deepEqual(p.plan,['press','plank','bike']);
assert.deepEqual(p.details.press,{sets:2,rest:62,reps:'9'});
assert.deepEqual(p.details.plank,{sets:2,rest:51,holdSeconds:42});
assert.deepEqual(p.details.bike,{sets:1,rest:0,minutes:37/60});
assert.deepEqual(p.manualRules.press,{restBetween:62,restAfter:23,plannedKg:22.5});
assert.equal(JSON.stringify(a.registry),before);
assert.throws(()=>p.details.press.reps='17',TypeError);
assert.equal(recheckManual(p,a).admissible,true);
a.eligible=k=>k!=='bike';
assert.equal(recheckManual(p,a).reason,'unavailable');
a.eligible=()=>true;
draft(a).exercises[0].restAfter=24;
assert.equal(recheckManual(p,a).reason,'snapshot_changed');
console.log('PASS '+tests.length+' refus + aperçu immuable + réadmission sur état courant');
