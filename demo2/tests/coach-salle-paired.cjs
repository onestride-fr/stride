'use strict';
const fs=require('node:fs'),vm=require('node:vm'),a=require('node:assert/strict');
const {needsTechnique}=require('../stride-coach-resistance-experience.js');
const html=fs.readFileSync(process.argv[2]||require.resolve('../index.html'),'utf8');
const read=name=>html.match(new RegExp('function '+name+'\\([\\s\\S]*?\\n\\}'))[0];
const p={id:'cycle',frequency:2,focus:'chest',secondary:[]};
const pool=['press','fly','curl'];
const d={level:'regular',strideGymConfirmed:true,active:{plan:['kept']},history:[{end:24}]};
let attempts=[];
const muscles={press:'chest',fly:'chest',curl:'biceps'};
const ctx={strideQaOrdinaryVolumeToken:{},d,window:{OneStrideCoachResistanceExperience:{needsTechnique}},coachScreenAllows:()=>true,strideRecentHealthSignal:()=>false,E:{},movementPatterns:{press:'pushH',fly:'fly',curl:'flex'},
 strideStrengthPhaseAnchors:new Set(),strideAge:()=>42,strideAtHome:()=>false,strideJunior:()=>false,
 gymName:()=> 'Salle témoin',exercisePresent:()=>true,strideRecentAttemptDays:()=>attempts,
 weeklyCounts:()=>({}),recentMuscles:()=>new Set(),weekKinds:()=>[],strideEligiblePPL:()=>false,
 stridePrefersThreeSets:()=>false,goalCap:()=>14,strideWeeklyTarget:()=>15,safeAvailable:()=>true,isTimed:()=>false,
 muscleFor:k=>muscles[k],muscleCredits:k=>({[muscles[k]]:1}),strideCompound:k=>k==='press',
 strideKnownUnilateral:()=>false,strideGymSeriesPreference:()=>'',strideCoachRestFor:k=>k==='press'?120:60,
 strideSetPriority:(p,m)=>m==='chest'?3:1,doseCost:(n,r)=>Math.ceil(1.5+n*.75+n*r/60),
 readinessState:()=>({factor:1,level:'normal'}),performanceTrend:()=>({state:'new'}),cyclePhase:()=>({phase:'base'}),
 hardFatigue:()=>false,performanceHistory:()=>[],strideGrowthGoal:(p,m)=>m==='chest',
 eventContext:()=>({factor:1}),recentPainPatterns:()=>new Set(),externalExposure:()=>({hard:false}),
 strideVolumeEvidence:()=>0,externalSportFrequency:()=>0,strideForceLabPick:()=>null};
const run=vm.runInNewContext(['plannedSets','externalSportFrequency','strideSeriesMinutes','strideNormalTechniqueHistory','strideResistanceGuidanceSafe','strideTechniqueWasSubstituted','strideLiftTechniqueState','strideSeriesBudget'].map(read).join('\n')+'\n;strideSeriesBudget',ctx);
const trial=(declaration,budget,strength=false,activity='none')=>{
 d.strideResistanceExperience=declaration;d.activity=activity;d.sportFrequency=activity==='padel'?1:0;
 const before=JSON.stringify(d);
 const x=JSON.parse(JSON.stringify(run(p,pool,123,{budget,strength})));
 a.equal(JSON.stringify(d),before);
 return x;
};
const dose=xs=>xs.map(({k,sets,reps,minutes,rest})=>[k,sets,reps,minutes,rest]);
const novice=trial('new',30),regular=trial('familiar',30),short=trial('familiar',13);
a.deepEqual(dose(novice),dose(regular));
a.deepEqual(regular,trial('familiar',30,false,'padel'));
a(short[0].sets<=regular[0].sets);
a(short.slice(1).reduce((n,x)=>n+x.sets,0)<regular.slice(1).reduce((n,x)=>n+x.sets,0));
a.equal(trial('new',30,true)[0].reps,'8–10');
a.equal(trial('familiar',30,true)[0].reps,'6–8');
a.equal(novice[0].techniqueGuidance,process.env.EXPECT_BASELINE?undefined:true);
a(!novice.slice(1).some(x=>x.techniqueGuidance));
a(!regular.some(x=>x.techniqueGuidance));
a(!trial('unspecified',30).some(x=>x.techniqueGuidance));
a.equal(trial('returning',30)[0].techniqueGuidance,novice[0].techniqueGuidance);
attempts=[1,2].map(gymAttempt=>({h:{end:gymAttempt,gym:'Salle témoin',originalPlan:['press'],feedback:{difficulty:'normal'},originalPrescription:{press:{sets:2,reps:'8–12'}}},logs:[1,2].map(setNumber=>({status:'complete',setNumber,reps:10,kg:15,feel:'normal'}))}));
a(!trial('new',30)[0].techniqueGuidance);
console.log(JSON.stringify({novice,regular,short},null,2));
