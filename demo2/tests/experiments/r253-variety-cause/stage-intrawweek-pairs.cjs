const fs=require('fs'),assert=require('assert/strict');
const file=process.argv[2]; let h=fs.readFileSync(file,'utf8');
const orig='function coachPrescription(mins,p,now=Date.now(),opts={}){';
assert.equal(h.split(orig).length,2);
h=h.replace(orig,`
function coachPrescription(mins,p,now=Date.now(),opts={}){
 const stock=strideQaOriginalNeutralPrescription(mins,p,now,opts);
 if(window.qaNeutralEnabled===true)window.qaPairDecision=null;

 if(location.hostname!=='127.0.0.1'||window.qaNeutralEnabled!==true||d.active||strideAtHome()||
 !d.strideGymConfirmed||opts.futurePreview||opts.chooseTraining||opts.strideOrdinaryVolume||opts.eventNow&&opts.eventNow!==now||
 p?.id!==d.program?.id||p.completed!==d.program.completed||![2,3].includes(p.frequency)||p.completed<p.frequency||
 !stock.valid||stock.supplemental||strideJunior()||!(strideAge()>=18)||!coachScreenAllows(d.coachScreen)||
 d.coachRestrictions?.length||d.movementRestrictions?.length||d.painExcluded?.length||
 strideRecentHealthSignal(now)||readinessState(now).factor!==1||hardFatigue(now)||externalExposure(now).muscles.size||eventContext(p,now).stage!=='none')return stock;
 const mode=p.focus==='glutes'&&d.level==='regular'&&p.frequency===3&&JSON.stringify(p.secondary)==='["upper"]'&&stock.kind==='lowerB'&&p.completed%3===2
 ?{from:'calf',to:'seatedcalf',anchors:['hip','ham'],marker:'same-week-knee-position',hint:'Mollets en complément : assis, genoux fléchis, après le travail debout du début de semaine.'}:null;
 if(!mode)return stock;
 const {from,to,anchors,marker,hint}=mode,dose=stock.details[from];
 const prior=recordedSessions().find(x=>x.programId===p.id&&x.gym===gymName()&&x.sessionNumber===p.completed-(p.frequency-2)&&
 x.closureKind==='finished'&&x.end<now&&x.end>=now-6*864e5&&!x.supplemental&&!x.once&&!x.isSharedWorkout&&
 !x.resumeEvents?.length&&!strideHistoryHealthSignal(x)&&x.originalPlan?.includes(from)&&
 Array.isArray(x.logs)&&new Set(x.logs.filter(z=>z.k===from&&z.gym===gymName()&&z.status==='complete'&&strideSeriesLogged(z)&&['normal','easy'].includes(z.feel)&&Number.isInteger(z.setNumber)&&z.setNumber>=1&&z.setNumber<=dose?.sets).map(z=>z.setNumber)).size===dose?.sets&&
 anchors.every(key=>x.originalPlan.includes(key)&&x.logs.some(z=>z.k===key&&z.gym===gymName()&&strideSeriesLogged(z))));
 const avatarArt=strideTheme(d.theme)==='green'&&stridePowerCharacter()==='male'&&window.STRIDE_DEMO_APPROVED_CHARACTER_ART_LAB290?.['emerald-h']?.entries?.[to];
 const report={n:p.completed+1,from,to,prior:!!prior,material:!!(exercisePresent(from)&&exercisePresent(to)&&safeAvailable(from)&&safeAvailable(to)),
  media:avatarArt?.length||0, dose,anchors:anchors.every(k=>stock.plan.includes(k)), stock:stock.plan};
 window.qaPairDecision=report;
 if(!prior||!report.media||!report.material||!report.anchors||stock.plan.includes(to)||!dose?.sets||
   !Array.isArray(stock.plan)||stock.plan.filter(k=>k===from).length!==1||!strideEquivalentFormat(from,to)||JSON.stringify(muscleCredits(from))!==JSON.stringify(muscleCredits(to))||
   dose.techniqueIntro||dose.techniqueGuidance||dose.strengthPhase||dose.strideForceRole||dose.doubleProgressionPriority||
   strideKnownUnilateral(to)||String(dose.reps).includes('par côté')||
   !Number.isFinite(dose.minutes)||Math.abs(dose.minutes-strideSeriesMinutes(dose.sets,dose.rest,dose.reps))>.01)return stock;
 const top=Number(String(dose.reps).match(/[0-9]+$/)?.[0]);
 report.progress=top?progressionAdvice(from,top,dose.sets,now,gymName(),dose).state:'reps-unproven';
 if(!top||['increase','reduce','plateau'].includes(report.progress))return stock;
 const details={...stock.details};delete details[from];
 details[to]={k:to,sets:dose.sets,reps:dose.reps,rest:dose.rest,minutes:dose.minutes,intensity:'Garde une charge maîtrisée. Ne reprends pas la charge d’un autre appareil.'};
 report.accepted=marker;
 return {...stock,plan:stock.plan.map(k=>k===from?to:k),details,warnings:[...(stock.warnings||[]),hint]};
}
function strideQaOriginalNeutralPrescription(mins,p,now=Date.now(),opts={}){
`);
fs.writeFileSync(file,h);
