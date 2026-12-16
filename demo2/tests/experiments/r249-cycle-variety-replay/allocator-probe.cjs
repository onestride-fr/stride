'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const {phaseComplement:choose}=require('./phase.cjs');
const source=fs.readFileSync(process.argv[2],'utf8');
const read=name=>{
 const n=source.indexOf('function '+name+'(');if(n<0)throw Error(name);
 if(name==='doseCost'||name==='muscleFor'||name==='muscleCredits'||name==='strideCompound')return source.slice(n,source.indexOf('\n',n));
 const end=source.indexOf('\n}',n);if(end<0)throw Error(name+' end');
 return source.slice(n,end+2);
};
const decl=name=>source.split('\n').find(l=>l.startsWith('const '+name+'='));
let banned=new Set();
const stub={
 d:{level:'regular'},strideQaOrdinaryVolumeToken:Symbol('not used'),
 safeAvailable:k=>!banned.has(k),isTimed:k=>k==='bike',E:{},
 // Deterministic fixtures for upstream availability, load history and scheduling.
 weekKinds:()=>['upper','lowerA','lowerB'],resolveGymTemplate:a=>a,sportTemplate:(p,i,t)=>t,
 sessionTemplate:(p,i)=>i===0?['press','row','pec','shoulder','curl']:['hip','leg','ham','calf'],
 plannedSets:()=>2,goalCap:()=>14,strideWeeklyTarget:()=>10,strideSetPriority:()=>2,
 stridePrefersThreeSets:()=>false,strideEligiblePPL:()=>false,strideJunior:()=>false,
 strideKnownUnilateral:()=>false,strideGymSeriesPreference:()=>'',strideLiftTechniqueState:()=>'',
 strideStrengthPhaseAnchors:new Set(),strideForceLabPick:()=>null
};
const rt=vm.runInNewContext(['movementPatterns','primaryMuscles','assistance'].map(decl).concat(
 ['strideSeriesBudget','strideCoachRestFor','strideSeriesMinutes','doseCost','muscleFor','muscleCredits','strideCompound'].map(read),
 '({budget:strideSeriesBudget, credits:muscleCredits, patterns:movementPatterns})').join('\n'),stub);
const now=Date.UTC(2026,11,16),p={frequency:3,focus:'glutes'};
const upper=['press','row','pec','shoulder','curl'], lower=['hip','leg','ham','calf'];
function scenario(keys,anchors,family,old,newKey,state={}){
 const dose=pool=>rt.budget(p,pool,now,{counts:state.counts||{},recent:new Set(),factor:state.factor??1,budget:state.time??55});
 const baseline=dose(keys), replacement=dose(keys.map(k=>k===old?newKey:k));
 const slot=keys[0];
 return {baseline,replacement,decision:choose({week:3,cycleWeeks:5,slot,venue:'fixture',baseline,anchors,
  history:[{week:2,slot,venue:'fixture',complete:true,comparable:true,
   rows:[{k:old,prescribed:true,complete:true,actualSets:2,expectedSets:2}]}],
  eligible:k=>!banned.has(k),allowed:true,variationFamilies:[family],
  meta:k=>({family:rt.patterns[k],credits:rt.credits(k),skill:1}),
  allocate:(a,b)=>dose(keys.map(k=>k===a?b:k))})};
}
const u=scenario(upper,['press','row'],'fly','pec','cablefly');
assert.equal(u.decision.to,'cablefly');assert.ok(u.baseline.find(r=>r.k==='press'));assert.ok(u.baseline.find(r=>r.k==='row'));
assert.deepEqual(u.decision.rows.map(r=>r.k),u.baseline.map(r=>r.k==='pec'?'cablefly':r.k));
const l=scenario(lower,['hip','leg'],'kneeFlex','ham','lyingham');
assert.equal(l.decision,null);assert.equal(l.baseline.find(r=>r.k==='ham').rest,90);
assert.equal(l.replacement.find(r=>r.k==='lyingham').rest,75);
const t=scenario(upper,['press','row'],'fly','pec','cablefly',{time:15});
assert.ok(!t.baseline.some(r=>r.k==='pec'));assert.equal(t.decision,null);
const exhausted=scenario(upper,['press','row'],'fly','pec','cablefly',{counts:{chest:14}});
assert.equal(exhausted.decision,null);
banned.add('cablefly');assert.equal(scenario(upper,['press','row'],'fly','pec','cablefly').decision,null);
console.log('5 scenarios with exact r252 allocator (upstream fixtures): cable fly passes; lying leg curl refused (90 s → 75 s); time, volume and exclusions safe.');
