'use strict';
const assert=require('node:assert/strict'),{test}=require('node:test');
const {createAnchorReceipt}=require('./receipt.cjs');
function fixture(){
 const at=1_798_000_000_000;
 const ctx={owner:'fake-a',programId:'programme-a',sessionNumber:3,workoutStart:at,venue:'Salle fictive',key:'row',sets:3,rest:90};
 const e=(type,delta,other)=>({...ctx,type,at:at+delta,...other});
 const events=[e('attest-station',1000,{station:'rameur-1',loadKind:'external'}),
  e('set-confirmed',10000,{number:1}),e('rest-elapsed',100000,{number:1,timerStartedAt:at+10000,origin:'exercise-rest'}),
  e('set-confirmed',120000,{number:2}),e('rest-elapsed',210000,{number:2,timerStartedAt:at+120000,origin:'exercise-rest'}),
  e('set-confirmed',232000,{number:3}),e('confirm-technique',240000,{techniqueOk:true})];
 const archived={programId:ctx.programId,sessionNumber:3,start:at,end:at+250000,gym:ctx.venue,closureKind:'finished',
  logs:events.filter(z=>z.type==='set-confirmed').map(z=>({k:'row',gym:ctx.venue,status:'complete',setNumber:z.number,kg:20,date:z.at}))};
 return [ctx,events,archived];
}
test('exact explicit session proof yields one adapter receipt, read only',()=>{
 const f=fixture(), before=JSON.stringify(f),r=createAnchorReceipt(...f);
 assert.equal(r.station,'rameur-1');assert.equal(r.restSeconds,90);assert.equal(r.key,'row');
 assert.equal(JSON.stringify(f),before);
});
[
 ['wrong profile',(c,e)=>e[2].owner='fake-b'],
 ['same exercise on a different station unconfirmed',(c,e)=>delete e[0].station],
 ['assisted instead of confirmed external',(c,e)=>e[0].loadKind='assist'],
 ['replies uncertain about technique',(c,e)=>e.at(-1).techniqueOk=false],
 ['seconds set but timer skipped',(c,e)=>e[2].skipped=true],
 ['a timer adjustment makes rest non comparable',(c,e)=>e[4].changed=true],
 ['extra elapsed does not imply exercise rest',(c,e)=>e[2].origin='inter-exercise'],
 ['attestation before last set',(c,e)=>e.at(-1).at=e[3].at],
 ['missing post-series review',(c,e)=>e.pop()],
 ['missing rest attestation',(c,e)=>e.splice(4,1)],
 ['event for earlier workout',(c,e)=>e[3].workoutStart--],
 ['timer not linked to validated set',(c,e)=>e[2].timerStartedAt--],
 ['workout reopened at another venue',(c,e,h)=>h.resumeEvents=[{}]],
 ['performed with pain even on another exercise',(c,e,h)=>h.logs.push({k:'hip',feel:'pain'})],
 ['beyond session end',(c,e)=>e[5].at+=60000],
 ['duplicate or replayed validation',(c,e)=>e[3]=structuredClone(e[1])],
 ['partial closure',(c,e,h)=>h.partial=true],
 ['unknown pre-restart time',(c,e,h)=>h.start--],
 ['archive disagrees with live validation',(c,e,h)=>h.logs[1].date++],
 ['counterweight',(c,e,h)=>h.logs[1].loadKind='assistance'],
 ['exercise replaced then restored',(c,e,h)=>h.skipEvents=[{k:'row2',replacement:'row'}]],
 ['no performed load',(c,e,h)=>h.logs[0].kg=0],
 ['late write on active session',(c,e,h)=>h.active=true],
].forEach(([name,mutate])=>test(name,()=>{let f=fixture();mutate(...f);assert.equal(createAnchorReceipt(...f),null)}));
test('two actual proof contracts round-trip into the exact QA Coach adapter; stale proof abstains',()=>{
 const {evidence}=require('./native-anchor-evidence.cjs');
 const day=86400000, base=fixture()[0].workoutStart;
 const dose={sets:3,reps:'8–12',rest:90};
 const pairs=[0,5].map((days,i)=>{
  const [c,e,h]=fixture(),delta=day*days;
  c.workoutStart+=delta;c.sessionNumber=i+1;
  h.start+=delta;h.end+=delta;h.sessionNumber=i+1;h.feedback={difficulty:'normal'};
  h.logs=h.logs.map(z=>({...z,date:z.date+delta,reps:8,feel:'normal'}));
  h.originalPrescription={row:dose};
  for(let event of e){
   event.sessionNumber=c.sessionNumber;event.workoutStart=c.workoutStart;event.at+=delta;
   if(event.timerStartedAt)event.timerStartedAt+=delta;
  }
  return [h,createAnchorReceipt(c,e,h)];
 });
 const args={now:base+8*day,key:'row',programId:'programme-a',venue:'Salle fictive',station:'rameur-1',nextNumber:3,
  dose,experience:'regular',goal:'muscle'};
 const histories=pairs.map(p=>p[0]),receipts=pairs.map(p=>p[1]),snapshot=JSON.stringify([histories,receipts]);
 assert.equal(evidence(histories,args,receipts).phase,'one_more_rep_same_load');
 assert.equal(evidence(histories,args,[receipts[0],receipts[0]]).phase,'observe');
 assert.equal(JSON.stringify([histories,receipts]),snapshot);
});
