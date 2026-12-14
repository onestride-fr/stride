'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=process.argv[2]||path.resolve(__dirname,'..');
const html=fs.readFileSync(path.resolve(root,'index.html'),'utf8');
const a=html.indexOf('function strideVolumeEvidence('), b=html.indexOf('function plannedSets(',a);
assert(a>0&&b>a);
let ledger=[];
const now=Date.UTC(2026,11,13),day=86400000;
const health=require('./coach-history-source.cjs')(html),{inspect}=require(path.resolve(root,'stride-coach-safety.js'));
const core=vm.runInNewContext(health+html.slice(a,b)+'\nstrideVolumeEvidence',{strideCoachHealth:inspect,gymName:()=>'Gym',localDay:t=>new Date(t).toISOString().slice(0,10),recordedSessions:()=>ledger});
const record=(days,opt={})=>({gym:opt.gym||'Gym',end:now-days*day,partial:!!opt.partial,shortened:!!opt.short,once:opt.once,feedback:{difficulty:'normal',fatigue:opt.fatigue||'normal'},logs:Array.from({length:opt.sets||3},(_,j)=>({k:'press',reps:opt.reps??11,kg:opt.kg??25,feel:opt.feel||'easy',setNumber:j+1,status:opt.status||'complete'}))});
for(const [a,b,n] of [
 [record(9),record(3),3],[record(9,{sets:4}),record(3,{sets:4}),4],[record(9),record(3,{partial:true}),0],
 [record(9),record(3,{status:'partial'}),0],[record(9),record(3,{gym:'Autre'}),0],[record(9),record(3,{kg:40}),0],
 [record(9),record(3,{reps:7}),0],[record(9,{reps:12}),record(3,{reps:9}),0],
 [record(30),record(3),0],[record(9),record(3,{once:{}}),0],[record(9),record(3,{fatigue:'high'}),0],
 [record(3),record(3),0]
]){
 ledger=[a,b];const before=JSON.stringify(ledger);assert.equal(core('press',now),n);assert.equal(JSON.stringify(ledger),before);
}
console.log('Coach volume : 12 cas de comparaison vérifiés.');
