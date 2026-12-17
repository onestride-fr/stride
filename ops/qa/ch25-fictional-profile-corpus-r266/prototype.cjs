'use strict';
const assert=require('node:assert/strict'),path=require('node:path');
const {rows,native}=require('./fixtures.cjs'),api=require(path.resolve(process.argv[2]));
const dates=[17,18,29,42,66,74],exp=['','new','returning','familiar'],levels=['beginner','regular','advanced'];
assert.equal(rows.length,1008);assert.equal(new Set(rows.map(x=>x.id)).size,rows.length);
for(const value of dates)assert.ok(rows.some(x=>x.age===value));
for(const level of levels)for(const e of exp)
 for(const effort of [null,'moderate','hard'])assert.ok(rows.some(x=>x.level===level&&x.experience===e&&x.sports.effort===effort));
for(const value of ['off','low','medium','high'])for(const field of ['work-seated','work-standing','work-physical']){
 const group=rows.filter(x=>x.context.habits.ebike?.assistance===value&&x.context.habits.work?.context===field);
 assert.equal(group.length,36);
 assert.equal(new Set(group.map(x=>x.experience)).size,4);
}
const now=Date.parse('2026-01-05T18:00:00Z');
let scenarios=0;
for(const p of rows){
 const view=api.read(p.context);
 assert.deepEqual(view,p.context,p.id);
 assert.equal(api.advice(view,['quads','back'],now),null,p.id+' ordinary habits are never present fatigue');
 assert.ok(Object.values(view.habits).every(x=>Number.isSafeInteger(x.daysPerWeek)&&x.minutes>0),p.id);
 const bytes=JSON.stringify(view);assert.deepEqual(api.read(JSON.parse(bytes)),view,p.id);
 scenarios++;
}
const base=rows.find(p=>p.context.habits.ebike?.assistance==='high').context;
const event={context:'ebike',affected:'legs',effort:'hard',usualComparison:'more-than-usual',endedAt:now-3600000};
assert.match(api.advice({...base,event},['quads'],now),/ne modifie pas ta séance/);
assert.equal(api.advice({...base,event},['back'],now),null);
assert.equal(api.advice({...base,event:{...event,effort:'moderate'}},['quads'],now),null);
assert.equal(api.advice({...base,event:{...event,endedAt:now+1}},['quads'],now),null);
assert.equal(api.advice({...base,event:{...event,endedAt:now-86400001}},['quads'],now),null);
assert.equal(api.advice({...base,event:{...event,usualComparison:'usual'}},['quads'],now),null);
const unknown=api.read({version:1,habits:{work:{context:'work-seated',daysPerWeek:'5',minutes:100000,effort:'unknown'},
 ebike:{context:'ebike',daysPerWeek:5.5,minutes:0,assistance:'automatic',effort:'hard'},
 bike:{context:'bike',daysPerWeek:7,minutes:960,assistance:'high',effort:'hard'},email:'forbidden-fixture-key'}});
assert.deepEqual(unknown,{version:1,habits:{work:{context:'work-seated',daysPerWeek:null,minutes:null,effort:null},
 bike:{context:'bike',daysPerWeek:7,minutes:960,effort:'hard'},ebike:{context:'ebike',daysPerWeek:null,minutes:null,effort:'hard'}}});
assert.deepEqual(api.read({version:99,habits:base.habits}),{version:1,habits:{}});
console.log(JSON.stringify({scenarios,focus:'optional daily activity prototype only',nativePaths:native.map(x=>x.id),
 activationsInStock:false,boundaries:8}));
