'use strict';
const assert=require('node:assert/strict');
const {start,advance,stateOK,KEYS}=require('./pair-machine.cjs');
const s0=q=>start({workoutId:'fixture',optIn:true,age:30,level:'advanced',goal:'muscle',energy:'ready',safety:'clear',
   noUpcomingEvent:true,singleStationConfirmed:true,familiar:[...KEYS],rounds:2,slots:KEYS.map((key,i)=>({key,format:'reps',sets:2,basis:i?'per_side':'total'})),...q});
const event=(s,now,data)=>({ticket:s.rev,workoutId:s.workoutId,now,...data});
const pass=(s,now,data)=>{
 const r=advance(s,event(s,now,data));assert(r.ok,JSON.stringify({s,data,r}));
 const roundtrip=JSON.parse(JSON.stringify(r.state));assert(stateOK(roundtrip));
 return {...r,state:roundtrip};
};
const ineligible=[
 {optIn:false},{age:17},{age:NaN},{level:'regular'},{goal:'strength'},{energy:'low'},
 {safety:'uncertain'},{safety:'restriction'},{noUpcomingEvent:false},{singleStationConfirmed:false},{familiar:['dbpress']},
 {rounds:4},{slots:KEYS.map(key=>({key,format:'seconds',sets:2}))},{transitionSeconds:0},{restSeconds:121}
];
for(const x of ineligible)assert.equal(s0(x),null,JSON.stringify(x));
let paths=0,logs=0,blocks=0,guards=0;
for(const rounds of [2,3])for(const t of [20,30,45])for(const rest of [75,90,120]){
 const fresh=()=>s0({rounds,transitionSeconds:t,restSeconds:rest,slots:KEYS.map((key,i)=>({key,format:'reps',sets:rounds,basis:i?'per_side':'total'}))});
 for(const type of ['normal','pause','hard_stop','equipment','pain']){
  for(let stopAt=0;stopAt<(type==='normal'?1:rounds*2);stopAt++){
   let s=fresh(),clock=1800000000000,out=[],finished=false;
   for(let j=0;j<rounds*2;j++){
    const data={type:'set',key:KEYS[j%2],set:Math.floor(j/2)+1,reps:9,kg:j%2?25:15,feel:'normal',bothSides:j%2===1};
    const json=JSON.stringify(s);
    for(const bad of [{...data,set:5},{...data,key:KEYS[(j+1)%2]},{...data,reps:0},{...data,kg:-1},{...data,feel:'pain'}]){
      assert(!advance(s,event(s,clock,bad)).ok);assert.equal(JSON.stringify(s),json);guards++;
    }
    assert(!advance(s,{...event(s,clock,data),ticket:s.rev+1}).ok);guards++;
    if(j===stopAt&&type==='pause'){
     const pause=pass(s,clock,{type:'pause'}).state;
     assert(!advance(pause,event(pause,clock,data)).ok);guards++;
     s=pass(pause,clock+123456,{type:'resume'}).state;clock+=123456;
    }
    if(j===stopAt&&['equipment','pain'].includes(type)){
     const r=pass(s,clock,{type:type==='pain'?'pain':'equipment_unavailable',key:data.key});
     assert.equal(r.state.phase,type==='pain'?'blocked':'ordinary');
     assert.equal(r.logged,undefined);
     if(type==='equipment'){
      for(const row of r.remaining){
       const i=KEYS.indexOf(row.key);
       assert.equal(row.nextSet,s.done[i]+1);assert.equal(row.count,s.rounds-s.done[i]);
       assert.equal(row.unavailable,row.key===data.key);
      }
     }
     assert(!advance(r.state,event(r.state,clock+1000,data)).ok);guards++;
     finished=true;blocks++;break;
    }
    const e=event(s,clock,j===stopAt&&type==='hard_stop'?{...data,feel:'hard'}:data);
    const r=advance(s,e);assert(r.ok);
    assert.deepEqual([r.logged.key,r.logged.set,r.logged.kg],[data.key,data.set,data.kg]);
    assert(!advance(r.state,e).ok);guards++;
    out.push(r.logged);s=JSON.parse(JSON.stringify(r.state));
    if(r.action==='complete'){assert.equal(s.phase,'complete');finished=true;break;}
    if(r.action==='switch_after_review'){assert.equal(s.phase,'ordinary');assert.equal(r.remaining.reduce((n,x)=>n+x.count,0),rounds*2-out.length);finished=true;blocks++;break;}
    assert.equal(r.action,j%2?'rest':'transition');
    const duration=(j%2?rest:t)*1000;
    assert.equal(s.dueAt-clock,duration);
    assert(!advance(s,event(s,s.dueAt-1,{type:'continue'})).ok);guards++;
    // A suspended browser/offline reload does not restart a timer already partly elapsed.
    if(type==='pause'){
     const paused=pass(s,clock+1000,{type:'pause'}).state;
     assert.equal(paused.leftMs,duration-1000);
     s=pass(paused,clock+150000,{type:'resume'}).state;
     assert.equal(s.dueAt,clock+150000+duration-1000);
    }
    clock=s.dueAt;
    s=pass(s,clock,{type:'continue'}).state;
   }
   assert(finished);
   assert.equal(new Set(out.map(x=>x.key+'-'+x.set)).size,out.length);
   if(type==='normal'||type==='pause')assert.equal(out.length,rounds*2);
   paths++;logs+=out.length;
  }
 }
}
const malformed=[null,{}, {version:2}, {...s0(),done:[0,1]},{...s0(),phase:'rest',dueAt:'50'}, {...s0(),next:1}];
for(const value of malformed)assert(!stateOK(value)&&advance(value,{}).reason==='invalid_state');
console.log(JSON.stringify({paths,simulatedSets:logs,interruptions:blocks,rejectedInputs:guards,ineligible:ineligible.length,malformed:malformed.length}));
