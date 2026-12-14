'use strict';
const assert=require('node:assert/strict');
const {attach,apply}=require('./session-adapter.cjs');
const eligible=()=>true;
const t=1800000000000;
const fixture=n=>({plan:['bike','dbpress','dbrow','leg'],i:1,s:0,gym:'studio',rest:0,logs:[{k:'bike',durationSeconds:120}],
 prescription:{dbpress:{sets:n,reps:'8–12'},dbrow:{sets:n,reps:'8–12'}}});
const cfg=n=>({workoutId:'fixture',optIn:true,age:30,level:'advanced',goal:'muscle',energy:'ready',safety:'clear',
 noUpcomingEvent:true,singleStationConfirmed:true,familiar:['dbpress','dbrow'],rounds:n});
const stamp=(a,now,other)=>({ticket:a.coachPair.state.rev,workoutId:a.coachPair.workoutId,now,...other});
const run=(a,now,e)=>{
 const old=JSON.stringify(a),r=apply(a,stamp(a,now,e),eligible);
 assert(r.ok,JSON.stringify({a,e,r}));
 assert.equal(JSON.stringify(a),old);
 return {active:JSON.parse(JSON.stringify(r.active)),r};
};
const set=(a,ki,j,now,feel='normal')=>run(a,now,{type:'set',key:ki,set:j,reps:9,kg:ki==='dbpress'?15:25,feel});
const bad=[
 {...fixture(2),s:1},{...fixture(2),i:2},{...fixture(2),partial:true},{...fixture(2),rest:t},{...fixture(2),once:{}},
 {...fixture(2),plan:['dbpress','leg','dbrow']},{...fixture(2),logs:[{k:'dbpress',reps:9}]},{...fixture(2),pendingSets:{dbrow:1}},{...fixture(2),prescription:{dbpress:{sets:2,reps:'8–12'},dbrow:{sets:2,reps:'40 s'}}}
];
for(const x of bad)assert.equal(attach(x,cfg(2)),null);
const outcomes=[];
for(const n of [2,3]){
 let a=attach(fixture(n),cfg(n)),clock=t;assert(a);
 for(let j=1;j<=n;j++){
  a=set(a,'dbpress',j,clock).active;assert.equal(a.i,2);assert.equal(a.s,j-1);assert.equal(a.rest,clock+30000);
  const old=JSON.stringify(a);
  assert(!apply(a,stamp(a,clock,{type:'continue'}),eligible).ok);
  assert.equal(JSON.stringify(a),old);
  const p=run(a,clock+10000,{type:'pause'}).active;
  a=run(p,clock+160000,{type:'resume'}).active;
  assert.equal(a.rest,clock+180000);
  clock=a.rest;
  a=run(a,clock,{type:'continue'}).active;
  a=set(a,'dbrow',j,clock).active;
  if(j<n){assert.equal(a.i,1);assert.equal(a.s,j);clock=a.rest;a=run(a,clock,{type:'continue'}).active;}
 }
 assert.equal(a.i,3);assert.equal(a.s,0);assert.equal(a.rest,0);assert(!a.coachPair);
 assert.equal(a.logs.length,2*n+1);
 assert.deepEqual(a.logs.slice(1).map(z=>[z.k,z.setNumber,z.kg]),Array.from({length:n},(_,i)=>[['dbpress',i+1,15],['dbrow',i+1,25]]).flat());
 outcomes.push({rounds:n,sets:a.logs.length-1,after:a.i});
}
const a=attach(fixture(3),cfg(3));
let next=set(a,'dbpress',1,t).active;
const tampered={...next,logs:next.logs.slice(0,1)};
assert.equal(apply(tampered,stamp(tampered,t+30000,{type:'continue'}),eligible).reason,'journal_mismatch');
assert.equal(apply(next,stamp(next,t+30000,{type:'continue'}),k=>k==='dbpress').reason,'recheck_or_stop');
const pain=run(next,t,{type:'pain'}).active;
assert(pain.partial&&pain.rest===0&&pain.coachPair.state.phase==='blocked'&&pain.logs.length===2);
const busy=run(next,t,{type:'equipment_unavailable',key:'dbrow'});
assert(busy.r.needsReview);assert.equal(busy.active.i,1);assert.equal(busy.active.s,1);assert(!busy.active.coachPair);
assert.deepEqual(busy.r.remaining,[{key:'dbpress',nextSet:2,count:2,unavailable:false},{key:'dbrow',nextSet:1,count:3,unavailable:true}]);
const hard=set(a,'dbpress',1,t,'hard');
assert(hard.r.needsReview&&hard.active.s===1&&hard.active.logs.length===2);
assert.equal(a.logs.length,1);
console.log(JSON.stringify({outcomes,attachRejected:bad.length,tamperedJournalRejected:true,safetyRechecked:true,painStopsWithoutNewSet:true,unavailableKeepsUnchangedPrescriptions:true}));
