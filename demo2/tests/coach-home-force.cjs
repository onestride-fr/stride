'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=process.argv[2]||path.resolve(__dirname,'..'),html=fs.readFileSync(path.resolve(root,'index.html'),'utf8');
const a=html.indexOf('function strideHomeStrengthAnchor('),b=html.indexOf('function strideHomeHikingSlot(',a);
assert(a>0&&b>a);
let age=36,phase='base',present=['dbpress','kbgoblet'],inventory={dbpress:[8,10],kbgoblet:[12,16]},region='balanced';
const d={level:'regular'},p={focus:'strength',frequency:3,completed:0};
const choose=vm.runInNewContext(html.slice(a,b)+'\nstrideHomeStrengthAnchor',{
 d,strideAge:()=>age,cyclePhase:()=>({phase}),priorityRegion:()=>region,safeAvailable:k=>present.includes(k),strideHomeLoadOptions:k=>inventory[k]||[],
});
const assess=(w,pp=p,t=60,mode='classic',context=true)=>assert.equal(choose(pp,t,mode,context),w,JSON.stringify({pp,t,mode,context}));
assess('dbpress');assess('kbgoblet',{...p,completed:1});assess('dbpress',{...p,completed:3});
region='upper';assess('dbpress',{...p,completed:1});region='lower';assess('kbgoblet');region='balanced';
assess('dbpress',p,40);assess('',p,39);assess('',p,60,'mixed');assess('',p,60,'video');assess('',p,60,'classic',false);
for(const patch of [{focus:'balanced'},{trial:true},{onceKind:'fullA'},{frequency:8},{completed:-1}])assess('',{...p,...patch});
phase='review';assess('');phase='base';age=null;assess('');age=16;assess('');age=36;
d.level='beginner';assess('');d.level='advanced';assess('dbpress');inventory={kbgoblet:[12]};assess('kbgoblet');present=['dbpress'];assess('');
present=['dbpress','kbgoblet'];inventory={dbpress:[8],kbgoblet:[12]};
assert.equal(choose(p,60,'classic',true,k=>k==='kbgoblet'),'kbgoblet');
assert.equal(choose(p,60,'classic',true,()=>false),'');
console.log('Force Maison : 24 contrôles de niveau, charges déclarées, budget et exemptions.');
