'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs');
const html=fs.readFileSync('demo2/index.html','utf8');
const a=html.indexOf('function strideShortWeekPair('),b=html.indexOf('\nfunction strideCompactOppositeRows(',a);
assert(a>=0&&b>a);
const now=Date.UTC(2026,1,5,18),p={id:'fake',focus:'balanced',secondary:['chest','legs'],frequency:2,completed:1,strideWeekdays:[1,4]};
const venue='Salle fictive',d={program:p,level:'regular',strideResistanceExperience:'familiar',strideGymConfirmed:true,coachScreen:'none'};
const muscles={press:'chest',row:'back',lat:'back',leg:'quads'};
const goals={chest:['chest'],legs:['quads','hamstrings','glutes','calves']};
const create=new Function('d','gyms','goalMuscles','gymName','methodFor','strideProgramLayout','strideAtHome','strideJunior','strideAge',
 'coachScreenAllows','strideCheckedWeekdays','priorityRegion','strideHistoryHealthSignal','strideSeriesLogged','muscleFor','exercisePresent','safeAvailable',
 html.slice(a,b)+'\nreturn strideShortWeekPair;');
let available=true;
const f=create(d,{},goals,()=>venue,()=> 'full',()=>'',()=>false,()=>false,()=>35,()=>true,k=>k,
 g=>g==='legs'?'lower':g==='chest'?'upper':'balanced',()=>false,z=>z.reps>0,k=>muscles[k],k=>k!=='leg'||available,()=>true);
const row=(k,sets=3)=>({k,sets,rest:90,reps:'8–12',minutes:sets===3?9:11});
const stock=[row('lat'),row('press')],pool=['lat','press','leg'];
let calls=0;
function evalCase(records){
 d.history=[{programId:p.id,sessionNumber:1,gym:venue,end:now-86400000,closureKind:'finished',logs:records.flatMap(k=>[1,2,3].map(setNumber=>({k,reps:10,feel:'normal',setNumber})))}];
 return f(p,'fullB',25,now,pool,stock,(keys,limits)=>{
  calls++;
  assert.equal(limits.leg,3);
  return keys.slice(0,2).map(k=>row(k,limits[k]||3));
 });
}
assert.deepEqual(evalCase(['press','row']).rows,[row('press'),row('leg')]);
assert.deepEqual(evalCase(['press']),{missing:'legs',reason:'budget'});
assert.equal(calls,1);
available=false;
assert.deepEqual(evalCase(['press','row']),{missing:'legs',reason:'equipment'});
assert.equal(calls,1);
console.log('CH13: protects the only direct back exposure, refuses an unconfirmed station, and caps the admitted region to the displaced slot.');
