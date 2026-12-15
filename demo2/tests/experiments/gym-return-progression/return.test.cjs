'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const path=require('node:path');
const src=fs.readFileSync(process.argv[2]||path.join(__dirname,'public/index.html'),'utf8'),expected=process.argv[3]==='candidate';
function read(a,b){const x=src.indexOf('function '+a+'('),y=src.indexOf('function '+b+'(',x);assert(x>0&&y>x);return src.slice(x,y);}
const now=Date.UTC(2026,11,15,15),day=86400000,gym='Salle fictive',k='press';
const d={program:{id:'reprise',focus:'muscle',completed:8},history:[],active:null};
const context={d,Date:class extends Date{static now(){return now;}},strideAtHome:()=>false,strideJunior:()=>false,
 gymName:()=>gym,externalSportEvents:()=>[],strideHasModernCoachRules:()=>true,isTimed:()=>false,safeAvailable:()=>true,
 recentPainPatterns:()=>new Set(),movementPatterns:{press:'horizontal'},hardFatigue:()=>false,readinessState:()=>({factor:1}),
 recordedSessions:()=>d.history,localDay:t=>new Date(t).toISOString().slice(0,10),strideHistoryHealthSignal:()=>false,
 strideDosePerSide:()=>false,cyclePhase:()=>({phase:'progress'}),eventContext:()=>({factor:1}),
 strideStableRepEvidence:()=>null,strideRepsForDisplay:n=>n+' répétitions'};
const f=vm.runInNewContext(read('strideRecentAttemptDays','strideVolumeEvidence')+
 read('strideProgressionDecision','strideAssistanceCue')+read('strideProgressionCue','strideForceUpcomingCue').split('const strideHomeStrengthLimitText')[0]+
 '\n;({strideProgressionCue,strideProgressionDecision})',context);
const h=(back,reps,kg=30)=>({gym,programId:d.program.id,end:now-back*day,
 feedback:{fatigue:'normal',difficulty:'easy'},originalPrescription:{press:{sets:3,reps:'8–12'}},
 logs:[1,2,3].map(setNumber=>({k,reps,kg,setNumber,gym,feel:'easy',status:'complete'}))});
let n=0;
for(const back of [6,13,14,15,20,25,26,27,28,29])for(const [reps,t] of [[12,'incrément'],[10,'11 répétitions']]){
 d.history=[h(back+1,reps),h(back,reps)];const prior=JSON.stringify(d);
 const dose={sets:3,reps:'8–12'},cue=f.strideProgressionCue(d.program,k,dose);
 if(back<28)assert(cue.includes(expected&&back>14?'plus de deux semaines':t),[back,reps,cue].join(' / '));
 else assert(!cue.includes(t)&&!cue.includes('plus de deux semaines'));
 assert.equal(JSON.stringify(d),prior);n++;
}
d.history=[h(20,12),h(16,12)];d.active={coachRevision:'0.3.118'};
assert(f.strideProgressionCue(d.program,k,{sets:3,reps:'8–12'}).includes('incrément'));
d.active=null;
assert(f.strideProgressionCue({...d.program},k,{sets:3,reps:'8–12'}).includes('incrément'));
console.log(n+2+' checks; source '+(expected?'candidate':'baseline'));
