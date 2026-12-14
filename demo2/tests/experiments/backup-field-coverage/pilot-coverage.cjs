'use strict';
const assert=require('node:assert/strict');
const {fixture,NOW}=require('./fixture-data.cjs');
const api=require(process.argv[2]||'./backup-core.js');
const src=fixture(),old=JSON.stringify(src);
const raw=api.snapshot(src,NOW),payload=raw.data,restored=api.restore(raw).data;
const facts={
 retainedBasic:payload.level===src.data.level&&payload.program.id===src.data.program.id&&payload.history.length===src.data.history.length,
 retainedLoggedKg:payload.history[0].logs[0].kg===18+1,
 retainedLoggedSeconds:payload.history[1].logs.at(-1).durationSeconds===420,
 omittedOptionalFields:!('health'in payload)&&!('settings'in payload)&&!('strideSeriesPreference'in payload)&&!('programHistory'in payload)&&payload.program.changes.length===0,
 omittedJournalDetail:!('plannedSeconds'in payload.history[1].logs.at(-1))&&!('reason'in payload.history[1].logs.at(-1))&&
   !('setNumber'in payload.history[0].logs[0])&&!('isSharedWorkout'in payload.history[2])&&!('skipEvents'in payload.history[1]),
 cloudNoPhotos:!JSON.stringify(raw).includes('data:image')&&restored.photos.length===0,
 remainsParked:restored.active===null&&restored.strideBackupRecovery.restMs===30000,
 noMutation:old===JSON.stringify(src)
};
assert(Object.values(facts).every(Boolean),JSON.stringify(facts));
const minute=api.unpackWorkout(restored.strideBackupRecovery,NOW+3600000);
assert.equal(minute.cardioTimer.start,NOW+3600000-60000);
assert.equal(minute.cardioTimer.end,NOW+3600000+360000);
assert.equal(minute.rest,NOW+3600000+30000);
const pack=n=>api.snapshot(fixture(n),NOW);
const bytes=x=>new TextEncoder().encode(JSON.stringify(x)).length;
let lo=0,hi=1000;
assert.throws(()=>pack(hi),/trop volumineuse/);
while(hi-lo>1){let i=(hi+lo)>>1;try{pack(i);lo=i;}catch(e){if(!/trop volumineuse/.test(e.message))throw e;hi=i;}}
const safe=bytes(pack(lo));assert(safe<=220000);assert.throws(()=>pack(hi),/trop volumineuse/);
const verifyBoundary=char=>{
 const profile=fixture(6);profile.data.theme='';const b=bytes(api.snapshot(profile,NOW));
 const size=220000-b;const n=Buffer.byteLength(char);
 profile.data.theme=char.repeat(Math.floor(size/n))+'x'.repeat(size%n);
 assert.equal(bytes(api.snapshot(profile,NOW)),220000);
 profile.data.theme+='x';assert.throws(()=>api.snapshot(profile,NOW),/trop volumineuse/);
};
verifyBoundary('é');verifyBoundary('😀');
console.log(JSON.stringify({facts,exactUtf8Boundary:220000,normalSessionsAccepted:lo,firstRejected:hi,largestAcceptedSyntheticBytes:safe,transportCalled:false,noCloudPublication:true}));
