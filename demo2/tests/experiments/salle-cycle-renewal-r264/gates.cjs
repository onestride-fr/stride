'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const html=fs.readFileSync(process.argv[2]||'demo2/index.html','utf8');
const sample=html.slice(html.indexOf('function strideCycleSample('),html.indexOf('function strideCycleTargetForRow('));
const handoff=html.slice(html.indexOf('function strideRenewalAnchor('),html.indexOf('function strideNextProgression('));
const day=86400000,t=40*day,k='press',gym='QA';
const defaults=()=>({k,sets:3,reps:'10–12',rest:60});
function fixture(){
 const dose=defaults(),previous={id:'a',focus:'chest',started:day,closed:39*day,total:12,completed:12};
 const program={id:'b',focus:'chest',started:39*day,completed:0};
 const attempts=[35,38].map(i=>({h:{programId:'a',closureKind:'finished',gym,originalPlan:[k],originalPrescription:{[k]:{...dose}},start:i*day,end:i*day+3600000,feedback:{difficulty:'normal',fatigue:'low'}},logs:[1,2,3].map(setNumber=>({k,gym,setNumber,date:i*day+60000*setNumber,status:'complete',kg:20,reps:10,feel:'normal'}))}));
 const ctx={d:{program,strideReviewedCycleId:'a',programHistory:[previous],strideGymConfirmed:true,gym},
  gyms:{[gym]:{present:[k],absent:[]}},gymName:()=>gym,safeAvailable:()=>true,strideJunior:()=>false,strideAtHome:()=>false,strideAge:()=>42,
  strideExternalLocallyLoaded:()=>false,externalSportEvents:()=>[],muscleCredits:()=>({chest:1}),strideVolumeGoalKey:p=>p.focus,
  strideRecentAttemptDays:()=>attempts,recordedSessions:()=>[],strideRecentHealthSignal:()=>false,
  coachScreenAllows:()=>true,hardFatigue:()=>false,readinessState:()=>({factor:1}),eventContext:()=>({stage:'none'}),cyclePhase:()=>({phase:'base'})};
 const calc=vm.runInNewContext(sample+handoff+'\nstrideRenewalAnchor',ctx);
 return {dose,previous,program,attempts,ctx,calc,now:t};
}
const checks=[
 ['normal completed',null,'stable'],
 ['recent advances',f=>f.attempts[1].logs[0].reps++, 'recent'],
 ['absence 18 days',f=>f.now+=16*day,'return'],
 ['absence 30 days',f=>f.now+=28*day],
 ['other goal',f=>f.program.focus='upper'],
 ['previous cycle not completed',f=>f.previous.completed--],
 ['previous cycle not reviewed',f=>delete f.ctx.d.strideReviewedCycleId],
 ['older cycle',f=>f.attempts[0].h.programId='x'],
 ['first renewed session recorded',f=>f.attempts[1].h.programId='b'],
 ['new station',f=>f.attempts[1].h.gym='Other'],
 ['unconfirmed fixed equipment',f=>f.ctx.gyms.QA.present=[]],
 ['prescription changed',f=>f.dose.rest++],
 ['lower loads',f=>f.attempts[1].logs.forEach(l=>l.kg=15)],
 ['slot missing',f=>f.attempts[1].logs[2].setNumber=2],
 ['voluntary extra',f=>f.attempts[1].h.originalPlan=['pec']],
 ['legacy invalid original plan',f=>f.attempts[1].h.originalPlan=7],
 ['legacy plan encoded as string is not proof',f=>f.attempts[1].h.originalPlan=k],
 ['other shared workout',f=>f.ctx.recordedSessions=()=>[{end:f.now-3600000,isSharedWorkout:true,logs:[{k}]}]],
 ['ongoing workout',f=>f.ctx.d.active={gym}],
 ['return signal health',f=>f.ctx.strideRecentHealthSignal=()=>true],
 ['readiness',f=>f.ctx.readinessState=()=>({factor:.8})],
 ['reps fell',f=>{f.attempts[0].logs[0].reps=11}],
 ['declared minor',f=>f.ctx.strideAge=()=>17],
 ['HOME',f=>f.ctx.strideAtHome=()=>true],
 ['different phase',f=>f.ctx.cyclePhase=()=>({phase:'build'})],
];
for(const [name,edit,state] of checks){
 const f=fixture();edit?.(f);
 const snapshot=JSON.stringify([f.program,f.previous,f.attempts]);
 assert.equal(f.calc(f.program,k,f.dose,f.now)?.state,state,name);
 assert.equal(JSON.stringify([f.program,f.previous,f.attempts]),snapshot,name);
}
console.log(`${checks.length} policy scenarios with immutable evidence snapshots; fixture VM, not native.`);
