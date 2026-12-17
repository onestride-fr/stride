'use strict';
const fs=require('node:fs'),vm=require('node:vm'),a=require('node:assert/strict');
const [root,kind]=process.argv.slice(2),src=fs.readFileSync(root+'/index.html','utf8');
const get=n=>src.match(new RegExp('function '+n+'\\([^\\n]*\\)\\{[\\s\\S]*?\\n\\}'))?.[0];
const moduleApi=require(process.cwd()+'/demo2/stride-coach-resistance-experience.js');
const now=Date.UTC(2026,0,20),day=86400000,k='press',station='Salle synthétique',p={id:'p'};
const d={history:[],strideResistanceExperience:'new',strideGymConfirmed:true};
const ctx={d,window:{OneStrideCoachResistanceExperience:moduleApi},now,k,station,p,recordedSessions:()=>d.history,
 strideAtHome:()=>false,strideAge:()=>42,exercisePresent:()=>true,gymName:()=>station,
 strideResistanceGuidanceSafe:()=>true,strideHistoryHealthSignal:()=>false,localDay:t=>new Date(t).toISOString().slice(0,10)};
vm.createContext(ctx);
vm.runInContext(['strideTechniqueWasSubstituted','strideRecentAttemptDays','strideForceTechniqueSource','strideLiftTechniqueState'].map(get).filter(Boolean).join('\n'),ctx);
function rec(n,mode='planned'){
 const h={gym:station,end:now-n*day,originalPlan:mode==='bonus'?['leg']:[k],
  originalPrescription:{[k]:{sets:3,reps:'8–10',techniqueIntro:true}},feedback:{difficulty:'normal'},
  logs:[1,2,3].map(setNumber=>({k,gym:station,setNumber,reps:9,kg:18,feel:'normal',status:'complete'}))};
 if(mode==='legacy')delete h.originalPlan;
 if(mode==='other')h.gym='Autre lieu';
 if(mode==='replaced')h.skipEvents=[{k:'row',replacement:k,reason:'replacement'}];
 return h;
}
for(const [title,rows,stock,candidate] of [
 ['none',[],'intro','intro'],
 ['one',[rec(8)],'intro','intro'],
 ['usual',[rec(8),rec(4)],'handoff','handoff'],
 ['bonus only',[rec(8,'bonus'),rec(4,'bonus')],'handoff','intro'],
 ['legacy only',[rec(8,'legacy'),rec(4,'legacy')],'handoff','intro'],
 ['other venue',[rec(8,'other'),rec(4,'other')],'intro','intro'],
 ['replacement',[rec(8,'replaced'),rec(4,'replaced')],'intro','intro'],
 ['usual then bonuses',[rec(12),rec(8),rec(4,'bonus'),rec(1,'bonus')],'handoff','handoff'],
 ['one plus bonus',[rec(8),rec(4,'bonus')],'handoff','intro']
]){
 d.history=rows;const saved=JSON.stringify(rows);
 a.equal(vm.runInContext('strideLiftTechniqueState(p,k,now,{strength:true})',ctx),kind==='stock'?stock:candidate,title);
 a.equal(JSON.stringify(d.history),saved);
 console.log(kind,title);
}
d.strideResistanceExperience=undefined;
a.equal(vm.runInContext('strideLiftTechniqueState(p,k,now,{strength:true})',ctx),'');
