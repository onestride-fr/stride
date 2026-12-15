'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=process.argv[2]||path.resolve(__dirname,'..'),html=fs.readFileSync(path.resolve(root,'index.html'),'utf8');
const a=html.indexOf('const strideStrengthPhaseAnchors='),b=html.indexOf('function strideSeriesBudget(',a);
assert(a>0&&b>a);
let phase='progress',young=false,home=false,fatigue=false,caution=false,sport=false,event='none',evidence='load',history=[];
const d={level:'advanced'},now=Date.UTC(2026,11,14,12),day=86400000;
const p={id:'f',focus:'strength',frequency:3,started:now-24*day},opts={strength:true,factor:1};
const health=require('./coach-history-source.cjs')(html),{inspect}=require(path.resolve(root,'stride-coach-safety.js'));
const core=vm.runInNewContext(health+html.slice(a,b)+'\nstrideStrengthPhaseCandidate',{
 d,strideJunior:()=>young,strideAtHome:()=>home,cyclePhase:()=>({phase}),hardFatigue:()=>fatigue,readinessState:()=>({factor:caution?.75:1}),
 externalExposure:()=>({hard:sport}),eventContext:()=>({stage:event}),strideProgressionDecision:()=>({state:evidence}),
 localDay:t=>new Date(t).toISOString().slice(0,10),recordedSessions:()=>history,gymName:()=>'Studio',strideCoachHealth:inspect
});
const first = (ago,patch={})=>({gym:'Studio',programId:'f',end:now-ago*day,feedback:{difficulty:'normal'},originalPrescription:{press:{sets:3,reps:'6–8'}},
 logs:[1,2,3].map(()=>({k:'press',reps:8,kg:40,feel:'easy',status:'complete'})), ...patch});
assert.equal(core(p,'press',now,opts),'');
history=[first(8),first(4)];assert.equal(core(p,'press',now,opts),'start');
for(const patch of [{programId:'old'},{programId:null},{end:now-25*day},{originalPrescription:{}},
 {originalPrescription:{press:{sets:3,reps:'8–12'}}},{originalPrescription:{press:{sets:4,reps:'6–8'}}}]){
 history=[first(8,patch),first(4)];assert.equal(core(p,'press',now,opts),'');
}
history=[first(8),first(4)];
for(const [profile,key,o] of [
 [{...p,frequency:1},'press',opts],[{...p,trial:true},'press',opts],[{...p,onceKind:'upperA'},'press',opts],
 [{...p,focus:'muscle'},'press',opts],[p,'plank',opts],[p,'press',{...opts,protectRecent:true}],[p,'press',{...opts,chooseTraining:true}],[p,'press',{...opts,factor:.5}],
])assert.equal(core(profile,key,now,o),'');
phase='base';assert.equal(core(p,'press',now,opts),'');phase='review';assert.equal(core(p,'press',now,opts),'');phase='progress';
for(const key of ['young','home','fatigue','caution','sport']){
 young=key==='young';home=key==='home';fatigue=key==='fatigue';caution=key==='caution';sport=key==='sport';
 assert.equal(core(p,'press',now,opts),'');
}
sport=false;event='taper';assert.equal(core(p,'press',now,opts),'');event='none';
d.level='regular';assert.equal(core(p,'press',now,opts),'');d.level='advanced';
evidence='reference';assert.equal(core(p,'press',now,opts),'');
const record={gym:'Studio',programId:'f',end:now-3*day,feedback:{difficulty:'normal'},originalPrescription:{press:{sets:3,reps:'5–7',strengthPhase:'start'}},logs:[1,2,3].map(()=>({k:'press',reps:6,kg:40,feel:'normal',status:'complete'}))};
history=[record];assert.equal(core(p,'press',now,opts),'continue');
for(const patch of [{partial:true},{gym:'Autre'},{programId:'autre'},{feedback:{difficulty:'normal',interpretation:{pain:true}}},
 {logs:record.logs.slice(1)},{originalPrescription:{press:{sets:3,strengthPhase:'start',reps:'5–7 par côté'}}},{end:now-22*day},{skipEvents:[{k:'press',reason:'pain'}]}]){
 history=[{...record,...patch}];assert.equal(core(p,'press',now,opts),'');
}
const noSet=(age,extra={})=>({...record,end:now-age*day,logs:[],skipEvents:[{k:'press',reason:'abandon'}],...extra});
const cases=[
 [[record,noSet(2)],''],[[noSet(3+.05),record],''],[[record,noSet(2,{skipEvents:[{k:'row'}]})],'continue'],
 [[record,noSet(2,{once:{}})],'continue'],[[noSet(8),record],'continue'],
 [[{...record,end:record.end-500,feedback:{difficulty:'hard'}},record],'']
];
let issues=0;
for(const [rows,want] of cases){
 history=rows;const before=JSON.stringify(history),actual=core(p,'press',now,opts);
 if(actual!==want){issues++;if(!process.env.MEASURE_BASELINE)assert.equal(actual,want,JSON.stringify(rows));}
 assert.equal(before,JSON.stringify(history));
}
console.log(cases.length+' interruptions ciblées ; '+issues+' écarts.');
console.log('Coach force : garde-fous de démarrage, de continuité et d’arrêt validés.');
