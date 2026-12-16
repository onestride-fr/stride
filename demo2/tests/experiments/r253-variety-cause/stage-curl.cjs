const fs=require('fs'),assert=require('assert/strict');
const file=process.argv[2]; let h=fs.readFileSync(file,'utf8');
const orig='function coachPrescription(mins,p,now=Date.now(),opts={}){';
assert.equal(h.split(orig).length,2);
h=h.replace(orig,`
function coachPrescription(mins,p,now=Date.now(),opts={}){
 const stock=strideQaOriginalNeutralPrescription(mins,p,now,opts);
 if(location.hostname==='127.0.0.1' && window.qaNeutralEnabled===true && p?.id===d.program?.id && !d.active) {
 const readiness=readinessState(now); const raw={...weeklyCounts(now)}; const credits={};
 for(const k of stock.plan||[])for(const [m,c] of Object.entries(muscleCredits(k)))credits[m]=(credits[m]||0)+c*(stock.details[k]?.sets||0);
 const g={n:p.completed+1, mins, date:new Date(now).toISOString(), kind:stock.kind,plan:stock.plan,doses:stock.details,duration:stock.totalMinutes?? stock.minutes??null,supplemental:!!stock.supplemental, factor:readiness.factor,fatigue:!!hardFatigue(now),stage:eventContext(p,now).stage,raw,credits,limits:Object.fromEntries(Object.keys(credits).map(m=>[m,goalCap(p,m)])), future:!!opts.futurePreview, eventMismatch:!!opts.eventNow&&opts.eventNow!==now};
 (window.qaTrace??=[]).push(g); if(window.qaTrace.length>60)window.qaTrace.shift();
 }
 if(location.hostname!=='127.0.0.1'||window.qaNeutralEnabled!==true||d.active||strideAtHome()||
 !d.strideGymConfirmed||opts.futurePreview||opts.chooseTraining||opts.eventNow&&opts.eventNow!==now||
 p?.id!==d.program?.id||p.completed!==d.program.completed||p.completed<4||
 p.focus!=='glutes'||JSON.stringify(p.secondary)!=='["upper"]'||p.frequency!==3||
 !stock.valid||!/upper/i.test(stock.kind)||stock.supplemental||
 !coachScreenAllows(d.coachScreen)||d.coachRestrictions?.length||d.movementRestrictions?.length||
 d.painExcluded?.length||readinessState(now).factor!==1||hardFatigue(now)||eventContext(p,now).stage!=='none') return stock;
 const history=recordedSessions().filter(x=>x.programId===p.id&&x.gym===gymName()&&x.end<now&&x.closureKind==='finished'&&
 !x.once&&!x.supplemental&&!x.isSharedWorkout&&!x.resumeEvents?.length&&x.sessionNumber%3===2&&
 x.logs.every(z=>z.feel!=='pain'&&z.reason!=='pain'));
 const base={...weeklyCounts(now)};
 for(const k of stock.plan)if(stock.details[k]?.sets)for(const [m,c] of Object.entries(muscleCredits(k)))base[m]=(base[m]||0)+c*stock.details[k].sets;
 const rejected=[];
 window.qaNeutralDecision={kind:stock.kind,plan:[...stock.plan],rejected};
 for(const [from,to] of [['pec','cablefly'],['incline','dbpress'],['curl','cablecurl']]){
  const dose=stock.details[from];
  if(from==='curl'){
   if(!stock.plan.includes('row')||!stock.plan.includes('shoulder')||stock.plan.includes('pec')||stock.plan.includes('incline')||stock.plan.includes('lat')){
    rejected.push([from,'only-short-upper-with-both-anchors']);continue;
   }
   const top=Number(String(dose?.reps||'').match(/\d+$/)?.[0]);
   if(!top||progressionAdvice(from,top,dose.sets,now,gymName(),dose).state!=='hold'){
    rejected.push([from,'not-demonstrated-stable-dose']);continue;
   }
  }
  if(!stock.plan.includes(from)||stock.plan.includes(to)||!dose||!stock.plan.includes('press')){rejected.push([from,'structure']);continue;}
  if(!exercisePresent(from)||!exercisePresent(to)||!safeAvailable(from)||!safeAvailable(to)){rejected.push([from,'equipment']);continue;}
  const credit=muscleCredits(from);
  if(JSON.stringify(credit)!==JSON.stringify(muscleCredits(to))||!Object.keys(credit).length||
   Object.keys(credit).some(m=>(base[m]||0)>goalCap(p,m))){rejected.push([from,'raw-cap-or-credit']);continue;}
  if(!Number.isSafeInteger(dose.sets)||dose.sets<1||dose.sets>3||typeof dose.reps!=='string'||
   dose.techniqueIntro||dose.techniqueGuidance||dose.strideLocalConsolidation||
   Math.abs(dose.minutes-strideSeriesMinutes(dose.sets,dose.rest,dose.reps))>.01){rejected.push([from,'dose']);continue;}
  if(history.some(x=>x.logs.some(z=>z.k===to&&z.gym===gymName()&&strideSeriesLogged(z)))||
     !history.some(x=>x.originalPlan?.includes(from)&&x.logs.some(z=>z.k===from&&z.gym===gymName()&&strideSeriesLogged(z)))){rejected.push([from,'provenance']);continue;}
  const details={...stock.details};
  // Keep only exercise-independent numerical prescription; target instructions attach to the new exercise.
  details[to]={k:to,sets:dose.sets,reps:dose.reps,rest:dose.rest,minutes:dose.minutes};delete details[from];
  window.qaNeutralDecision={...window.qaNeutralDecision,from,to,dose:details[to],raw:base};
  return {...stock,plan:stock.plan.map(k=>k===from?to:k),details};
 }
 return stock;
}
function strideQaOriginalNeutralPrescription(mins,p,now=Date.now(),opts={}){
`);
fs.writeFileSync(file,h);
