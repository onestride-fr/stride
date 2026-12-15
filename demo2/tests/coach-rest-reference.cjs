'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=process.argv[2]||path.resolve(__dirname,'..'),s=fs.readFileSync(path.resolve(root,'index.html'),'utf8'),mod=require(path.resolve(root,'stride-coach-safety.js'));
const fn=n=>s.match(new RegExp('function '+n+'\\([^\\n]*?\\)\\{[\\s\\S]*?\\n\\}'))[0];
const time=Date.UTC(2026,11,14,20),day=86400000,where='Gym';
let ledger=[];
const context={strideCoachHealth:mod.inspect,strideCoachRevision:s.match(/const strideCoachRevision='([^']+)'/)[1],strideJunior:()=>false,recordedSessions:()=>ledger,localDay:at=>new Date(at).toISOString().slice(0,10)};
vm.createContext(context);
const source=require('./coach-history-source.cjs')(s)+'\n'+['strideHasModernCoachRules','strideIsMemorySet','strideRestReference','strideCoachRestAfterSet'].map(fn).join('\n');
vm.runInContext(source,context);
const prev=(days,patch={},row={})=>({gym:where,end:time-days*day,feedback:{difficulty:'normal'},logs:[{k:'press',gym:where,setNumber:1,kg:20,reps:10,feel:'normal',status:'complete',...row}],...patch});
const tests=[
 [[],90],[[prev(3)],90],[[prev(7),prev(3)],105],[[prev(3.1),prev(3)],90],
 [[prev(7),prev(3,{gym:'Autre'})],90],[[prev(7),prev(3,{}, {gym:'Autre'})],90],
 [[prev(7),prev(3,{}, {kg:19})],90],[[prev(7),prev(3,{}, {setNumber:2})],90],
 [[prev(7),prev(3,{partial:true})],90],[[prev(33),prev(3)],90],
 [[prev(7),prev(3,{skipEvents:[{k:'row',reason:'replacement',note:'Mon épaule me fait mal'}]})],90]
];
for(const [session,n] of tests){
 ledger=session;
 context.a={coachRevision:'0.3.22',gym:where};
 context.z={k:'press',gym:where,setNumber:1,kg:60,reps:10,feel:'normal',status:'complete',date:time};
 const old=JSON.stringify(session);
 assert.equal(vm.runInContext('strideCoachRestAfterSet(a,"press",{rest:90},z)',context),n);
 assert.equal(JSON.stringify(session),old);
}
ledger=[prev(7),prev(3)];
context.z.feel='hard';
assert.equal(vm.runInContext('strideCoachRestAfterSet(a,"press",{rest:90},z)',context),110);
assert.equal(vm.runInContext('strideCoachRestAfterSet(a,"press",{rest:115},z)',context),120);
console.log('Coach repos : 13 cas avec historique comparable, effort difficile et plafond.');
