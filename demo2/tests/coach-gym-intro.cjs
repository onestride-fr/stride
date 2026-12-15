'use strict';
const assert=require('node:assert/strict'),test=require('node:test');
const {slots,qualifies}=require('../stride-coach-gym-intro.js');
const p={frequency:6,focus:'muscle',secondary:[]},ctx={p,age:30,level:'advanced',experience:'new',place:'gym',explicitLayout:'',safe:true,stations:true,active:false};
test('explicit lifting experience is independent of general sporting level',()=>{
 assert(qualifies(ctx));assert(qualifies({...ctx,experience:'returning',level:'regular'}));
 for(const x of [{experience:'familiar'},{experience:undefined},{age:16},{level:'beginner'},{place:'home'},{explicitLayout:'ppl'},
  {safe:false},{stations:false},{active:true},{p:{...p,frequency:4}},{p:{...p,focus:'glutes'}},{p:{...p,secondary:['strength']}},{p:{...p,sports:'padel'}},{p:{...p,eventDate:'2026-03-01'}}])assert.equal(qualifies({...ctx,...x}),false);
});
test('all weekday subsets at five and six slots are deterministic and optimally spaced with a training start',()=>{
 let profiles=0;
 for(let mask=1;mask<128;mask++){
  const days=[0,1,2,3,4,5,6].filter(i=>mask>>i&1),n=days.length;
  if(![5,6].includes(n))continue;
  for(let offset=0;offset<7;offset++){
   const r=slots(n,days,offset),daysRel=days.map(x=>(x-offset+7)%7).sort((a,b)=>a-b);
   const [a,b,c]=r.flatMap((k,i)=>k==='recovery'?[]:[daysRel[i]]);
   assert.equal(r.length,n);assert.deepEqual(r.filter(x=>x!=='recovery'),['fullA','fullB','fullA']);
   assert.equal(a,daysRel[0]);assert.deepEqual(r,slots(n,[...days].reverse(),offset));
   let best=0;for(let i=1;i<n-1;i++)for(let j=i+1;j<n;j++)
    best=Math.max(best,Math.min(daysRel[i]-a,daysRel[j]-daysRel[i],7+a-daysRel[j]));
   assert.equal(Math.min(b-a,c-b,7+a-c),best);
   profiles++;
  }
 }assert.equal(profiles,196);
 assert.equal(slots(4,[],0),null);
});
test('the same rhythm helper is loaded and cached by the Demo shell',()=>{
 const fs=require('node:fs'),path=require('node:path');
 const read=f=>fs.readFileSync(path.resolve(__dirname,'..',f),'utf8');
 const h=read('index.html'),sw=read('sw.js');
 assert.equal(h.split('stride-coach-gym-intro.js?v=1').length,2);
 assert.equal(sw.split('stride-coach-gym-intro.js?v=1').length,2);
 assert(h.includes("const strideGymIntro=window.OneStrideCoachGymIntro||null;"));
 assert(h.includes("strideUntouchedProgram(p)"));
});
