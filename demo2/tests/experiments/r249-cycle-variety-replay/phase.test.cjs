'use strict';
const assert=require('node:assert/strict');
const {phaseComplement:choose}=require('./phase.cjs');
const plans=require('./capture.json').stock;
const byKey={pec:'fly',ham:'kneeFlex',lyingham:'kneeFlex',standingham:'kneeFlex',cablefly:'fly'};
const region={fly:'chest',kneeFlex:'hamstrings'};
const meta=k=>byKey[k]&&({family:byKey[k],credits:{[region[byKey[k]]]:1},skill:1});
const rows=(n)=>plans[n-1].plan.filter(k=>k!=='bike').map(k=>{
 const [sets,reps,rest]=plans[n-1].setRepsRest[k];
 return {k,sets,reps,rest,minutes:(sets*(rest+35))/60};
});
const done=(week,ws,k='pec',x={})=>({week,slot:ws,venue:'fixture',complete:true,comparable:true,
 rows:[{k,prescribed:true,complete:true,actualSets:2,expectedSets:2}],...x});
const blocked=[];
let checked=0;
function opts(n=8,patch={}){
 const b=rows(n), lower=patch.slot==='lowerB';
 return {week:3,cycleWeeks:5,slot:'upper',venue:'fixture',baseline:b,anchors:lower?['hip','leg']:['press','row'],
  history:[done(2,'upper')],eligible:k=>!blocked.includes(k),meta,allowed:true,
  variationFamilies:[lower?'kneeFlex':'fly'],
  allocate:(a,z)=>b.map(r=>r.k===a?{...r,k:z}:{...r}),...patch};
}
const first=choose(opts()); assert.equal(first.to,'cablefly');assert.equal(first.compareLoad,false);checked++;
const lower=choose(opts(9,{slot:'lowerB',anchors:['hip'],history:[done(2,'lowerB','ham')]}));
assert.equal(lower.to,'lyingham');assert.deepEqual(lower.rows.map(r=>r.k),rows(9).map(r=>r.k==='ham'?'lyingham':r.k));checked++;
const follow=[done(2,'upper'),done(3,'upper','cablefly')];
for(const w of [4,5]){assert.equal(choose(opts(14,{week:w,history:follow})).to,'cablefly');checked++;}
assert.equal(choose(opts(14,{week:5,cycleWeeks:8,history:[done(4,'upper','cablefly')]})),null);checked++;
for(const [n,p] of [
 [8,{allowed:false}],[8,{week:2}],[8,{week:6}],[8,{cycleWeeks:6}],
 [8,{anchors:['press','pec']}],[8,{anchors:['missing']}],[8,{venue:'another'}],
 [8,{history:[done(2,'upper'),done(2,'upper')]}],[8,{history:[done(2,'upper','pec',{complete:false})]}],
 [8,{history:[done(2,'upper','pec',{comparable:false})]}],
 [8,{history:[{...done(2,'upper'),rows:[{k:'pec',prescribed:true,complete:true,actualSets:2,expectedSets:3}]}]}],
 [8,{week:4,history:[done(2,'upper')]}],[8,{variationFamilies:['kneeFlex']}],[5,{}],
 [8,{eligible:k=>k!=='cablefly'}],[8,{meta:k=>k==='cablefly'?{...meta(k),skill:2}:meta(k)}],
 [8,{meta:k=>k==='cablefly'?{...meta(k),credits:{chest:1,shoulders:.5}}:meta(k)}],
 [8,{allocate:(a,z)=>opts().allocate(a,z).map(r=>r.k===z?{...r,rest:r.rest+1}:r)}],
 [8,{allocate:(a,z)=>opts().allocate(a,z).map(r=>r.k==='press'?{...r,sets:r.sets+1}:r)}],
 [8,{allocate:(a,z)=>opts().allocate(a,z).reverse()}]
]){assert.equal(choose(opts(n,p)),null);checked++;}
const seed=rows(8);
const input=opts(8,{baseline:seed});
const before=JSON.stringify(input);choose(input);assert.equal(JSON.stringify(input),before);checked++;
process.stdout.write(checked+' phase-complement scenarios passed (capture replay, not app integration).\n');
