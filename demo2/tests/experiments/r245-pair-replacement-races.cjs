'use strict';
// Archive only. Assemble the exact four dependencies with the existing
// pair-compound-r240 kit at a5489924; copy this script into the kit and run Node.
// Hosted V8 witness: 32 checks, including station/dose changes at commit.
// No browser or user data involved in this deterministic test.
const assert=require('node:assert/strict');
const adapter=require('./session-adapter.cjs'),{create}=require('./pair-controller.cjs'),{pairJournalReport}=require('./pair-report.cjs');
const source={plan:['bike','dbpress','dbrow','dead'],gym:'Salle fictive',i:1,s:0,pendingSets:{},logs:[],
 prescription:{dbpress:{sets:3,reps:'8–12',minutes:9},dbrow:{sets:3,reps:'8–12 par côté',minutes:11}}};
source.originalPrescription=structuredClone(source.prescription);
const config={optIn:true,level:'advanced',age:30,goal:'muscle',safety:'clear',energy:'ready',noUpcomingEvent:true,
 singleStationConfirmed:true,availableSeconds:1300,familiar:['dbpress','dbrow'],rounds:3,workoutId:'fixture-compound'};
let active=adapter.attach(source,config),version=1,now=1000,blocked=false,pressAvailable=true,replacementReps='9',beforeCheck=null;
assert(active);
const store={read:async()=>({active:structuredClone(active),version}),compareAndSet:async(v,d,pre)=>{
 const hook=beforeCheck;beforeCheck=null;if(hook)hook();
 if(v!==version||pre&&!pre(active))return false;
 active=structuredClone(d);version++;return true;
}};
const boot=()=>create(store,{clock:()=>now,eligible:k=>k==='press'?pressAvailable:k!=='dbpress'||!blocked,
 resolveReplacement:()=>({key:'press',dose:{sets:2,reps:replacementReps,minutes:8,onceKg:22}})});
let controller=boot();
const action=(view,event)=>controller.dispatch(view.ticket,event);
(async()=>{
 const A1={type:'set',key:'dbpress',set:1,reps:10,kg:22,feel:'normal',bothSides:false};
 const B1={type:'set',key:'dbrow',set:1,reps:9,kg:18,feel:'normal',bothSides:true};
 const launch=await controller.view();
 assert.equal(launch.kind,'work');
 let x=await action(launch,A1);assert(x.ok&&x.view.kind==='transition');
 assert.equal((await action(launch,A1)).reason,'stale_view');
 x=await action(x.view,{type:'pause'});assert.equal(x.view.kind,'paused');
 const paused=structuredClone(active);controller=boot();now+=120000;
 assert.equal((await controller.view()).seconds,x.view.seconds);
 assert.deepEqual(active,paused);
 x=await action(await controller.view(),{type:'resume'});assert.equal(x.view.kind,'transition');
 now+=31000;x=await action(await controller.view(),{type:'continue'});assert.equal(x.view.key,'dbrow');
 x=await action(x.view,B1);assert(x.ok&&x.view.kind==='rest');
 now+=91000;x=await action(await controller.view(),{type:'continue'});assert(x.ok&&x.view.key==='dbpress');
 const performed=structuredClone(active.logs);
 assert.deepEqual(performed.map(z=>[z.k,z.setNumber,z.kg,z.reps]),[['dbpress',1,22,10],['dbrow',1,18,9]]);
 blocked=true;x=await action(x.view,{type:'equipment_unavailable',key:'dbpress'});assert(x.ok&&x.view.kind==='review');
 assert.equal((await action(x.view,{type:'finish_separately'})).reason,'station_not_ready');
 const review=structuredClone(active);
 controller=boot();assert.deepEqual(active,review);
 const offer=await controller.view();assert.deepEqual(offer.replacement,{key:'press',count:2});
 const snapshot=structuredClone(active),oldVersion=version;
 beforeCheck=()=>{pressAvailable=false;};
 let denied=await action(offer,{type:'replace_unfinished',key:'press'});
 assert.equal(denied.reason,'storage_conflict');
 assert.deepEqual(active,snapshot);assert.equal(version,oldVersion);
 pressAvailable=true;beforeCheck=()=>{replacementReps='7';};
 denied=await action(offer,{type:'replace_unfinished',key:'press'});
 assert.equal(denied.reason,'storage_conflict');
 assert.deepEqual(active,snapshot);assert.equal(version,oldVersion);
 replacementReps='9';
 x=await action(offer,{type:'replace_unfinished',key:'press'});
 assert(x.ok&&x.action==='ordinary'&&x.view===null);
 assert.deepEqual(active.logs,performed);
 assert.equal(active.pendingSets.dbrow,1);
 assert.equal(active.prescription.press.sets,2);
 assert.equal(active.prescription.press.onceKg,undefined);
 assert.equal(active.skipEvents.filter(z=>z.reason==='still_occupied'&&z.replacement==='press').length,1);
 const resumed=structuredClone(active);
 controller=boot();assert.equal(await controller.view(),null);
 assert.equal((await action(offer,{type:'replace_unfinished',key:'press'})).reason,'stale_view');
 assert.deepEqual(active,resumed);
 const summary=pairJournalReport(active.logs);
 assert(summary.ok&&summary.completedPairSets===2&&summary.totalRepetitions===28);
 console.log(JSON.stringify({compoundScript:'replacement_races',eligibilityChangeRejected:true,doseChangeRejected:true,synthetic:true,pairedSets:2,
  replacementRemaining:active.prescription.press.sets,rowPending:active.pendingSets.dbrow,
  delayedDuplicateRejected:true,retainedRows:active.logs,notNativeBrowser:true}));
})().catch(err=>{console.error(err);process.exitCode=1;});
