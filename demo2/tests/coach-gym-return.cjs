'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const path=require('node:path');
const src=fs.readFileSync(path.join(process.argv[2]||path.resolve(__dirname,'..'),'index.html'),'utf8'),expected=true;
function read(a,b){const x=src.indexOf('function '+a+'('),y=src.indexOf('function '+b+'(',x);assert(x>0&&y>x);return src.slice(x,y);}
const now=Date.UTC(2026,11,15,15),day=86400000,gym='Salle fictive',k='press';
const d={strideGymConfirmed:true,program:{id:'reprise',focus:'muscle',completed:8},history:[],active:null};
const context={d,Date:class extends Date{static now(){return now;}},strideAtHome:()=>false,strideJunior:()=>false,strideAge:()=>42,exercisePresent:()=>true,strideRecentHealthSignal:()=>false,
 gymName:()=>gym,externalSportEvents:()=>[],strideHasModernCoachRules:()=>true,isTimed:()=>false,safeAvailable:()=>true,
 recentPainPatterns:()=>new Set(),movementPatterns:{press:'horizontal'},hardFatigue:()=>false,readinessState:()=>({factor:1}),
 recordedSessions:()=>d.history,localDay:t=>new Date(t).toISOString().slice(0,10),strideHistoryHealthSignal:()=>false,
 strideDosePerSide:()=>false,cyclePhase:()=>({phase:'progress'}),eventContext:()=>({factor:1}),
 strideStableRepEvidence:()=>null,strideRepsForDisplay:n=>n+' répétitions'};
const f=vm.runInNewContext(read('strideRecentAttemptDays','strideVolumeEvidence')+
 read('strideProgressionDecision','strideAssistanceCue')+read('strideHypertrophyCadenceConsolidates','strideProgressionCue')+read('strideProgressionCue','strideForceUpcomingCue').split('const strideHomeStrengthLimitText')[0]+
 '\n;({strideProgressionCue,strideProgressionDecision})',context);
const h=(back,reps,kg=30)=>({gym,programId:d.program.id,end:now-back*day,
 feedback:{fatigue:'normal',difficulty:'easy'},originalPrescription:{press:{sets:3,reps:'8–12'}},
 logs:[1,2,3].map(setNumber=>({k,reps,kg,setNumber,gym,feel:'easy',status:'complete'}))});
let n=0;
for(const back of [6,13,14,15,20,25,26,27,28,29])for(const [reps,t] of [[12,'incrément'],[10,'11 répétitions']]){
 d.history=[h(back+1,reps),h(back,reps)];const prior=JSON.stringify(d);
 const dose={sets:3,reps:'8–12'},cue=f.strideProgressionCue(d.program,k,dose);
 if(back<28)assert(cue.includes(back>14?'Après cette pause':t),[back,reps,cue].join(' / '));
 else assert(!cue.includes(t)&&!cue.includes('Après cette pause'));
 assert.equal(JSON.stringify(d),prior);n++;
}
d.history=[h(20,12),h(16,12)];d.active={coachRevision:'0.3.118'};
const workDose={sets:3,reps:'8–12'},workDecision=()=>f.strideProgressionDecision(k,workDose,now,gym,d.program);
assert.equal(workDecision().trainingContextChanged,true,'missing programme/venue cannot substantiate active continuation');
assert(!f.strideProgressionCue(d.program,k,workDose).includes('incrément'));
d.active={coachRevision:'0.3.127',programId:d.program.id,gym,logs:[]};
assert(f.strideProgressionCue(d.program,k,workDose).includes('Après cette pause'),'known active slot matches the truthful return guidance');
d.history=[h(6,12),h(3,12)];
assert.equal(workDecision().state,'load','a comparable active programme still earns a load suggestion');
assert(f.strideProgressionCue(d.program,k,workDose).includes('incrément'));
for(const patch of [{programId:'autre'},{gym:'Autre salle'},{once:true},{supplemental:true},{isSharedWorkout:true},
                   {resumeEvents:[{fromGym:'Autre salle',toGym:gym}]}]){
 d.active={coachRevision:'0.3.127',programId:d.program.id,gym,logs:[],...patch};
 assert.equal(workDecision().trainingContextChanged,true,JSON.stringify(patch));
 assert(!f.strideProgressionCue(d.program,k,workDose).includes('incrément'),JSON.stringify(patch));
}
for(const feel of ['hard','pain']){
 d.active={coachRevision:'0.3.127',programId:d.program.id,gym,logs:[{k,feel}]};
 assert.equal(workDecision().state,'recover',feel);
 assert(!f.strideProgressionCue(d.program,k,workDose).includes('incrément'),feel);
}
d.active=null;
d.history=[h(20,12),h(16,12)];
assert(f.strideProgressionCue({...d.program},k,{sets:3,reps:'8–12'}).includes('Après cette pause'),'same program identity receives the same advice on an immutable snapshot');
const dose={sets:3,reps:'8–12'}, decision=()=>f.strideProgressionDecision(k,dose,now,gym,d.program);
d.history=[{...h(5,12),programId:'previous'},h(3,12)];assert.equal(decision().trainingContextChanged,true);
d.program.strideVolumeGoalChangedAt=now-4*day;
d.history=[h(5,12),h(3,12)];assert.equal(decision().trainingContextChanged,true);
d.history=[h(3,12),h(2,12)];assert.equal(decision().state,'load');
d.history=[{...h(3,12),originalPrescription:{}},h(2,12)];assert.equal(decision().trainingContextChanged,true);
d.program.strideVolumeGoalChangedAt=0;
d.history=[h(21,10),h(4,10)];assert.equal(decision().state,'return_to_anchor');
d.history=[h(6,10),h(2,10)];assert.equal(decision().state,'reps');
const withRest={...dose,rest:75},restDecision=()=>f.strideProgressionDecision(k,withRest,now,gym,d.program);
d.history=[h(6,10),h(2,10)];d.history[0].originalPrescription[k].rest=90;
assert.equal(restDecision().recoveryPrescriptionChanged,true);
d.history[0].originalPrescription[k].rest=75;
assert.equal(restDecision().state,'reps');
delete d.history[0].originalPrescription[k].rest;
assert.equal(restDecision().state,'reps','unknown legacy rest is not a recorded mismatch');
console.log((n+28)+' checks; source '+(expected?'candidate':'baseline'));
