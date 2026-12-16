'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {initialGymDose}=require('../stride-coach-resistance-experience.js');
const seed=()=>({key:'dbpress',base:{desired:3,reps:'8–12',rest:90},experience:'new',technique:'intro',eligible:true});
test('high coordination has a provisional technique dose, keyed by movement and not fitness',()=>{
 const x=seed(),snapshot=JSON.stringify(x);
 assert.deepEqual(initialGymDose({...x,sportFrequency:5,level:'advanced'}),{desired:2,reps:'8–10',restIfRoom:120,coordination:true});
 assert.deepEqual(initialGymDose(x),initialGymDose({...x,sportFrequency:0,level:'beginner'}));
 assert.equal(JSON.stringify(x),snapshot);
});
test('three series remain possible on a supported station',()=>assert.deepEqual(initialGymDose({...seed(),key:'press'}),{desired:3,reps:'8–10',restIfRoom:90,coordination:false}));
test('do not shorten an existing rest',()=>assert.equal(initialGymDose({...seed(),base:{...seed().base,rest:150}}).restIfRoom,150));
test('never add sets and do not rewrite the prescription once comparable practice is established',()=>{
 assert.equal(initialGymDose({...seed(),base:{...seed().base,desired:1}}).desired,1);
 assert.equal(initialGymDose({...seed(),technique:'familiar'}),null);
});
for(const [label,extra] of Object.entries({
 noEligibility:{eligible:false},unknown:{experience:'unspecified'},familiar:{experience:'familiar'},unknownHistory:{technique:'unknown'},
 cardio:{key:'bike'},unilateral:{key:'dbrow'},isolated:{key:'pec'},badDose:{base:{desired:0,reps:'8–12',rest:90}}
}))test(label,()=>assert.equal(initialGymDose({...seed(),...extra}),null));
