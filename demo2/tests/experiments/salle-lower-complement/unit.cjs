'use strict';
const fs = require('node:fs');
const lib=require('./lower-complement.cjs');
const text=fs.readFileSync(process.argv[2],'utf8');
const start=text.indexOf('function strideSeriesBudget('),end=text.indexOf('\nfunction ',start+10);
if(start<0||end<0)throw Error('Missing allocator');
const helper="const names=['leg','legext','ham','hip','calf','hack','belt','lyingham','rdl'], E=Object.fromEntries(names.map(k=>[k,[k,'muscle','10–15']]));\nconst prime={leg:'quads',hack:'quads',belt:'quads',legext:'quads',ham:'hamstrings',lyingham:'hamstrings',hip:'glutes',calf:'calves',rdl:'hamstrings'};\nconst movementPatterns={leg:'squat',hack:'squat',belt:'squat',legext:'extension',ham:'flexion',hip:'hipExt',calf:'ankle',lyingham:'flexion',rdl:'hinge'};\nconst muscleFor=k=>prime[k],muscleCredits=k=>({[prime[k]]:1,...(['squat','hinge'].includes(movementPatterns[k])?{glutes:.5}:{})});\nconst isTimed=()=>false,safeAvailable=k=>names.includes(k),strideCompound=k=>['squat','hinge','hipExt'].includes(movementPatterns[k]);\nconst strideKnownUnilateral=()=>false,strideGymSeriesPreference=()=>'',strideLiftTechniqueState=()=>'',strideForceLabPick=()=>null;\nconst strideStrengthPhaseAnchors=new Set(),strideStrengthPhaseCandidate=()=>'',strideEligiblePPL=()=>false;\nconst d={level:'advanced'};const strideJunior=()=>false,strideCoachRestFor=k=>strideCompound(k)?90:60;\nconst strideSeriesMinutes=(n,rest)=>n?Math.ceil(1.5+n*(45+rest)/60):0;\nconst plannedSets=p=>p.want,stridePrefersThreeSets=()=>false,goalCap=(p,m)=>p.cap[m]||10,strideWeeklyTarget=()=>10;\nconst strideSetPriority=()=>1,weekKinds=()=>['lowerA','lowerB'],resolveGymTemplate=x=>x,sportTemplate=(p,i,t)=>t,sessionTemplate=()=>names;";
const alloc=Function(helper+'\n'+text.slice(start,end)+'\n return strideSeriesBudget')();
const result=(()=>{const now=Date.UTC(2026,11,15,12);
function check(x,msg){if(!x)throw Error(msg)}
const fake=performed=>({programId:'cycle',sessionNumber:6,gym:'gym',sessionKind:'lowerA',end:now-3*86400000,feedback:{difficulty:'normal'},logs:performed.flatMap(k=>[1,2].map(setNumber=>({k,gym:'gym',kg:45,reps:9,status:'complete',feel:'normal',setNumber}))),originalPrescription:Object.fromEntries(performed.map(k=>[k,{sets:2}]))});
const counts={scenarios:0,corrected:0,hardRefusals:0,fixture:null};
for(const want of [2,3])for(const budget of [15,20,25,30,45,60,90])for(const cap of [4,6,8,10])for(const already of [['leg','hip'],['leg'],['ham','hip'],['leg','ham'],['hip','calf']])for(const pool of [['leg','legext','ham','hip','calf'],['hack','legext','lyingham','hip','calf'],['leg','legext','hip','calf']]){
 const p={want,cap:{quads:cap,hamstrings:cap,glutes:cap,calves:cap}},opts={budget,counts:{},recent:new Set(),factor:1},allocate=t=>alloc(p,t,now,opts);
 const h=fake(already),input={history:[h],programId:'cycle',sessionNumber:6,venue:'gym',now,since:now-8*86400000,health:()=>false,baseline:allocate(pool),pool,allocate,allowed:()=>true};
 const snap=JSON.stringify(input);const ans=lib.chooseComplement(input);counts.scenarios++;
 check(JSON.stringify(input)===snap,'mutation');
 if(!ans)continue;
 counts.corrected++;
 const total=(a,k)=>a.reduce((x,r)=>x+r[k],0);
 check(total(ans.rows,'minutes')<=total(input.baseline,'minutes'),'budget');
 check(total(ans.rows,'sets')<=total(input.baseline,'sets'),'volume');
 check(ans.rows[0].k===input.baseline[0].k&&ans.rows[0].sets===input.baseline[0].sets,'anchor');
 if(!counts.fixture)counts.fixture={want,budget,cap,already,pool,baseline:input.baseline,result:ans};
 for(const fix of [h=>h.gym='changed',h=>h.partial=true,h=>h.shortened=true,h=>h.feedback.stopReason='pain',h=>h.once=true,h=>h.end=now+1000,h=>h.sessionNumber=5,h=>h.resumeEvents=[{fromGym:'other',toGym:'gym'}],h=>h.closureKind='interrupted',h=>h.originalPrescription={},h=>h.logs=h.logs.slice(0,1),h=>h.logs=h.logs.map(z=>({...z,status:'partial'}))]){
  const modified=JSON.parse(JSON.stringify(h));fix(modified);check(!lib.chooseComplement({...input,history:[modified]}),'invalid history');counts.hardRefusals++;
 }
}
check(counts.corrected>0,'unexercised'); return counts;})();
console.log(JSON.stringify(result,null,2));
