'use strict';
const assert=require('node:assert/strict');
const {selectPhaseAccessory: select}=require(process.argv[2]);
const d=86400000, now=100*d;
const row=k=>({k,sets:2,reps:'10–12',rest:90,minutes:6});
function rec(key,ordinal,date,more={}){
 return {programId:'p',sessionNumber:ordinal,sessionKind:'upperA',gym:'A',originalGym:'A',closureKind:'finished',
  end:date, originalPlan:[key],originalPrescription:{[key]:row(key)},feedback:{difficulty:'normal',fatigue:'medium'},
  logs:[1,2].map(setNumber=>({k:key,status:'complete',gym:'A',feel:'normal',reps:10,setNumber})),...more};
}
const make=()=>{
 const rows=['press','pec','row'].map(row);
 return {rows,allocate:(a,b)=>rows.map(x=>x.k===a?{...x,k:b}:x),info:()=>({allowed:true,confirmed:true,media:true,pattern:'fly',credits:{chest:1}}),
  history:[rec('pec',10,now-7*d),rec('pec',7,now-14*d),rec('cableflylow',2,now-12*d,{programId:'other'}),
   rec('cableflylow',3,now-10*d,{programId:'other'})],id:'p',venue:'A',n:3,i:12,kind:'upperA',focus:'chest',weeks:8,now,since:now-27*d,
  health:h=>!!h.health,dayKey:n=>Math.floor(n/d)};
};
let x=make();assert.deepEqual(select(x).rows.map(x=>x.k),['press','cableflylow','row']);
x=make();x.i=15;x.history.push(rec('cableflylow',13,now-5*d));assert.equal(select(x).key,'cableflylow');
x=make();x.focus='glutes';x.kind='lowerA';x.rows[1].k='kick';x.history=x.history.map(h=>rec(h.originalPlan[0]==='pec'?'kick':'cablekick',h.sessionNumber,h.end,{programId:h.programId,sessionKind:'lowerA'}));
assert.equal(select(x).key,'cablekick');
for(const [name,alter] of Object.entries({
 cold:x=>x.history=[],
 early:x=>x.i=9,
 wrongFocus:x=>x.focus='strength',
 sameDayPractice:x=>x.history[3].end=x.history[2].end,
 risky:x=>x.history[0].health=true,
 partial:x=>x.history[0].partial=true,
 bonus:x=>x.history[2].supplemental=true,
 oneoff:x=>x.history[2].once=true,
 wrongRoom:x=>x.history[1].gym='B',
 invalidInventory:x=>x.info=k=>({allowed:true,confirmed:k!=='cableflylow',pattern:'fly',credits:{chest:1},media:true}),
 missingMedia:x=>x.info=k=>({allowed:true,confirmed:true,pattern:'fly',credits:{chest:1},media:k!=='cableflylow'}),
 doseDrift:x=>x.allocate=(a,b)=>x.rows.map(q=>q.k===a?{...q,k:b,sets:3}:q),
 noAnchorSwap:x=>x.rows.unshift(x.rows.splice(1,1)[0]),
 duplicate:x=>x.history.push(rec('pec',13,now-d)),
 invalidNeighbour:x=>x.allocate=(a,b)=>x.rows.map(q=>q.k===a?{...q,k:b}:q.k==='row'?{...q,rest:91}:q),
 missingPrior:x=>x.i=15,
 wrongTechnique:x=>x.rows[1].techniqueGuidance=true,
})){x=make();alter(x);assert.equal(select(x),null,name);}
console.log('PHASE_ADMISSION 20/20, module contract only; do not claim native activation from stubs');
