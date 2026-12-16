'use strict';
const assert=require('node:assert/strict');
const {select,selectConfirmedPress}=require('../coach-salle-exercise-variation.js');
const now=1700000000000;
const row=k=>({k,sets:2,reps:'10–15',rest:90,minutes:4});
function fixture(){
 const info=k=>({allowed:true,confirmed:true,media:true,pattern:'curl',credits:{biceps:1}});
 const rows=['lat','curl','tri'].map(row);
 const witness={programId:'p',gym:'g',sessionNumber:1,sessionKind:'upperA',
  originalPlan:['row','curl'],originalPrescription:{curl:{sets:2}},
  end:now-86400000,closureKind:'finished',feedback:{difficulty:'normal'},
  logs:[1,2].map(setNumber=>({k:'curl',gym:'g',status:'complete',feel:'normal',reps:12,setNumber}))};
 const pool=rows.map(r=>r.k);
 const replace=(from,to)=>pool.filter(k=>k!==to).map(k=>row(k===from?to:k));
 return {rows,pool,allocate:replace,info,history:[witness],
  programId:'p',venue:'g',frequency:3,index:2,kind:'upperB',now,since:now-7*86400000,health:()=>false};
}
const cases=[
 ['confirmed complement changes one slot, not the dose',()=>{},'hammercurl'],
 ['presumed not confirmed',x=>{x.info=k=>({allowed:true,confirmed:false,media:true,pattern:'curl',credits:{biceps:1}})},null],
 ['old anchor unchanged',x=>x.rows.unshift(x.rows.splice(1,1)[0]),null],
 ['candidate unavailable',x=>{x.info=k=>({allowed:k==='curl',confirmed:true,media:true,pattern:'curl',credits:{biceps:1}})},null],
 ['no visuals',x=>{x.info=k=>({allowed:true,confirmed:true,media:false,pattern:'curl',credits:{biceps:1}})},null],
 ['new target credit leak',x=>{x.info=k=>({allowed:true,confirmed:true,media:true,pattern:'curl',credits:{biceps:1,shoulders:k==='curl'?0:1}})},null],
 ['time changed by allocator',x=>{const original=x.allocate;x.allocate=(a,b)=>original(a,b).map(r=>({...r,minutes:5}))},null],
 ['candidate introduced a different order',x=>{const original=x.allocate;x.allocate=(a,b)=>original(a,b).reverse()},null],
 ['no past exposure',x=>{x.history=[]},null],
 ['redundant extra copy of a scheduled set',x=>{x.history[0].logs.push({...x.history[0].logs[0]})},null],
 ['invalid proof with duplicate series',x=>{x.history[0].logs[1].setNumber=1},null],
 ['unregistered exercise in original plan',x=>{x.history[0].originalPlan=['row']},null],
 ['two alternate versions of same archived session',x=>{x.history.push(structuredClone(x.history[0]))},null],
 ['different venue',x=>{x.history[0].gym='other'},null],
 ['resumed at another venue',x=>{x.history[0].resumeEvents=[{fromGym:'other',toGym:'g'}]},null],
 ['health stop',x=>{x.health=()=>true},null],
 ['partial session',x=>{x.history[0].partial=true},null],
 ['earlier full day not the paired role',x=>{x.history[0].sessionKind='lowerA'},null],
 ['goal changed since session',x=>{x.since=x.now},null],
 ['already recorded same position',x=>{x.history.push({...x.history[0],sessionNumber:3})},null],
 ['skip established slot after week change',x=>{
   x.index=5;
   x.history.push({...x.history[0],sessionNumber:4,end:x.now-86400000});
   x.history.push({...x.history[0],sessionNumber:3,sessionKind:'upperB',end:x.now-7*86400000});
 },null],
 ['retain the same successful complementary exercise next week',x=>{
   x.index=5;
   const h=x.history[0],k='hammercurl';
   x.history.push({...h,sessionNumber:3,sessionKind:'upperB',originalPlan:['lat',k],
    originalPrescription:{[k]:{sets:2}},logs:h.logs.map(z=>({...z,k}))});
 },'hammercurl'],
 ['first slot no change',x=>{x.index=0},null],
 ['force row not changed',x=>{x.rows[1].strideForceRole='technique'},null],
 ['duplicate candidate in baseline excluded',x=>{x.rows.push(row('hammercurl'),row('cablecurl'))},null]
];
for(const [name,mutate,wanted] of cases){
 const x=fixture();mutate(x);const before=JSON.stringify(x);const decision=select(x);
 assert.equal(decision?.key??null,wanted,name);
 if(decision){assert.notEqual(decision.rows,x.rows);assert.deepEqual(decision.rows.map(r=>({...r,k:r.k===wanted?'curl':r.k})),x.rows);}
 assert.equal(JSON.stringify(x),before,'immutable '+name);
}
// The first lower slot keeps standing calf work; only a witnessed second
// slot can use the seated variant. Never disturb the knee and hip stations.
function lower(){
 const x=fixture();x.kind='lowerB';x.index=3;x.frequency=4;
 x.rows=['leg','hip','ham','calf'].map(row);x.pool=x.rows.map(r=>r.k);
 x.allocate=(a,b)=>x.pool.map(k=>row(k===a?b:k));
 const h=x.history[0];h.sessionKind='lowerA';h.originalPlan=['leg','hip','ham','calf'];
 h.originalPrescription={calf:{sets:2}};h.logs=h.logs.map(z=>({...z,k:'calf'}));
 x.info=k=>({allowed:true,confirmed:true,media:true,pattern:'calf',credits:{calves:1}});
 return x;
}
assert.equal(select(lower()).key,'seatedcalf');
const first=lower();first.kind='lowerA';first.history[0].sessionKind='lowerB';assert.equal(select(first),null);
const skipped=lower();skipped.history[0].logs.pop();assert.equal(select(skipped),null);
const rearranged=lower();rearranged.index=6;
const h=rearranged.history[0], k='seatedcalf';
rearranged.history.push({...h,sessionNumber:4,sessionKind:'lowerB',originalPlan:['leg','hip',k],originalPrescription:{[k]:{sets:2}},logs:h.logs.map(z=>({...z,k}))});
rearranged.history.push({...h,sessionNumber:6});
assert.equal(select(rearranged).key,k,'Retain by real role after a schedule change, not by position');
rearranged.history.pop();
assert.equal(select(rearranged),null,'No calf variation if standing work is not confirmed this week');
function arms(){
 const x=fixture();x.dayKey=at=>Math.floor(at/86400000);
 x.rows=['press','tri','pec'].map(row);x.pool=x.rows.map(r=>r.k);
 x.allocate=(a,b)=>x.pool.map(k=>row(k===a?b:k));
 const h=x.history[0];h.originalPlan=['press','tri'];h.originalPrescription={tri:{sets:2}};h.logs=h.logs.map(z=>({...z,k:'tri'}));
 for (const days of [8,12])
  x.history.push({...h,programId:'previous',end:x.now-days*86400000,
   originalPlan:['overheadtri'],originalPrescription:{overheadtri:{sets:2}},logs:h.logs.map(z=>({...z,k:'overheadtri',kg:7}))});
 x.info=k=>({allowed:true,confirmed:true,media:true,pattern:'tri',credits:{triceps:1}});
 return x;
}
assert.equal(select(arms()).key,'overheadtri');
const untried=arms();untried.history.pop();assert.equal(select(untried).key,'cablebartri');
const sameDay=arms();sameDay.dayKey=()=>1;assert.equal(select(sameDay).key,'cablebartri');
const different=arms();different.history[2].gym='different';assert.equal(select(different).key,'cablebartri');
const stopped=arms();stopped.history[2].feedback={difficulty:'normal',stopReason:'pain'};assert.equal(select(stopped).key,'cablebartri');
function pressing(){
 const x=fixture();x.index=0;x.focus='chest';x.kind='upperA';x.dayKey=at=>Math.floor(at/86400000);
 x.rows=['press','row','leg'].map(row);x.pool=x.rows.map(r=>r.k);
 x.allocate=(a,b)=>x.pool.map(k=>row(k===a?b:k));
 const h=x.history.shift();
 for(const days of [8,12])
  x.history.push({...h,programId:'previous',end:x.now-days*86400000,
   originalPlan:['dbpress'],originalPrescription:{dbpress:{sets:2}},logs:h.logs.map(z=>({...z,k:'dbpress',kg:7}))});
 x.info=k=>({allowed:true,confirmed:k==='dbpress',media:true,pattern:'pushH',credits:{chest:1,triceps:.5,shoulders:.5}});
 return x;
}
assert.equal(selectConfirmedPress(pressing()).key,'dbpress');
const untriedPress=pressing();untriedPress.history.pop();assert.equal(selectConfirmedPress(untriedPress),null);
const machineConfirmed=pressing(),oldInfo=machineConfirmed.info;machineConfirmed.info=k=>({...oldInfo(k),confirmed:true});assert.equal(selectConfirmedPress(machineConfirmed),null);
const existingMachine=pressing(),witness=existingMachine.history[0];existingMachine.history.push({...witness,originalPlan:['press'],logs:witness.logs.map(z=>({...z,k:'press'}))});assert.equal(selectConfirmedPress(existingMachine),null);
const differentDose=pressing(),allocatePress=differentDose.allocate;differentDose.allocate=(a,b)=>allocatePress(a,b).map(r=>r.k===b?{...r,rest:75}:r);assert.equal(selectConfirmedPress(differentDose),null);
const continuation=pressing();continuation.index=4;const historyPress=continuation.history[0];continuation.history.push({...historyPress,programId:'p',sessionNumber:3,end:continuation.now-86400000});continuation.info=k=>({...oldInfo(k),confirmed:true});assert.equal(selectConfirmedPress(continuation).key,'dbpress');
const progressionOnReference=continuation.allocate;
continuation.allocate=(a,b)=>progressionOnReference(a,b).map(r=>r.k===b?{...r,sets:r.sets+1,minutes:r.minutes+2}:r);
assert.equal(selectConfirmedPress(continuation).rows.find(r=>r.k==='dbpress').sets,3);
continuation.allocate=(a,b)=>progressionOnReference(a,b).map(r=>r.k===b?{...r,sets:1}:r);
assert.equal(selectConfirmedPress(continuation),null);
console.log('PASS '+(cases.length+18)+' conservative exercise variety contracts');
