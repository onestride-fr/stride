'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=process.argv[2]||path.resolve(__dirname,'..'),html=fs.readFileSync(path.resolve(root,'index.html'),'utf8');
const read=(a,b)=>{const lo=html.indexOf('function '+a+'('),hi=html.indexOf('function '+b+'(',lo);assert(lo>0&&hi>lo);return html.slice(lo,hi);};
const D=86400000,t=Date.UTC(2026,11,14,9),gym='Salle A',p={id:'cycle',started:t-35*D,completed:8,weeks:8,frequency:3,focus:'muscle',secondary:[]},d={history:[],program:p,level:'regular'};
let fatigue=false,safe=true;const {inspect}=require(path.resolve(root,'stride-coach-safety.js'));
const c=vm.runInNewContext(require('./coach-history-source.cjs')(html)+read('recordedSessions','weeklyCounts')+
  read('strideVolumeEvidence','strideCanChooseTraining')+read('strideProgressionDecision','strideHomeProgressionCue')+
  ';({plannedSets,strideStableRepEvidence,strideProgressionDecision})',{
  d,strideCoachHealth:inspect,gymName:()=>gym,isTimed:()=>false,safeAvailable:()=>safe,recentPainPatterns:()=>new Set(),
  movementPatterns:{press:'pushH'},muscleFor:()=> 'chest',strideGrowthGoal:()=>true,strideSetPriority:()=>2,
  hardFatigue:()=>fatigue,readinessState:()=>({factor:1,level:'normal'}),localDay:at=>new Date(at).toISOString().slice(0,10),
  dayNumber:k=>Date.parse(k+'T00:00:00Z')/D,performanceTrend:()=>({state:'plateau'}),performanceHistory:()=>[{sets:3}],
  cyclePhase:()=>({phase:'build'}),strideJunior:()=>false,strideAtHome:()=>false,stridePrefersThreeSets:()=>true,
  strideCompound:()=>true,externalExposure:()=>({hard:false}),externalSportFrequency:()=>0,eventContext:()=>({factor:1})
});

const k='press',dose={sets:3,reps:'6–8'};
const row=(days,options={})=>({
 gym:options.gym||gym,end:t-days*D,programId:p.id,
 originalPrescription:options.legacy?{}:{[k]:{...dose,...options.dose}},
 feedback:{difficulty:options.difficulty||'normal',fatigue:options.fatigue||'normal'},
 partial:!!options.partial,skipEvents:options.skipEvents||[],
 logs:[1,2,3].map(setNumber=>({k,reps:8,kg:30,feel:options.feel||'easy',setNumber,status:'complete'}))
});
const list=[
 ['equivalent old prescriptions',{}, {dose:{reps:'6 - 8'}},dose,'load'],
 ['changed rep range', {dose:{reps:'8–12'}},{dose:{reps:'8–12'}},dose,'reference',true],
 ['one invalid comparison', {dose:{reps:'8–12'}},{},dose,'reference',true],
 ['changed sets despite three logged',{}, {dose:{sets:4}},dose,'reference',true],
 ['unknown explicit target',{}, {dose:{reps:'technique libre'}},dose,'reference',true],
 ['same per-side notation', {dose:{reps:'6-8 par côté'}},{dose:{reps:'6 – 8 par côté'}},{sets:3,reps:'6–8 par côté'},'load'],
 ['legacy without a target is reference-only for a modern gym programme',{legacy:true},{legacy:true},dose,'reference'],
 ['fatigue after an incomparable attempt',{dose:{reps:'8-12'}},{fatigue:'high'},dose,'recover'],
 ['hard after an incomparable attempt',{dose:{reps:'8-12'}},{feel:'hard'},dose,'recover'],
 ['skip cannot be credited',{skipEvents:[{k,reason:'pain'}],dose:{reps:'8-12'}},{},dose,'reference'],
 ['partial cannot be credited',{partial:true,dose:{reps:'8-12'}},{},dose,'reference'],
 ['different gym',{gym:'Salle B'},{},dose,'reference']
];
for(const [name,a,b,wanted,state,changed] of list){
 d.history=[row(10,a),row(3,b)];const snapshot=JSON.stringify(d);
 const actual=c.strideProgressionDecision(k,wanted,t,gym,p);
 assert.equal(actual.state,state,name);
 if(changed)assert.equal(actual.doseChanged,true,name);
 assert.equal(JSON.stringify(d),snapshot,name);
}
d.history=[row(10,{legacy:true}),row(3,{legacy:true})];
assert.equal(c.strideProgressionDecision(k,dose,t,gym,null).state,'load','legacy non-program context remains compatible');
d.history=[row(10,{dose:{reps:'8-12'}}),row(3)];fatigue=true;
assert.equal(c.strideProgressionDecision(k,dose,t,gym,p).state,'recover');fatigue=false;
safe=false;assert.equal(c.strideProgressionDecision(k,dose,t,gym,p).state,'unavailable');
console.log('Coach comparaison : 15 cas de prescriptions passées et de priorité sécurité.');
