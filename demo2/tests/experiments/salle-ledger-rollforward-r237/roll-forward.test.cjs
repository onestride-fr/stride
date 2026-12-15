'use strict';
const assert=require('node:assert/strict');
const {rollForward}=require('./roll-forward.cjs');
const profile={gym:'isolated',active:null,history:[],program:{id:'fictitious',completed:0,total:6,sessions:[]}};
const slots=[{at:10000,minutes:30},{at:20000,minutes:45},{at:30000,minutes:60}];
const read=(d)=>({valid:true,plan:d.program.completed%2?['lat']:['press'],details:{[d.program.completed%2?'lat':'press']:{sets:2}}});
const simulate=(d,p,at)=>({programId:d.program.id,sessionNumber:d.program.completed+1,start:at,end:at+100,
 gym:d.gym,originalGym:d.gym,originalPlan:p.plan,originalPrescription:p.details,
 logs:p.plan.flatMap(k=>[1,2].map(setNumber=>({k,gym:d.gym,status:'complete',date:at+50,setNumber,reps:8})))});
const input={profile,slots,read,simulate};
const before=JSON.stringify(profile);
assert.deepEqual(rollForward(input).allocations.map(x=>x.plan.plan),[['press'],['lat'],['press']]);
assert.equal(JSON.stringify(profile),before);
assert.throws(()=>rollForward({...input,profile:{...profile,active:{}}}),/invalid fixture/);
assert.equal(rollForward({...input,slots:[slots[0],slots[0]]}).status,'invalid-calendar');
assert.equal(rollForward({...input,slots:[{...slots[0],minutes:10}]}).status,'invalid-calendar');
assert.equal(rollForward({...input,read:()=>({valid:false})}).status,'coach-hold');
assert.equal(rollForward({...input,read:()=>({valid:true,supplemental:true})}).status,'coach-hold');
assert.equal(rollForward({...input,read:()=>({valid:true,plan:['press','press'],details:{press:{sets:2}}})}).status,'invalid-prescription');
assert.equal(rollForward({...input,simulate:(...a)=>({...simulate(...a),partial:true})}).status,'invalid-assumption');
assert.equal(rollForward({...input,simulate:(...a)=>({...simulate(...a),logs:simulate(...a).logs.slice(0,1)})}).status,'invalid-assumption');
assert.equal(rollForward({...input,simulate:(...a)=>({...simulate(...a),gym:'wrong-gym'})}).status,'invalid-assumption');
assert.equal(rollForward({...input,simulate:(...a)=>({...simulate(...a),sessionNumber:9})}).status,'invalid-assumption');
assert.equal(rollForward({...input,simulate:(...a)=>({...simulate(...a),logs:simulate(...a).logs.map(z=>({...z,feel:'pain'}))})}).status,'invalid-assumption');
assert.equal(rollForward({...input,profile:{...profile,program:{...profile.program,total:1}}}).status,'complete');
assert.equal(rollForward({...input,read:d=>{if(d.history.length)assert.equal(d.history.at(-1).forecastOnly,true);return read(d);}}).status,'forecast');
console.log('15 focused tests passed');
