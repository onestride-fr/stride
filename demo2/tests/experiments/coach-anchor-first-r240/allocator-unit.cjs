'use strict';
const f=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const [basePath,newPath,evidencePath]=process.argv.slice(2);
const base=f.readFileSync(basePath,'utf8'),candidate=f.readFileSync(newPath,'utf8');
const proof=JSON.parse(f.readFileSync(evidencePath,'utf8'));
const code=(h,x,y)=>{const a=h.indexOf(x),b=h.indexOf(y,a+x.length);assert(a>=0&&b>a);return h.slice(a,b)};
const newDecision=code(candidate,'const strideQaAnchorStation=','function coachPrescription(');
const cases=[];
const motion={press:'pushH',incline:'incline',dbpress:'pushH',row:'pullH',lat:'pullV',leg:'squat',hip:'hipExt',pal:'antiRotate',tri:'tri',lateral:'lateral'};
const muscle={press:'chest',incline:'chest',dbpress:'chest',row:'back',lat:'back',leg:'quads',hip:'glutes',pal:'core',tri:'triceps',lateral:'shoulders'};
const extras={press:{shoulders:.5,triceps:.5},dbpress:{shoulders:.5,triceps:.5},incline:{shoulders:.5,triceps:.5},row:{shoulders:.25,biceps:.5},lat:{biceps:.5},leg:{glutes:.5}};
const test=(label,focus,kind,pool,counts,opt,claim)=>{
 const profile={level:opt.level||'regular'};
 const supports=new Set(opt.confirmed||pool),blocked=new Set(opt.blocked||[]);
 const h={
  d:profile,E:Object.fromEntries(pool.map(k=>[k,['','',k==='pal'?'8 par côté':'10–15']])),
  movementPatterns:motion,weekKinds:()=>[kind],resolveGymTemplate:a=>a,
  sportTemplate:(_p,_i,t)=>t,sessionTemplate:()=>pool,
  weeklyCounts:()=>counts,recentMuscles:()=>new Set(),muscleFor:k=>muscle[k],
  muscleCredits:k=>({[muscle[k]]:1,...(extras[k]||{})}),exercisePresent:k=>supports.has(k),
  safeAvailable:k=>!blocked.has(k),isTimed:()=>false,stridePrefersThreeSets:()=>profile.level!=='beginner',
  strideEligiblePPL:()=>false,goalCap:(_p,m)=>m==='chest'?14:10,strideWeeklyTarget:()=>8,
  strideSeriesMinutes:(n,rest)=>n?n+(n-1)*rest/60+2:0,
  strideCompound:k=>!['pal','tri','lateral'].includes(k),
  strideKnownUnilateral:()=>false,plannedSets:(_p,k)=>opt.desired?.[k]??(profile.level==='beginner'?2:3),
  strideGymSeriesPreference:()=>'',strideJunior:()=>false,strideCoachRestFor:k=>k==='pal'?60:90,
  strideSetPriority:(_p,k)=>k==='chest'?5:1,strideLiftTechniqueState:()=>'',strideStrengthPhaseAnchors:new Set(),
  strideStrengthPhaseCandidate:()=>'',strideForceLabPick:()=>null, Set
 };
 const b=vm.runInNewContext(code(base,'function strideSeriesBudget(','function strideComparableProgramSample(')+';strideSeriesBudget',h);
 const c=vm.runInNewContext(code(candidate,'function strideSeriesBudget(','function strideComparableProgramSample(')+newDecision+';strideQaAnchoredChoice',h);
 const p={focus,completed:2,frequency:3},o={counts,maxExercises:pool.length,budget:opt.time??54,factor:1,qaColdCeil:{tri:2}};
 const first=b(p,pool,Date.now(),o), after=c(p,Date.now(),kind,pool,first,o);
 assert.equal(after?.anchor??null,claim,label);
 if(after){
  const found=after.rows.find(x=>x.k===claim);assert(found.sets>=2,label);
  assert(after.rows.length<=first.length);assert(after.rows.reduce((n,x)=>n+x.sets,0)<=first.reduce((n,x)=>n+x.sets,0));
  for(const [m,taken] of Object.entries(counts))if(taken<=h.goalCap(p,m)){
   const add=after.rows.reduce((n,x)=>n+x.sets*(h.muscleCredits(x.k)[m]||0),0);
   assert(add+taken<=h.goalCap(p,m)+1e-8,label+' '+m);
  }
 }
 cases.push({label,old:first.map(x=>[x.k,x.sets]),new:after?.rows.map(x=>[x.k,x.sets])??null});
};
const witness=proof['trace-partial'].witness;
for(const n of [9,18]){
  const p=witness[n];assert(p.trace[0].can2&&!p.trace[0].can3&&p.trace[2].threeAllocated);
  test('archive partial No. '+n,'chest','upperB',['press','lat','row','tri','pal'],p.counts,{},'press');
}
test('extreme overlap no press','chest','upperB',['press','tri','pal'],{shoulders:10,triceps:3.5,core:6},{},null);
test('triceps hard ceiling no press','chest','upperB',['press','tri','pal'],{shoulders:8,triceps:9.5,core:6},{},null);
test('already adequate press stays unchanged','chest','upperA',['press','tri','pal'],{shoulders:8,triceps:3},{},null);
test('Back vertical witness','back','upperB',['lat','row','tri','pal'],{back:8,biceps:3,core:6},{},'lat');
test('Back horizontal witness','back','upperA',['row','tri','pal'],{back:8,biceps:3,core:6},{},'row');
test('Glute hinge witness','glutes','lowerA',['hip','tri','pal'],{glutes:8,core:6},{},'hip');
test('Upper push witness','upper','upperA',['press','tri','pal'],{shoulders:9,triceps:3,core:6},{},'press');
test('Balanced lower repère witness','balanced','fullA',['leg','tri','pal'],{quads:8,glutes:3,core:6},{},'leg');
test('Advanced pull when unrelated accessory wants 3','back','upperB',['lat','tri','pal'],{back:8,biceps:3,core:6},{level:'advanced'},'lat');
test('Beginner already allocates feasible two','glutes','lowerA',['hip','tri','pal'],{glutes:8,core:6},{level:'beginner'},null);
test('unconfirmed press remains unavailable to new rule','chest','upperB',['press','tri','pal'],{shoulders:9,triceps:3},{confirmed:['tri','pal']},null);
test('blocked press stays ruled out','chest','upperB',['press','tri','pal'],{shoulders:9,triceps:3},{blocked:['press']},null);
test('one desired repère set is never forced to two','chest','upperB',['press','tri','pal'],{shoulders:9,triceps:3},{desired:{press:1}},null);
test('no rescue if budget only supports two non-anchor sets','chest','upperB',['press','pal'],{shoulders:9,triceps:3},{time:4},null);
console.log(JSON.stringify({cases:cases.length,proof:cases},null,2));
