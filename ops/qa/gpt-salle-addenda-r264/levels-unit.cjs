'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {needsTechnique,initialGymDose,unilateralLearningKey}=require('../stride-coach-resistance-experience.js');
for(const key of ['dbrow','cableone','stepup'])test(key+' preserves the per-side unit and explicit preference',()=>{
 const input={key,base:{desired:3,reps:'8–10 par côté',rest:90},experience:'returning',technique:'intro',eligible:true};
 assert(unilateralLearningKey(key));
 assert.deepEqual(initialGymDose(input),{desired:2,reps:'8–10 par côté',restIfRoom:120});
 assert.equal(initialGymDose({...input,seriesPreference:'three'}).desired,3);
 assert.equal(initialGymDose({...input,seriesPreference:'two'}).desired,2);
 assert.equal(initialGymDose({...input,technique:'unknown'}),null);
 assert.equal(initialGymDose({...input,base:{...input.base,reps:'8–10'}}),null);
});
const sample=()=>({declaration:'new',station:'Salle témoin',perSide:true,attempts:[1,2].map(()=>({gym:'Salle témoin',target:{reps:'8–10 par côté',sets:2},
 difficulty:'normal',logs:[1,2].map(setNumber=>({gym:'Salle témoin',status:'complete',setNumber,reps:9,kg:10,feel:'normal'}))}))});
test('two side-coded efforts differ from mixed and duplicate records',()=>{
 assert.equal(needsTechnique(sample()),false);
 for(const mutate of [s=>{s.attempts[1].target.reps='8–10';},s=>{s.attempts[1].logs[1].setNumber=1;},s=>{s.attempts[1].logs[1].gym='Autre';},s=>{s.attempts[0].logs[0].feel='hard';}]){
  const s=sample();mutate(s);const v=JSON.stringify(s);assert(needsTechnique(s));assert.equal(JSON.stringify(s),v);
 }
});
