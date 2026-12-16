'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const html=fs.readFileSync(path.resolve(process.argv[2]||path.join(__dirname,'../../..'),'index.html'),'utf8');
const source=html.slice(html.indexOf('function strideCycleSessionStrategy('),html.indexOf('function strideCycleTargetText('));
const earned=new Set();
const fixed=html.match(/const strideCycleAdditionalFixedStations=new Set\(\[[^\]]+\]\);/)?.[0];
assert(fixed,'Use the same fixed-station shortlist as the application');
let attempts=[];
const {apply,offerOrder}=vm.runInNewContext(fixed+'\n'+source+'\n({apply:strideApplyCycleStrategy,offerOrder:strideCycleOfferOrder})',{
 gymName:()=>'Fictive',strideCycleEarnedTarget:k=>earned.has(k),
 strideRecentAttemptDays:()=>attempts,strideCycleSample:attempt=>attempt.rows
});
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
// The new offer-order feature must not reorder the workout or elevate a forecast.
const anchors=[{k:'row',action:'reps'},{k:'highrow',action:'reps'}];
const snapshot=JSON.stringify(anchors);
assert.deepEqual(Array.from(offerOrder(anchors,()=>false),x=>x.k),['row','highrow']);
assert.deepEqual(Array.from(offerOrder(anchors,()=>true),x=>x.k),['highrow','row']);
assert.equal(JSON.stringify(anchors),snapshot);
const fixedLead=[{k:'highrow',action:'reps'},{k:'pec',action:'reps'}];
assert.deepEqual(Array.from(offerOrder(fixedLead,()=>true),x=>x.k),['highrow','pec']);
const loadLead=[{k:'row',action:'load'},{k:'highrow',action:'reps'}];
assert.deepEqual(Array.from(offerOrder(loadLead,()=>true),x=>x.k),['row','highrow']);
const target={action:'reps',slot:1,target:10,kg:20};
const evidence=()=>({h:{originalPrescription:{row:{cycleTarget:{...target}}}},rows:[{kg:20,reps:9}]});
for(const [history,winner] of [[[], 'row'],[[evidence()], 'row'],[[evidence(),evidence()], 'highrow']]){
 attempts=history;
 const plan=['row','highrow'], doses={row:{sets:3,rest:90,cycleTarget:{...target}},highrow:{sets:3,rest:90,cycleTarget:{...target}}};
 apply(plan,doses,{},'build',1);
 assert.deepEqual(plan,['row','highrow']);
 assert.equal(doses[winner].cycleTarget.action,'reps');
 assert.equal(doses[winner==='row'?'highrow':'row'].cycleTarget.action,'hold');
 assert.equal(doses.row.sets,3);
 assert.equal(doses.highrow.rest,90);
}
console.log('Seven existing phase and recovery scenarios plus seven offer-order scenarios passed; plan and doses unchanged.');
