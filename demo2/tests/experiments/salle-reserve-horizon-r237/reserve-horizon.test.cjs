'use strict';
const assert=require('node:assert/strict');
const {reserveHorizon}=require('./reserve-horizon.cjs');
const o=(id,minutes,credits,anchors=[],eligible=true)=>({id,minutes,credits,anchors,eligible});
const anchor=(role,id,sets=2)=>({role,id,sets});
const required=(role,id,sets=2)=>({role,ids:[id],sets});
function example(accessory=5,cap=13){
 return {caps:{pec:cap,back:20},usage:[{day:0,credits:{pec:2}}],slots:[
  {day:2,minutes:45,required:[required('push','press')],options:[o('A+fly',42,{pec:4+accessory},[anchor('push','press')]),o('A',35,{pec:4},[anchor('push','press')])]},
  {day:4,minutes:30,required:[required('push','press'),required('pull','lat')],options:[o('accessories-only',15,{back:2}),o('B',28,{pec:4,back:4},[anchor('push','press'),anchor('pull','lat')])]},
  {day:8,minutes:45,required:[required('push','press')],options:[o('A3',35,{pec:4},[anchor('push','press')])]}
 ]};
}
assert.deepEqual(reserveHorizon(example()).plan,['A','B','A3']);
assert.deepEqual(reserveHorizon(example(1)).plan,['A+fly','B','A3']); // actual headroom, exact same anchors
assert.equal(reserveHorizon(example(1,11)).status,'insufficient-rolling-capacity');
const pain=example();pain.slots[1].options[1].eligible=false;
assert.equal(reserveHorizon(pain).status,'no-eligible-primary-option');
const time=example();time.slots[1].minutes=27;
assert.equal(reserveHorizon(time).status,'no-eligible-primary-option');
const material=example();material.slots[1].options[1].anchors[1].id='unconfirmed-row';
assert.equal(reserveHorizon(material).status,'no-eligible-primary-option');
assert.equal(reserveHorizon({...example(),maxNodes:1}).status,'search-limit');
const immutable=example();const snapshot=JSON.stringify(immutable);reserveHorizon(immutable);assert.equal(JSON.stringify(immutable),snapshot);
assert.throws(()=>reserveHorizon({...example(),usage:[{day:2,credits:{pec:1}}]}),/invalid factual/);
assert.throws(()=>reserveHorizon({...example(),usage:[{day:1,credits:{pec:0.5}}]}),/invalid factual/);
assert.throws(()=>reserveHorizon({...example(),slots:[example().slots[0],example().slots[0]]}),/invalid slot/);
assert.throws(()=>reserveHorizon({...example(),usage:[{day:1,credits:{unknown:1}}]}),/invalid factual/);
// Independent exhaustive arithmetic oracle; options known, no internal solver helpers.
let count=0, held=0, accepted=0, rejected=0;
for(let cap=8;cap<=25;cap++)for(let a=0;a<=9;a++)for(let gap=3;gap<=9;gap++)for(let input=0;input<=8;input++){
 const f=example(a,cap);f.usage[0].credits.pec=input;f.slots[2].day=4+gap;
 const targetDay=f.slots[2].day;
 const fits=(extra)=>input+4+extra<=cap&&input+8+extra<=cap&&4+(targetDay-4<7?4:0)+(targetDay-2<7?4+extra:0)+(targetDay<7?input:0)<=cap;
 const expected=fits(a)?'A+fly':fits(0)?'A':null;
 const decision=reserveHorizon(f);
 assert.equal(decision.plan?.[0]??null,expected);
 if(expected==='A+fly')accepted++;else if(expected==='A')held++;else rejected++;
 count++;
}
console.log(JSON.stringify({namedChecks:12,count,accepted,held,rejected}));
