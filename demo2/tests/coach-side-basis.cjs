'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=process.argv[2]||path.resolve(__dirname,'..');
const html=fs.readFileSync(path.resolve(root,'index.html'),'utf8');
const fn=n=>{const code=html.match(new RegExp('function '+n+'\\([^\\n]*?\\)\\{[\\s\\S]*?\\n\\}'))?.[0];assert(code,n);return code};
const gym='Gym',time=Date.UTC(2026,11,15,12),day=86400000,k='stepup';
const dose={sets:3,reps:'8–10 par côté',rest:90},other={...dose,reps:'8–10'};
const exercise=(days,previous)=>{
 const h={gym,end:time-days*day,feedback:{difficulty:'normal'},logs:[1,2,3].map(setNumber=>({k,gym,setNumber,kg:20,reps:10,feel:'easy',status:'complete'}))};
 if(previous)h.originalPrescription={[k]:previous};
 return h;
};
let d={history:[]};
const ctx={d,gymName:()=>gym,isTimed:()=>false,safeAvailable:()=>true,recentPainPatterns:()=>new Set(),movementPatterns:{stepup:'knee'},hardFatigue:()=>false,readinessState:()=>({factor:1}),
 localDay:at=>new Date(at).toISOString().slice(0,10),recordedSessions:()=>d.history,strideCoachHealth:require(path.resolve(root,'stride-coach-safety.js')).inspect,
 strideJunior:()=>false,strideCoachRevision:'0.3.52'};
vm.createContext(ctx);
vm.runInContext(require('./coach-history-source.cjs')(html)+'\n'+['strideIsMemorySet','strideSetMemory','strideStationMemoryVenue','strideIsAssistanceEntry','stridePrefillWorkSet','strideRestReference','strideProgressionDecision','strideVolumeEvidence'].map(fn).join('\n'),ctx);
const check=(old1,old2,current,next,reps,recalled)=>{d.history=[exercise(9,old1),exercise(3,old2)];
 ctx.k=k;ctx.gym=gym;ctx.time=time;ctx.current=current;ctx.a={gym,s:0,prescription:{[k]:current},logs:[]};ctx.z={...d.history[1].logs[0],date:time,kg:25};
 ctx.side=current===dose;
 const before=JSON.stringify(d.history),active=JSON.stringify(ctx.a);
 assert.equal(vm.runInContext('strideProgressionDecision(k,current,time,gym).state',ctx),next);
 assert.equal(vm.runInContext('strideRestReference(a,k,z)?.reps||null',ctx),reps);
 assert.equal(vm.runInContext('stridePrefillWorkSet(a,k)?.reps||null',ctx),recalled);
 assert.equal(vm.runInContext('strideVolumeEvidence(k,time,gym,side)',ctx),next==='load'?3:0);
 assert.equal(JSON.stringify(d.history),before);
 assert.equal(JSON.stringify(ctx.a),active);
};
check(null,null,dose,'reference',null,null);
check(other,other,dose,'reference',null,null);
check(dose,other,dose,'reference',null,10);
check(dose,dose,dose,'load',10,10);
check(dose,dose,other,'reference',null,null);
check(null,other,other,'load',10,10);
console.log('Coach répétitions : 6 dossiers × 4 vérifications (conseil, repos, rappel par série, volume), aucune écriture.');
