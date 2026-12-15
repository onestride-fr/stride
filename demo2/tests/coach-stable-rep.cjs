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
const k='press',dose={sets:3,reps:'8–12'},base=[22,16,9,3];
const row=(days,options={})=>({
 gym:options.gym||gym,end:t-days*D,programId:options.programId||p.id,originalPrescription:{[k]:{...dose,...options.dose}},
 feedback:{difficulty:options.difficulty||'normal',fatigue:options.fatigue||'normal'},
 partial:!!options.partial,skipEvents:options.skipEvents||[],
 logs:[1,2,3].map(setNumber=>({k,reps:(options.values||[10,9,9])[setNumber-1],kg:options.kg??30,
  feel:options.feel||'normal',setNumber:options.missingSet?undefined:setNumber,status:'complete'})),...options.extra
});
function cases(options={}){return base.map((n,i)=>row(n,options[i]||{}));}
const list=[
 ['stable exact',cases(),'stable_reps',3],
 ['same repetitions, two latest completed sessions easy',cases({2:{feel:'easy'},3:{feel:'easy'}}),'reps',3],
 ['same repetitions, only latest session easy',cases({3:{feel:'easy'}}),'stable_reps',3],
 ['one session fewer',cases().slice(1),'reps',4],
 ['spacing short',[11,8,5,2].map(n=>row(n)),'reps',4],
 ['at limit 14 days',[17,12,8,3].map(n=>row(n)),'stable_reps',3],
 ['all easy',base.map(n=>row(n,{feel:'easy'})),'reps',4],
 ['only one normal day',cases({0:{feel:'easy'},1:{feel:'easy'},2:{feel:'easy'}}),'reps',4],
 ['progressed one series',cases({3:{values:[11,9,9]}}),'reps',4],
 ['or declined one series',cases({0:{values:[11,9,9]}}),'reps',4],
 ['same min different distribution',cases({1:{values:[9,10,9]}}),'reps',4],
 ['higher load',cases({3:{kg:32.5}}),'reference',3],
 ['earlier load mismatch',cases({0:{kg:26}}),'reps',4],
 ['earlier venue mismatch',cases({1:{gym:'Salle B'}}),'reps',4],
 ['different training cycle',cases({0:{programId:'cycle-avant'}}),'reps',4],
 ['different rep goal',cases({0:{dose:{reps:'8–10'}}}),'reps',4],
 ['not same sets',cases({0:{dose:{sets:4}}}),'reps',4],
 ['no counted positions',cases({0:{missingSet:true}}),'reps',4],
 ['past difficult workout',cases({0:{difficulty:'hard'}}),'reps',4],
 ['recent difficult workout',cases({3:{difficulty:'hard'}}),'recover',3],
 ['recent partial',cases({3:{partial:true}}),'reference',3],
 ['past skipped target',cases({0:{skipEvents:[{k,reason:'abandon'}]}}),'reps',4],
 ['high range easy',base.map(n=>row(n,{values:[12,12,12],feel:'easy'})),'load',4]
];
for(const [name,history,state,sets] of list){
 d.history=history;const snapshot=JSON.stringify(d);
 assert.equal(c.strideProgressionDecision(k,dose,t,gym,p).state,state,name);
 assert.equal(c.plannedSets(p,k,t),sets,name);
 assert.equal(JSON.stringify(d),snapshot,name);
}
d.history=cases();fatigue=true;assert.equal(c.strideProgressionDecision(k,dose,t,gym,p).state,'recover');fatigue=false;
safe=false;assert.equal(c.strideProgressionDecision(k,dose,t,gym,p).state,'unavailable');
console.log('Coach repères stables : 25 historiques, garde-fous et séries conseillées.');
