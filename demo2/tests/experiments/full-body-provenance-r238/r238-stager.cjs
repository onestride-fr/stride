'use strict';
const fs=require('node:fs'),crypto=require('node:crypto'),assert=require('node:assert/strict');
const [src,dest]=process.argv.slice(2);
let html=fs.readFileSync(src,'utf8');
assert.equal(crypto.createHash('sha256').update(html).digest('hex'),'318bbfed9c9ee220833b204bc2a6cf45546d33786657d50bb54ea96472d78dd2');
const before='function coachPrescription(mins,p,now=Date.now(),opts={}){';
const end='return strideNoticeWithoutDirectTarget(p,{plan,details,kind,remaining,warnings,valid:true},mins,now,opts,factor,ready,event,tired,ext)}';
assert.equal(html.split(before).length,2);assert.equal(html.split(end).length,2);

const provenance=`
function strideQaOriginalHamDose(h,logs,station){
 if(!station||h?.closureKind!=='finished'||h.gym!==station||h.originalGym!==station||
    h.partial||h.shortened||h.stoppedAt||h.cancelled||h.canceled||h.once||h.oneOff||h.isSharedWorkout||h.supplemental||
    !Array.isArray(h.originalPlan)||h.originalPlan.filter(k=>k==='ham').length!==1||
    !Array.isArray(h.plan)||h.plan.filter(k=>k==='ham').length!==1||
    !h.originalPrescription?.ham||logs.length!==3)return false;
 const touches=z=>!z||typeof z.k!=='string'||z.k==='ham'||z.replacement==='ham'||
   ['replacement','not_found','absent','unavailable','unknown','ambiguous'].includes(z.reason)&&
   (z.replacement!=null&&typeof z.replacement!=='string'||z.reason==='replacement'&&!Object.hasOwn(z,'replacement'));
 const clear=(events,skips)=> (events==null||Array.isArray(events)&&!events.some(touches))&&
    (skips==null||Array.isArray(skips)&&skips.every(k=>typeof k==='string'&&k!=='ham'));
 if(!clear(h.skipEvents,h.skips)||h.resumeEvents!=null&&(!Array.isArray(h.resumeEvents)||
   h.resumeEvents.some(z=>!z||z.fromGym!==station||z.toGym!==station||!clear(z.skipEvents,z.skips))))return false;
 return logs.every((z,i)=>z?.k==='ham'&&z.gym===station&&z.setNumber===i+1&&z.status==='complete'&&
   Number.isInteger(z.reps)&&z.reps>0&&Number.isFinite(z.date)&&z.date>=h.start&&z.date<=h.end&&
   (!i||z.date>=logs[i-1].date)&&!z.reason&&!z.replacement&&!z.durationSeconds);
}
`;
const launch='let prescription=coachPrescription(mins,p);';
const original='coachRevision:strideCoachRevision,plan,supplemental:';
const preview="(spec.priorityAdvisory?'<p data-stride-priority-preview>'+esc(spec.priorityAdvisory.notice)+'</p>':'')";
assert.equal(html.split(launch).length,2);
assert.equal(html.split(original).length,2);
assert.equal(html.split(preview).length,2);
html=html.replace(launch,'let prescription=coachPrescription(mins,p,Date.now(),{qaCheckHamBeforeLaunch:true});')
 .replace(original,"coachRevision:strideCoachRevision,...(location.hostname==='127.0.0.1'&&!prescription.supplemental&&!advance&&mins===45&&p.strideWeekStrategy==='full-paired'&&p.focus==='balanced'&&!p.secondary?.length&&p.frequency===3&&d.level==='regular'&&d.strideResistanceExperience==='familiar'&&d.strideGymConfirmed&&!strideAtHome()&&strideAge()>=18?{originalGym:gymName()}:{}),plan,supplemental:")
 .replace(preview,preview+"+(spec.qaPendingHam?'<p data-stride-priority-provisional>Cette séance Corps entier est affichée telle quelle. Au lancement, le Coach vérifiera si la variante avec le leg curl assis est possible.</p>':'')");
