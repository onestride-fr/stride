'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=process.argv[2]||path.resolve(__dirname,'..'),s=fs.readFileSync(path.resolve(root,'index.html'),'utf8');
const x=s.indexOf('function strideHomeHikingSlot('),y=s.indexOf('function strideHomePrescription(',x);
assert(x>0&&y>x);let mode='classic',type='hiking',age=32,inventory=true,safe=true;
const app=vm.runInNewContext(s.slice(x,y)+';strideHomeHikingSlot',{
 strideMode:()=>mode,sportType:()=>type,strideAge:()=>age,strideGear:k=>k==='treadmill'&&inventory,safeAvailable:k=>k==='walkmill'&&safe
});
const p={focus:'sport'};
assert(app(p,'classic',45,0,true));
for(const [profile,m,min,slot,context] of [[p,'video',45,0,true],[p,'mix',45,0,true],[p,'classic',20,0,true],[p,'classic',45,1,true],
 [p,'classic',45,0,false],[{...p,onceKind:'cardio'},'classic',45,0,true],[{...p,trial:true},'classic',45,0,true],[{focus:'endurance'},'classic',45,0,true]])
 assert(!app(profile,m,min,slot,context));
mode='video';assert(!app(p,'classic',45,0,true));mode='classic';
age=17;assert(!app(p,'classic',45,0,true));age=32;
type='running';assert(!app(p,'classic',45,0,true));type='hiking';
inventory=false;assert(!app(p,'classic',45,0,true));inventory=true;
safe=false;assert(!app(p,'classic',45,0,true));
assert.match(s,/const hiking=strideHomeHikingSlot[\s\S]*?eventContext\(p,now\).stage==='none'&&!external.muscles.size&&externalSportFrequency\(p\)<=1/);
console.log('Coach randonnée Maison : 14 cas et garde de récupération.');
