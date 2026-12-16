const fs=require('fs'),assert=require('assert/strict');
const file=process.argv[2]; let h=fs.readFileSync(file,'utf8');
const orig='function coachPrescription(mins,p,now=Date.now(),opts={}){';
assert.equal(h.split(orig).length,2);
h=h.replace(orig,`
const strideQaLookaheadToken={};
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

 const k='lat', anchors=['press','row','shoulder'];
 if(!Number.isFinite(p.started)||p.started<=0||p.completed%3!==1||mins!==75||
 d.level!=='regular'&&d.level!=='beginner'||opts.strideOrdinaryVolume||externalExposure(now).muscles.size||
 strideRecentHealthSignal(now)||typeof stock.remaining!=='number'||stock.remaining<5||
 !exercisePresent(k)||!safeAvailable(k)||stock.plan.includes(k)||
 !anchors.every(k=>stock.plan.includes(k)&&stock.details[k].sets>=2)||
 stock.plan.some(x=>movementPatterns[x]==='pullV'))return stock;
 const prior=history.filter(h=>h.end>=Math.max(p.started,now-21*864e5)&&h.originalPlan?.includes(k)&&h.originalPrescription?.[k]?.reps==='8–12');
 if(!prior.some(h=>h.logs.some(z=>z.k===k&&z.gym===gymName()&&strideSeriesLogged(z)&&z.reps>=8&&Number.isFinite(z.kg)&&z.kg>0&&['normal','easy'].includes(z.feel))))return stock;
 const m=muscleCredits(k), rest=strideCoachRestFor(k,{strength:false}),reps='8–12',minutes=strideSeriesMinutes(1,rest,reps);
 if(!Number.isFinite(rest)||rest<60||minutes>stock.remaining||
 !Object.keys(m).every(x=>(base[x]||0)+m[x]<=goalCap(p,x)))return stock;
 const i=stock.plan.indexOf('row')+1, plan=stock.plan.slice();plan.splice(i,0,k);

 const d7=new Date(now); d7.setDate(d7.getDate()+7);
 const after=+d7;
 if(!Array.isArray(p.strideWeekdays)||JSON.stringify([...p.strideWeekdays].sort())!=='[1,3,5]'||
    new Date(now).getDay()!==3||after-now!==7*864e5||d.level==='beginner'&&strideJunior())return stock;
 const horizon={...p,completed:p.completed+3};
 if(!Number.isSafeInteger(p.total)||horizon.completed>=p.total||[1,2].some(offset=>{
  const i=p.completed+offset,kind=sessionKind(p,i);
  return !kind.startsWith('lower')||resolveGymTemplate([...sessionTemplate(p,i),...strideDurationComplements(kind)])
   .some(x=>Object.keys(muscleCredits(x)).some(q=>Object.hasOwn(m,q)));
 }))return stock;
 const saved=JSON.stringify([d.history,d.program,d.active]);
 // Project a shared, worst-case ledger: every set scheduled on today's baseline
 // still counts at this next replay (the within-day boundary is not predictable).
 const hours=4*3600e3;
 const stockDay={};
 for(const key of stock.plan)for(const [m,c] of Object.entries(muscleCredits(key)))stockDay[m]=(stockDay[m]||0)+c*(stock.details[key]?.sets||0);
 const forecast=(when,delta,profile=horizon)=>{
  const bonus={...stockDay};for(const [m,v] of Object.entries(delta))bonus[m]=(bonus[m]||0)+v;
  return strideQaOriginalNeutralPrescription(mins,profile,when,{strideQaLookahead:{token:strideQaLookaheadToken,bonus}});
 };
 const signature=x=>JSON.stringify({valid:x.valid,kind:x.kind,ids:x.plan,dose:Object.fromEntries(x.plan.map(k=>[k,x.details[k]])),left:x.remaining});
 // Both sides use identical inputs, real rules, and explicit dates. A missing
 // or different prediction, even an accessory, vetoes this extra reserve.
 const diffs=[after-hours,after,after+hours].map(when=>{
  const ref=forecast(when,{}),prop=forecast(when,m);
  return {when,valid:ref.valid&&prop.valid,stable:signature(ref)===signature(prop),
   removed:ref.plan.filter(k=>!prop.plan.includes(k)),added:prop.plan.filter(k=>!ref.plan.includes(k))};
 });
 if(saved!==JSON.stringify([d.history,d.program,d.active])||diffs.some(x=>!x.valid||!x.stable)){
  window.qaFutureReserve={n:p.completed+1,state:'veto',diffs};return stock;
 }
 window.qaFutureReserve={n:p.completed+1,state:'pass',diffs};
 const out={...stock,plan,remaining:stock.remaining-minutes,details:{...stock.details,[k]:{k,sets:1,reps,rest,minutes}},warnings:[...(stock.warnings||[]),'Une série de tirage vertical complète le rappel du haut sans changer tes exercices repères.']};
 window.qaNeutralDecision={n:p.completed+1,k,minutes,rest,before:base,caps:Object.fromEntries(Object.keys(m).map(x=>[x,goalCap(p,x)]))};
 return out;
}
function strideQaOriginalNeutralPrescription(mins,p,now=Date.now(),opts={}){
`);
const stockCounts='if(opts.curlShadow?.token===strideCurlShadowToken)counts={...opts.curlShadow.counts};';
assert.equal(h.split(stockCounts).length,2);
h=h.replace(stockCounts,stockCounts+'\nif(opts.strideQaLookahead?.token===strideQaLookaheadToken)for(const [k,v] of Object.entries(opts.strideQaLookahead.bonus))counts[k]=(counts[k]||0)+v;');
fs.writeFileSync(file,h);
