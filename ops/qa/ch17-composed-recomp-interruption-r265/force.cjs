const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
const [mixed,joint]=process.argv.slice(2).map(p=>{const box={};vm.runInNewContext(fs.readFileSync(p,'utf8'),box);return box.forcePilot});
const now=Date.UTC(2026,1,1,18), day=864e5, gym='Salle fictive', key='press';
const program={id:'force-reviewed',started:now-70*day};
const roles=['technique','force','technique','force'];
const history=roles.map((role,i)=>{
 const end=now-(16-i*4)*day;
 const dose={strideForceRole:role,sets:3,rest:90,reps:role==='force'?'5–7':'8–10'};
 return {programId:program.id,gym,originalGym:gym,start:end-60e5,end,
  closureKind:'finished',sessionKind:role==='force'?'upperA':'upperB',
  originalPlan:[key],originalPrescription:{[key]:dose},feedback:{difficulty:'normal',fatigue:'normal'},
  logs:[1,2,3].map(setNumber=>({k:key,gym,kg:20,reps:(role==='force'?5:8)+(i>=2?1:0),
    setNumber,feel:'easy',status:'complete',date:end-1000*setNumber}))};
});
const positive={state:'reps',target:7};
const ref={state:'reference',doseChanged:true};
const args={key,gym,program,now,dose:history[3].originalPrescription[key],history,
 dayKey:t=>new Date(t).toISOString().slice(0,10),comparable:h=>h.closureKind==='finished'&&!h.partial,
 healthSignal:()=>false};
const shifted=structuredClone(history);
shifted[3].resumeEvents=[{fromGym:gym,toGym:'Autre salle fictive'}];
const fatigue={...history.at(-1),start:now-2*day,end:now-day,logs:[],partial:true,
 closureKind:'interrupted',feedback:{difficulty:'normal',fatigue:'high',stopReason:'fatigue'}};
for(const [extra,expected] of [
 [{},positive],
 [{history:[...history,fatigue]},{state:'recover'}],
 [{history:shifted},ref],
 [{now:now+18*day},ref],
 [{history:history.map(x=>({...x,logs:x.logs.map(y=>({...y,reps:y.reps-(x===history[3]?1:0)}))}))},{state:'maintain'}]
])for(const edition of [mixed,joint])assert.deepEqual(JSON.parse(JSON.stringify(edition.forceRoleAdvice({...args,...extra}))),expected);
console.log('Force : 5 cas positifs/négatifs identiques sur les modules exacts');
