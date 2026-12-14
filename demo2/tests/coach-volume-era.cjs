'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=process.argv[2]||path.resolve(__dirname,'..'),html=fs.readFileSync(path.resolve(root,'index.html'),'utf8');
const read=(a,b)=>{const lo=html.indexOf('function '+a+'('),hi=html.indexOf('function '+b+'(',lo);assert(lo>0&&hi>lo);return html.slice(lo,hi);};
const D=86400000,t=Date.UTC(2026,11,14,9),gym='Salle A',p={id:'cycle',started:t-35*D,completed:8,weeks:8,frequency:3,focus:'muscle',secondary:[]},d={history:[],program:p,level:'regular'};
let fatigue=false,safe=true;const {inspect}=require(path.resolve(root,'stride-coach-safety.js'));
const c=vm.runInNewContext(require('./coach-history-source.cjs')(html)+read('recordedSessions','weeklyCounts')+
  read('strideVolumeEvidence','strideCanChooseTraining')+read('strideProgressionDecision','strideHomeProgressionCue')+
  ';({plannedSets,strideVolumeEvidence,strideStableRepEvidence,strideProgressionDecision})',{
  d,strideCoachHealth:inspect,gymName:()=>gym,isTimed:()=>false,safeAvailable:()=>safe,recentPainPatterns:()=>new Set(),
  movementPatterns:{press:'pushH'},muscleFor:()=> 'chest',strideGrowthGoal:()=>true,strideSetPriority:()=>2,
  hardFatigue:()=>fatigue,readinessState:()=>({factor:1,level:'normal'}),localDay:at=>new Date(at).toISOString().slice(0,10),
  dayNumber:k=>Date.parse(k+'T00:00:00Z')/D,performanceTrend:()=>({state:'plateau'}),performanceHistory:()=>[{sets:3}],
  cyclePhase:()=>({phase:'build'}),strideJunior:()=>false,strideAtHome:()=>false,stridePrefersThreeSets:()=>true,
  strideCompound:()=>true,externalExposure:()=>({hard:false}),externalSportFrequency:()=>0,eventContext:()=>({factor:1})
});

const k='press';
const row=(days,options={})=>({
 gym:options.gym||gym,end:t-days*D,programId:Object.hasOwn(options,'id')?options.id:p.id,
 originalPrescription:options.legacy?{}:{[k]:{sets:3,reps:'8–12',...options.dose}},
 feedback:{difficulty:options.difficulty||'normal',fatigue:'normal'},
 partial:!!options.partial,skipEvents:options.skipEvents||[],
 logs:[1,2,3].map(setNumber=>({k,reps:9,kg:30,feel:'normal',setNumber,status:'complete'}))
});
const list=[
 ['same cycle',7,{}, {},3],
 ['both other cycle',7,{id:'old'},{id:'old'},0],
 ['first old cycle',7,{id:'old'},{},0],
 ['second old cycle',7,{}, {id:'old'},0],
 ['unknown legacy cycle ID',7,{id:undefined},{},0],
 ['older than same current cycle start',10,{}, {},0],
 ['same old target with typographical variant',7,{dose:{reps:'8 - 12'}},{},3],
 ['target prescriptions differ',7,{dose:{reps:'6–8'}},{},0],
 ['only three of four despite complete status',7,{dose:{sets:4}},{},0],
 ['legacy target absent with known cycle',7,{legacy:true},{},3],
 ['difficulty with same cycle',7,{}, {difficulty:'hard'},0],
 ['abandon with same cycle',7,{}, {skipEvents:[{k,reason:'abandon'}]},0],
 ['same cycle at different venue',7,{}, {gym:'Salle B'},0]
];
for(const [name,n,a,b,expected] of list){
 d.history=[row(n,a),row(3,b)];if(n===10)p.started=t-6*D;
 const snapshot=JSON.stringify(d);
 assert.equal(c.strideVolumeEvidence(k,t,gym,false,p),expected,name);
 assert.equal(c.plannedSets(p,k,t),expected>=3?4:3,name);
 assert.equal(JSON.stringify(d),snapshot,name);
 if(n===10)p.started=t-35*D;
}
console.log('Coach volume : 13 historiques du même cycle et témoins incompatibles.');
