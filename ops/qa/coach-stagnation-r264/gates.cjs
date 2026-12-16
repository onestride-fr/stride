'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const h=fs.readFileSync(process.argv[2]||'demo2/index.html','utf8');
const source=h.slice(h.indexOf('function strideCycleSample('),h.indexOf('function strideCycleTargetForRow('));
const fn=vm.runInNewContext(source+'\nstrideCycleRepeatNeedsConsolidation');
const day=86400000,t=40*day,k='shoulder',gym='QA';
const td={action:'reps',slot:1,target:11,kg:20},dose={rest:75,reps:'10–12',sets:3},p={id:'prog',started:day};
const make=(i,step=td)=>({h:{programId:p.id,closureKind:'finished',gym,originalPlan:[k],originalPrescription:{[k]:{...dose,cycleTarget:{...step}}},start:i*day,end:i*day+3600000,feedback:{difficulty:'normal',fatigue:'low'}},logs:[1,2,3].map(setNumber=>({k,gym,setNumber,date:i*day+60000*setNumber,status:'complete',kg:20,reps:10,feel:'easy'}))});
const held={action:'hold'};
const cases=[
 ['two actual missed recommendations',[make(35),make(38)],true],
 ['one missed recommendation',[make(35,held),make(38)],false],
 ['persist after one completed consolidation',[make(32),make(35),make(38,held)],true],
 ['expire old evidence',[make(29),make(32,held),make(35,held),make(38,held)],false],
 ['partial in middle breaks chain',[make(29),{...make(32),interrupted:true},make(35),make(38,held)],false],
 ['older missed step before long absence',[make(19),make(36),make(38,held)],false],
 ['partial last attempt',[make(35),{...make(38),interrupted:true}],false],
 ['late attempt uses different machine',[make(35),{...make(38),h:{...make(38).h,gym:'Other'}}],false],
 ['rep improves', [make(35),make(38)],false,(a)=>a[1].logs[0].reps++],
 ['lower on second set', [make(35),make(38)],false,(a)=>a[1].logs[1].reps--],
 ['not actual prescribed movement',[make(35),make(38)],false,a=>a[0].h.originalPlan=['row']],
 ['no earlier advice receipt', [make(35),make(38)],false,a=>delete a[0].h.originalPrescription[k].cycleTarget],
 ['previous advice is another numbered set', [make(35),make(38)],false,a=>a[0].h.originalPrescription[k].cycleTarget.slot=2],
 ['older program history', [make(35),make(38)],false,a=>a[0].h.programId='x'],
 ['dose changed', [make(35),make(38)],false,a=>a[0].h.originalPrescription[k].rest++],
 ['asymmetrical evidence', [make(35),make(38)],false,a=>a[0].h.originalPrescription[k].reps='10–12 par côté'],
 ['fatigue does not support a stall', [make(35),make(38)],false,a=>a[0].h.feedback.fatigue='high'],
 ['another load', [make(35),make(38)],false,a=>a[0].logs.forEach(z=>z.kg=22)],
];
for(const [name,attempts,expected,edit] of cases){
 edit?.(attempts);const prior=JSON.stringify(attempts);
 assert.equal(fn(td,attempts,k,dose,p,t,gym),expected,name);
 assert.equal(JSON.stringify(attempts),prior,name);
}
assert.equal(fn({...td,action:'load'},[make(35),make(38)],k,dose,p,t,gym),false);
console.log(`${cases.length+1} evidence/continuity cases, snapshot untouched (fixtures).`);
