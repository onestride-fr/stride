function fixture(sessionCount=468,photoCount=2){
 const start=Date.UTC(2022,0,3,18), day=86400000,keys=['press','row','leg','ham','assistpull','bike'];
 const photo='data:image/png;base64,ZmFrZS1waG90by1maXh0dXJl';
 const target={press:{sets:3,reps:'8–12',rest:90,cycleTarget:{action:'reps',slot:1,target:10}},assistpull:{sets:3,reps:'8–12',rest:120}};
 const history=Array.from({length:sessionCount},(_,i)=>{
  const at=start+(i*2+(i%3))*day, id='qa-cycle-'+Math.floor(i/24);
  const logs=keys.flatMap((k,j)=>Array.from({length:k==='bike'?1:3},(_,s)=>({
    k,gym:'Salle fictive',date:at+(2*j+s)*60000,setNumber:s+1,sets:3,reps:k==='bike'?0:8+s,kg:k==='assistpull'?35:10+j+s,
    ...(k==='assistpull'?{loadKind:'assistance'}:{}),...(k==='bike'?{durationSeconds:360,plannedSeconds:360}:{}),
    status:i%29===0&&j===0&&s===0?'partial':'complete',feel:'normal',reason:null})));
  return {start:at,end:at+66*60000,mins:66,pausedMs:0,plannedMinutes:59,targetMinutes:60,
    id:'qa-history-'+i,programId:id,programName:'Cycle fictif '+id,programNumber:Math.floor(i/24)+1,sessionNumber:i%24+1,
    plan:[...keys],originalPlan:[...keys],gym:'Salle fictive',originalGym:'Salle fictive',logs,originalPrescription:target,
    prescription:target,skips:[],skipEvents:i%7===0?[{k:'curl',replacement:'row',date:at+60000,reason:'replacement',completed:0}]:[],
    feedback:{difficulty:'normal',fatigue:'medium',pleasure:'good',note:'Séance fictive n° '+i+' – repère à vérifier'},partial:i%29===0,
    progressionAdvanced:i%29!==0, ...(i%43===0?{once:{focus:'balanced',duration:60,done:true}}:{}),
    ...(i%47===0?{isSharedWorkout:true,sharedInviteId:'qa-invite-'+i,sharedPeer:'Profil QA'}:{})};
 });
 const at=(history.at(-1)?.end||start)+day;
 const ids=[...new Set(history.map(h=>h.programId))];
 const program={id:'qa-upcoming',name:'Programme fictif',focus:'chest',secondary:['back'],weeks:8,frequency:3,total:24,completed:0,started:at,
   sessions:[],partialSessions:[],changes:['Intention fictive'],pool:['press','row','leg'],strideWeekdays:[1,3,5]};
 const data={birthDate:'1992-01-03',theme:'green',level:'regular',focus:'chest',secondary:['back'],gym:'Salle fictive',
  strideGymConfirmed:true,strideGoalsConfirmed:true,strideResistanceExperience:'familiar',stridePreferredWeekdays:[1,3,5],
  goalText:'Pectoraux et mobilité – repère à conserver',coachScreen:'none',lastDuration:60,homeMode:'classic',
  settings:{press:[5,6]},gymSettings:{'Salle fictive':{press:[5,6]}},
  strideHomeGear:{items:['dumbbells'],details:{dumbbells:[4,8]}},strideSessionOrders:{'qa-upcoming|0':['press','row']},
  program,programHistory:ids.map((id,i)=>({id,name:'Archive fictive '+i,started:start+i*42*day,weeks:8,frequency:3,total:24,completed:24,pool:['press','row','leg']})),
  history,health:Array.from({length:Math.max(1,Math.ceil(sessionCount/3))},(_,i)=>({date:start+i*7*day,weight:78+i%3/10,waist:87,hips:93,arm:31})),
  readiness:[{day:'2022-01-04',sleep:7,note:'Fictif'}],
  externalSports:[{id:'qa-activity',day:'2022-01-04',sport:'Padel',label:'Padel',minutes:63,effort:'normal',note:'Activité fictive'}],
  photos:Array.from({length:photoCount},(_,i)=>({date:'2022-01-0'+(i+1),data:photo})),
  active:{start:at,plan:['press','assistpull'],originalPlan:['press','assistpull'],i:1,s:1,rest:at+45000,
   gym:'Salle fictive',programId:program.id,logs:[...(history[0]?.logs.slice(0,2)||[])],
   originalPrescription:target,prescription:target,skips:[],skipEvents:[],pendingSets:{assistpull:2},partial:false}
 };
 return {name:'Compte fictif QA',avatar:photo,fullBackup:true,data};
}
module.exports=fixture;
