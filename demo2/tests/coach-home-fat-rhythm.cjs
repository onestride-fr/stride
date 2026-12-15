'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=process.argv[2]||path.resolve(__dirname,'..'),html=fs.readFileSync(path.resolve(root,'index.html'),'utf8');
const range=html.match(/function strideHomeRhythm\([\s\S]*?\n\}/)?.[0];
const roles=html.slice(html.indexOf('function strideHomeRoleForGoal('),html.indexOf('function strideHomeMuscleRolePool('));
assert(range);
let home=true,age=35,mode='classic',sport='general',discipline=null,external=0;
const d={};
const mixed=html.match(/function strideHomeMixedRole\([\s\S]*?\n\}/)[0];
const run=vm.runInNewContext(roles+mixed+range+';strideHomeRhythm',{d,strideMode:()=>mode,strideAtHome:()=>home,strideJunior:()=>age!==null&&age<18,strideAge:()=>age,sportType:()=>sport,strideSportPreference:()=>discipline,externalSportFrequency:()=>external});
for(const frequency of [5,6,7])for(const secondary of [[],['balanced'],['maintenance'],['muscle']]){
 const p={frequency,focus:'fat',secondary}; for(const i of [0,1,2,3,4,5,6,7,9,10])assert.equal(run(p,i),[0,2,4].includes(i%frequency)?'training':'recovery');
}
const p={frequency:7,focus:'fat',secondary:[]};
for(const x of [{frequency:4},{focus:'force'},{secondary:['endurance']},{secondary:['glutes']},{secondary:['balanced','muscle']},{trial:true},{onceKind:'fullA'},{eventName:'Une épreuve'},{eventDate:'2027-01-03'}])assert.equal(run({...p,...x},0),'');
for(const a of [null,17]){age=a;assert.equal(run(p,0),'');}
age=35;mode='video';assert.equal(run(p,0),'');mode='classic';
home=false;assert.equal(run(p,0),'');home=true;
discipline='boxing';assert.equal(run(p,0),'');discipline=null;
sport='running';assert.equal(run(p,0),'');sport='general';
external=2;assert.equal(run(p,0),'');external=0;
d.eventDate='2027-02-01';assert.equal(run(p,0),'');
assert.equal(run({...p,focus:'balanced'},1),'recovery');
console.log('Coach rythme Maison : 120 positions perte de masse grasse et 18 contrôles de périmètre.');