const pilot="\nfunction strideQaFullBOptionalHam(p,spec,mins,now,opts,factor,ready,event,tired,ext){\n if(location.hostname!=='127.0.0.1'||opts.futurePreview||opts.forceCheck||opts.chooseTraining||opts.curlShadow||\n    d.active||strideAtHome()||strideJunior()||!(strideAge()>=18)||d.level!=='regular'||d.strideResistanceExperience!=='familiar'||\n    !d.strideGymConfirmed||p.focus!=='balanced'||p.secondary?.length||p.frequency!==3||p.onceKind||p.trial||\n    p.stridePendingLayout||strideProgramLayout(p)||p.strideWeekStrategy!=='full-paired'||!strideFullPairedContext(p)||\n    strideSetPriority(p,'triceps')>1||p.gym&&p.gym!==gymName()||p.completed<6||p.completed+3>=p.total||\n    mins!==45||spec.kind!=='fullB'||!spec.valid||spec.supplemental||spec.confirmedRollingVolume||spec.priorityAdvisory||\n    spec.plan.length!==4||!['bike','shoulder','tri','dead'].every(k=>spec.plan.includes(k))||\n    hardFatigue(now)||strideRecentHealthSignal(now)||!coachScreenAllows(d.coachScreen)||\n    (d.coachRestrictions||[]).length||(d.movementRestrictions||[]).length||(d.painExcluded||[]).length||\n    tired||factor!==1||ready.factor!==1||event.stage!=='none'||ext.hard||ext.muscles.size||\n    !['ham','press','row','leg','lat','hip','shoulder','tri'].every(k=>exercisePresent(k)&&safeAvailable(k)))return spec;\n const intended=resolveGymTemplate(sessionTemplate(p,p.completed));\n if(!['hip','leg'].every(k=>intended.includes(k)))return spec;\n const sample=strideRecentAttemptDays('ham',now,2),station=gymName(),last=sample.at(-1),ref=last?.h?.originalPrescription?.ham;\n if(sample.length!==2||!ref||ref.sets!==spec.details.tri?.sets||ref.sets!==3||ref.reps!=='10–15'||ref.rest!==90||\n    ref.minutes!==strideSeriesMinutes(ref.sets,ref.rest,ref.reps)||last.h.end<now-7*86400000||\n    strideVolumeEvidence('ham',now,station,false,p)!==ref.sets||sample.some(({h,logs})=>{\n     const x=h.originalPrescription?.ham;return !strideQaOriginalHamDose(h,logs,station)||!x||x.sets!==ref.sets||x.reps!==ref.reps||x.rest!==ref.rest||x.minutes!==ref.minutes;\n    }))return spec;\n const credit=s=>s.plan.reduce((out,k)=>{\n  if(!isTimed(k))for(const [m,w] of Object.entries(muscleCredits(k)))out[m]=(out[m]||0)+w*s.details[k].sets;\n  return out;\n },{});\n const minute=s=>s.plan.reduce((v,k)=>v+s.details[k].minutes,0);\n const replaced={...spec.details,ham:{sets:ref.sets,reps:ref.reps,rest:ref.rest,minutes:ref.minutes,\n  intensity:ref.intensity||'Garde 2–3 répétitions en réserve, sans dégrader la technique.'}};delete replaced.tri;\n const changed={...spec,plan:spec.plan.map(k=>k==='tri'?'ham':k),details:replaced};\n if(!Number.isFinite(minute(changed))||minute(changed)>mins)return spec;\n const before=credit(spec),after=credit(changed),raw=weeklyCounts(now),effective=strideGymTargetWeeklyCounts(p,now);\n for(const [m,value] of Object.entries(after))if(value>(before[m]||0)&&\n   (value+(raw[m]||0)>goalCap(p,m)+.001||value+(effective[m]||0)>goalCap(p,m)+.001))return spec;\n const schedule=strideCheckedWeekdays(p.strideWeekdays,p.frequency),day=86400000;\n if(schedule.length!==3||!schedule.includes(new Date(now).getDay())||!window.OneStrideWorkoutDays?.estimateLocalDay)return spec;\n if(!opts.qaCheckHamBeforeLaunch)return {...spec,qaPendingHam:true};\n const dates=[1,2,3].map(step=>+window.OneStrideWorkoutDays.estimateLocalDay(new Date(now),step,schedule));\n const keep=['press','row','lat','leg','hip','ham','shoulder'];\n const dose=(s,k)=>{const x=s.details[k];return x&&JSON.stringify([x.sets,x.reps,x.rest,x.minutes]);};\n // Dry paired projections preserve the major programme stations and\n // compare raw and effective windows separately. No writes or simulated\n // performance are injected into the live profile.\n for(const shift of [0,-day,day]){\n  const slots=[dates[0]+shift,dates[1],dates[2]];\n  if(!slots.every(Number.isFinite)||slots[0]<=now+mins*60000||slots[1]<=slots[0]+mins*60000||slots[2]<=slots[1]+mins*60000)return spec;\n  const pair=[[{end:now+mins*60000,c:before}],[{end:now+mins*60000,c:after}]];\n  for(let i=0;i<3;i++){\n   const at=slots[i],q={...p,completed:p.completed+i+1};\n   const outcomes=pair.map(tape=>{\n    const realRaw=weeklyCounts(at),realEffective=strideGymTargetWeeklyCounts(q,at);\n    for(const entry of tape)if(entry.end>=at-7*day)for(const [m,c] of Object.entries(entry.c)){\n     realRaw[m]=(realRaw[m]||0)+c;realEffective[m]=(realEffective[m]||0)+c;\n    }\n    const plan=coachPrescription(mins,q,at,{eventNow:at,futurePreview:true,curlShadow:{token:strideCurlShadowToken,counts:realEffective}});\n    const adds=credit(plan);\n    const over=Object.fromEntries(Object.entries(adds).map(([m,c])=>[m,[\n      Math.max(0,(realRaw[m]||0)+c-goalCap(q,m)),Math.max(0,(realEffective[m]||0)+c-goalCap(q,m))]]));\n    tape.push({end:at+mins*60000,c:adds});\n    return {plan,over};\n   });\n   const [a,b]=outcomes;\n   if(!a.plan.valid||!b.plan.valid||a.plan.supplemental||b.plan.supplemental||a.plan.kind!==b.plan.kind||\n      !a.plan.plan.some(k=>keep.includes(k))||!b.plan.plan.every(safeAvailable)||minute(b.plan)>mins||\n      keep.some(k=>a.plan.plan.includes(k)&&(!b.plan.plan.includes(k)||dose(a.plan,k)!==dose(b.plan,k)))||\n      Object.entries(b.over).some(([m,v])=>v.some((x,j)=>x>(a.over[m]?.[j]||0)+.001)))return spec;\n  }\n }\n const alternate=recoveryAlternative(mins,p,now,opts.eventNow??now);\n if(!alternate?.valid||!alternate.supplemental)return spec;\n const notice='Cette séance Corps entier manquait de travail du bas du corps. Si le leg curl assis est libre, tu peux remplacer les triceps isolés par tes séries habituelles d’ischios, sans ajouter de séries. La récupération indépendante n’avance pas ton programme.';\n return {...changed,remaining:mins-minute(changed),warnings:[notice,...spec.warnings],\n   priorityAdvisory:{notice,alternative:alternate,qaOriginal:spec}};\n}\n";
html=html.replace(before,provenance+pilot+'\n'+before).replace(end,'return strideQaFullBOptionalHam(p,strideNoticeWithoutDirectTarget(p,{plan,details,kind,remaining,warnings,valid:true},mins,now,opts,factor,ready,event,tired,ext),mins,now,opts,factor,ready,event,tired,ext)}');
const choiceReplacements=[
  [
    "a.alternative?.plan,a.alternative?.details]):''",
    "a.alternative?.plan,a.alternative?.details,...(a.qaOriginal?[a.qaOriginal.plan,a.qaOriginal.details]:[])]):''"
  ],
  [
    "data-stride-priority-original>Faire cette séance telle quelle</button>'+",
    "data-stride-priority-original>'+(advisory.qaOriginal?'Remplacer par le leg curl assis':'Faire cette séance telle quelle')+'</button>'+\n  (advisory.qaOriginal?'<button type=\"button\" data-stride-priority-qa-stock>Garder la séance prévue</button>':'')+"
  ],
  [
    " dlg.querySelector('[data-stride-priority-original]').onclick=()=>choose('priority_original');",
    " dlg.querySelector('[data-stride-priority-original]').onclick=()=>choose('priority_original');\n const qaStock=dlg.querySelector('[data-stride-priority-qa-stock]');\n if(qaStock)qaStock.onclick=()=>choose('priority_qa_stock');"
  ],
  [
    "if(['priority_original','priority_independent'].includes(allowRecovery)&&priorityExpectation",
    "if(['priority_original','priority_independent','priority_qa_stock'].includes(allowRecovery)&&priorityExpectation"
  ],
  [
    " if(allowRecovery==='priority_independent'){\n",
    " if(allowRecovery==='priority_qa_stock'){\n  if(!prescription.priorityAdvisory.qaOriginal)return strideShowPriorityAdvisory(prescription,decision);\n  prescription=prescription.priorityAdvisory.qaOriginal;\n }else if(allowRecovery==='priority_independent'){\n"
  ],
  [
    "}else if(allowRecovery==='priority_original'||allowRecovery==='priority_independent'){",
    "}else if(allowRecovery==='priority_original'||allowRecovery==='priority_independent'||allowRecovery==='priority_qa_stock'){"
  ]
];
for(const [needle,next] of choiceReplacements){assert.equal(html.split(needle).length,2,needle);html=html.replace(needle,next);}
fs.writeFileSync(dest,html);
console.log(crypto.createHash('sha256').update(html).digest('hex'));
