'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const [stock,candidate]=process.argv.slice(2);
const apis=[stock,candidate].map(path=>{const area={};vm.runInNewContext(fs.readFileSync(path,'utf8'),area);return area.forcePilot;});
const day=864e5,now=Date.UTC(2026,1,16),gym='Fictive',program={id:'programme-fictif',started:now-56*day};
const row=(age,role,reps,kg=20)=>{
 const end=now-age*day;
 return {programId:program.id,gym,originalGym:gym,sessionKind:role==='force'?'upperA':'upperB',end,originalPlan:['press'],originalPrescription:{press:{sets:3,reps:role==='force'?'5–7':'8–10',rest:role==='force'?165:105,strideForceRole:role}},feedback:{difficulty:'normal',fatigue:'normal'},logs:[1,2,3].map(setNumber=>({k:'press',gym,reps,kg,feel:'normal',setNumber,status:'complete'}))};
};
const history=[row(13,'technique',8),row(10,'force',5,24),row(6,'technique',9),row(3,'force',6,24)];
const base={key:'press',dose:history[2].originalPrescription.press,history,program,gym,now,dayKey:t=>new Date(t).toISOString().slice(0,10),comparable:h=>!h.partial&&!h.once&&!!h.feedback,healthSignal:()=>false};
const matrix=[
 ['progrès',undefined,'reps','reps'],
 ['stagnation',h=>h[2].logs.forEach(z=>z.reps=8),'maintain','maintain'],
 ['interrompu',h=>h.splice(1,0,{...row(11,'force',5,24),partial:true,logs:[]}),'reps','reference'],
 ['18 jours entre deux séances de même rôle',h=>h[0].end=now-24*day,'reps','reference'],
 ['repos différent',h=>h[0].originalPrescription.press.rest=90,'reps','reference'],
 ['fatigue',h=>h[3].feedback.fatigue='high','recover','recover'],
 ['autre salle origine',h=>h[0].originalGym='Autre','reps','reference'],
 ['valeurs assistance mélangées',h=>h[0].logs.forEach(z=>z.loadKind='assistance'),'reps','reference'],
 ['reprise avec provenance incohérente',h=>h[0].resumeEvents=[{fromGym:'Autre',toGym:'Autre'}],'reps','reference'],
 ['séance fictive future',h=>h.push(row(-1,'technique',8)),'reps','reference'],
 ['tentative de date inconnue',h=>h.push({...row(1,'force',5,24),end:null,logs:[]}),'reps','reference'],
 ['autre mouvement seulement',h=>h.push({programId:program.id,originalPlan:['row'],partial:true,end:now-day,logs:[]}),'reps','reps']
];
for(const [tag,mut,...expected] of matrix){
 const input={...base,history:structuredClone(history)};mut?.(input.history);
 const before=JSON.stringify(input.history);
 const actual=apis.map(api=>api.forceRoleAdvice(input));
 assert.deepEqual(actual.map(x=>x.state),expected,tag);
 assert.equal(JSON.stringify(input.history),before,'lecture seule '+tag);
 if(tag==='progrès')assert(actual.every(x=>x.target===10));
 console.log(JSON.stringify({tag,stock:actual[0],candidate:actual[1]}));
}
