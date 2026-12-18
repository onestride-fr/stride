'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const now=Date.parse('2026-01-19T18:00:00Z'),day=86400000;
function evaluate(file,withEntry){
 const same={gym:'Test',focus:'upper',method:'upper-lower',frequency:3,secondary:[]};
 const p={id:'next',completed:0,started:now-day,...same},prev={id:'prev',total:3,completed:3,closed:now-3*day,...same};
 const prior=[8,4].map(f=>({programId:'prev',originalPlan:['press'],start:now-f*day-5000,end:now-f*day,logs:[1,2,3].map(x=>({k:'press',x,kg:25,reps:9}))}));
 const history=withEntry?[...prior,withEntry]:prior;
 const env={d:{program:p,programHistory:[prev],history,strideGymConfirmed:true}, p, now, gyms:{Test:{present:['press'],absent:[]}},
  safeAvailable:()=>true,coachScreenAllows:()=>true,hardFatigue:()=>false,readinessState:()=>({factor:1}),
  eventContext:()=>({stage:'none'}),strideRecentHealthSignal:()=>false,strideExternalLocallyLoaded:()=>false,
  muscleCredits:()=>({pec:1}),externalSportEvents:()=>[],localDay:t=>Math.floor(t/day),
  strideHistoryHealthSignal:h=>h.pain||false,strideCycleSample:({logs})=>logs};
 const snapshot=JSON.stringify(env.d);vm.createContext(env);
 vm.runInContext(fs.readFileSync(path.join(__dirname,file),'utf8')+"; result=strideCycleCarryReference(p,'press',{sets:3,reps:'8-12',rest:120},now,'Test')",env);
 assert.equal(JSON.stringify(env.d),snapshot);
 return env.result?.kg??null;
}
const recent=now-2*day;
const extra={once:true,supplemental:true,programId:'one-off',originalPlan:['press'],start:recent-5000,end:recent,gym:'Another station'};
const attempt={k:'press',x:1,kg:32,reps:9};
const tests=[
 ['old cycle only',null,25,25],
 ['recent supplemental exercise',{...extra,logs:[attempt]},25,null],
 ['recent shared exercise',{...extra,once:false,supplemental:false,isSharedWorkout:true,logs:[attempt]},25,null],
 ['same movement on older extra session',{...extra,start:now-7*day-5000,end:now-7*day,logs:[attempt]},25,25],
 ['recent unrelated exercise',{...extra,originalPlan:['row'],logs:[{...attempt,k:'row'}]},25,25],
 ['recent declared but no completed effort',{...extra,logs:[{...attempt,reps:0}]},25,25],
 ['recent planned and skipped',{...extra,skips:['press'],logs:[]},25,25],
 ['recent interrupted by pain',{...extra,logs:[],pain:true},25,null],
 ['future imported record',{...extra,start:now+day-5000,end:now+day,logs:[attempt]},25,25],
 ['same practice with ambiguous timestamp',{...extra,start:null,end:null,logs:[attempt]},25,25]
];
const result=tests.map(([caseName,entry,oldExpected,newExpected])=>{
 const old=evaluate('previous-carry.js',entry),candidate=evaluate('carry.js',entry);
 assert.deepEqual([old,candidate],[oldExpected,newExpected],caseName);
 return {caseName,old,candidate};
});
console.log(JSON.stringify({contractCount:result.length,cases:result},null,2));
