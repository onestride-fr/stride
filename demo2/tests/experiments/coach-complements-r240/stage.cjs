'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const [src,out]=process.argv.slice(2);
let h=fs.readFileSync(src,'utf8');
const sha=x=>crypto.createHash('sha256').update(x).digest('hex');
assert.equal(sha(h),'908b65cbb98e1f0e25ae6f5455ee28c57cd3d4b4dcbd549191204d68f21edbed');
function edit(a,b){assert.equal(h.split(a).length,2,a);h=h.replace(a,b);}
const anchor='function coachPrescription(mins,p,now=Date.now(),opts={}){';
edit(anchor,`function strideQaComplementTrade(p,kind,mins,now,opts,context,baseline,pool,allocation){
 if(location.hostname!=='127.0.0.1'||!p?.id||p.id!==d.program?.id||p.frequency!==3||
    p.onceKind||p.trial||p.closed||p.stridePendingLayout||strideProgramLayout(p)||(p.gym&&p.gym!==gymName())||
    ![45,60].includes(mins)||p.completed<6||p.completed%p.frequency!==2||d.active||
    d.strideGymConfirmed!==true||gyms[gymName()]?.archived||!(strideAge()>=18)||
    opts.futurePreview||opts.forceCheck||opts.chooseTraining||opts.curlShadow||
    context.tired||context.protectRecent||context.factor!==1||context.ready.factor!==1||context.event.stage!=='none'||
    context.ext.hard||context.ext.muscles.size||hardFatigue(now)||strideRecentHealthSignal(now)||!coachScreenAllows(d.coachScreen)||
    d.coachRestrictions?.length||d.movementRestrictions?.length||d.painExcluded?.length||strideGymJournalIssue(d.program)||
    p.secondary?.some(k=>!['balanced','muscle','maintenance'].includes(k)))return null;
 const lower=p.focus==='glutes'&&kind==='lowerB',upper=p.focus==='upper'&&kind==='upperB'&&
    ['regular','advanced'].includes(d.level)&&d.strideResistanceExperience==='familiar';
 if(!lower&&!upper)return null;
 const old=lower?'calf':'tri',alt=lower?'seatedcalf':'overheadtri',venue=gymName();
 // The press/hip repère must already have survived the standard allocator.
 if(!baseline.some(r=>r.k===(lower?'leg':'press')&&r.sets>=2)||
    ![old,alt].every(k=>!!E[k]&&exercisePresent(k)&&safeAvailable(k))||
    !pool.includes(old)||baseline.some(r=>r.k===alt)||movementPatterns[old]!==movementPatterns[alt]||
    JSON.stringify(muscleCredits(old))!==JSON.stringify(muscleCredits(alt)))return null;
 const from=baseline.find(r=>r.k===old);
 if(!from||from.sets<2||from.sets>3||from.optional||from.techniqueGuidance||from.strengthPhase)return null;
 const ordinal=p.completed-p.completed%p.frequency+1;
 const prior=(Array.isArray(d.history)?d.history:[]).filter(h=>h?.programId===p.id&&h.sessionNumber===ordinal&&
    !h.once&&!h.supplemental&&!h.isSharedWorkout);
 if(prior.length!==1)return null;
 const h=prior[0];
 if(h.sessionKind!==(lower?'lowerA':'upperA')||h.closureKind!=='finished'||h.gym!==venue||h.originalGym&&h.originalGym!==venue||
    h.partial||h.shortened||h.cancelled||h.canceled||h.feedback?.stopReason||
    !['normal','easy'].includes(h.feedback?.difficulty)||!['medium','low'].includes(h.feedback?.fatigue)||
    (h.resumeEvents||[]).length||h.skips?.length||h.skipEvents?.length||strideHistoryHealthSignal(h)||
    !Number.isFinite(h.start)||!Number.isFinite(h.end)||h.start>=h.end||h.end>now||
    h.end<Math.max(now-7*86400000,Number(p.started)||0,Number(p.strideVolumeGoalChangedAt)||0)||
    !Array.isArray(h.logs))return null;
 const performed=h.logs.filter(z=>z?.k===old),required=h.originalPrescription?.[old]?.sets;
 if(!Number.isInteger(required)||required<2||required>4||performed.length!==required||!performed.every(z=>
   z.gym===venue&&['normal','easy'].includes(z.feel)&&z.status==='complete'&&strideIsMemorySet(z,old)&&
   Number.isFinite(z.date)&&z.date>=h.start&&z.date<=h.end&&
   Number.isInteger(z.setNumber)&&z.setNumber>=1&&z.setNumber<=required)||
   new Set(performed.map(z=>z.setNumber)).size!==required)return null;
 const order=pool.filter(k=>k!==alt).map(k=>k===old?alt:k);
 const proposed=strideSeriesBudget(p,order,now,{...allocation,qaColdCeil:{...allocation.qaColdCeil,[alt]:from.sets}});
 const to=proposed.find(r=>r.k===alt);
 if(!to||to.sets!==from.sets||to.reps!==from.reps||to.rest>from.rest||to.minutes>from.minutes||
    proposed.length!==baseline.length||
    !baseline.every(b=>b===from||proposed.some(r=>r.k===b.k&&r.sets===b.sets&&r.reps===b.reps&&r.rest===b.rest&&r.minutes===b.minutes)))return null;
 // Keep the normal dose/rest keyed to the new station; never copy prior loads.
 return {from:old,to:alt,rows:proposed.map(r=>r===to?{...r,minutes:from.minutes,rest:from.rest}:r)};
}

`+anchor);
const av='for(const row of strideBeginnerComplement||strideChestConfirmed||strideGlutesAlternative||strideLowerRows){';
edit(av,`const qaComplement=!strideBeginnerComplement&&!strideChestConfirmed&&!strideGlutesAlternative&&
 strideQaComplementTrade(p,kind,mins,now,opts,{factor,tired,protectRecent,ready,event,ext},strideLowerRows,pool,strideLowerOptions);
if(qaComplement)warnings.push(qaComplement.to==='seatedcalf'
 ? "Tu gardes les mollets debout dans ta première séance. Ici, la version assise change la position du genou, sans changer le nombre de séries."
 : "Tu gardes l’extension habituelle dans la première séance. Ici, la corde passe derrière la tête : prends tes repères sur cette position avec ta propre charge.");
for(const row of strideBeginnerComplement||strideChestConfirmed||strideGlutesAlternative||qaComplement?.rows||strideLowerRows){`);
edit('...(qaColdVolume?{qaColdVolume}:{})}', '...(qaColdVolume?{qaColdVolume}:{}),...(qaComplement?{qaComplement:{from:qaComplement.from,to:qaComplement.to}}:{})}');
fs.writeFileSync(out,h);console.log(sha(h));
