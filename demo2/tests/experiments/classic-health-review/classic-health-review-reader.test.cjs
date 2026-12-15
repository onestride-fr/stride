'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const html=fs.readFileSync(process.argv[2],'utf8');
const functionSource=name=>{
 const start=html.indexOf('function '+name+'(');assert(start>=0,name);
 const end=html.indexOf('\n}',start);assert(end>=0,name);
 return html.slice(start,end+2);
};
const c={strideCoachHealth:text=>({blocked:text==='native-health-fixture'})};
vm.runInNewContext(functionSource('strideHasDurableReview')+'\n'+functionSource('strideInterruptedForHealth'),c);
const valid={reason:'restriction',healthReview:'health_review_required_v1',date:1700000000000};
for(const z of [null,undefined,[],{},1,{reason:'fatigue'},{reason:'restriction'}, {...valid,date:null},{...valid,date:0},{...valid,date:'1700000000000'},{...valid,reason:'fatigue'},{...valid,healthReview:'wrong'}]){
 const a={skipEvents:[z]};
 assert.equal(c.strideHasDurableReview(a),false);
 assert.equal(c.strideInterruptedForHealth(a),false);
 assert.equal(c.strideInterruptedForHealth({skipEvents:[z,{reason:'pain'}]}),true);
 assert.equal(c.strideInterruptedForHealth({skipEvents:[z,{reason:'abandon',note:'native-health-fixture'}]}),true);
}
assert.equal(c.strideInterruptedForHealth(null),false);
assert.equal(c.strideInterruptedForHealth({skipEvents:{not:'array'}}),false);
assert.equal(c.strideInterruptedForHealth({skipEvents:[valid]}),true);
assert.equal(c.strideHasDurableReview({skipEvents:[null,valid]}),true);
console.log('PASS: marked hold, malformed/ordinary ignored safely, existing native pain and blocked note intact');
