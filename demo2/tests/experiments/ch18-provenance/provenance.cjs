'use strict';
const fs=require('node:fs'),vm=require('node:vm'),a=require('node:assert/strict');
const [root,variant]=process.argv.slice(2), s=fs.readFileSync(root+'/index.html','utf8');
const find=n=>s.match(new RegExp('function '+n+'\\([^\\n]*\\)\\{[\\s\\S]*?\\n\\}'))?.[0];
const day=86400000,now=Date.UTC(2026,0,30,12),venue='Salle QA',p='p';
const d={history:[]},x={d,now,p,venue,gymName:()=>venue,strideDosePerSide:z=>String(z?.reps).endsWith('par côté'),
 recordedSessions:()=>d.history,strideComparableProgramSample:x=>!x.once&&!x.supplemental&&!x.isSharedWorkout&&!x.partial,
 localDay:x=>new Date(x).toISOString().slice(0,10)};
vm.createContext(x);
vm.runInContext([find('strideHistoryPrescribedWork'),find('performanceHistory')].filter(Boolean).join('\n'),x);
function record(k,days){return {end:now-days*day,gym:venue,programId:p,originalPlan:[k],originalPrescription:{[k]:{sets:2,reps:'8–12'}},feedback:{difficulty:'normal'},logs:[1,2].map(setNumber=>({k,reps:9,kg:18,status:'complete',setNumber}))};}
const cases={
 clean:[h=>{},1,1],
 bonus:[h=>{h.originalPlan=['leg'];},1,0],
 substitute:[h=>{h.skipEvents=[{k:'leg',replacement:'curl',reason:'replacement'}];},1,0],
 unknownOriginal:[h=>{delete h.originalPlan;},1,0],
 partial:[h=>{h.partial=true;},0,0],
 oneOff:[h=>{h.once={id:'autonome'};},0,0],
 otherVenue:[h=>{h.gym='Autre lieu';},0,0],
 unknownVenue:[h=>{delete h.gym;},0,0],
 wrongLoadType:[h=>{h.logs.forEach(z=>z.loadKind='assistance');},1,0],
 missingClosure:[h=>{h.logs.forEach(z=>delete z.status);},1,0]
};
for(const [name,[adjust,stock,candidate]] of Object.entries(cases)){
 d.history=[record('curl',3)];adjust(d.history[0]);const before=JSON.stringify(d.history);
 const n=vm.runInContext("performanceHistory('curl',now,venue,{programId:p}).length",x);
 a.equal(n,variant==='stock'?stock:candidate,name);a.equal(JSON.stringify(d.history),before);
 console.log(name,n);
}
for (const marked of [false,true]){
 d.history=[record('assistpull',3)];if(marked)d.history[0].logs.forEach(z=>z.loadKind='assistance');
 a.equal(vm.runInContext("performanceHistory('assistpull',now,venue,{programId:p}).length",x),marked||variant==='stock'?1:0);
}
