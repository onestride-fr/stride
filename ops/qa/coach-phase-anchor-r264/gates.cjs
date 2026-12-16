'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const h=fs.readFileSync(process.argv[2]||'demo2/index.html','utf8');
const source=h.slice(h.indexOf('function strideCycleWorkTarget('),h.indexOf('function strideCycleTargetForRow('));
const fn=vm.runInNewContext(source+'\nstrideCycleWorkTarget');
const day=86400000,t=40*day,k='press',gym='QA';
const dose={rest:75,reps:'8–12',sets:3},p={id:'prog',started:day};
const make=i=>({h:{programId:p.id,closureKind:'finished',gym,originalPlan:[k],originalPrescription:{[k]:{...dose}},start:i*day,end:i*day+3600000,feedback:{difficulty:'normal',fatigue:'low'}},logs:[1,2,3].map(setNumber=>({k,gym,setNumber,date:i*day+60000*setNumber,status:'complete',kg:20,reps:9,feel:'easy'}))});
const edits=[
 ['genuine matched plan',null,'reps'],
 ['missing originalPlan',a=>delete a[1].h.originalPlan],
 ['not initial plan',a=>a[1].h.originalPlan=['row']],
 ['added movement at rest',a=>a[1].h.strideRestInserted=[k]],
 ['added unrelated movement',a=>a[1].h.strideRestInserted=['row'],'reps'],
 ['legacy string plan',a=>a[1].h.originalPlan=k],
 ['ambiguous duplicated exercise',a=>a[1].h.originalPlan=[k,k]],
 ['malformed rest-add metadata',a=>a[1].h.strideRestInserted=k],
 ['different session gym',a=>a[1].h.gym='Other'],
 ['different equipment log venue',a=>a[1].logs[0].gym='Other'],
 ['late after threshold',a=>a[1].h.end=t-15*day],
 ['missing work series',a=>a[1].logs.pop()],
 ['another programme',a=>a[1].h.programId='x'],
 ['not finished',a=>a[1].h.closureKind='stopped'],
 ['unmatched rest',a=>a[1].h.originalPrescription[k].rest++],
];
for(const [name,edit,expected='hold'] of edits){
 const attempts=[make(35),make(38)];edit?.(attempts);
 const prior=JSON.stringify(attempts);
 assert.equal(fn({attempts,key:k,dose,gym,program:p,now:t,phase:'build',decision:{state:'reps',target:10}}).action,expected,name);
 assert.equal(JSON.stringify(attempts),prior,name);
}
for(const [phase,e] of [['base','hold'],['build','reps'],['progress','reps'],['review','hold']])
  assert.equal(fn({attempts:[make(35),make(38)],key:k,dose,gym,program:p,now:t,phase,decision:{state:'reps',target:10}}).action,e);
const extra=make(39);delete extra.h.programId;delete extra.h.originalPlan;
const args={key:k,dose,gym,program:p,now:t,phase:'build',decision:{state:'reps',target:10}};
assert.equal(fn({...args,attempts:[make(35),make(38)],extras:[extra]}).action,'reps');
assert.equal(fn({...args,attempts:[make(38)],extras:[extra]}).action,'hold');
console.log(`${edits.length+6} evidence, phase and supplementation checks (fixtures, not native).`);
