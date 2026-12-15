'use strict';
const assert=require('node:assert/strict');
const {test}=require('node:test');
const {entry,pairTiming}=require('./session-adapter.cjs');
const {proposePair}=require('./pair-plan.cjs');
const {requestPair}=require('./pair-admission.cjs');
const now=Date.UTC(2026,1,16,10),day=86400000;
function scenario(rounds,rest=95){
 const gym='Salle fictive',plan=['bike','dbpress','dbrow','pal'];
 const details={bike:{minutes:5},dbpress:{sets:rounds,reps:'8–12',minutes:rounds===2?6:9,rest},
   dbrow:{sets:rounds,reps:'8–10 par côté',minutes:rounds===2?7:11,rest},
   pal:{sets:2,reps:'10–12',minutes:7,rest:75}};
 const spec={valid:true,plan,details};
 const program={id:'cycle',completed:4,started:now-21*day,focus:'muscle',secondary:[]};
 const history=[5,2].map(ago=>({programId:'cycle',gym,end:now-ago*day,feedback:{fatigue:'normal',difficulty:'normal'},originalPrescription:structuredClone(details),
   logs:['dbpress','dbrow'].flatMap(k=>Array.from({length:rounds},(_,i)=>({k,gym,setNumber:i+1,feel:'normal',kg:k==='dbpress'?20:16,reps:9,status:'complete'})))}));
 const ctx={now,program,history,dayKey:t=>new Date(t).toISOString().slice(0,10),healthEvidence:h=>!!h.pain,
   stationListed:()=>true,available:()=>true,level:'advanced',age:40,safety:'clear',energy:'ready',noUpcomingEvent:true,workoutId:'cycle-work',
   gym,minutes:40,place:'gym',sessionOpen:false};
 const active={programId:'cycle',sessionNumber:5,gym,start:now-6*60000,plan,i:1,s:0,prescription:details,targetMinutes:40,rest:0,logs:[{k:'bike',durationSeconds:240}]};
 const station=(a)=>({confirmed:true,gym:a.gym,sessionStart:a.start,confirmedAt:now,sameBenchAndDumbbells:true});
 return {spec,ctx,active,station};
}
for(const [rounds,estimated] of [[2,548],[3,777]])test('computed consent and exact budget boundary, '+rounds+' rounds',()=>{
 const {spec,ctx,active,station}=scenario(rounds);
 const before=JSON.stringify({spec,ctx,active});
 const p=proposePair(spec,ctx);
 assert.equal(p?.blockSeconds,estimated);
 assert.equal(p?.restSeconds,95);assert.equal(p?.transitionSeconds,30);
 assert.equal(p?.savedSeconds,p.classicSeconds-estimated);
 assert.equal(requestPair(active,{...ctx,station:station(active)}),null);
 assert.equal(requestPair(active,{...ctx,station:{...station(active),sameBenchAndDumbbells:false},optIn:true}),null);
 const exact={...active,start:now-(40*60-7*60-estimated)*1000};
 const accepted=requestPair(exact,{...ctx,station:station(exact),optIn:true});
 assert.equal(accepted?.coachPair?.state?.rounds,rounds);
 assert.equal(accepted?.coachPair?.state?.restSeconds,95);
 assert.deepEqual(accepted?.prescription,active.prescription);
 assert.deepEqual(accepted?.plan,active.plan);
 assert.deepEqual(accepted?.logs,active.logs);
 const late={...exact,start:exact.start-1000};
 assert.equal(requestPair(late,{...ctx,station:station(late),optIn:true}),null);
 const paused={...late,pausedMs:1000};
 assert(requestPair(paused,{...ctx,station:station(paused),optIn:true}));
 assert.equal(JSON.stringify({spec,ctx,active}),before);
});
test('refuse weak time signal, insufficient or unsafe rest, and old venue',()=>{
 const {spec,ctx,active,station}=scenario(2);
 const shortSavings=structuredClone(active);shortSavings.prescription.dbrow.minutes=4;
 assert.equal(pairTiming(shortSavings,entry(shortSavings),1000),null);
 const longRest=structuredClone(active);longRest.prescription.dbpress.rest=121;
 assert.equal(pairTiming(longRest,entry(longRest),1000),null);
 const falseStock={...ctx,available:k=>k!=='dbrow'};
 assert.equal(requestPair(active,{...falseStock,station:station(active),optIn:true}),null);
 assert.equal(requestPair(active,{...ctx,station:{...station(active),gym:'old-gym'},optIn:true}),null);
 assert.equal(requestPair(active,{...ctx,station:station(active),optIn:true,liftingExperience:'new'}),null);
 assert.equal(proposePair({...spec,details:shortSavings.prescription},ctx),null);
});
