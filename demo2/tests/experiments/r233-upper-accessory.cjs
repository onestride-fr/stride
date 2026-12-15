#!/usr/bin/env node
'use strict';
const fs=require('node:fs');
const source=process.argv[2]||'demo2/index.html';
const original=fs.readFileSync(source,'utf8');
function once(src,key,value){if(src.split(key).length!==2)throw Error('Missing/ambiguous r233 marker '+key);return src.replace(key,()=>value);}
const helper=String.raw`// Narrow weekly pull complement: keep every common movement and its dose.
// The second upper day may use a confirmed straight-arm station if direct
// biceps work was already completed on upper A, and the week's back work
// otherwise lacks this movement. Never infer completion from an old plan.
function strideBackWeekComplement(p,kind,now,requestedTarget,opts,factor,tired,ext,ready,event,baseline,pool,allocate){
 const target='straightpull', old='curl', phase=event.stage;
 const savedOrder=p?.id&&d.strideSessionOrders?.[strideRouteProgramKey(p,requestedTarget)];
 if(Array.isArray(savedOrder)&&savedOrder.length&&!savedOrder.includes(target))return null;
 if(!p?.id||kind!=='upperB'||p.onceKind||p.trial||d.active||opts.futurePreview||
    opts.forceCheck||opts.chooseTraining||strideAtHome()||!(strideAge()>=18)||
    !['regular','advanced'].includes(d.level)||!d.strideGymConfirmed||p.stridePendingLayout||
    !['back','upper'].includes(p.focus)||p.focus==='upper'&&!p.secondary?.includes('back')||
    (p.secondary||[]).some(k=>!['back','balanced','muscle','maintenance'].includes(k))||
    factor!==1||tired||ext.hard||ext.muscles.size||ready.factor!==1||phase!=='none'||
    String(p.sports||'').trim()||p.sportFrequency>0||p.eventName||p.eventDate||
    (d.coachRestrictions||[]).length||(d.movementRestrictions||[]).length||(d.painExcluded||[]).length||
    !coachScreenAllows(d.coachScreen)||hardFatigue(now)||strideRecentHealthSignal(now))return null;
 const venue=gymName(), g=gyms[venue], oldDose=baseline.find(r=>r.k===old);
 if(!g||g.archived||p.gym&&p.gym!==venue||!exercisePresent(target)||
    !exercisePresent(old)||!safeAvailable(target)||!safeAvailable(old)||
    movementPatterns[target]!=='pullover'||!oldDose||oldDose.sets<2||
    baseline.some(r=>movementPatterns[r.k]==='pullover')||
    !baseline.some(r=>['pullH','pullV'].includes(movementPatterns[r.k])))return null;
 const week=weekKinds(p), slot=p.completed%p.frequency, first=week.slice(0,slot).lastIndexOf('upperA');
 if(first<0)return null;
 const priorNumber=p.completed-slot+first+1;
 const exact=(d.history||[]).filter(h=>h?.programId===p.id&&h.sessionNumber===priorNumber&&!h.once&&!h.supplemental&&!h.isSharedWorkout);
 if(exact.length!==1)return null;
 const h=exact[0], pastDose=h.originalPrescription?.[old];
 if(h.sessionKind!=='upperA'||h.gym!==venue||h.originalGym&&h.originalGym!==venue||h.closureKind!=='finished'||
    h.partial||h.shortened||h.feedback?.stopReason||strideHistoryHealthSignal(h)||
    h.feedback?.fatigue==='high'||!['normal','easy'].includes(h.feedback?.difficulty)||
    !Number.isFinite(h.end)||h.end>now||h.end<Math.max(now-7*86400000,Number(p.started)||0,Number(p.strideVolumeGoalChangedAt)||0)||
    (h.resumeEvents||[]).some(e=>e.fromGym!==venue||e.toGym!==venue)||
    (h.skips||[]).includes(old)||(h.skipEvents||[]).some(z=>z?.k===old)||
    !Number.isInteger(pastDose?.sets)||pastDose.sets<2||
    (h.logs||[]).some(z=>movementPatterns[z?.k]==='pullover'&&z.status==='complete'))return null;
 const curlLogs=(h.logs||[]).filter(z=>z?.k===old);
 if(curlLogs.length!==pastDose.sets||new Set(curlLogs.map(z=>z.setNumber)).size!==pastDose.sets||
    curlLogs.some(z=>z.gym!==venue||z.status!=='complete'||!['normal','easy'].includes(z.feel)||
      !Number.isInteger(z.reps)||z.reps<1||!Number.isInteger(z.setNumber)||z.setNumber<1||z.setNumber>pastDose.sets))return null;
 const proposed=allocate(pool.filter(k=>k!==target).map(k=>k===old?target:k)), repl=proposed.find(r=>r.k===target);
 const eq=(x,y)=>x?.sets===y?.sets&&x?.reps===y?.reps&&x?.rest===y?.rest&&x?.minutes===y?.minutes;
 if(!repl||!eq(repl,oldDose)||proposed.length!==baseline.length||baseline[0]?.k!==proposed[0]?.k||
    proposed.some(r=>r.k===old)||baseline.some(r=>r.k!==old&&!eq(r,proposed.find(z=>z.k===r.k)))||
    proposed.reduce((n,x)=>n+x.minutes,0)>baseline.reduce((n,x)=>n+x.minutes,0))return null;
 return proposed;
}
`;
const helperMarker='function coachPrescription(mins,p,now=Date.now(),opts={}){';
let result=once(original,helperMarker,helper+helperMarker);
const rowsMarker='for(const row of strideBeginnerComplement||strideChestConfirmed||strideGlutesAlternative||strideLowerRows){';
result=once(result,rowsMarker,[
 'const strideBackComplement=!strideBeginnerComplement&&!strideChestConfirmed&&!strideGlutesAlternative&&strideBackWeekComplement(p,kind,now,target,opts,factor,tired,ext,ready,event,strideLowerRows,pool,allocateStrideLower);',
 'for(const row of strideBeginnerComplement||strideChestConfirmed||strideGlutesAlternative||strideBackComplement||strideLowerRows){'
].join('\n'));
result=once(result,'return {plan,details,kind,remaining,warnings,valid:true}}\nfunction recoveryAlternative',
 'return {plan,details,kind,remaining,warnings,valid:true,...(strideBackComplement?{strideBackComplement:true}:{})}}\nfunction recoveryAlternative');
const ui='strideSessionIntent(p,spec)+consolidationNote+';
result=once(result,ui,ui+"(spec.strideBackComplement?'<p data-stride-back-week-complement>Les biceps ont déjà travaillé sur la première séance. Ici, je garde tes mouvements repères et je complète le dos par un tirage bras tendus, sans ajouter de séries.</p>':'')+");
fs.writeFileSync(1,result);
