'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const h=fs.readFileSync(path.join(process.argv[2]||path.resolve(__dirname,'..'),'index.html'),'utf8');
const src=h.match(/function strideEndBonusCandidates\([^\n]*\)\{[\s\S]*?\n\}/)[0];
const run=new Function(src+`
const E={anchor:[],a:[],b:[],c:[],d1:[],e:[],f:[],g:[],x:[]};
const ms={anchor:'glutes',a:'glutes',b:'glutes',c:'glutes',d1:'glutes',e:'glutes',f:'back',g:'back',x:'chest'};
const a={plan:['anchor'],originalPlan:['anchor'],programId:'p',logs:[]};
const d={program:{id:'p',focus:'glutes',secondary:['back']}};
const goalMuscles={glutes:['glutes'],back:['back'],chest:['chest']},strideBonusGroups={glutes:1,back:1,chest:1};
const equipmentDeps={},strideQaOrdinaryVolumeToken={};let restricted=false,blocked=false;
const strideBonusEligible=()=>!blocked,strideBonusSlots=()=>3,strideAtHome=()=>false,muscleFor=k=>ms[k],strideUsesEffortClock=()=>false,strideRestComplementScores=()=>()=>0,strideRestKnownProgramKeys=()=>['anchor','f'],strideRestComplementFamily=k=>k,exercisePresent=()=>true,safeAvailable=k=>!restricted||ms[k]!=='glutes',strideCompound=()=>false;
const externalExposure=()=>({muscles:[],hard:false}),recentMuscles=()=>new Set(['glutes']),weeklyCounts=()=>({glutes:99}),strideSeriesLogged=()=>true,muscleCredits=k=>({[ms[k]]:1}),hardFatigue=()=>false,readinessState=()=>({factor:1}),eventContext=()=>({factor:1}),strideSeriesMinutes=()=>5;
const strideSeriesBudget=(p,[k],now,o)=>o.strideOrdinaryVolume===strideQaOrdinaryVolumeToken?[{k,sets:1,rest:60,reps:'10'}]:[];
const list=(group)=>strideEndBonusCandidates(a,group,[],null,{});
const first=list('program');const outside=list('glutes');restricted=true;const fallback=list('program');const forbidden=list('glutes');blocked=true;const stop=list('program');return {first,outside,fallback,forbidden,stop};
`);
const r=run();assert.equal(r.first.length,5);assert(r.first.every(x=>x.advisory&&x.sets===1&&['a','b','c','d1','e'].includes(x.k)));assert.equal(r.outside.length,5);assert.deepEqual(r.fallback.map(x=>x.k),['f','g']);assert.deepEqual(r.forbidden,[]);assert.deepEqual(r.stop,[]);console.log('BONUS-001: 5 options, advisory volume, programme fallback and restrictions OK');
