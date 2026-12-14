'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const html=fs.readFileSync(path.resolve(process.argv[2]||path.resolve(__dirname,'..'),'index.html'),'utf8');
const range=html.match(/function strideGymTargetWeeklyCounts\([\s\S]*?\n\}/)?.[0];assert(range);
const hour=3600000,day=24*hour,now=new Date(2026,11,14,18).getTime(),cut=now-7*day;
const runtime={d:{coachScreen:'none'},goalMuscles:{glutes:['glutes'],chest:['chest']},
 weeklyCounts:()=>({glutes:12,chest:5,quads:9}),
 strideJunior:()=>false,strideAtHome:()=>false,strideAge:()=>42,coachScreenAllows:()=>true,hardFatigue:()=>false,
 readinessState:()=>({factor:1}),externalExposure:()=>({muscles:new Set()}),eventContext:()=>({stage:'none'}),
 recordedSessions:()=>[{end:cut,logs:[{k:'hip',date:cut,reps:9},{k:'hip',date:cut+3.99*hour,reps:8},
  {k:'hip',date:cut+4*hour,reps:8},{k:'hip',date:cut+hour,reps:8,feel:'pain'},
  {k:'press',date:cut+hour,reps:8},{k:'leg',date:cut+hour,reps:8},{k:'hip',date:cut+hour,reps:0}]}],
 strideSeriesLogged:z=>z?.reps>0,muscleFor:k=>({hip:'glutes',press:'chest',leg:'quads'})[k]};
const counts=vm.runInNewContext(range+';strideGymTargetWeeklyCounts',runtime);
const expected=(p,v,w)=>{const a=counts(p,now);assert.equal(a.glutes,v);assert.equal(a.chest,w);assert.equal(a.quads,9);};
const glutes={focus:'glutes',secondary:['upper'],frequency:3};
expected(glutes,10,5);
expected({focus:'fat',secondary:['chest'],frequency:2},12,4);
for(const p of [{...glutes,trial:true},{...glutes,onceKind:'lowerA'},{...glutes,frequency:1},{focus:'strength',frequency:4},{focus:'sport',secondary:['glutes'],frequency:3}])expected(p,12,5);
for(const [k,v] of [['hardFatigue',()=>true],['strideJunior',()=>true],['strideAge',()=>null],['strideAtHome',()=>true],['coachScreenAllows',()=>false],['readinessState',()=>({factor:.6})],['externalExposure',()=>({muscles:new Set(['quads'])})],['eventContext',()=>({stage:'taper'})]]){
 const orig=runtime[k];runtime[k]=v;expected(glutes,12,5);runtime[k]=orig;
}
for(const k of ['coachRestrictions','movementRestrictions','painExcluded']){runtime.d[k]=['incompatible'];expected(glutes,12,5);delete runtime.d[k];}
assert.match(html,/counts=opts.futurePreview\?\{\}:strideGymTargetWeeklyCounts\(p,now\)/);
console.log('Coach Salle : frontière de quatre heures, cible directe, choix conservateurs et témoins.');
