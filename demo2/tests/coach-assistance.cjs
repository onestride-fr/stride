'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=process.argv[2]||path.resolve(__dirname,'..'),h=fs.readFileSync(path.resolve(root,'index.html'),'utf8');
const read=name=>h.match(new RegExp('function '+name+'\\([\\s\\S]*?\\n\\}'))[0];
let attempts=[],fatigue=false,safe=true;
let stub={gymName:()=> 'A',strideRecentAttemptDays:()=>attempts,strideDosePerSide:()=>false,isTimed:()=>false,
 safeAvailable:()=>safe,recentPainPatterns:()=>new Set(),movementPatterns:{},hardFatigue:()=>fatigue,readinessState:()=>({factor:1}),
 strideStableRepEvidence:()=>null,strideHasModernCoachRules:(v,min=0)=>Number(v.split('.').at(-1))>=min,strideJunior:()=>false,
 strideIsMemorySet:()=>true,strideRestReference:()=>({kg:20,reps:9}),strideRepsForDisplay:n=>n+' répétitions',
 cyclePhase:()=>({phase:'build'}),eventContext:()=>({factor:1})};
const [decision,cue,rest,entry]=vm.runInNewContext(['strideProgressionDecision','strideAssistanceCue','strideCoachRestAfterSet','strideIsAssistanceEntry'].map(read).join('\n')+
 '\n;[strideProgressionDecision,strideAssistanceCue,strideCoachRestAfterSet,strideIsAssistanceEntry]',stub);
const dose={sets:3,reps:'8–12',rest:90};
const work=(kind,reps=12,where='A',datum={})=>({h:{gym:where,feedback:{difficulty:'normal'},...datum},logs:[1,2,3].map(setNumber=>
 ({status:'complete',setNumber,reps,kg:35,feel:'easy',...(kind?{loadKind:kind}:{})}))});
for(const k of ['assistpull','assistdip']){
 attempts=[work('assistance'),work('assistance')];assert.equal(decision(k,dose).state,'less_assistance');assert.match(cue(k,dose,{}),/cran de moins/);
 assert.doesNotMatch(cue(k,dose,null),/cran de moins/);
 attempts=[work(),work('assistance')];assert.equal(decision(k,dose).state,'reference');
 attempts=[work('assistance'),work('assistance',12,'B')];assert.equal(decision(k,dose).state,'reference');
 attempts=[work('assistance',9),work('assistance',10)];assert.equal(decision(k,dose).state,'reps');assert.match(cue(k,dose,{}),/même assistance/);
 attempts=[work('assistance'),{...work('assistance'),interrupted:true}];assert.equal(decision(k,dose).state,'reference');
 fatigue=true;assert.equal(decision(k,dose).state,'recover');assert.match(cue(k,dose,{}),/assistance confortable/);fatigue=false;
 assert.equal(rest({coachRevision:'0.3.95'},k,dose,{kg:45,reps:12}),90);
 assert.equal(rest({coachRevision:'0.3.95'},k,dose,{kg:45,reps:12,feel:'hard'}),110);
 assert.equal(rest({coachRevision:'0.3.94'},k,dose,{kg:45,reps:12}),105);assert(entry({coachRevision:'0.3.95'},k));assert(!entry({coachRevision:'0.3.94'},k));
}
attempts=[work(),work()];assert.equal(decision('press',dose).state,'load');
assert.equal(rest({coachRevision:'0.3.95'},'press',dose,{kg:45,reps:12}),105);
assert(!entry({coachRevision:'0.3.95'},'press'));
safe=false;assert.equal(decision('assistpull',dose).state,'unavailable');
console.log('Coach contrepoids : 34 assertions sur dose comparable, repos, douleur et mémoire de version.');
