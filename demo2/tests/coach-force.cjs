'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const site=process.argv[2],read=name=>fs.readFileSync(path.join(site,name),'utf8');
const sandbox={};
vm.runInNewContext(read('stride-coach-force.js'),sandbox,{timeout:1000});
const engine=sandbox.forcePilot;
assert.equal(typeof engine?.decideFromHistory,'function');
assert.equal(sandbox.__strideForcePilot,true);
const t=Date.UTC(2026,1,16),day=86400000;
let total=0;
for(const weeks of [4,5,6,8,12]){
 const plan={pilot:true,level:'advanced',age:42,focus:'strength',frequency:4,slot:'upperA',weeks,week:weeks-1,safeContext:true,stationConfirmed:true,sets:3,programId:'cycle',venue:'gym',station:'press',start:t-50*day,now:t,techniqueAvailable:true};
 const h=days=>({sessionKind:days===5?'upperA':'upperB',end:t-days*day,gym:'gym',programId:'cycle',originalPrescription:{press:{sets:3,reps:'6–8'}},feedback:{difficulty:'normal',fatigue:'normal'},logs:[1,2,3].map(setNumber=>({k:'press',kg:40,feel:'normal',status:'complete',setNumber,gym:'gym',reps:8}))});
 const input={stationKey:'press',history:[h(5),h(2)],plan,dayKey:ts=>new Date(ts).toISOString().slice(0,10),healthSignal:()=>false};
 const before=JSON.stringify(input.history);
 const out=engine.decideFromHistory(input);
 assert.equal(out?.phase,'entry');
 assert.equal(out?.role,'force');
 assert.equal(out?.reps,'5–7');
 assert.equal(out?.mayAutoChangeLoad,false);
 assert.equal(JSON.stringify(input.history),before);
 total+=5;
 for(const different of [{level:'regular'},{age:16},{slot:'upperB'},{focus:'muscle'},{stationConfirmed:false},{safeContext:false},{weeks:2}]){
  assert.equal(engine.decideFromHistory({...input,plan:{...plan,...different}}),null);
  total++;
 }
 const cross=h(1);cross.resumeEvents=[{fromGym:'other',toGym:'gym'}];
 assert.equal(engine.decideFromHistory({...input,history:[...input.history,cross]}),null);
 total++;
}
assert.match(read('index.html'),/src="\.\/stride-coach-force\.js\?v=1"/);
assert.match(read('sw.js'),/['"]\.\/stride-coach-force\.js\?v=1['"]/);
console.log('Coach Force Salle : '+total+' assertions directes, branchement et cache vérifiés.');
const orderCode=read('index.html').split('function stridePrioritizeStrengthBlock(')[1]?.split('function strideRouteOrdered(')[0];
assert(orderCode);
const order=vm.runInNewContext('(function stridePrioritizeStrengthBlock('+orderCode+')',{});
const area=x=>({press:'pectoraux',pec:'pectoraux',row:'dos',lat:'dos',curl:'biceps'})[x]||'autres';
const block=x=>x==='biceps'?'bras':x;
const plan=['warm','press','pec','row','clock','lat','curl'];
const positions=[1,2,3,5,6];
const data={kind:'upperA',details:{lat:{strideForceRole:'force',sets:3,reps:'5–7',rest:120}}};
const before=JSON.stringify(data);
const compare=(s,list,ix,g,expected)=>assert.deepEqual(Array.from(order(s,list,ix,area,block,g)),expected);
compare(data,plan,positions,false,['warm','lat','row','press','clock','pec','curl']);
compare({...data,details:{row:{strideForceRole:'force'}}},plan,positions,false,['warm','row','lat','press','clock','pec','curl']);
compare({...data,details:{press:{strideForceRole:'force'}}},plan,positions,false,plan);
for(const s of [{...data,kind:'upperB'},{...data,supplemental:true},{...data,homeEmphasis:'upper'},{...data,details:{}},{...data,details:{lat:{strideForceRole:'technique'}}},{...data,details:{lat:{strideForceRole:'force'},row:{strideForceRole:'force'}}}])compare(s,plan,positions,false,plan);
compare(data,plan,positions,'preserve',plan);
compare(data,plan,[1,2,3,6],false,plan);
compare(data,[...plan,'press'],positions,false,[...plan,'press']);
assert.equal(JSON.stringify(data),before);
assert.deepEqual(plan,['warm','press','pec','row','clock','lat','curl']);
console.log('Repère Force : 14 assertions d’ordre, groupement, cadrage et non-mutation.');
const recallCode=read('index.html').split('function strideForceRecallForSet(')[1]?.split('function stridePrefillWorkSet(')[0];
assert(recallCode);
const recall=vm.runInNewContext('(function strideForceRecallForSet('+recallCode+')',{});
const dose={strideForceRole:'force',reps:'5–7',sets:3};
const row=(setNumber,kg,opts={})=>({k:'row',setNumber,kg,gym:'gym',status:'complete',feel:'normal',...opts});
const sample={originalPrescription:{row:dose},logs:[row(1,30),row(2,27),row(3,24)]};
const activeSet=row(2,27);
const opts={dose,key:'row',gym:'gym',slot:3,current:activeSet,session:sample,validSet:()=>true};
const tests=[
 [opts,24],
 [{...opts,current:row(2,19)},19],
 [{...opts,slot:2,current:row(1,29)},27],
 [{...opts,slot:0},27],
 [{...opts,slot:1,current:null},30],
 [{...opts,session:null,current:null},null],
 [{...opts,session:{...sample,logs:[row(1,30),row(2,27),row(2,24)]}},27],
 [{...opts,session:{...sample,logs:[row(1,30),row(2,27),row(3,24,{gym:'elsewhere'})]}},27],
 [{...opts,session:{...sample,logs:[row(1,30),row(2,27),row(3,24,{status:'partial'})]}},27],
 [{...opts,session:{...sample,logs:[row(1,30),row(2,27),row(3,24,{feel:'pain'})]}},27],
 [{...opts,session:{...sample,skipEvents:[{k:'row',reason:'still_occupied'}]}},27],
 [{...opts,session:{...sample,originalPrescription:{row:{...dose,strideForceRole:'technique'}}}},27],
 [{...opts,session:{...sample,originalPrescription:{row:{...dose,reps:'8–10'}}}},27],
 [{...opts,session:{...sample,originalPrescription:{row:{...dose,sets:2}}}},27],
 [{...opts,validSet:()=>false},27]
];
const pristine=JSON.stringify(sample);
for(const [input,expected] of tests)assert.equal(recall(input)?.kg??null,expected);
assert.equal(JSON.stringify(sample),pristine);
console.log('Repère Force par série : '+(tests.length+1)+' contrôles du rang, de la dose, du poste et de non-mutation.');
