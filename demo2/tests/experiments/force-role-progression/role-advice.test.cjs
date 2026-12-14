'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const {forceRoleAdvice}=require('./role-advice.cjs');
const day=86400000,epoch=Date.UTC(2026,1,1);
function fixture(role='force',week=3){
 const start=epoch,now=start+week*7*day;
 const make=(offset,role,reps,kg)=>({end:now-offset*day,programId:'program-a',gym:'test',sessionKind:role==='force'?'upperA':'upperB',
 feedback:{difficulty:'normal',fatigue:'normal'},originalPrescription:{press:{sets:3,reps:role==='force'?'5–7':'8–10',strideForceRole:role}},
 logs:[1,2,3].map(setNumber=>({k:'press',reps,kg,gym:'test',setNumber,status:'complete',feel:'normal'}))});
 return {key:'press',gym:'test',now,program:{id:'program-a',started:start},
 dose:{sets:3,reps:role==='force'?'5–7':'8–10',strideForceRole:role},
 history:[make(12,'force',5,24),make(9,'technique',8,20),make(5,'force',6,24),make(2,'technique',9,20)],
 dayKey:t=>new Date(t).toISOString().slice(0,10),comparable:h=>!h.partial&&!h.once&&!h.shortened&&!h.isSharedWorkout,
 healthSignal:h=>h.logs.some(z=>z.feel==='pain')};
}
for(const role of ['force','technique'])for(const week of [3,4,5,6,7,8,9,10,11]){
 test(role+' semaine '+week+' : conseil conditionnel, données intactes',()=>{
 const f=fixture(role,week),before=JSON.stringify(f);
 assert.deepEqual(forceRoleAdvice(f),{state:'reps',target:role==='force'?7:10});
 assert.equal(JSON.stringify(f),before);
 });
}
for(const [name,mutate,state] of [
 ['stagnation',f=>f.history[2].logs.forEach(z=>z.reps=5),'maintain'],
 ['régression',f=>{f.history[0].logs.forEach(z=>z.reps=6);f.history[2].logs.forEach(z=>z.reps=5)},'maintain'],
 ['haut de fourchette',f=>f.history[2].logs.forEach(z=>z.reps=7),'maintain'],
 ['douleur autre rôle',f=>f.history[3].logs[0].feel='pain','recover'],
 ['fatigue autre rôle',f=>f.history[3].feedback.fatigue='high','recover'],
 ['séance partielle',f=>f.history[3].partial=true,'reference'],
 ['changement de salle',f=>f.history[3].gym='autre','reference'],
 ['série doublon',f=>f.history[2].logs[1].setNumber=1,'reference'],
 ['charges différentes',f=>f.history[2].logs.forEach(z=>z.kg=25),'reference'],
 ['remplacement',f=>f.history[3].skipEvents=[{k:'press'}],'reference'],
 ['cycle différent',f=>f.history[3].programId='program-b','reference'],
 ['cible différente',f=>f.history[2].originalPrescription.press.reps='6–8','reference'],
 ['date doublon',f=>f.history[3].end=f.history[2].end,'reference'],
 ['pas de rattrapage après arrêt',f=>f.history.push({stoppedAt:f.now-1000,skipEvents:[{k:'press'}],feedback:{},logs:[]}),'reference'],
 ['changement objectif',f=>f.program.strideVolumeGoalChangedAt=f.history[1].end,'reference']
])test(name,()=>{const f=fixture();mutate(f);assert.equal(forceRoleAdvice(f).state,state)});
module.exports={fixture};
