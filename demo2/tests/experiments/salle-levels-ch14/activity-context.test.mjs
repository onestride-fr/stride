import test from 'node:test';
import assert from 'node:assert/strict';
import {readActivityContext as read,declaredActivityAdvice as advice} from './activity-context.mjs';
const now=1780000000000;
const event={context:'ebike',endedAt:now-60000,effort:'hard',usualComparison:'more-than-usual',affected:'legs'};
const e=(fields={})=>({event:{...event,...fields}});
test('legacy, empty and invalid shapes are neutral',()=>{
 for(const x of [undefined,null,[],0,'hard',{habit:{context:'cycling'},event:{}}]){
  assert.deepEqual(read(x,now),{habit:null,event:null});assert.equal(advice(x,['quads'],now),null);
 }
});
test('habit is optional, assistance scoped only to electric bike; no coercion',()=>{
 for(const context of ['work-seated','work-standing','work-physical','walk','bike','ebike']){
  const input={habit:{context,assistance:'high',daysPerWeek:'5',minutes:2000,effort:'easy'}};
  assert.deepEqual(read(input,now).habit,{context,assistance:context==='ebike'?'high':null,daysPerWeek:null,minutes:null,effort:'easy'});
  assert.equal(advice(input,['quads'],now),null);
 }
});
test('same-day hard and unusually difficult explicitly reported, relevant area only',()=>{
 assert.match(advice(e(),['quads'],now),/vélo électrique.*jambes.*tu peux suivre/);
 assert.equal(advice(e(),['chest','back'],now),null);
 assert.match(advice(e({context:'work-physical',affected:'upper'}),['chest'],now),/travail.*haut/);
 assert.match(advice(e({affected:'whole'}),['core'],now),/corps/);
});
test('never infers from hard alone, habitual comparison, assumed area or assistance',()=>{
 for(const change of [{effort:'easy'},{effort:'moderate'},{usualComparison:'usual'},{usualComparison:undefined},{affected:undefined},{affected:'lower'}, {context:undefined}]){
  assert.equal(advice({...e(change),habit:{context:'ebike',assistance:'off',daysPerWeek:7,effort:'easy'}},['quads'],now),null);
 }
});
test('recent declared activity only and no mutations',()=>{
 const x=Object.freeze({event:Object.freeze(event)});
 assert.ok(advice(x,['glutes'],now));assert.deepEqual(x,e());
 assert.equal(advice(e({endedAt:now+1}),['quads'],now),null);
 assert.ok(advice(e({endedAt:now-86400000}),['quads'],now));
 assert.equal(advice(e({endedAt:now-86400001}),['quads'],now),null);
});
