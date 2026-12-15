'use strict';
const assert=require('node:assert/strict');
const path=require('node:path');
const adapter=require(path.resolve(process.argv[2]||'.','session-adapter.cjs'));
const t=1800000000000;
const KEYS=['dbpress','dbrow'];
let checked=0;
function check(snapshot){
 const {coachPair:pair}=snapshot, s=pair.state, idx=s.done[0]<s.rounds?0:1;
 const last=snapshot.logs.findLast(z=>z.pairTicket===pair.workoutId);
 assert.equal(snapshot.i,1+idx);
 assert.equal(snapshot.s,s.done[idx]);
 assert.equal(snapshot.pendingSets?.dbrow??0,idx===0?s.done[1]:0);
 if(last)assert.equal(snapshot.rest,last.date+90000);
 assert(adapter.expectsCursor(snapshot,pair,s));
 assert(!adapter.stockHasProgress(snapshot));
 const restored=JSON.parse(JSON.stringify(snapshot));
 assert.deepEqual(restored,snapshot);
 // Model native counting on a copy: idle/elapsed renders never append
 // a row by themselves, and ordinary validation next starts from each
 // saved counter rather than the experimental display pointer.
 let fallback=restored;
 for(let i=idx;i<2;i++){
  const done=i===idx?fallback.s:fallback.pendingSets?.[KEYS[i]]||0;
  for(let n=done+1;n<=s.rounds;n++)fallback.logs.push({k:KEYS[i],setNumber:n,status:'complete'});
 }
 for(const k of KEYS)assert.deepEqual(fallback.logs.filter(z=>z.k===k).map(z=>z.setNumber),Array.from({length:s.rounds},(_,i)=>i+1));
 assert(adapter.stockHasProgress(fallback));
 checked++;
}
for(const rounds of [2,3]){
 let x=adapter.attach({plan:['bike','dbpress','dbrow','leg'],i:1,s:0,gym:'studio',rest:0,logs:[{k:'bike',durationSeconds:120}],
 prescription:{dbpress:{sets:rounds,reps:'8–12',minutes:9,rest:90},dbrow:{sets:rounds,reps:'8–10 par côté',minutes:12,rest:90}}},
 {stockProjection:true,workoutId:'fixture-'+rounds,optIn:true,age:30,level:'advanced',goal:'muscle',energy:'ready',safety:'clear',noUpcomingEvent:true,singleStationConfirmed:true,availableSeconds:1300,familiar:KEYS,rounds});
 assert(x);
 let now=t;
 function next(type,fields={}){
  const before=JSON.stringify(x),p=x.coachPair.state;
  const r=adapter.apply(x,{now,type,workoutId:p.workoutId,ticket:p.rev,...fields},()=>true);
  assert(r.ok,r.reason);assert.equal(JSON.stringify(x),before);
  x=JSON.parse(JSON.stringify(r.active));
  if(x.coachPair)check(x);
 }
 check(x);
 for(let round=1;round<=rounds;round++){
  next('set',{key:'dbpress',set:round,reps:9,kg:15,feel:'normal'});
  now+=2000;next('pause');now+=5000;next('resume');
  now=x.coachPair.state.dueAt;next('continue');
  next('set',{key:'dbrow',set:round,reps:9,kg:20,feel:'normal',bothSides:true});
  if(round<rounds){now=x.coachPair.state.dueAt;next('continue');}
 }
 assert.equal(x.i,3);assert.equal(x.rest,now+90000);assert.equal(x.logs.length,2*rounds+1);
}
console.log(JSON.stringify({persistedCheckpoints:checked,bothRoundCounts:true,everyNonterminalTransitionAndPause:true,noDuplicatedSet:true}));