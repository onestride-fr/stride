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
 const rows=history.map(h=>({h,t:h?.end||h?.stoppedAt||h?.start,
   logs:(Array.isArray(h?.logs)?h.logs:[]).filter(z=>z?.k===key),
   skipped:h?.skipEvents?.some?.(z=>z?.k===key)||h?.skips?.includes?.(key)}))
   .filter(x=>Number.isFinite(x.t)&&x.t>=since&&x.t<=now&&(x.logs.length||x.skipped))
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
     h.programId!==program.id||h.gym!==gym||h.resumeEvents?.some(z=>z.fromGym!==z.toGym)||
     h.feedback.fatigue!=='normal'||!['normal','easy'].includes(h.feedback.difficulty)||
     logs.length!==3||!logs.every(z=>z.gym===gym&&z.status==='complete'&&
       Number.isInteger(z.reps)&&z.reps>=low&&z.reps<=high&&!z.durationSeconds&&
       Number.isFinite(z.kg)&&z.kg>0&&z.kg===logs[0].kg&&['normal','easy'].includes(z.feel))||
     ![1,2,3].every(n=>logs.some(z=>z.setNumber===n)))return ref;
  if(same)ownRows.push({t,kg:logs[0].kg,min:Math.min(...logs.map(z=>z.reps)),easy:logs.every(z=>z.feel==='easy')});
 }
 const [last,first]=ownRows;
 if(!first||now-last.t>14*86400000||last.kg!==first.kg)return ref;
 // Require an observed improvement. A flat pair of attempts cannot repeatedly
 // trigger another target. Technique never carries a load-increase suggestion.
 return last.min>first.min&&last.min<own[1]?{state:'reps',target:last.min+1}:hold;
}
module.exports={forceRoleAdvice};
