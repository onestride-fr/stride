'use strict';
// Run: node demo2/tests/coach-regression.cjs
// Synthetic inputs only. Exercises and engine loaded from the actual demo. No browser, no clinical validation.
const fs=require('node:fs'),path=require('node:path');
const html=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8');
const results=(function(html){

const script=html.slice(html.indexOf("<script>")+8,html.lastIndexOf("</script>"));
new Function(script);
const cat=script.slice(0,script.indexOf("function cardioChoice("));
const engine=script.slice(script.indexOf("const trainingMethods="),script.indexOf("function exerciseDose("));
const parser=script.slice(script.indexOf("function parseCoachGoals("),script.indexOf("function saveGoals("));
const feedback=script.slice(script.indexOf("function interpretFeedback("),script.indexOf("function commitFeedback("));
const harness=new Function(cat+"\nlet d={history:[],level:'regular'},gyms={test:{absent:[],present:[]}};function gymName(){return 'test'}function available(k){return (equipmentDeps[k]||[]).every(equipmentAvailable)&&!gyms.test.absent.includes(k)&&!(d.excluded||[]).includes(k)}\n"+engine+"\n"+parser+"\n"+feedback+"\nreturn {set(x,abs=[]){d=x;gyms.test.absent=abs},E,coachPrescription,cyclePhase,sportTemplate,sessionTemplate,sportType,weekKinds,parseCoachGoals,cardioProgress,coachScreenAllows,goalCap,muscleCredits,sessionKind,externalExposure,validExternalSport,safeAvailable,plannedSets,interpretFeedback,weeklyCounts,recentMuscles,hardFatigue,goalWeights,localDay,dayNumber,eventContext,validReadiness,readinessState,mergeIntervals,parseHealthSleepXML,applyImportedSleep,performanceHistory,performanceTrend,progressionAdvice,cycleMetrics,localGoalSuggestions}");
const h=harness(),now=Date.UTC(2026,11,5,9),base={history:[],level:'regular'},p={focus:'sport',secondary:[],frequency:3,weeks:8,completed:0,id:'p',sports:'padel'};
let checks=0;function ok(x,m){if(!x)throw Error(m);checks++}
h.set(base);
ok(h.sportType(p)==='racket','racket');
ok(h.sportType({...p,sports:'padel et vtt'})==='general','multiple sports');
ok(h.sportType({...p,sports:'padel et vtt',sportPriority:'cycling'})==='cycling','manual discipline');
ok(h.cyclePhase(p).phase==='base','base');
ok(h.cyclePhase(p,9).phase==='build','mid');
ok(h.cyclePhase(p,21).phase==='review','review');
ok(h.weekKinds({...p,sportFrequency:3}).filter(x=>x==='fullA'||x==='fullB').length===2,'external frequency');
ok(h.parseCoachGoals('{"primary":"glutes","secondary":["legs","glutes"]}').join(',')==='glutes,legs','JSON');
ok(h.parseCoachGoals('fat,arms').length===0,'reject prose');
ok(h.parseCoachGoals('{"primary":"fat","secondary":["nonsense"]}').length===0,'reject invalid');
ok(!h.coachScreenAllows('review'),'screen');
h.set({...base,coachScreen:'review'});ok(!h.coachPrescription(60,p,now).valid,'blocked');
h.set(base);ok(h.sportTemplate(p,1,h.sessionTemplate(p,1)).includes('pal'),'racket exercise');
const x={id:1,type:'cycling',date:now-3600000,minutes:60,effort:'hard'};
h.set({...base,externalSports:[x]});let ex=h.externalExposure(now);
ok(ex.hard&&ex.muscles.has('quads')&&!ex.muscles.has('chest'),'cycling fatigue');
ok(!h.validExternalSport({...x,date:now+1},now),'future rejected');
ok(!h.validExternalSport({...x,minutes:0},now),'duration rejected');
ok(h.externalExposure(now+49*3600000).muscles.size===0,'expires');
ok(h.coachPrescription(60,{...p,completed:1},now).warnings.some(w=>w.includes('Activité sportive')),'warning');
h.set({...base,movementRestrictions:['knee']});ok(!h.safeAvailable('leg')&&!h.safeAvailable('bike')&&h.safeAvailable('press'),'knee restriction');
h.set({...base,movementRestrictions:['overhead']});ok(!h.safeAvailable('shoulder')&&!h.safeAvailable('lat')&&h.safeAvailable('leg'),'overhead restriction');
ok(!h.interpretFeedback('Aucune douleur, séance facile').pain,'negated pain');
ok(h.interpretFeedback('Pas de douleur au genou mais douleur épaule').pain,'mixed pain');
const log=(k,minutes,good=true,kind='endurance')=>({programId:'p',sessionKind:kind,end:now-72*3600000,start:now-73*3600000,logs:[{k,durationSeconds:minutes*60,feel:'normal'}],feedback:{difficulty:good?'normal':'hard',fatigue:good?'low':'high'}});
const q={...p,completed:12};
h.set({...base,history:[log('bike',40),log('walkmill',20),log('walkmill',20)]});
ok(h.cardioProgress(q,'walkmill',now,h.cyclePhase(q))===22,'modality progression');
ok(h.cardioProgress(q,'ergellip',now,h.cyclePhase(q))===20,'no transfer');
h.set({...base,history:[log('bike',40),log('bike',30,true,'recovery')]});
ok(h.cardioProgress(q,'bike',now,h.cyclePhase(q))===40,'recovery excluded');
h.set({...base,history:[log('bike',30,false)]});ok(h.cardioProgress(q,'bike',now,h.cyclePhase(q))===25,'reduce difficult');
h.set({...base,history:[log('bike',40),{...log('bike',50),partial:true}]});ok(h.cardioProgress(q,'bike',now,h.cyclePhase(q))===40,'partial ignored');
const strengthLog=(k,age,feel='easy')=>({programId:'p',end:now-age*3600000,start:now-age*3600000-600000,logs:[{k,reps:12,feel,date:now-age*3600000}],feedback:{difficulty:'easy',fatigue:'low'}});
h.set({...base,history:[strengthLog('hip',72),strengthLog('hip',96)]});
const gl={...p,focus:'glutes',sports:'',completed:12};
ok(h.plannedSets(gl,'hip',now)===3,'good sessions progress');
ok(h.plannedSets({...gl,completed:0},'hip',now)===3,'regular profile starts at three');
h.set({...base,level:'beginner'});ok(h.plannedSets({...gl,completed:0},'hip',now)===2,'beginner starts at two');
h.set({...base,history:[strengthLog('hip',5)]});ok(h.recentMuscles(now).has('glutes')&&h.weeklyCounts(now).glutes===1,'history exposure');
// Same profile, program and day: longer time adds useful work without
// changing repetition targets, and shorter recovery/equipment cases stay short.
const durationProgram={...p,focus:'balanced',sports:'',completed:0};
h.set({...base,history:[]});
const durationPlans=[30,60,90,120].map(n=>({n,s:h.coachPrescription(n,durationProgram,now)}));
ok(durationPlans.every(({n,s})=>s.valid&&s.remaining>=0&&s.remaining<=10),'duration targets in a fully equipped gym');
ok(durationPlans[2].s.plan.length>durationPlans[1].s.plan.length,'90-minute variation adds complementary movements');
ok(90-durationPlans[2].s.remaining-(60-durationPlans[1].s.remaining)>=25,'90 mins must not silently collapse to 60');
for(const k of durationPlans[1].s.plan.filter(k=>durationPlans[2].s.details[k]&&durationPlans[1].s.details[k].reps)){
 ok(durationPlans[1].s.details[k].reps===durationPlans[2].s.details[k].reps,'duration does not inflate reps: '+k);
 ok(durationPlans[2].s.details[k].sets<=3,'normal set dose for an extended session: '+k);
}
h.set({...base,coachScreen:'review'});
ok(!h.coachPrescription(120,durationProgram,now).valid,'long desired duration never bypasses safety');
h.set({...base,movementRestrictions:['knee','push','pull','hinge','trunk','overhead']});
const constrained=h.coachPrescription(120,durationProgram,now);
ok(!constrained.valid||constrained.remaining>=8&&constrained.warnings.some(w=>w.includes('Séance plus courte')),'report inability to fill restricted slot');
h.set(base);ok(h.weekKinds({...gl,frequency:3}).join(',')==='lowerA,upperA,lowerB','glute split');
ok(h.weekKinds({...gl,focus:'upper',frequency:3}).join(',')==='upperA,lowerA,upperB','upper split');

const day=h.localDay(now);
const eventDay=offset=>h.localDay(now+offset*86400000);
const makeReady=(over={})=>({day,sleep:7,sleepQuality:'normal',stress:'normal',energy:'normal',soreness:'none',symptoms:'no',...over});
h.set(base);ok(h.eventContext({...p,eventDate:eventDay(7)},now).stage==='taper','event taper');ok(h.eventContext({...p,eventDate:eventDay(14)},now).factor===.8,'event approach');
ok(h.eventContext({...p,eventDate:eventDay(15)},now).factor===1,'event far');ok(h.eventContext({...p,eventDate:eventDay(-1)},now).stage==='post','event post');ok(h.eventContext({...p,eventDate:eventDay(-4)},now).stage==='none','event expired');
ok(!h.coachPrescription(60,{...p,eventDate:day},now).valid,'competition day blocked');
ok(h.eventContext({...p,focus:'glutes',eventDate:day},now).stage==='none','irrelevant event ignored');
ok(!Number.isFinite(h.dayNumber('2026-02-31')),'invalid date');
ok(h.readinessState(now).level==='unknown','missing readiness not negative');
ok(!h.validReadiness(makeReady({sleep:25}),now),'reject unrealistic sleep');
ok(!h.validReadiness(makeReady({day:eventDay(1)}),now),'reject future readiness');
h.set({...base,readiness:[makeReady({sleep:5})]});ok(h.readinessState(now).factor===.75,'one recovery signal');
h.set({...base,readiness:[makeReady({sleep:5,stress:'high'})]});ok(h.readinessState(now).factor===.5,'combined recovery signals');
const reduced=h.coachPrescription(90,{...p,focus:'balanced',completed:4},now);
h.set(base);const normal=h.coachPrescription(90,{...p,focus:'balanced',completed:4},now);
const setsOf=r=>r.plan.filter(k=>Object.keys(h.muscleCredits(k)).length).reduce((a,k)=>a+r.details[k].sets,0);
ok(setsOf(reduced)<setsOf(normal),'readiness reduces volume');
h.set({...base,readiness:[makeReady({symptoms:'yes'})]});ok(!h.coachPrescription(90,p,now).valid,'symptoms block prescription');
h.set({...base,readiness:[makeReady({day:eventDay(-1),sleep:4})]});ok(h.readinessState(now).level==='unknown','old record not applied as current');
h.set({...base,readiness:[makeReady({day:eventDay(-1),sleep:5}),makeReady({sleep:5})]});ok(h.readinessState(now).level==='low','two short nights');
h.set(base);ok(setsOf(h.coachPrescription(90,{...p,completed:4,eventDate:eventDay(3)},now))<=setsOf(h.coachPrescription(90,{...p,completed:4},now)),'taper volume');
ok(h.localGoalSuggestions('Je veux développer mes fessiers et améliorer mon endurance').join(',')==='glutes,endurance','offline goals');
ok(h.localGoalSuggestions('Je veux perdre du ventre').join(',')==='fat','fat not core');
ok(h.localGoalSuggestions('Je ne veux pas développer mes jambes').length===0,'negation abstention');
ok(h.localGoalSuggestions('J’ai une douleur au genou et je veux muscler mes fesses').length===0,'medical ambiguity abstention');
ok(h.localGoalSuggestions('je veux être bien').length===0,'vague abstention');
const gymLog=(days,kg,reps,feel='easy',id='old',gym='test')=>({programId:id,gym,end:now-days*86400000,start:now-days*86400000-600000,feedback:{difficulty:feel==='hard'?'hard':'easy',fatigue:'low'},logs:[{k:'hip',kg,reps,feel},{k:'hip',kg,reps,feel}]});
h.set({...base,history:[gymLog(4,30,12)]});ok(h.progressionAdvice('hip',12,2,now,'test').state==='hold','one session cannot increase');
h.set({...base,history:[gymLog(4,30,12),gymLog(4,30,12)]});ok(h.progressionAdvice('hip',12,2,now,'test').state==='hold','same day cannot increase');
h.set({...base,history:[gymLog(6,30,12),gymLog(3,30,12,'easy','new')]});ok(h.progressionAdvice('hip',12,2,now,'test').state==='increase','across cycles');
h.set({...base,history:[gymLog(6,30,12,'easy','old','other'),gymLog(3,30,12)]});ok(h.progressionAdvice('hip',12,2,now,'test').state==='hold','different gym not comparable');
h.set({...base,history:[gymLog(25,30,10),gymLog(18,30,10),gymLog(11,30,10),gymLog(4,30,10)]});ok(h.performanceTrend('hip',now,'test').state==='plateau','plateau');
ok(h.progressionAdvice('hip',12,2,now,'test').state==='plateau','plateau advice');
h.set({...base,history:[gymLog(25,30,10),gymLog(18,30,10,'hard'),gymLog(11,30,10,'hard'),gymLog(4,30,10)]});ok(h.performanceTrend('hip',now,'test').state==='fatigue','fatigue plateau');
ok(h.progressionAdvice('hip',12,2,now,'test').state==='reduce','reduce instead of escalation');
h.set({...base,history:[gymLog(25,30,10),gymLog(18,30,10),gymLog(11,30,10),gymLog(4,30,12)]});ok(h.performanceTrend('hip',now,'test').state==='progress','progress not plateau');
h.set({...base,history:[{...log('bike',24),programId:'previous'},{...log('bike',24),programId:'previous2'}]});ok(h.cardioProgress(q,'bike',now,h.cyclePhase(q))===26,'cardio across cycles');
ok(h.weekKinds({...gl,secondary:['endurance']}).join(',')==='lowerA,endurance,lowerB','primary remains targeted');
ok(h.weekKinds({...gl,focus:'upper',secondary:['endurance']}).join(',')==='upperA,endurance,upperB','upper priority retained');
ok(JSON.stringify(h.mergeIntervals([[0,10],[5,20],[30,40]]))==='[[0,20],[30,40]]','merge overlap');
const nightStart=new Date(now);nightStart.setDate(nightStart.getDate()-1);nightStart.setHours(23,0,0,0);
const r=(a,b,value='AsleepCore',source='Watch')=>'<Record type="HKCategoryTypeIdentifierSleepAnalysis" sourceName="'+source+'" value="HKCategoryValueSleepAnalysis'+value+'" startDate="'+new Date(+nightStart+a*3600000).toISOString()+'" endDate="'+new Date(+nightStart+b*3600000).toISOString()+'"/>';
const xml='<HealthData>'+r(0,4)+r(3,7,'AsleepDeep')+r(0,8,'InBed')+r(0,2,'AsleepREM','Other')+'</HealthData>';
let imported=h.parseHealthSleepXML(xml,now);
ok(imported.length===1&&imported[0].sleep===7,'sleep import deduplicate overlap and sources');
h.set(base);ok(h.applyImportedSleep(imported,now)===1,'sleep import saved');
ok(h.applyImportedSleep(imported,now)===0,'sleep import idempotent');
h.set({...base,readiness:[makeReady({sleep:8})]});ok(h.applyImportedSleep(imported,now)===0,'manual sleep protected');
let bad=false;try{h.parseHealthSleepXML('<evil/>',now)}catch(e){bad=true}ok(bad,'bad XML rejected');


h.set({...base,history:[{...gymLog(1,30,10,'hard'),feedback:{fatigue:'high',difficulty:'hard'}},gymLog(0.5,30,12)]});
ok(h.hardFatigue(now),'fatigue not erased by easier later session');
h.set({...base,level:'beginner',history:[gymLog(4,30,12),gymLog(4,30,12)]});ok(h.plannedSets(gl,'hip',now)===2,'duplicate day cannot increase beginner sets');
h.set({...base,level:'beginner',history:[gymLog(4,30,12),gymLog(7,30,12)]});ok(h.plannedSets(gl,'hip',now)===3,'two distinct easy days can increase beginner sets');
h.set(base);ok(h.goalWeights({...gl,secondary:['legs','legs']}).glutes===5,'overlap not counted twice');
ok(h.goalWeights({...gl,focus:'upper',secondary:['arms','chest']}).biceps===5,'primary weight dominates');
let adaptiveCases=0,adaptiveValid=0,adaptiveBlocked=0;
for(const focus of ['glutes','upper','balanced','strength','endurance','sport','mobility','fat'])for(const frequency of [1,3,5])for(let slot=0;slot<frequency;slot++)for(const level of ['beginner','regular','advanced'])for(const mins of [15,30,60,120])for(const offset of [null,0,3,10,-2,20])for(const readiness of [[],[makeReady({sleep:5})],[makeReady({sleep:5,stress:'high'})],[makeReady({symptoms:'yes'})]])for(const condition of [{},{movementRestrictions:['knee'],absent:['bike','walkmill']},{externalSports:[x],history:[strengthLog('hip',5)]}]){
 const plan={focus,secondary:focus==='sport'?[]:['endurance'],frequency,weeks:8,completed:3*frequency+slot,id:'p',sports:'padel',sportFrequency:2,eventDate:offset===null?'':eventDay(offset)};
 h.set({history:[],level,readiness,...condition},condition.absent||[]);
 const r=h.coachPrescription(mins,plan,now);adaptiveCases++;
 if((offset===0||readiness[0]?.symptoms==='yes')&&r.valid)throw Error('safety block missed');
 if(r.valid){adaptiveValid++;if(!r.plan.length||new Set(r.plan).size!==r.plan.length||r.plan.some(k=>!h.E[k]||!h.safeAvailable(k)||r.details[k].sets<1)||Object.values(r.details).reduce((a,b)=>a+b.minutes,0)>mins)throw Error('adaptive plan invalid '+JSON.stringify({plan,condition,r}));
 }else{adaptiveBlocked++;if(r.plan.length)throw Error('blocked adaptive plan not empty')}
}


const upper={...p,focus:'upper',secondary:[],frequency:3,completed:0};
const recentUpper={programId:'p',gym:'test',start:now-600000,end:now-1000,partial:true,shortened:true,feedback:{difficulty:'normal',fatigue:'medium',stopReason:'time'},logs:['press','row','shoulder','lat','pec','curl','tri','pal'].map(k=>({k,reps:8,kg:5,feel:'normal',date:now-1000}))};
h.set({...base,history:[recentUpper],readiness:[makeReady({sleep:5,stress:'high'})]});
let adapted=h.coachPrescription(60,upper,now);
ok(adapted.valid&&adapted.plan.some(k=>Object.keys(h.muscleCredits(k)).length),'poor optional readiness does not block all recently used muscles');
ok(adapted.plan.filter(k=>Object.keys(h.muscleCredits(k)).length).every(k=>adapted.details[k].sets===1),'poor readiness preserves reduced dose');
h.set({...base,history:[{...recentUpper,feedback:{difficulty:'extreme',fatigue:'high'}}]});
let blocked=h.coachPrescription(60,upper,now);
ok(!blocked.valid&&blocked.reason==='recovery'&&blocked.alternative?.supplemental===true,'real fatigue produces explicit recovery alternative');
ok(blocked.alternative.plan.length===1&&blocked.alternative.kind==='recovery','alternative is recovery, not disguised strength session');
h.set({...base,coachScreen:'review',history:[recentUpper]});
blocked=h.coachPrescription(60,upper,now);ok(!blocked.valid&&!blocked.alternative,'medical restriction never bypassed');
h.set({...base,readiness:[makeReady({symptoms:'yes'})]});
blocked=h.coachPrescription(60,upper,now);ok(!blocked.valid&&!blocked.alternative,'symptoms never bypassed');
h.set({...base,coachRestrictions:['upper','core']});
blocked=h.coachPrescription(60,upper,now);ok(!blocked.valid&&blocked.reason==='equipment'&&!blocked.alternative,'incompatible restrictions explicit');

const conditions=[{},{history:[strengthLog('hip',5),strengthLog('press',12),strengthLog('row',80),strengthLog('leg',100)]},{movementRestrictions:['overhead'],painExcluded:['hip'],absent:['eq_treadmill','row','leg']},{externalSports:[x]}];
let cases=0,accepted=0,rejected=0;
const goals=['upper','balanced','glutes','sport','fat','muscle','strength','endurance','chest','back','arms','shoulders','core','legs','mobility','maintenance'];
for(const focus of goals)for(const secondary of [[],['endurance'],['glutes','upper'],['strength','fat'],['sport','core']])for(const frequency of [1,2,3,4,5,6,7])for(let slot=0;slot<frequency;slot++)for(const level of ['beginner','regular','advanced'])for(const mins of [20,45,90])for(const condition of conditions){
 const plan={focus,secondary:secondary.filter(k=>k!==focus),frequency,weeks:8,completed:4*frequency+slot,id:'p',sports:slot%2?'vélo':'padel',sportFrequency:slot%3};
 h.set({history:[],level,...condition},condition.absent||[]);
 const r=h.coachPrescription(mins,plan,now);cases++;
 if(h.weekKinds(plan).length!==frequency)throw Error('schedule length');
 if(r.valid){
 accepted++;if(!r.plan.length||new Set(r.plan).size!==r.plan.length||r.plan.some(k=>!h.E[k]||!h.safeAvailable(k)||r.details[k].sets<1)||Object.values(r.details).reduce((a,b)=>a+b.minutes,0)>mins)throw Error('invalid plan: '+JSON.stringify({plan,condition,r}));
 let sums={},counts=h.weeklyCounts(now);for(const k of r.plan)for(const [m,v] of Object.entries(h.muscleCredits(k)))sums[m]=(sums[m]||0)+v*r.details[k].sets;
 for(const [m,v] of Object.entries(sums))if(v>Math.max(0,h.goalCap(plan,m)-(counts[m]||0))+1e-8)throw Error('rolling cap');
 }else{rejected++;if(r.plan.length)throw Error('invalid with exercises')}
}
return {syntax:'OK',checks,cases,accepted,rejected,adaptiveCases,adaptiveValid,adaptiveBlocked};

})(html);
console.log(JSON.stringify(results,null,2));
