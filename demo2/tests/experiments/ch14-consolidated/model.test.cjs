'use strict';
const fs=require('node:fs'),test=require('node:test'),a=require('node:assert/strict'),vm=require('node:vm');
const source=fs.readFileSync(process.argv[2]||process.env.QA_HTML,'utf8');
const start=source.indexOf('function strideDoseContext');
const end=source.indexOf('function strideSeriesBudget',start);
a(start>=0&&end>start);
const globals={d:{level:'regular',strideResistanceExperience:'new',strideGymConfirmed:true,coachScreen:'none'},gyms:{test:{}},
 strideAge:()=>42,gymName:()=>'test',strideAtHome:()=>false,coachScreenAllows:()=>true,
 strideIntroWeek:()=>false,weekKinds:()=>{throw new Error('ineligible legs 5x lane must short-circuit before week kinds')},
 strideRecentHealthSignal:()=>false,hardFatigue:()=>false,readinessState:()=>({factor:1}),
 eventContext:()=>({stage:'none'}),externalExposure:()=>({hard:false}),strideQaOrdinaryVolumeToken:{},
 strideSetPriority:(p,m)=>m==='g'?5:1,strideGrowthGoal:(p,m)=>m==='g'||p.focus==='muscle'};
const box=vm.createContext(globals);vm.runInContext(source.slice(start,end),box);
const p={frequency:3,completed:0,id:'same',focus:'legs',gym:'test'};
const ctx=(opts={},factor=1,k=p)=>box.strideDoseContext(k,1,opts,factor);
const cap=(over={})=>box.strideDoseRowCap({lastSets:0,stage:'base',primary:true,growth:true,compound:true,priorAllowed:false,...over});
test('labels and regular weekly sport do not grant technical skill or more default sets',()=>{
 for(const level of ['beginner','regular','advanced']){
  box.d.level=level;box.d.strideResistanceExperience='new';
  a.equal(ctx().learning,true);a.equal(cap(),2);a.equal(box.strideDoseWeeklyTarget(p,'g'),10);
 }
 box.d.strideResistanceExperience='familiar';a.equal(ctx().learning,false);a.equal(cap(),2);
 box.d.strideResistanceExperience='new';
});
test('2/3/4 days and scope beyond initial week; one-off, active, trial, venue, recovery, manually added work excluded',()=>{
 for(const frequency of [2,3,4])a(ctx({},1,{...p,frequency,completed:frequency}));
 for(const flags of [{onceKind:'single'},{trial:true},{closed:true},{gym:'other'},{frequency:5}])a.equal(ctx({},1,{...p,...flags}),null);
 for(const flags of [{home:true},{restManualComplement:true},{chooseTraining:true},{protectRecent:true},{strength:true},{forceCheck:{}},{qaColdCeil:{}}])a.equal(ctx(flags),null);
 a.equal(ctx({},0.75),null);
 a(ctx({strideOrdinaryVolume:box.strideQaOrdinaryVolumeToken}));
 a.equal(ctx({strideOrdinaryVolume:box.strideQaOrdinaryVolumeToken,restManualComplement:true}),null);
 for(const [k,v] of Object.entries({active:{i:1},painExcluded:['leg'],movementRestrictions:['knee'],coachRestrictions:['restriction'],strideGymConfirmed:false,strideResistanceExperience:undefined})){
  const previous=box.d[k];box.d[k]=v;try{a.equal(ctx(),null,k);}finally{box.d[k]=previous;}
 }
});
test('tolerance and role must independently qualify a third set; declared expertise is not evidence',()=>{
 for(const stage of ['base','review'])a.equal(cap({stage,lastSets:2,priorAllowed:true}),2);
 a.equal(cap({stage:'build',lastSets:2,priorAllowed:true}),3);
 a.equal(cap({stage:'build',lastSets:2,priorAllowed:false}),2);
 for(const k of ['primary','growth','compound'])a.equal(cap({stage:'build',lastSets:2,priorAllowed:true,[k]:false}),2,k);
 a.equal(cap({stage:'base',lastSets:3,priorAllowed:true}),3);
 a.equal(cap({stage:'build',lastSets:4,priorAllowed:true}),4);
});
