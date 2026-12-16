'use strict';
const fs=require('node:fs'),vm=require('node:vm'),a=require('node:assert/strict');
const source=fs.readFileSync(process.argv[2]+'/index.html','utf8');
const start=source.indexOf('function strideDoseContinuity'),end=source.indexOf('function strideDoseRowCap',start);
a(start>0&&end>start);
const box=vm.createContext({strideTechniqueWasSubstituted:(h,k)=>h.skipEvents?.some(z=>z.replacement===k)});
vm.runInContext(source.slice(start,end),box);
const now=Date.UTC(2026,7,20),day=86400000,p={id:'qa',completed:6,started:now-19*day};
const k='press',gym='Salle fictive',reps='8–12',rest=90,context={p,k,now,gym,reps,rest};
const fixture=()=>({h:{end:now-3*day,programId:p.id,gym,closureKind:'finished',originalPlan:[k],originalPrescription:{[k]:{sets:3,reps,rest}},feedback:{difficulty:'normal'}},logs:[1,2,3].map(setNumber=>({k,gym,setNumber,status:'complete',kg:18,reps:9,feel:'normal'}))});
function check(f,want,contextOverride={}){const x=fixture();f(x);const before=JSON.stringify(x);a.equal(box.strideDoseContinuity(x,{...context,...contextOverride}),want);a.equal(JSON.stringify(x),before);}
check(()=>{},true);
for(const bad of [x=>x.h.gym='Autre',x=>x.logs[0].gym='Autre',x=>x.h.end=now-15*day,x=>x.h.end=now+1000,
 x=>x.h.originalPlan=['leg'],x=>x.h.skipEvents=[{replacement:k}],x=>x.h.once=true,x=>x.h.closureKind='partial',
 x=>x.logs[0].setNumber=2,x=>x.logs[1].status='partial',x=>x.logs[2].reps=7,x=>x.logs[2].loadKind='assistance',
 x=>x.logs[1].kg=20,x=>x.h.originalPrescription[k].sets=2,x=>x.h.originalPrescription[k].rest=120,
 x=>x.h.originalPrescription[k].reps='6–8',x=>x.h.feedback.difficulty='hard',x=>x.hard=true])check(bad,false);
check(()=>{},false,{p:{...p,completed:0}});
check(()=>{},false,{p:{...p,strideVolumeGoalChangedAt:now-2*day}});
console.log('21 exact continuity cases; existing third series only');
