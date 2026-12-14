'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=process.argv[2]||path.resolve(__dirname,'..'),html=fs.readFileSync(path.resolve(root,'index.html'),'utf8');
const read=n=>{const code=html.match(new RegExp('function '+n+'\\([^\\n]*?\\)\\{[\\s\\S]*?\\n\\}'))?.[0];assert(code,n);return code};
let atHome=true,age=32,mode='classic';const d={};
const fn=vm.runInNewContext(read('strideHomeRoleForGoal')+read('strideHomeMuscleRole')+read('strideHomeMixedRole')+read('strideHomeRhythm')+'\n;strideHomeRhythm',{d,externalSportFrequency:()=>0,strideAtHome:()=>atHome,strideAge:()=>age,strideJunior:()=>age<18,strideMode:()=>mode,sportType:p=>p.sport||'general',strideSportPreference:p=>p.dance?'dance':null});
const plan={focus:'endurance',secondary:[],frequency:7};
for(let frequency=1;frequency<=7;frequency++){
 const p={...plan,frequency},all=Array.from({length:frequency*3},(_,i)=>fn(p,i));
 if(frequency<5)assert(all.every(x=>x===''));
 else for(let week=0;week<3;week++){const chunk=all.slice(week*frequency,(week+1)*frequency);assert.deepEqual(chunk.map((x,i)=>x==='training'?i:-1).filter(i=>i>=0),[0,2,4]);assert.equal(chunk.filter(x=>x==='recovery').length,frequency-3);}
}
for(const p of [{trial:true},{onceKind:'endurance'},{sport:'cycling'},{sport:'hiking'},{dance:true},{secondary:['force']},{eventDate:'2026-12-30'},{eventName:'Randonnée longue'},{focus:'strength'}])assert.equal(fn({...plan,...p},1),'');
mode='video';assert.equal(fn(plan,1),'');mode='mixed';assert.equal(fn(plan,1),'');mode='classic';
age=16;assert.equal(fn(plan,1),'');age=32;
atHome=false;assert.equal(fn(plan,1),'');atHome=true;
assert.equal(fn({...plan,focus:'balanced'},1),'recovery');
console.log('Coach rythme Endurance Maison : 7 fréquences sur 3 semaines, exemptions et non-régression renforcement.');
