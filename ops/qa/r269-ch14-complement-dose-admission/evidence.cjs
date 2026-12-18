const {readFileSync}=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const html=readFileSync(process.argv[2],'utf-8'), fn=html.slice(html.indexOf('function strideR269SupportedDoseEvidence('),html.indexOf('function strideSeriesBudget('));
const now=Date.UTC(2026,0,20);
function fixture(){
 const p={id:'synthetic',started:now-20*86400000,completed:4,frequency:2,focus:'balanced'};
 const row={k:'curl',sets:2,reps:'10–15',rest:75},opts={};
 const pair=[14,7].map(day=>{
  const start=now-day*86400000,end=start+3600000;
  return {h:{start,end,programId:p.id,gym:'QA',originalGym:'QA',closureKind:'finished',
    feedback:{difficulty:'normal',fatigue:'low'},originalPlan:['row','curl'],originalPrescription:{curl:{sets:2,reps:'10–15',rest:75}}},
    logs:[1,2].map(setNumber=>({gym:'QA',status:'complete',feel:'normal',setNumber,reps:12,kg:12,date:start+setNumber*1000}))};
 });
 const x={p,row,opts,pair,now};
 return {x,ctx:{x,now,gymName:()=>'QA',cyclePhase:()=>({phase:'base'}),
 d:{program:p,strideResistanceExperience:'new',strideGymConfirmed:true},gyms:{QA:{present:['row','curl'],absent:[]}},
 exercisePresent:k=>['row','curl'].includes(k),safeAvailable:k=>['row','curl'].includes(k),strideAge:()=>34,
 strideJunior:()=>false,strideAtHome:()=>false,coachScreenAllows:()=>true,strideRecentHealthSignal:()=>false,
 hardFatigue:()=>false,readinessState:()=>({factor:1}),eventContext:()=>({stage:'none'}),
 externalExposure:()=>({hard:false}),strideVolumeEvidence:()=>2,strideRecentAttemptDays:()=>pair}};
}
const checks=[
 ['nouveau en musculation',2,()=>{}],
 ['régulier sportif, nouveau en musculation',2,(_,c)=>Object.assign(c.d,{level:'regular',sports:'Handball',sportFrequency:2})],
 ['débutant, nouveau en musculation',2,(_,c)=>Object.assign(c.d,{level:'beginner',sports:'',sportFrequency:0})],
 ['fatigue',0,(_,c)=>c.hardFatigue=()=>true],
 ['effort sportif exigeant récent',0,(_,c)=>c.externalExposure=()=>({hard:true})],
 ['alerte santé récente',0,(_,c)=>c.strideRecentHealthSignal=()=>true],
 ['avis récupération',0,(_,c)=>c.readinessState=()=>({factor:.6})],
 ['saison d’épreuve',0,(_,c)=>c.eventContext=()=>({stage:'event'})],
 ['choix explicite deux séries',0,(_,c)=>c.d.strideSeriesPreference='two'],
 ['séance active',0,(_,c)=>c.d.active={_synthetic:true}],
 ['machine repère absente',0,(_,c)=>c.exercisePresent=k=>k==='curl'],
 ['substitution non équivalente',0,x=>x.row.k='hammercurl'],
 ['plage différente',0,x=>x.row.reps='8–10'],
 ['repos différent',0,x=>x.pair[0].h.originalPrescription.curl.rest=90],
 ['séance partielle',0,x=>x.pair[1].h.partial=true],
 ['une série hors programme',0,x=>x.pair[1].h.strideBonusOutsideKeys=['curl']],
 ['autre lieu dans la reprise',0,x=>x.pair[0].h.resumeEvents=[{fromGym:'QA',toGym:'QA2'}]],
 ['autre dosage',0,x=>x.pair[1].h.originalPrescription.curl.sets=4],
 ['projection future',0,x=>x.opts.futurePreview=true],
 ['dose actuelle déjà de trois séries',0,x=>x.row.sets=3],
 ['désaccord inventaire',0,(_,c)=>c.gyms.QA.absent=['curl']],
 ['sortie de la fenêtre',0,x=>x.p.completed=6],
 ['complément volontaire',0,x=>x.opts.restManualComplement=true]
];
for(const [name,expected,mutate] of checks){
 const {x,ctx}=fixture();mutate(x,ctx);const before=JSON.stringify(x);
 assert.equal(vm.runInNewContext(fn+"; strideR269SupportedDoseEvidence(x.p,x.row,x.now,x.opts)",ctx),expected,name);
 assert.equal(JSON.stringify(x),before,name);
}
console.log(checks.length+' décisions du garde exact, hors navigateur. La capacité temporelle est vérifiée séparément dans les parcours.');
