'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=process.argv[2]||path.resolve(__dirname,'..'),html=fs.readFileSync(path.resolve(root,'index.html'),'utf8');
const a=html.indexOf('function strideWorkSetRepDefault('),b=html.indexOf('function stridePrefillWorkSet(',a);
const v=html.indexOf('const strideCoachRevision='),w=html.indexOf('function strideCoachRestFor(',v);
assert(a>0&&b>a&&v>0&&w>v);
const core=vm.runInNewContext(html.slice(v,w)+html.slice(a,b)+'\nstrideWorkSetRepDefault');
const cases=[
 ['6–8',12,10,8,12],['6 - 8',9,10,8,9],['8–10 par côté',12,8,10,12],['8–10 par cote',12,8,10,12],
 ['8',12,10,8,12],['8–10',7,8,7],['8–10',10,8,10],['8–10',undefined,8,8],
 ['10–8',12,10,12],['0–8',12,10,12],['7–51',12,10,12],['Technique libre',12,10,12],
 ['6–8',12,10,12,undefined,{once:{id:'local'}}],['6–8',12,10,12,undefined,{isSharedWorkout:true}],
 ['6–8',12,10,12,undefined,{coachRevision:'0.3.65'}],['6–8',12,10,12,undefined,{coachRevision:undefined}],
];
for(const [goal,reps,fallback,want,previous,patch] of cases){
 const active={coachRevision:'0.3.66',prescription:{press:{reps:goal}},...patch},entry=Object.freeze({reps,kg:20});
 const before=JSON.stringify(active),actual=core(active,'press',entry,fallback);
 assert.equal(actual.reps,want,JSON.stringify({goal,reps,patch}));assert.equal(actual.previous,previous);
 assert.equal(JSON.stringify(active),before);assert.equal(entry.kg,20);
}
console.log(cases.length+' contrôles de saisie : cible, mémoire et séances existantes.');
