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
