/* Coach Force: local deterministic strategy and evidence filters. */
(() => {
 'use strict';
 const pure=(()=>{
  const module={exports:{}};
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

  return Object.freeze(module.exports);
 })();
 const module={exports:{}};
 const require=(name)=>{if(name!=='./phase.cjs')throw Error('Unknown local Coach component');return pure};
'use strict';
// Isolated prototype: use matching completed exercise sets for the exact station.
const {chooseForceRoles}=require('./phase.cjs');
const roleFor={upperA:'force',upperB:'technique'};
const isArray=Array.isArray;
const list=x=>isArray(x)?x:[];
const venueChange=(events,venue)=>list(events).some(e=>!e||e.fromGym!==venue||e.toGym!==venue);
function historyEvidence({history,plan,stationKey,dayKey,healthSignal}) {
 if(!Array.isArray(history)||typeof dayKey!=='function'||!stationKey||!plan?.venue||!plan?.programId)return [];
 // A recent attempt cannot be skipped to resurrect an older success.
 const skip=h=>list(h?.skipEvents).some(x=>x?.k===stationKey)||list(h?.skips).includes(stationKey);
 const touching=history.filter(h=>list(h?.logs).some(l=>l?.k===stationKey)||skip(h)||
   list(h?.originalPlan).includes(stationKey)||Object.hasOwn(h?.originalPrescription||{},stationKey));
 const stamped=touching.map(h=>({h,at:Number.isFinite(h.end)?h.end:Number.isFinite(h.start)?h.start:null}));
 // An undated attempt in this cycle can't be assigned to the pair. Ignore
 // explicitly different old cycles without any date, not current unknowns.
 if(stamped.some(({h,at})=>at>plan.now||at===null&&(!h.programId||h.programId===plan.programId)))return [];
 return stamped.filter(x=>x.at!==null).sort((a,b)=>b.at-a.at).slice(0,2).reverse().map(({h})=>{
  const dose=h.originalPrescription?.[stationKey],event=h.end;
  const eligibleKind=['upperA','upperB'].includes(h.sessionKind);
  const venueIsStable=(!h.originalGym||h.originalGym===h.gym)&&!venueChange(h.resumeEvents,h.gym);
  const role=dose?.strideForceRole;
  const roleWellFormed=role===undefined||role===roleFor[h.sessionKind];
  const logs=list(h.logs).filter(l=>l?.k===stationKey);
  const reps=String(dose?.reps||''), bounds={'6–8':[6,8],'5–7':[5,7],'8–10':[8,10]}[reps];
  const matchedKg=logs.length===3&&logs.every(l=>Number.isFinite(l.kg)&&l.kg>0&&l.kg===logs[0].kg);
  const logsComplete=logs.length===3&&[1,2,3].every(n=>logs.some(l=>l.setNumber===n))&&logs.every(l=>l.status==='complete'&&l.gym===h.gym&&(!l.loadKind||l.loadKind==='external')&&['normal','easy'].includes(l.feel)&&Number.isInteger(l.reps));
  const finished=Boolean(Number.isFinite(event)&&eligibleKind&&venueIsStable&&roleWellFormed&&!skip(h)&&!h.shortened&&!h.feedback?.stopReason&&!h.supplemental&&!h.isSharedWorkout&&logsComplete&&dose?.sets===3&&!h.partial&&!h.cancelled&&!h.canceled&&!h.shared&&!h.oneOff&&h.once!==true);
  const healthClear=Boolean(finished&&h.feedback?.fatigue==='normal'&&['normal','easy'].includes(h.feedback?.difficulty)&&!h.feedback?.pain&&!h.feedback?.interpretation?.pain&&!h.pain&&typeof healthSignal==='function'&&healthSignal(h)===false&&matchedKg);
  return {slot:h.sessionKind,programId:h.programId,venue:h.gym,station:stationKey,unit:bounds&&!dose?.assist?'reps':null,timestamp:event,day:Number.isFinite(event)?dayKey(event):null,finished,healthClear,series:logs.length,effort:healthClear?'normal':'hard',kg:matchedKg?logs[0].kg:null,reachedTop:Boolean(bounds&&logsComplete&&logs.every(l=>l.reps>=bounds[1])),reachedTarget:Boolean(bounds&&logsComplete&&logs.every(l=>l.reps>=bounds[0]&&l.reps<=bounds[1])),reps,role};
 });
}
function decideFromHistory(input){
 const {plan,activation}=input;
 if(!plan||plan.station!==input.stationKey||(!activation&&plan.slot!=='upperA'))return null;
 const exposures=historyEvidence(input);
 if(exposures.length!==2||exposures[0].timestamp>=exposures[1].timestamp||(!activation&&exposures[0].slot===exposures[1].slot))return null;
 return chooseForceRoles({plan,activation,exposures});
}
function followsRotation({completed,programId,venue,now,weekdays,history,dayKey}) {
 if(!Number.isSafeInteger(completed)||completed<4||!programId||!venue||
    !Number.isFinite(now)||!Array.isArray(history)||typeof dayKey!=='function'||
    !Array.isArray(weekdays)||weekdays.length!==4||new Set(weekdays).size!==4||
    weekdays.some(day=>!Number.isInteger(day)||day<0||day>6)||
    !weekdays.includes(new Date(now).getDay()))return false;
 const slots=[],cursor=new Date(now);
 for(let i=0;i<7&&slots.length<4;i++){cursor.setDate(cursor.getDate()-1);if(weekdays.includes(cursor.getDay()))slots.unshift(dayKey(+cursor));}
 if(slots.length!==4||new Set(slots).size!==4)return false;
 const last=history.filter(h=>h?.programId===programId&&Number.isSafeInteger(h.sessionNumber)&&
   h.sessionNumber>completed-4&&h.sessionNumber<=completed&&!h.once&&!h.supplemental&&!h.isSharedWorkout);
 if(last.length!==4)return false;
 last.sort((a,b)=>a.sessionNumber-b.sessionNumber);
 return last.every((h,i)=>h.sessionNumber===completed-3+i&&h.gym===venue&&Number.isFinite(h.end)&&h.end<=now&&
    dayKey(h.end)===slots[i]&&!h.partial&&!h.shortened&&!h.feedback?.stopReason&&
    (h.originalGym===undefined||h.originalGym===venue)&&
    (h.resumeEvents===undefined||Array.isArray(h.resumeEvents)&&h.resumeEvents.every(x=>x?.fromGym===venue&&x?.toGym===venue)));
}

'use strict';
// Isolated candidate: an optional cue, never a change to the prescription or input.
function forceRoleAdvice({key,dose,history,program,gym,now,dayKey,comparable,healthSignal}){
 const role=dose?.strideForceRole;
 const own=role==='force'?[5,7]:role==='technique'?[8,10]:null;
 const ref={state:'reference',doseChanged:true},hold={state:'maintain'};
 if(!own||dose.strideForceReset||dose.reps!==own.join('–')||dose.sets!==3||
    !['press','row','lat'].includes(key)||!program?.id||!Number.isFinite(program.started)||
    !gym||!Number.isFinite(now)||!Array.isArray(history)||
    [dayKey,comparable,healthSignal].some(x=>typeof x!=='function'))return ref;
 const since=Math.max(program.started,Number(program.strideVolumeGoalChangedAt)||0,now-28*86400000);
 const attempts=history.map(h=>({h,t:h?.end||h?.stoppedAt||h?.start,
   logs:list(h?.logs).filter(z=>z?.k===key),
   skipped:list(h?.skipEvents).some(z=>z?.k===key)||list(h?.skips).includes(key),
   planned:list(h?.originalPlan).includes(key)||Object.hasOwn(h?.originalPrescription||{},key)}))
   .filter(x=>x.logs.length||x.skipped||x.planned);
 // An unclosed planned exposure can break the comparison without producing any sets.
 // Do not skip it to find a more flattering history. A dated attempt from another
 // program remains visible to the existing program/venue checks below.
 if(attempts.some(({h,t})=>(!h?.programId||h.programId===program.id)&&(!Number.isFinite(t)||t>now)))return ref;
 const rows=attempts.filter(x=>Number.isFinite(x.t)&&x.t>=since&&x.t<=now)
   .sort((a,b)=>b.t-a.t).slice(0,4);
 if(rows.some(({h,logs})=>healthSignal(h)||h.feedback?.fatigue==='high'||
   ['hard','extreme'].includes(h.feedback?.difficulty)||logs.some(z=>z.feel==='hard')))return {state:'recover'};
 if(rows.length!==4||new Set(rows.map(x=>dayKey(x.t))).size!==4)return ref;
 const ownRows=[];
 for(let i=0;i<rows.length;i++){
  const {h,t,logs,skipped}=rows[i],prior=h.originalPrescription?.[key],same=prior?.strideForceRole===role;
  const expectedRole=i%2===0?rows[0].h.originalPrescription?.[key]?.strideForceRole:
    rows[0].h.originalPrescription?.[key]?.strideForceRole==='force'?'technique':'force';
  const low=prior?.strideForceRole==='force'?5:8,high=low+2;
  if(!['force','technique'].includes(prior?.strideForceRole)||prior.strideForceRole!==expectedRole||
     h.sessionKind!==(prior.strideForceRole==='force'?'upperA':'upperB')||
     !comparable(h)||skipped||prior.strideForceReset||prior.reps!==[low,high].join('–')||prior.sets!==3||
     h.programId!==program.id||h.gym!==gym||!Number.isFinite(h.end)||h.end!==t||
     (h.originalGym!==undefined&&h.originalGym!==gym)||
     (h.resumeEvents!==undefined&&(!Array.isArray(h.resumeEvents)||venueChange(h.resumeEvents,gym)))||
     h.feedback.fatigue!=='normal'||!['normal','easy'].includes(h.feedback.difficulty)||
     logs.length!==3||!logs.every(z=>z.gym===gym&&z.status==='complete'&&
       (!z.loadKind||z.loadKind==='external')&&
       Number.isInteger(z.reps)&&z.reps>=low&&z.reps<=high&&!z.durationSeconds&&
       Number.isFinite(z.kg)&&z.kg>0&&z.kg===logs[0].kg&&['normal','easy'].includes(z.feel))||
     ![1,2,3].every(n=>logs.some(z=>z.setNumber===n)))return ref;
  if(same){
   if(Number.isInteger(dose.rest)&&Number.isInteger(prior.rest)&&dose.rest!==prior.rest)return ref;
   ownRows.push({t,kg:logs[0].kg,min:Math.min(...logs.map(z=>z.reps))});
  }
 }
 const [last,first]=ownRows;
 if(!first||now-last.t>14*86400000||last.t-first.t>14*86400000||last.kg!==first.kg)return ref;
 // Require an observed improvement. A flat pair of attempts cannot repeatedly
 // trigger another target. Technique never carries a load-increase suggestion.
 return last.min>first.min&&last.min<own[1]?{state:'reps',target:last.min+1}:hold;
}

module.exports={historyEvidence,decideFromHistory,forceRoleAdvice,followsRotation};

 globalThis.forcePilot=Object.freeze(module.exports);
 if(globalThis.__strideForcePilot===undefined)globalThis.__strideForcePilot=true;
})();
