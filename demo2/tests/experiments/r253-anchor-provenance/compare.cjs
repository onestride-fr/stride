'use strict';
const fs=require('node:fs');
const assert=require('node:assert/strict');
const {auditAnchor}=require('./evidence.cjs');
const files=process.argv.slice(2);
assert.equal(files.length,2);
function run(path){
 const all=fs.readFileSync(path,'utf8').trim().split('\n').filter(x=>x.startsWith('{')).map(JSON.parse);
 assert.equal(all.at(-1).naturalClosures,6);
 const sessions=all.filter(x=>x.capture).map(x=>x.capture);
 assert.equal(sessions.length,6);
 const cases=sessions.flatMap((session,i)=>[...new Set(session.logs.map(x=>x.k))].flatMap(k=>{
  const result=auditAnchor(session,k);
  assert.equal(result.admitted,false);
  if(result.reason!=='missing_native_attestation')return [];
  const rows=session.logs.filter(x=>x.k===k),dose=session.originalPrescription[k];
  assert.ok(!Object.hasOwn(session,'station')&&!Object.hasOwn(session,'techniqueOk')&&!Object.hasOwn(session,'actualRest'));
  return [{session:i+1,k,dose:[dose.sets,dose.reps,dose.rest],rows:rows.map(x=>[x.kg,x.reps,x.feel,x.status,x.setNumber]),
    elapsed:(rows[1].date-rows[0].date)/1000,keys:Object.keys(rows[0]).sort(),reason:result.reason}];
 }));
 assert.ok(cases.length>=1);
 return cases;
}
const [normal,quick]=files.map(run);
let control;
for(const a of normal)for(const b of quick){
 if(a.session===b.session&&a.k===b.k&&JSON.stringify([a.dose,a.rows,a.keys])===JSON.stringify([b.dose,b.rows,b.keys])&&a.elapsed-b.elapsed>30)
  control??={session:a.session,k:a.k,plannedRest:a.dose[2],normalTimestampGap:a.elapsed,quickTimestampGap:b.elapsed,commonRowFields:a.keys};
}
assert.ok(control,'no matched set pair showing different observed calendar gaps');
console.log(JSON.stringify({genuineSyntheticClosures:12,noProof:[normal.length,quick.length],control}));
