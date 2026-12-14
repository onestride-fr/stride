'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const h=fs.readFileSync(path.resolve(process.argv[2]||path.resolve(__dirname,'..'),'index.html'),'utf8');
const read=name=>h.match(new RegExp('function '+name+'\\([\\s\\S]*?\\n\\}'))[0];
const p={id:'cycle',completed:0,frequency:5,focus:'muscle',sessions:[]};
const d={program:p,coachScreen:'none',history:[]};
const env={d,strideRecommendFullPaired:()=>false,strideRecommendBalancedFive:x=>x.frequency===5,coachScreenAllows:x=>x==='none'};
const [untouched,choice,preview]=vm.runInNewContext(['strideUntouchedProgram','strideRuntimeGymStrategy','strideAutoGymProgramPreview'].map(read).join('\n')+'\n;[strideUntouchedProgram,strideRuntimeGymStrategy,strideAutoGymProgramPreview]',env);
assert(untouched(p));assert.equal(choice(p),'balanced-five');assert.equal(choice({...p}),'');
const original=JSON.stringify(d);
assert.equal(preview(p,3).completed,3);
assert.equal(preview(p,3).strideWeekStrategy,'balanced-five');
assert.equal(JSON.stringify(d),original);
for(const v of [{completed:1},{closed:true},{trial:true},{onceKind:'lowerA'},{sessions:[{start:1}]},{partialSessions:[{start:1}]}]){
 const old={...p};Object.assign(p,v);assert(!untouched(p));assert.equal(choice(p),'');Object.keys(v).forEach(k=>delete p[k]);Object.assign(p,old);
}
d.active={id:1};assert.equal(choice(p),'');delete d.active;
d.painExcluded=['press'];assert.equal(choice(p),'');delete d.painExcluded;
d.history=[{programId:p.id,start:1,partial:true,logs:[]}];assert.equal(choice(p),'');
d.history[0].isSharedWorkout=true;assert.equal(choice(p),'balanced-five');
p.stridePendingLayout={at:5,value:'anchors'};assert.equal(choice(p),'');delete p.stridePendingLayout;
assert.match(h,/if\(\['balanced-five','full-paired'\]\.includes\(strategyAtLaunch\)\)base.strideWeekStrategy=strategyAtLaunch/);
console.log('Coach Salle : stratégie automatique avant premier départ, pas de réécriture après un premier essai.');
