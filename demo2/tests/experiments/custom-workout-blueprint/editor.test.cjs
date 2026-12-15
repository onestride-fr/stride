'use strict';
const assert=require('node:assert/strict'),test=require('node:test');
const {findExercises,revise,estimate,ready}=require('./editor.cjs');
const catalog={press:{mode:'reps',title:'Développé assis',muscle:'Pectoraux',equipment:['machine']},plank:{mode:'timed',title:'Gainage',muscle:'Tronc',equipment:['poids du corps']},curl:{mode:'reps',title:'Curl',muscle:'Bras',equipment:['haltères']}};
const status=(k,v)=>k==='plank'?'body':v==='home'?'absent':k==='press'?'confirmed':'assumed';
const newDraft=()=>({version:1,title:'Séance fictive',venueId:'gym',exercises:[]});
let i=0;const action=(d,k)=>revise(d,k,catalog,status,()=>''+(++i));
test('recherche accent-insensible, lieu, famille et matériel sans inventer la disponibilité',()=>{
 assert.deepEqual(findExercises(catalog,status,{venueId:'gym',text:'developpe',muscle:'Pectoraux',equipment:'machine'}).map(x=>[x.key,x.status]),[['press','confirmed']]);
 assert.deepEqual(findExercises(catalog,status,{venueId:'home'}).map(x=>x.key),['plank']);
 assert.equal(findExercises(catalog,status,{venueId:'gym',equipment:'haltères'})[0].status,'assumed');
});
test('changer de lieu conserve un mouvement incompatible jusqu’à décision explicite',()=>{
 const d=action(newDraft(),{action:'add',key:'press'}),next=action(d,{action:'venue',venueId:'home'});
 assert.deepEqual(next.exercises,d.exercises);assert.equal(d.venueId,'gym');
 assert.throws(()=>ready(next,catalog,status),/Exercice/);
});
test('duplicata, dose et repos distincts, ordre et suppression non ambiguë',()=>{
 const a=action(newDraft(),{action:'add',key:'press'}), id=a.exercises[0].occurrence;
 const b=action(a,{action:'addSeries',occurrence:id});
 const c=action(b,{action:'series',occurrence:id,series:1,field:'kg',value:22.5});
 const dup=action(c,{action:'duplicate',occurrence:id}),other=dup.exercises[1].occurrence;
 assert.notEqual(id,other);
 const moved=action(dup,{action:'move',occurrence:other,direction:-1});
 const edited=action(moved,{action:'series',occurrence:other,series:1,field:'reps',value:6});
 assert.equal(edited.exercises[0].series[1].reps,6);assert.equal(edited.exercises[1].series[1].reps,10);
 assert.equal(ready(edited,catalog,status).reason,'per_set_dose_required');
 assert.notEqual(edited.exercises[0].occurrence,edited.exercises[1].occurrence);
 const removed=action(edited,{action:'remove',occurrence:other});assert.equal(removed.exercises.length,1);assert.equal(dup.exercises.length,2);
});
test('temps actif et repos distinct pour une série chronométrée',()=>{
 const a=action(newDraft(),{action:'add',key:'plank'}),id=a.exercises[0].occurrence;
 const b=action(a,{action:'addSeries',occurrence:id});
 const c=action(b,{action:'series',occurrence:id,series:1,field:'seconds',value:45});
 const d=action(c,{action:'add',key:'press'});assert.equal(estimate(d),30+60+45+60+30);
 assert.throws(()=>action(d,{action:'series',occurrence:id,series:0,field:'seconds',value:0}),/Valeur/);
 assert.equal(ready(d,catalog,status).launchable,false);
});
