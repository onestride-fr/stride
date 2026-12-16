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

 if(stock.plan.includes('press')&&stock.plan.includes('row')&&stock.plan.includes('shoulder')){
 const anchors=new Set(['press','row','lat','hip','leg','shoulder']);
 const families=new Set(stock.plan.map(k=>movementPatterns[k]).filter(Boolean));
 const windowLogs=recordedSessions().filter(h=>h.programId===p.id&&h.gym===gymName()&&h.closureKind==='finished'&&!h.once&&!h.supplemental&&!h.isSharedWorkout&&h.end<now&&h.end>=now-28*864e5&&!h.resumeEvents?.length);
 const prior=new Set(windowLogs.filter(h=>h.end>=now-7*864e5).flatMap(h=>h.logs.filter(z=>z.gym===gymName()&&h.originalPlan?.includes(z.k)&&strideSeriesLogged(z)&&z.feel!=='pain').map(z=>movementPatterns[z.k])));
 const rows=[];
 for(const from of stock.plan.filter(k=>!isTimed(k)&&!anchors.has(k)))for(const to of Object.keys(movementPatterns)){
  if(!E[to]||isTimed(to)||stock.plan.includes(to)||muscleFor(from)!==muscleFor(to))continue;
  const dose=stock.details[from], pattern=movementPatterns[to], credit=muscleCredits(to), sourcePattern=movementPatterns[from];
  const flags=[];
  if(families.has(pattern)||prior.has(pattern))flags.push('pattern-already-present');
  if(!prior.has(sourcePattern))flags.push('loses-last-family');
  if(!exercisePresent(to)||!safeAvailable(to))flags.push('material-or-safety');
  if(JSON.stringify(muscleCredits(from))!==JSON.stringify(credit))flags.push('credit');
  const reps=strideKnownUnilateral(to)?'8–10 par côté':['core','antiRotate'].includes(pattern)?String(E[to]?.[2]||''):'10–15';
  if(!dose||dose.reps!==reps)flags.push('non-comparable-dose');
  if(!windowLogs.some(h=>h.originalPlan?.includes(to)&&h.logs.some(z=>z.k===to&&z.gym===gymName()&&strideSeriesLogged(z)&&z.feel!=='pain')))flags.push('no-local-recent-proof');
  rows.push({from,to,pattern,flags});
 }
 window.qaNeutralDecision={n:p.completed+1,families:[...families],prior:[...prior],rows};
 }
 return stock;
}
function strideQaOriginalNeutralPrescription(mins,p,now=Date.now(),opts={}){
`);
fs.writeFileSync(file,h);
