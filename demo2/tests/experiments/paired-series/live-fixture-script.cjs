'use strict';
// Executed only by the local Chromium harness, never copied into public HTML.
const pairFixtureScript=String.raw`
const fixtureSource=SOURCES,mods={};
function use(key){
 if(mods[key])return mods[key].exports;
 const module=mods[key]={exports:{}};new Function('require','module','exports',fixtureSource[key])(use,module,module.exports);return module.exports;
}
const {attach}=use('./session-adapter.cjs'),{mount}=use('./pair-screen.cjs');
const {isolatedProfileStore}=use('./live-fixture-bridge.cjs');
const paper=()=>JSON.parse(localStorage.getItem(profileKey));
const gym='Salle fictive · haltères et banc confirmé',fixtureId='pair-fixture';
const clock=()=>+sessionStorage.getItem('pair-fixture-time');
const api={
 origin:location.origin.replace(/:\\d+$/,''),fixtureId:fixtureId,
 read:()=>({raw:localStorage.getItem(profileKey),id:profiles.current,profile:profiles.items[profiles.current],active:d.active}),
 write(text,next,data){
  if(window.pairFailWrite)throw new DOMException('Stockage de test indisponible','QuotaExceededError');
  localStorage.setItem(profileKey,text);profiles=next;d=data;
 }
};
// Verify explicitly rather than infer a station from guessed catalogue data.
if(location.protocol!=='http:'||location.hostname!=='127.0.0.1')throw Error('Local fixture only');
api.origin=location.protocol+'//'+location.hostname;
const store=isolatedProfileStore(api);
const guard=(k,action,a)=>{
 if(!['none','cleared'].includes(d.coachScreen)||readinessState().factor!==1||
    hardFatigue(Date.now())||!!strideRecentDistress()||!!strideRecentHealthSignal(Date.now())||
    (d.coachRestrictions||[]).length||strideJunior()||strideAtHome()||gymName()!==a.gym||
    eventContext(d.program).stage!=='none'||!exercisePresent(k)||!safeAvailable(k))return false;
 return true;
};
function reset(tail=false){
 const now=Date.now();
 sessionStorage.setItem('pair-fixture-time',String(now));
 const p={id:'cycle',name:'Cycle fictif',focus:'muscle',secondary:[],frequency:4,weeks:8,completed:8,total:32,started:now-16*86400000,sessions:[],changes:[]};
 const history=[{programId:'ancien',start:now-30*86400000,end:now-30*86400000+300000,gym,plan:['bike'],logs:[{k:'bike',durationSeconds:300,date:now-30*86400000,gym,status:'complete'}]}];
 d={name:'Profil fictif',history,programHistory:[],health:[],photos:[],settings:{},active:null,focus:p.focus,secondary:p.secondary,level:'advanced',preferredFrequency:4,birthDate:'1988-01-01',gym,coachScreen:'none',lastDuration:45,readiness:[],strideGymConfirmed:true,strideGoalsConfirmed:true,program:p};
 const prescription={bike:{sets:1,reps:'',minutes:4,rest:0},dbpress:{sets:2,reps:'8–12',minutes:8,rest:95},dbrow:{sets:2,reps:'8–10 par côté',minutes:10,rest:95}};
 const plan=['bike','dbpress','dbrow',...(tail?['pal']:[])];
 if(tail)prescription.pal={sets:3,reps:'10–12',minutes:5,rest:75};
 gyms[gym]={present:plan,absent:[]};profiles={current:fixtureId,items:{[fixtureId]:{name:d.name,id:fixtureId,data:d},witness:{id:'witness',name:'Témoin fictif',data:{name:'Témoin fictif',history:[]}}}};
 const active={programId:p.id,sessionNumber:9,sessionKind:'upperA',sessionName:'Haut du corps',coachRevision:'0.3.114',targetMinutes:45,
  plan,originalPlan:[...plan],i:1,s:0,prescription,originalPrescription:structuredClone(prescription),gym,start:now-240000,rest:0,
  pendingSets:tail?{pal:1}:{},logs:[{k:'bike',date:now-1000,gym,durationSeconds:240,status:'complete'}]};
 const attached=attach(active,{optIn:true,level:'advanced',age:38,goal:'muscle',safety:'clear',energy:'ready',noUpcomingEvent:true,
   singleStationConfirmed:true,availableSeconds:1200,familiar:['dbpress','dbrow'],rounds:2,workoutId:'fixture-'+now});
 if(!attached||!['dbpress','dbrow'].every(k=>guard(k,'attach',active)))throw Error('Fixture invalid');
 d.active=attached;persistProfiles();
}
if(!paper()?.items[fixtureId])reset();
const root=document.createElement('main');root.id='pair-fixture-panel';document.body.prepend(root);
const ui=mount(root,store,{clock,eligible:guard});
window.injectTime=ms=>{sessionStorage.setItem('pair-fixture-time',String(clock()+ms));return ui.refresh();};
window.fixture={
 reset,guard,store,ui,
 state:()=>({active:d.active,history:d.history,progress:d.program.completed,raw:localStorage.getItem(profileKey),others:paper().items.witness}),
 changeGym(unavailable){
  gyms[gym].present=unavailable?['bike','dbpress']:['bike','dbpress','dbrow'];
  gyms[gym].absent=unavailable?['dbrow']:[];
  persistProfiles();
 },
 setRestriction(value){d.coachScreen=value?'blocked':'none';persistProfiles();},
 finishRemaining(){
  if(!d.active||d.active.coachPair||d.active.coachPairReview)throw Error('Normal state required');
  ui.destroy();root.remove();
  show('train');
  const kg=document.querySelector('#kg'),reps=document.querySelector('#reps');
  kg.value='18';reps.value='9';document.querySelector('#feel').value='normal';document.querySelector('#strideWorkSetAction').click();
  if(d.active.i!==d.active.plan.length)throw Error('Last set not logged');
  finish();commitFeedback();show('history');sessionDetail(d.history.length-1);
  return {history:d.history,progress:d.program.completed,active:d.active,rows:journalExercises(d.history.at(-1)),ui:document.querySelector('#sessionpage').textContent};
 }
};
`;
module.exports=pairFixtureScript;
