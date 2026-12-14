'use strict';
const assert=require('node:assert/strict');
const {requestPair}=require('./pair-admission.cjs');
const now=Date.UTC(2026,1,16,10),day=86400000;
const plan=['bike','dbpress','dbrow','pal'],gym='room';
const dose={dbpress:{sets:3,reps:'8–12',minutes:9,rest:95},dbrow:{sets:3,reps:'8–10 par côté',minutes:11,rest:95},pal:{sets:2,reps:'10–12',minutes:7,rest:75}};
const active={programId:'cycle',gym,start:now-600000,plan,i:1,s:0,prescription:dose,targetMinutes:40,rest:0,logs:[{k:'bike',durationSeconds:240}]};
const program={id:'cycle',started:now-21*day,focus:'muscle',secondary:[]};
const completed=ago=>({programId:'cycle',gym,end:now-ago*day,feedback:{fatigue:'normal',difficulty:'normal'},originalPrescription:structuredClone(dose),logs:['dbpress','dbrow'].flatMap(k=>[1,2,3].map(setNumber=>({k,gym,setNumber,feel:'normal',kg:k==='dbpress'?20:16,reps:9,status:'complete'})))});
const ctx={now,program,history:[completed(5),completed(2)],dayKey:t=>new Date(t).toISOString().slice(0,10),healthEvidence:h=>!!h.pain,
 station:{confirmed:true,gym,sessionStart:active.start,confirmedAt:now-2000,sameBenchAndDumbbells:true},available:()=>true,optIn:true,level:'advanced',age:40,safety:'clear',energy:'ready',noUpcomingEvent:true,workoutId:'cycle-work'};
const before=JSON.stringify({active,ctx});
const accepted=requestPair(active,ctx);
assert.equal(accepted?.coachPair?.state?.rounds,3);
assert.equal(accepted.coachPair.estimatedSeconds,767);
assert(requestPair(active,{...ctx,history:[{...completed(25),programId:'previous'},...ctx.history]}));
assert.equal(JSON.stringify({active,ctx}),before);
let cases=0;
for(const change of [
 {optIn:false},{age:16},{level:'regular'},{noUpcomingEvent:false},{energy:'tired'},{safety:'pain'},{station:{...ctx.station,sameBenchAndDumbbells:false}},
 {station:{...ctx.station,confirmedAt:now-121000}},{station:{...ctx.station,sessionStart:active.start-1}},{station:{...ctx.station,gym:'other'}},
 {available:k=>k==='dbpress'},{history:[completed(2)]},{history:[completed(5),completed(2),completed(5)]},
 {history:[completed(5),completed(2),{...completed(1),partial:true}]},
 {history:[completed(5),{...completed(2),resumeEvents:[{fromGym:'other',toGym:gym}]}]},
 {history:[completed(5),{...completed(2),gym:'other'}]},
 {history:[completed(5),{...completed(2),pain:true}]},
 {history:[completed(5),{...completed(2),skips:['dbrow']}]},
 {history:[completed(5),{...completed(2),feedback:{fatigue:'high',difficulty:'normal'}}]},
 {program:{...program,secondary:['strength']}},{program:{...program,started:now-day}},
 {program:{...program,focus:'strength'}},{program:{...program,trial:true}}
]){assert.equal(requestPair(active,{...ctx,...change}),null,JSON.stringify(change));cases++;}
for(const change of [{targetMinutes:29},{s:1},{rest:now},{pausedMs:now},{plan:[...plan,'unknown']},{gym:'other'}]){
 assert.equal(requestPair({...active,...change},ctx),null,JSON.stringify(change));cases++;
}
console.log('Admission du bloc : deux historiques admissibles vérifiés et '+cases+' refus sur historique, consentement, matériel, effort et budget restant.');
