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
const memoryStart=html.indexOf('function strideIsMemorySet('),memoryEnd=html.indexOf('function stridePrefillLastSet(',memoryStart);
const coachStart=html.indexOf('const strideCoachRevision='),coachEnd=html.indexOf('function strideCoachRestFor(',coachStart);
assert(memoryStart>=0&&memoryEnd>memoryStart&&coachStart>=0&&coachEnd>coachStart,'missing native Coach memory/edition source');
const memory=html.slice(memoryStart,memoryEnd);
const healthSource=require('./coach-history-source.cjs')(html);
// Reuse the actual contiguous memory pipeline: new callers and lexical
// dependencies must be evaluated with their production implementations.
vm.runInContext(html.slice(coachStart,coachEnd)+'\n'+memory+'\n'+healthSource+'\n'+
 ['strideRestReference','strideProgressionDecision','strideVolumeEvidence'].map(fn).join('\n'),ctx);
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

// A native cross-gym resumption must use the new prefill path, not a shim.
const venueA='Salle A',venueB='Salle B',press='press';
const log=(venue,kg,setNumber)=>({k:press,gym:venue,kg,setNumber,reps:10,date:time,status:'complete',feel:'normal'});
const origin=log(venueA,17,1),local=log(venueB,11,2);
const active={gym:venueB,coachRevision:'0.3.96',s:1,logs:[origin],
 prescription:{[press]:other},resumeEvents:[{fromGym:venueA,toGym:venueB}]};
ctx.a=active;ctx.k=press;
const prefill=()=>vm.runInContext('stridePrefillWorkSet(a,k)?.kg??null',ctx);
d.history=[];const before=JSON.stringify(active);
assert.equal(prefill(),null,'foreign active load is not reused');
d.history=[{gym:venueB,end:time,originalPrescription:{[press]:other},logs:[local]}];
const ledger=JSON.stringify(d.history);
assert.equal(prefill(),11,'same station and destination slot is recalled');
assert.equal(JSON.stringify(d.history),ledger);
assert.equal(JSON.stringify(active),before);
d.history=[];ctx.a={...active,resumeEvents:[]};
assert.equal(prefill(),17,'same-workout fallback is unchanged without verified cross-gym event');
console.log('Coach séries : 3 contrôles mémoire lors de la reprise et conservation du Journal.');
