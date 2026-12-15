'use strict';
const NOW=Date.UTC(2026,11,14,20,20);
function fixture(sessions=6){
 const gym='Salle fictive',base=NOW-Math.max(84,sessions*2+14)*86400000;
 const dose={press:{sets:3,reps:'8–10',rest:90,minutes:6},bike:{sets:1,reps:'',rest:0,minutes:8}};
 const session=(i)=>{
  const start=base+i*2*86400000,partial=i%7===1,shared=i%8===2,once=i%11===3;
  const logs=[1,2,3].map(setNumber=>({k:'press',gym,reps:9,kg:18+setNumber,setNumber,date:start+setNumber*90000,status:'complete',feel:'normal'}));
  logs.push({k:'bike',gym,date:start+1200000,durationSeconds:420,plannedSeconds:480,reason:partial?'chronomètre interrompu':'',
   status:partial?'partial':'complete',feel:'normal'});
  return {start,end:start+2700000,gym,programId:shared||once?null:'cycle-fictif',sessionNumber:i+1,sessionKind:'upperA',
   sessionName:'Séance fictive',status:partial?'partial':'complete',partial,once:once?{focus:'upper',duration:45}:null,isSharedWorkout:shared,
   feedback:{difficulty:'normal',fatigue:'normal',notes:'Témoin d’export, aucun profil réel'},pauseCount:1,
   skipEvents:partial?[{k:'row',reason:'still_occupied',completed:1}]:[],originalPlan:['press','bike'],originalPrescription:dose,plan:['press','bike'],logs};
 };
 const history=Array.from({length:sessions},(_,i)=>session(i));
 const data={name:'Profil fictif',birthDate:'1988-02-02',theme:'emerald',level:'regular',focus:'balanced',secondary:['strength'],
  gym,settings:{press:4},gymSettings:{[gym]:{press:2}},strideSeriesPreference:'three',preferredFrequency:4,lastDuration:45,
  health:[{date:base,weight:75,waist:81,pulse:60},{date:base+21*86400000,weight:74,waist:80}],
  history,programHistory:[{id:'précédent',focus:'balanced',completed:12}],
  program:{id:'cycle-fictif',focus:'balanced',secondary:['strength'],weeks:8,frequency:4,completed:3,total:32,started:base,gym,
   availability:[0,1,3,5],sessions:[{sessionNumber:3,date:base+4*86400000,completed:true}],changes:[{kind:'objectifs',date:base}]},
  photos:[{date:base,src:'data:image/png;base64,ABC123'}],active:{...session(0),start:NOW-1500000,rest:NOW+30000,
   partial:false,i:1,s:0,prescription:dose,mins:45,targetMinutes:45,
   cardioTimer:{index:1,k:'bike',start:NOW-60000,end:NOW+360000,series:1}}};
 return {name:'Profil fictif',avatar:'data:image/png;base64,ABC123',data};
}
module.exports={NOW,fixture};
