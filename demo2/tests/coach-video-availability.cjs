'use strict';
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),assert=require('node:assert/strict');
const root=process.argv[2]||path.resolve(__dirname,'..'),html=fs.readFileSync(path.resolve(root,'index.html'),'utf8');
const read=name=>{const parsed=html.match(new RegExp('function '+name+'\\([^\\n]*?\\)\\{[\\s\\S]*?\\n\\}'))?.[0];assert(parsed,name);return parsed;};
const d={};
let permitted=true,saves=0,rendered=0,confirmation=false;
const c={d,safeAvailable:()=>permitted,coachScreenAllows:()=>permitted,readinessState:()=>({level:permitted?'normal':'stop'}),
 navigator:{onLine:true},save:()=>saves++,render:()=>rendered++,confirm:()=>confirmation,gymName:()=> 'Maison'};
vm.createContext(c);vm.runInContext(['strideReportedVideoDuration','strideMarkVideoOpened','strideSkipVideo'].map(read).join('\n'),c);
const video={seconds:600},approx={...video,durationApprox:true};
const tests=[['0',video,false,null],[' 0,00 ',video,true,null],['',video,false,null],['01.50',video,false,90],['.5',video,false,30],
 ['2,5',video,false,150],['0,01',video,false,1],['10',video,false,null],['9,99',video,false,599],['2.345',video,false,null],
 ['0x3',video,false,null],['1e2',video,false,null],['NaN',approx,true,null],['121',approx,true,null],
 ['120',approx,true,7200],['1',approx,false,60],['-1',approx,false,null],['1:30',video,false,null]];
for(const [raw,v,full,want] of tests)assert.equal(c.strideReportedVideoDuration(raw,v,full),want,raw);
const k='strideVid_abcdef12345',f=()=>({plan:[k,'strideCool'],originalPlan:[k,'strideCool'],i:0,s:0,rest:0,logs:[],videoMeta:{[k]:video}});
d.active=f();c.navigator.onLine=false;
assert(!c.strideMarkVideoOpened());assert.equal(saves,0);assert.equal(d.active.videoOpened,undefined);
c.navigator.onLine=true;permitted=false;assert(!c.strideMarkVideoOpened());permitted=true;
assert(c.strideMarkVideoOpened()&&saves===1);assert(Number.isFinite(d.active.videoOpened[k]));
c.strideSkipVideo();assert.equal(d.active.i,0);
c.strideSkipVideo(true);assert.equal(d.active.i,1);assert.equal(d.active.logs.length,0);assert.equal(d.active.skipEvents[0].reason,'video_unavailable');
assert.deepEqual(d.active.originalPlan,[k,'strideCool']);assert.deepEqual(d.active.plan,d.active.originalPlan);
assert.equal(rendered,1);
d.active=f();d.active.partial=true;
c.strideSkipVideo(true);assert.equal(d.active.i,0);
console.log('Coach vidéo guidée : 18 durées déclarées et 12 contrôles du passage sans crédit.');
