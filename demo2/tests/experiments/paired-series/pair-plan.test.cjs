'use strict';
const assert=require('node:assert/strict');
const {test}=require('node:test');
const {proposePair,matchesPlan}=require('./pair-plan.cjs');
const {requestPair}=require('./pair-admission.cjs');
const now=Date.UTC(2026,1,16,10),day=86400000;
const plan=['bike','dbpress','dbrow','pal'],gym='Salle fictive';
const dose={bike:{minutes:5},dbpress:{sets:3,reps:'8–12',minutes:9,rest:95},dbrow:{sets:3,reps:'8–10 par côté',minutes:11,rest:95},pal:{sets:2,reps:'10–12',minutes:7,rest:75}};
const spec={valid:true,plan,details:dose};
const program={id:'cycle',completed:4,started:now-21*day,focus:'muscle',secondary:[]};
const completed=ago=>({programId:'cycle',gym,end:now-ago*day,feedback:{fatigue:'normal',difficulty:'normal'},originalPrescription:structuredClone(dose),logs:['dbpress','dbrow'].flatMap(k=>[1,2,3].map(setNumber=>({k,gym,setNumber,feel:'normal',kg:k==='dbpress'?20:16,reps:9,status:'complete'})))});
const ctx={now,program,history:[completed(5),completed(2)],dayKey:t=>new Date(t).toISOString().slice(0,10),healthEvidence:h=>!!h.pain,
 stationListed:()=>true,available:()=>true,level:'advanced',age:40,safety:'clear',energy:'ready',noUpcomingEvent:true,workoutId:'cycle-work',
 gym,minutes:40,place:'gym',timeConstrained:true,sessionOpen:false};
const active={programId:'cycle',sessionNumber:5,gym,start:now-600000,plan,i:1,s:0,prescription:dose,targetMinutes:40,rest:0,logs:[{k:'bike',durationSeconds:240}]};

test('conditional preview matches the live estimate and does not change doses, history or order',()=>{
 const before=JSON.stringify({spec,ctx});
 const p=proposePair(spec,ctx);
 assert.equal(p?.condition,'same_station_confirmation_required');
 assert.equal(p.index,1);assert.equal(p.rounds,3);
 assert.deepEqual(p.moves,['dbpress','dbrow']);assert.equal(p.blockSeconds,767);
 assert.equal(JSON.stringify({spec,ctx}),before);assert(matchesPlan(p,active));
 assert.equal(requestPair(active,ctx),null,'preview never establishes a confirmed station');
 assert.equal(requestPair(active,{...ctx,optIn:true,station:{confirmed:true,gym,sessionStart:active.start,confirmedAt:now,sameBenchAndDumbbells:true}})?.coachPair?.estimatedSeconds,p.blockSeconds);
});
test('refuses unsupported sporting and operational contexts, including known experience and unknown stock',()=>{
 for(const delta of [
  {age:16},{age:null},{level:'regular'},{place:'home'},{sessionOpen:true},{sessionOpen:undefined},{timeConstrained:false},
  {liftingExperience:'new'},{liftingExperience:'returning'},{safety:'pain'},{energy:'tired'},{noUpcomingEvent:false},
  {stationListed:()=>false},{stationListed:()=>null},{stationListed:k=>k==='dbpress'},{minutes:31},
  {program:{...program,focus:'strength'}},{program:{...program,secondary:['strength']}},{program:{...program,trial:true}},
  {history:[completed(2)]},{history:[completed(5),{...completed(2),pain:true}]},{history:[completed(5),{...completed(2),gym:'other'}]},
  {history:[completed(5),completed(2),{...completed(1),partial:true}]}
 ]) assert.equal(proposePair(spec,{...ctx,...delta}),null,JSON.stringify(delta));
});
test('does not make the workout fit by moving or changing any exercise',()=>{
 for(const specDelta of [
  {valid:false},{supplemental:true},{once:true},{isSharedWorkout:true},{plan:['bike','dbrow','dbpress','pal']},
  {plan:['bike','dbpress','pal','dbrow']},{plan:['bike','dbpress','dbrow','pal','pal']},
  {details:{...dose,dbpress:{...dose.dbpress,sets:2}}},
  {details:{...dose,dbrow:{...dose.dbrow,reps:'8–10'}}},
  {details:{...dose,dbrow:{...dose.dbrow,minutes:1}}},
  {details:{...dose,pal:{...dose.pal,minutes:20}}},
  {details:{...dose,pal:{...dose.pal,minutes:NaN}}},
 ])assert.equal(proposePair({...spec,...specDelta},ctx),null,JSON.stringify(specDelta));
});
test('a different plan or room invalidates the displayed preview; a stale plan is not consent',()=>{
 const proposal=proposePair(spec,ctx);
 const variations=[{gym:'autre salle'},{programId:'new'},{sessionNumber:6},{isSharedWorkout:true},{targetMinutes:45},
  {plan:['bike','dbpress','dbrow']},{prescription:{...dose,dbpress:{...dose.dbpress,rest:96}}},
  {prescription:{...dose,bike:{minutes:6}}}];
 for(const x of variations)assert(!matchesPlan(proposal,{...active,...x}));
 assert(!matchesPlan({...proposal,version:2},active));
});
