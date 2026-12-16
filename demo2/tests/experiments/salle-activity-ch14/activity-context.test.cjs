'use strict';
const a=require('node:assert/strict'),test=require('node:test');
const {read,advice,fields}=require('./activity-context.cjs');
const now=1780000000000;
const bike={context:'ebike',assistance:'high',daysPerWeek:5,minutes:30,effort:'easy'};
const event={context:'ebike',affected:'legs',effort:'hard',usualComparison:'more-than-usual',endedAt:now-1};
test('legacy or unknown versions are neutral',()=>{for(const value of [undefined,null,[],false,{}, {version:2,habits:{ebike:bike}}, {habit:bike}])a.deepEqual(read(value),{version:1,habits:{}});});
test('four concurrent bounded habits, assistance limited to ebike and no inferred effects',()=>{
 const value={version:1,habits:{work:{context:'work-physical',assistance:'high',daysPerWeek:4,minutes:600,effort:'hard'},walk:{context:'walk',minutes:41,daysPerWeek:'3'},bike:{context:'bike',assistance:'medium',effort:'easy'},ebike:bike}};
 const normalized=read(value); a.deepEqual(Object.keys(normalized.habits),['work','walk','bike','ebike']);
 a.equal(normalized.habits.walk.daysPerWeek,null);a.equal(normalized.habits.bike.assistance,undefined);
 a.deepEqual(normalized.habits.ebike,bike);a.equal(advice(value,['quads'],now),null);
 a.deepEqual(read(normalized),normalized);a.equal(read(JSON.parse(JSON.stringify(value))).habits.ebike.assistance,'high');
 const text=fields(value,now);a.match(text,/Mon travail/);a.match(text,/Trajets à vélo musculaire/);a.match(text,/Assistance habituelle/);
});
test('unusual event advice explicit recent matching body only',()=>{
 const value={version:1,event,habits:{ebike:bike}};
 a.match(advice(value,['quads'],now),/vélo électrique.*jambes.*ne modifie pas/);
 a.equal(advice(value,['chest'],now),null);
 for(const change of [{effort:'moderate'},{usualComparison:'usual'},{affected:'pain'},{context:'sport'},{endedAt:now+1},{endedAt:now-86400001}])a.equal(advice({...value,event:{...event,...change}},['quads'],now),null);
 a.ok(advice({...value,event:{...event,endedAt:now-86400000}},['quads'],now));
 a.deepEqual(read(value).event,event);
});
test('unknown fields do not leak into profile and are never rendered',()=>{
 const bad={version:1,habits:{bike:{context:'bike',effort:'<x>',daysPerWeek:8,minutes:961,tags:['raw']},work:{context:'medical'},evil:{context:'walk'}},event:{...event,extra:'<x>'}};
 a.deepEqual(read(bad).habits,{bike:{context:'bike',minutes:null,daysPerWeek:null,effort:null}});
 a.doesNotMatch(fields(bad),/<x>/);a.deepEqual(read(bad).event,event);
});

test('unknown fields or newer records are read-only, not silently rewritten',()=>{
 const {compatible}=require('./activity-context.cjs'),clean=read({version:1,habits:{ebike:bike},event});
 a.equal(compatible(undefined),true);a.equal(compatible(clean),true);
 for(const x of [{...clean,version:2},{...clean,extra:true},{...clean,habits:{...clean.habits,car:{context:'car'} }},
  {...clean,habits:{ebike:{...bike,origin:'other'}}},{...clean,habits:{ebike:{...bike,daysPerWeek:'5'}}},{...clean,event:{...event,source:'import'}}]){
  const before=JSON.stringify(x);a.equal(compatible(x),false);a.equal(advice(x,['quads'],now),null);a.equal(JSON.stringify(x),before);
 }
});
