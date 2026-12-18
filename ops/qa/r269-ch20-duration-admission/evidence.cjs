const {readFileSync}=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const html=readFileSync(process.argv[2],'utf-8'), fn=html.slice(html.indexOf('function strideHomeSupportedDose('),html.indexOf('function strideHomePrescription('));
const time=Date.UTC(2026,0,20);
function fixture(){
 const p={id:'synthetic',started:time-20*86400000};
 const pair=[14,7].map(day=>({hard:false,interrupted:false,h:{end:time-day*86400000,programId:p.id,gym:'Maison',originalGym:'Maison',closureKind:'finished',
  feedback:{difficulty:'easy'},originalPlan:['kbgoblet'],originalPrescription:{kbgoblet:{sets:3,reps:'8–10',rest:60}}},
  logs:[1,2,3].map(setNumber=>({gym:'Maison',status:'complete',feel:'easy',setNumber,reps:10,kg:6}))}));
 return {p,pair};
}
const checks=[
 ['deux séances comparables',true,()=>{}],
 ['plage élargie maintenue après premier passage comparable',true,x=>x.pair[1].h.originalPrescription.kbgoblet.reps='9–12'],
 ['autre lieu',false,x=>x.pair[1].h.originalGym='QA salle'],
 ['autre programme',false,x=>x.pair[1].h.programId='other'],
 ['arrêt ou interruption',false,x=>x.pair[0].interrupted=true],
 ['bilan difficile',false,x=>x.pair[1].hard=true],
 ['absence du repère dans la prescription',false,x=>x.pair[1].h.originalPlan=[]],
 ['série BONUS ajoutée',false,x=>x.pair[1].logs.push({...x.pair[1].logs[0],setNumber:4})],
 ['repos non comparable',false,x=>x.pair[1].h.originalPrescription.kbgoblet.rest=90],
 ['charge modifiée',false,x=>x.pair[1].logs.forEach(z=>z.kg=8)],
 ['tentative de progression insuffisante',false,x=>x.pair[1].logs[1].reps=9],
 ['changement d’objectif depuis les séances',false,x=>x.p.strideVolumeGoalChangedAt=time-6*86400000],
 ['dates inconnues',false,x=>delete x.p.started],
 ['série sautée',false,x=>x.pair[1].logs[1].status='skipped'],
 ['reprise avec changement de salle',false,x=>x.pair[1].h.resumeEvents=[{fromGym:'Maison',toGym:'Salle'}]],
 ['ordre des séries incomplet',false,x=>x.pair[0].logs[1].setNumber=3]
];
for(const [name,expected,mutate] of checks){
 const x=fixture();mutate(x);const before=JSON.stringify(x);
 const ctx={x,time,strideRecentAttemptDays:()=>x.pair,gymName:()=>'Maison',strideHome:'Maison'};
 assert.equal(vm.runInNewContext(fn+"; strideHomeSupportedDose(x.p,'kbgoblet',time,3,['8–10','9–12'],60)",ctx),expected,name);
 assert.equal(JSON.stringify(x),before,name);
}
console.log(checks.length+' décisions exactes du garde Maison vérifiées (fixtures, hors navigateur).');
