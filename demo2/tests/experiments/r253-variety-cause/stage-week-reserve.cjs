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
 const out={...stock,plan,remaining:stock.remaining-minutes,details:{...stock.details,[k]:{k,sets:1,reps,rest,minutes}},warnings:[...(stock.warnings||[]),'Une série de tirage vertical complète le rappel du haut sans changer tes exercices repères.']};
 window.qaNeutralDecision={n:p.completed+1,k,minutes,rest,before:base,caps:Object.fromEntries(Object.keys(m).map(x=>[x,goalCap(p,x)]))};
 return out;
}
function strideQaOriginalNeutralPrescription(mins,p,now=Date.now(),opts={}){
`);
fs.writeFileSync(file,h);
