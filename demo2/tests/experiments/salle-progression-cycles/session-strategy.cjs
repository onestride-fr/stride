'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const html=fs.readFileSync(path.resolve(process.argv[2]||path.join(__dirname,'../../..'),'index.html'),'utf8');
const source=html.slice(html.indexOf('function strideCycleSessionStrategy('),html.indexOf('function strideCycleTargetText('));
const earned=new Set();
const apply=vm.runInNewContext(source+'\nstrideApplyCycleStrategy',{gymName:()=>'Fictive',strideCycleEarnedTarget:k=>earned.has(k)});
for(const [phase,secondEarned,secondAction,expected] of [
 ['base',true,'reps',[]],['build',true,'reps',['row']],['progress',false,'load',['row']],
 ['progress',true,'reps',['row','press']],['review',true,'load',[]],['progress',true,'ease',[]]
]){
 earned.clear();
 if(secondEarned)earned.add('press');
 const details={row:{sets:3,rest:90,cycleTarget:{action:'reps'}},press:{sets:3,rest:90,cycleTarget:{action:secondAction}}};
 apply(Object.keys(details),details,{},phase,1);
 assert.deepEqual(Object.keys(details).filter(k=>['reps','load'].includes(details[k].cycleTarget.action)),expected);
 if(secondAction==='ease')assert.equal(details.row.cycleTarget.reason,'cycle_recovery');
 assert.equal(details.row.sets,3);
 assert.equal(details.press.rest,90);
}
earned.clear();
earned.add('row');
const details={row:{cycleTarget:{action:'reps'}},press:{cycleTarget:{action:'load'}},lat:{cycleTarget:{action:'reps'}}};
apply(Object.keys(details),details,{},'progress',1);
assert.equal(details.row.cycleTarget.action,'reps');
assert.equal(details.press.cycleTarget.action,'load');
assert.equal(details.lat.cycleTarget.action,'hold');
console.log('Seven phase and recovery scenarios passed, including both earned-anchor orders and the two-anchor limit.');
