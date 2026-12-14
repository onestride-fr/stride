'use strict';
const assert=require('node:assert/strict');
const {decideFromHistory}=require('./history-adapter.cjs');
const now=Date.UTC(2026,11,14,9),day=86400000;
const plan={pilot:true,level:'advanced',age:42,focus:'strength',frequency:4,slot:'upperA',weeks:8,week:5,safeContext:true,stationConfirmed:true,sets:3,programId:'cycle',venue:'gym',station:'press',start:now-50*day,now,techniqueAvailable:true};
const make=(ago, kind='upperA', reps='6–8', role)=>({sessionKind:kind,end:now-ago*day,gym:'gym',programId:'cycle',originalPrescription:{press:{sets:3,reps,strideForceRole:role}},feedback:{difficulty:'normal',fatigue:'normal'},logs:[1,2,3].map(setNumber=>({k:'press',kg:40,feel:'normal',status:'complete',setNumber,gym:'gym',reps:8}))});
const dayKey=t=>new Date(t).toISOString().slice(0,10);
const call=(history,opts={})=>decideFromHistory({stationKey:'press',history,plan,dayKey,healthSignal:()=>false,...opts});
const data=[make(5),make(2,'upperB')],before=JSON.stringify(data);
assert.equal(call(data).phase,'entry');
assert.equal(call(data,{plan:{...plan,slot:'upperB'}}),null);
assert.equal(JSON.stringify(data),before);
const reject=[
 h=>{h.partial=true}, h=>{h.shared=true}, h=>{h.once=true},
 h=>{h.sessionKind='fullA'}, h=>{h.gym='changed'},
 h=>{h.feedback.pain=true}, h=>{h.feedback.fatigue='high'},
 h=>{h.logs[1].kg=41},h=>{h.logs[1].reps=7},h=>{h.logs[1].feel='pain'},
 h=>{h.logs[1].setNumber=3},h=>{h.logs[1].status='partial'},
 h=>{h.originalPrescription.press.assist=true},h=>{h.originalPrescription.press.reps='8 par côté'},
 h=>{h.logs[1].gym='changed'},h=>{h.resumeEvents=[{fromGym:'other',toGym:'gym'}]},h=>{h.end=now+1},h=>{h.feedback.stopReason='pain'},h=>{h.isSharedWorkout=true},h=>{h.shortened=true},h=>{delete h.logs;h.skips=['press']}
];
for(const fn of reject){const h=make(1);fn(h);assert.equal(call([...data,h]),null);}
const a=make(1,'upperA','5–7','force');
a.logs.forEach(l=>{l.reps=7});
const activation={week:5,timestamp:now-1.1*day,programId:'cycle',venue:'gym',station:'press'};
assert.equal(call([...data,a],{activation,plan:{...plan,slot:'upperB'}}).phase,'bridge');
console.log('Adaptateur fictif Force : entrée, transition B, 22 refus et lecture seule.');
