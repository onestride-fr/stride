const assert=require('node:assert/strict');
const test=require('node:test');
const {create}=require('./recovery-observer');
function rig(){
 let t=1000,p=1000,view=true;
 const pilot=create({wall:()=>t,mono:()=>p,visible:()=>view});
 const a={i:0,s:1,plan:['press','row'],rest:91000,logs:[]};
 const step=(ms,mon=ms)=>{t+=ms;p+=mon;};
 const log=(n,actor=a)=>{
  const row={k:'press',setNumber:n,status:'complete',feel:'normal',date:t};actor.logs.push(row);
  pilot.accepted(actor,'press',row);
 };
 const open=(edit={},actor=a)=>{const prev=actor.rest;Object.assign(actor,{rest:0},edit);pilot.reopened(actor,prev);};
 log(1);
 return {a,step,log,open,pilot,samples:()=>pilot.samples(a,'press'),hide:()=>{view=false;pilot.invalidate();},show:()=>{view=true;pilot.invalidate();}};
}
test('records natural UI wait (not time between set validations)',()=>{ const x=rig();x.step(90000);x.open();x.step(8000);x.log(2);assert.equal(x.samples()[0].elapsedUiSeconds,90); });
test('faster resumption is observed but does not confer comparability',()=>{ const x=rig();x.step(5000);x.open();x.log(2);assert.equal(x.samples()[0].elapsedUiSeconds,5); });
test('hidden and resumed page does not certify the interval',()=>{const x=rig();x.hide();x.step(90000);x.show();x.open();x.log(2);assert.deepEqual(x.samples(),[]);});
test('wall clock drift or a new document is not a measurement',()=>{
 const x=rig();x.step(90000,5000);x.open();x.log(2);assert.deepEqual(x.samples(),[]);
 const y=rig(),other=structuredClone(y.a);y.step(90000);y.open({},other);y.log(2,other);assert.deepEqual(y.pilot.samples(other,'press'),[]);
});
test('changed slot or rescheduled deadline is not associated with the previous set',()=>{
 const x=rig();x.open({s:2});x.log(2);assert.deepEqual(x.samples(),[]);
 const y=rig();y.a.rest+=45000;y.step(135000);y.open();y.log(2);assert.deepEqual(y.samples(),[]);
});
test('invalidated after reopen and before next validation drops proof',()=>{const x=rig();x.step(90000);x.open();x.hide();x.show();x.log(2);assert.deepEqual(x.samples(),[]);});
test('invalid/repeated row does not duplicate evidence',()=>{const x=rig();x.step(90000);x.open();x.log(2);x.log(2);assert.equal(x.samples().length,1);});
test('native successful writer hands over proof once to its cloned active object',()=>{
 const x=rig();x.step(90000);x.open();
 const next=structuredClone(x.a),row={k:'press',setNumber:2,status:'complete',feel:'normal',date:91000};
 next.logs.push(row);
 x.pilot.accepted(next,'press',row,x.a);
 assert.deepEqual(x.samples(),[]);
 assert.equal(x.pilot.samples(next,'press')[0].elapsedUiSeconds,90);
});
