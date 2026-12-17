'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs');
const codec=require(process.argv[2]),m=require(process.argv[3]), {createDailyAdapter}=require('./activity-contract.cjs'),C=createDailyAdapter(codec,m);
const now=1767636000000;
const full={version:1,habits:{work:{context:'work-standing',daysPerWeek:6,minutes:960,effort:'hard'},walk:{context:'walk',daysPerWeek:null},bike:{context:'bike',minutes:1,effort:'easy'},ebike:{context:'ebike',daysPerWeek:7,minutes:31,effort:'moderate',assistance:'high'}},event:{context:'ebike',affected:'legs',effort:'hard',usualComparison:'more-than-usual',endedAt:now-1000}};
const sentinel='NOMS_PRIVES_NI_IDENTIFIANT';
const orig={name:sentinel,authId:sentinel,photos:['data:image/png,'+sentinel],history:[{logs:[],feedback:{note:sentinel}}],health:[],strideDailyActivity:full};
(async()=>{
 const file=await C.encodeField(orig,{now});
 assert(!JSON.stringify(file).includes(sentinel));assert.deepEqual((await codec.decode({...Object.fromEntries(Object.entries(file).filter(([k])=>k!=='activity')),schema:'onestride-local-envelope-4'})).profile,{history:[],health:[]});
 assert.deepEqual((await C.readField(file)).value,full);
 const old=(await codec.encode({history:[],health:[]},{now})).envelope;
 for (const oldSchema of ['onestride-local-envelope-2','onestride-local-envelope-3','onestride-local-envelope-4']){
  const absent=await C.readField({...old,schema:oldSchema});assert.equal(C.plan(orig,absent).kind,'no-change');
 }
 await assert.rejects(codec.decode(file),/incompatible/);
 const clear=await C.readField(await C.encodeField({}, {explicitClear:true,now}));
 assert.equal(C.plan(orig,clear).kind,'confirm');assert(!('strideDailyActivity'in C.plan(orig,clear).data));
 assert.equal(C.plan(orig,await C.readField(await C.encodeField({}, {now}))).kind,'no-change');
 await assert.rejects(C.encodeField(orig,{explicitClear:true,now}));
 for(const record of [{...full,version:8},{...full,habits:{...full.habits,walk:{context:'walk',internalMemo:sentinel}}},{...full,habits:{walk:{context:'walk',minutes:'20'}}}]){
  const bad={strideDailyActivity:record}, before=JSON.stringify(bad);
  await assert.rejects(C.encodeField(bad,{now}));
  assert.equal(C.plan(bad,await C.readField(file)).kind,'unknown-local');
  assert.equal(C.plan(bad,clear).kind,'unknown-local');
  assert.equal(JSON.stringify(bad),before);
 }
 for(const key of ['off','low','medium','high']){
  const v={version:1,habits:{ebike:{context:'ebike',assistance:key}}};
  assert.deepEqual((await C.readField(await C.encodeField({strideDailyActivity:v},{now}))).value,v);
 }
 for(const malformed of [{...file,extra:sentinel},{...file,payload:old.payload.slice(0,-4)},{...file,activity:{version:1,state:'clear',value:null}},{...file,activity:{version:1,state:'value',value:{version:1,habits:{walk:{context:'walk',minutes:961}}}}}]){
  await assert.rejects(C.readField(malformed));
 }
 assert(!C.sameOwner({owner:'A',actualOwner:'B',expected:'0',actual:'0'}));assert(!C.sameOwner({owner:'A',actualOwner:'A',expected:'0',actual:'1'}));
 for(const context of ['work-seated','work-standing','work-physical']){
  const v={version:1,habits:{work:{context}}};assert.deepEqual((await C.readField(await C.encodeField({strideDailyActivity:v},{now}))).value,v);
 }
 const historical={health:[],history:Array.from({length:411},(_,i)=>({start:now-i*86400000,plan:['press','row'],logs:[{k:'press',kg:20+i%7,reps:10},{k:'row',kg:27+i%11,reps:12}]}))};
 const measured=(await codec.encode(historical,{now})).envelope;
 const activityBytes=C.bytes(JSON.stringify(file)), oldBytes=C.bytes(JSON.stringify(measured));
 await assert.rejects(C.encodeField(orig,{now,budget:activityBytes-1}),/Budget|limite/);
 assert.equal(C.bytes(JSON.stringify(await C.encodeField(orig,{now,budget:activityBytes}))),activityBytes);
 const hash=x=>require('node:crypto').createHash('sha256').update(x).digest('hex');
 const noisy={health:[],history:Array.from({length:420},(_,i)=>({logs:[],feedback:{note:Array.from({length:14},(_,j)=>hash(i+':'+j)).join(' ')}}))};
 await assert.rejects(codec.encode(noisy,{now}),/dépasse la limite/);
 console.log(JSON.stringify({noisyV4FixtureRejected:true,activityBytes,syntheticV4JournalBytes:oldBytes,colocatedAccounting:activityBytes+oldBytes,referenceOnlyLimit:220000,cases:'versions, absence, clear, values, opaque local, private, stale, boundary'}));
})().catch(e=>{console.error(e);process.exitCode=1});
