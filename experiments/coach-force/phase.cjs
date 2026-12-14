'use strict';
// Experimental pure decision helper. Not called by the app or the public Coach.
function chooseForceRoles(input){
 const x=input||{}, plan=x.plan||{}, reps=x.exposures;
 if(plan.pilot!==true||plan.level!=='advanced'||!Number.isInteger(plan.age)||plan.age<18||
    plan.focus!=='strength'||plan.frequency!==4||!['upperA','upperB'].includes(plan.slot)||
    !Number.isInteger(plan.weeks)||![4,5,6,8,12].includes(plan.weeks)||
    !Number.isInteger(plan.week)||plan.week<=Math.ceil(plan.weeks*.45)||plan.week>=plan.weeks||
    plan.safeContext!==true||plan.stationConfirmed!==true||plan.sessionAlreadyStarted||
    !Number.isInteger(plan.sets)||plan.sets!==3||!Array.isArray(reps)||reps.length!==2)return null;
 if(!plan.programId||!plan.venue||!plan.station||!Number.isFinite(plan.start)||!Number.isFinite(plan.now))return null;
 if(x.activation){
  const cycle=x.activation;
  if(cycle.programId!==plan.programId||cycle.station!==plan.station||cycle.venue!==plan.venue||
     !Number.isInteger(cycle.week)||cycle.week<=Math.ceil(plan.weeks*.45)||cycle.week>plan.week||
     !Number.isFinite(cycle.timestamp)||cycle.timestamp<plan.start||cycle.timestamp>plan.now)return null;
  // The first technical day can follow one successful strength-role
  // exposure and the last qualified baseline day. Later, require both roles.
  const comparable=z=>z&&z.programId===plan.programId&&z.station===plan.station&&z.venue===plan.venue&&
     z.unit==='reps'&&z.finished&&z.healthClear===true&&z.series===3&&
     ['normal','easy'].includes(z.effort)&&Number.isFinite(z.timestamp)&&z.timestamp<=plan.now&&
     plan.now-z.timestamp<=14*86400000&&z.day&&Number.isFinite(z.kg)&&z.kg>0;
  if(!reps.every(comparable)||reps[0].day===reps[1].day||reps[0].timestamp>=reps[1].timestamp)return null;
  const roleMatch=(z,role)=>z.timestamp>cycle.timestamp&&z.role===role&&
    z.reps===(role==='force'?'5–7':'8–10')&&z.reachedTarget===true;
  const [previous,latest]=reps;
  const paired=roleMatch(previous,'force')&&roleMatch(latest,'technique')||
    roleMatch(previous,'technique')&&roleMatch(latest,'force');
  if(!paired){
   if(plan.slot!=='upperB'||cycle.firstTechniqueDone===true||!roleMatch(latest,'force')||
      previous.timestamp>cycle.timestamp||previous.timestamp<plan.start||previous.reps!=='6–8'||
      previous.reachedTop!==true||previous.role)return null;
   return forceRoleOutput(plan,'bridge');
  }
  return forceRoleOutput(plan,'continue');
 }
 const ok=e=>e&&e.programId===plan.programId&&e.venue===plan.venue&&e.station===plan.station&&e.unit==='reps'&&
  Number.isFinite(e.timestamp)&&e.timestamp>=plan.start&&e.timestamp<=plan.now&&plan.now-e.timestamp<=28*86400000&&
  e.finished&&e.healthClear===true&&e.series===3&&
  ['easy','normal'].includes(e.effort)&&e.reachedTop===true&&e.reps==='6–8'&&Number.isFinite(e.kg)&&e.kg>0;
 if(!reps.every(ok)||reps[0].day===reps[1].day||!reps[0].day||!reps[1].day||reps[0].kg!==reps[1].kg)return null;
 return forceRoleOutput(plan,'entry');
}
function forceRoleOutput(plan,phase){
 const role=plan.slot==='upperA'?'force':'technique';
 if(role==='technique'&&plan.techniqueAvailable!==true)return null;
 return {role,phase,sets:3,reps:role==='force'?'5–7':'8–10',mayAutoChangeLoad:false};
}
module.exports={chooseForceRoles};
