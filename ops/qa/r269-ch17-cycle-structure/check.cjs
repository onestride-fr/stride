const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const html=fs.readFileSync(process.argv[2]||0,'utf8'),helper=fs.readFileSync(process.argv[3]||path.join(__dirname,'carry.js'),'utf8'),mux=" const carry=strideCycleCarryReference(p,k,dose,now,gymName());\n if(carry) return carry.state==='consolidate'\n  ?'Ton objectif de répétitions n’a pas encore été atteint sur ce poste. Retrouve d’abord une exécution stable ; aucune hausse conseillée au début du nouveau cycle.'\n  :'Cycle précédent, même poste et même dose : '+carry.kg+' kg était un repère maîtrisé. Reprends-le seulement si le geste reste confortable ; aucune hausse conseillée.';\n";
function snippet(from,to){const a=html.indexOf(from),b=html.indexOf(to,a);assert.ok(a>=0&&b>a);return html.slice(a,b)}
const sample=snippet('function strideCycleSample(', '// These additional supports are');
const stock=snippet('function strideProgressionCue(', 'const strideHomeStrengthLimitText');
const cue=stock.replace(' if(dose?.cycleTarget)return',mux+' if(dose?.cycleTarget)return');
assert.notEqual(cue,stock);
const day=86400000,now=Date.parse('2026-01-19T18:00:00Z'),dose={sets:3,reps:'8–12',rest:90,cycleTarget:{action:'hold',reason:'phase'}};
const p=()=>({id:'B',started:now-day,completed:0,total:12,frequency:3,gym:'A',focus:'upper',method:'mixed',secondary:['core','arms']});
const prev={...p(),id:'A',started:now-50*day,closed:now-day,completed:12,secondary:['arms','core']};
function item(back,patch={}){
 const end=now-back*day,start=end-900000;
 return {programId:'A',start,end,originalPlan:['press'],gym:'A',closureKind:'finished',
  feedback:{difficulty:'normal',fatigue:'low'},originalPrescription:{press:{sets:3,reps:'8–12',rest:90}},
  logs:[1,2,3].map(setNumber=>({k:'press',gym:'A',setNumber,reps:10,kg:25,feel:'easy',date:start+setNumber*9000,status:'complete'})),...patch};
}
const health=h=>h.feedback?.stopReason==='pain'||h.logs?.some(z=>z.feel==='pain');
function trial(mutate=()=>{},mode='carry'){
 const next=p(),d={program:next,programHistory:[structuredClone(prev)],history:[item(7),item(3)],strideGymConfirmed:true},gyms={A:{present:['press'],absent:[]}};
 const ctx={d,gyms,next,dose:structuredClone(dose),now,k:'press',localDay:t=>new Date(t).toISOString().slice(0,10),safeAvailable:()=>true,coachScreenAllows:()=>true,
 hardFatigue:()=>false,readinessState:()=>({factor:1}),eventContext:()=>({stage:'none',factor:1}),strideRecentHealthSignal:()=>false,
 strideExternalLocallyLoaded:()=>false,muscleCredits:()=>({chest:1}),externalSportEvents:()=>[],strideHistoryHealthSignal:health,
 strideAtHome:()=>false,strideJunior:()=>false,strideAssistanceCue:()=> 'assistance existing',strideHomeProgressionCue:()=> 'home existing',
 strideHasModernCoachRules:()=>true,Date:class extends Date{static now(){return now}}, gymName:()=> 'A', strideProgressionDecision:()=>({state:'reference',trainingContextChanged:true}),
 strideCycleTargetText:()=> 'phase existing',strideCycleLiveTarget:()=>({action:'hold'}),cyclePhase:()=>({phase:'base'})};
 mutate(ctx);
 const snap=JSON.stringify(d);
 const value=vm.runInNewContext(sample+helper+(mode==='stock'?stock:cue)+'\n'+(mode==='carry'?'strideCycleCarryReference(next,k,dose,now,gymName())':'strideProgressionCue(next,k,dose)'),ctx);
 assert.equal(JSON.stringify(d),snap,'must not write profile');
 return typeof value==='string'?value:JSON.parse(JSON.stringify(value));
}
assert.deepEqual(trial(),{kg:25,state:'reference'}); assert.match(trial(undefined,'cue'),/25 kg.*aucune hausse/);
assert.equal(trial(undefined,'stock'),'phase existing');
const miss=c=>c.d.history[1].originalPrescription.press.cycleTarget={kg:25,action:'reps',slot:1,target:11};
assert.deepEqual(trial(miss),{kg:25,state:'consolidate'});assert.match(trial(miss,'cue'),/pas encore.*aucune hausse/);
const active=(d)=>d.active={programId:'B',gym:'A',originalPlan:['press'],logs:[]};
assert.equal(trial(c=>active(c.d)),null);
const refusals={
 first:c=>c.d.programHistory=[],early:c=>c.d.programHistory[0].completed=8,frequency:c=>c.next.frequency=4,method:c=>c.next.method='ppl',
 goal:c=>c.next.focus='glutes',secondary:c=>c.next.secondary=[],future:c=>c.d.programHistory[0].closed=now+day,
 stale:c=>c.d.history=[item(21),item(17)],sameDay:c=>c.d.history=[item(3),item(3)],newVolume:c=>c.dose.sets=2,
 newReps:c=>c.dose.reps='8–10',newRest:c=>c.dose.rest=120,path:c=>c.d.history[1].originalPlan=[],bonus:c=>c.d.history[1].strideRestInserted=['press'],
 partial:c=>c.d.history[1].partial=true,hard:c=>c.d.history[1].logs[0].feel='hard',pain:c=>c.d.history[1].logs[0].feel='pain',
 missing:c=>c.d.history[1].logs.pop(),load:c=>c.d.history[1].logs.forEach(z=>z.kg=30),differentRoom:c=>c.d.history[1].gym='Other',
 assistance:c=>c.k='assistpull',exerciseRemoved:c=>c.gyms.A.absent=['press'],missingEvidence:c=>c.d.history[1].originalPrescription={},
 noConfirmation:c=>c.d.strideGymConfirmed=false,latestSkip:c=>c.d.history.push(item(2,{logs:[],skips:['press']})),
 fatigue:c=>c.hardFatigue=()=>true,painNow:c=>c.strideRecentHealthSignal=()=>true,newCycleAttempt:c=>c.d.history.push(item(0,{programId:'B',logs:[],skips:['press']})),
 manualAdd:c=>{active(c.d);c.d.active.strideRestInserted=['press']},activeEffort:c=>{active(c.d);c.d.active.logs=[{k:'press'}]},
 interVenue:c=>{active(c.d);c.d.active.resumeEvents=[{fromGym:'B',toGym:'A'}]},weekTwo:c=>c.next.completed=3,
 previousReplacement:c=>c.d.history[1].originalPrescription.press.replacementBaseline=true,
 previousTechnique:c=>c.d.history[1].originalPrescription.press.techniqueHandoff=true,
 olderDuplicate:c=>c.d.history=[item(3),item(3)],currentRecovery:c=>c.readinessState=()=>({factor:0.7}),
 outsideSport:c=>c.strideExternalLocallyLoaded=()=>true,windowClosed:c=>c.d.programHistory[0].closed=now-20*day,
 actionable:c=>c.dose.cycleTarget={action:'load'},historicalBeyondRange:c=>c.d.history[1].logs[0].reps=25
};
for(const [name,mutate] of Object.entries(refusals))assert.equal(trial(mutate),null,name);
assert.equal(trial(c=>c.k='assistpull','cue'),'assistance existing');
assert.match(trial(c=>c.strideProgressionDecision=()=>({state:'recover'}),'cue'),/Pas de hausse aujourd’hui/);
console.log(JSON.stringify({cue:'exact stock function plus pilot; DOM/UI not exercised',positive:2,refusals:Object.keys(refusals).length,
 compatibility:2,unchangedProfile:true}));
