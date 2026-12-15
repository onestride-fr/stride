'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const [htmlPath,assetRoot]=process.argv.slice(2);
const html=fs.readFileSync(htmlPath,'utf8'), core=[...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script\s*>/gi)].find(x=>x[2].length>100000)[2];
const startup='strideInstallExerciseGallery();if';
assert(core.includes(startup));
const files=['stride-coach-force.js','stride-coach-consolidation.js','stride-coach-resistance-experience.js','stride-coach-gym-intro.js','stride-coach-safety.js','stride-coach-weekdays.js','stride-coach-aerobic.js','onestride-local-sharing.js'];
const mods=files.map(f=>fs.readFileSync(path.join(assetRoot,f),'utf8')).join('\n');
const stubs=String.raw`var window=globalThis,navigator={userAgent:''},location={href:'https://synthetic.invalid/demo2/',origin:'https://synthetic.invalid',pathname:'/demo2/',search:''},localStorage={getItem:()=>null,setItem:()=>{},removeItem:()=>{}},sessionStorage=localStorage;
const el=()=>new Proxy(function(){},{get(t,p){if(p==='then')return ()=>{};if(p==='length')return 0;if(p===Symbol.iterator)return function*(){};if(p==='classList'||p==='dataset'||p==='style')return {};return el();},apply(){return el();}}), document=el(), fetch=()=>Promise.reject(Error("no network")), URL=class {constructor(x){this.href=x;this.pathname='/';this.searchParams={get:()=>null,has:()=>false};}}, URLSearchParams=class {get(){return null}has(){return false}};
window.addEventListener=()=>{};window.matchMedia=()=>({matches:false});window.location=location;window.document=document;window.localStorage=localStorage;
const matchMedia=window.matchMedia, setTimeout=()=>0, clearTimeout=()=>{}, setInterval=()=>0, clearInterval=()=>{}, registration=()=>{};
`;
function run(){
 const RealDate=Date,day=864e5,t0=RealDate.UTC(2026,1,16,18);
 let now=t0;
 window.Date=class FixtureDate extends RealDate{
  constructor(...a){super(...(a.length?a:[now]));}static now(){return now;}
 };
 const venue='Salle fictive',other='Salle fictive bis';
 const out=[],bad=[];
 function fixture({level,experience,slot,focus,preference,sport,k,history,moved,mins}){
  const n=level==='beginner'?2:3;
  const p={id:'cycle-fictif',name:'Cycle fictif',focus,secondary:[],frequency:4,strideWeekdays:[1,2,4,5],weeks:8,completed:slot,total:32,created:t0-24*day,started:t0-24*day,sessions:[],changes:[],...(sport?{sports:'Padel',sportFrequency:1}:{})};
  d={name:'Profil fictif',history:[],programHistory:[],health:[],photos:[],settings:{},active:null,focus:p.focus,secondary:p.secondary,level,preferredFrequency:4,birthDate:'1988-01-01',gym:venue,coachScreen:'none',lastDuration:mins,readiness:[],strideGymConfirmed:true,strideGoalsConfirmed:true,
   strideResistanceExperience:experience,strideSeriesPreference:preference,program:p};
  profiles.items={salle:{name:d.name,data:d}};profiles.current='salle';
  gyms[venue]={present:[...Object.keys(E),...equipmentCatalog.map(x=>'eq_'+x[0])],absent:[]};gyms[other]=structuredClone(gyms[venue]);
  const ordinary={sets:n,reps:'8–12',rest:90};
  const normal=(nowOffset,vals,q={})=>{
   const at=t0-nowOffset*day,hGym=q.foreign?other:venue;
   const h={gym:hGym,originalGym:hGym,start:at-3000000,end:at,closureKind:q.partial?'interrupted':'finished',sessionKind:k==='press'?'upperA':'lowerA',
      programId:q.previousCycle?'older-cycle':p.id,sessionNumber:Math.max(1,p.completed-1),partial:!!q.partial,
      feedback:{difficulty:'normal',fatigue:'normal'},logs:vals.map((reps,i)=>({k,reps,kg:q.kg||30,status:'complete',setNumber:i+1,feel:q.feel||'normal',gym:hGym,date:at-300000})),
      originalPrescription:q.missing?{}:{[k]:{...ordinary,...(q.changedRest?{rest:120}:{})}}};
   if(q.skipped){h.skipEvents=[{k,reason:'occupied'}];h.logs=[];}
   if(q.resumeDifferent)h.resumeEvents=[{fromGym:other,toGym:venue}];
   return h;
  };
  const reps=(v)=>Array(n).fill(v);
  d.history=history==='none'?[]:history==='reps'?[normal(15,reps(9)),normal(8,reps(10))]:
   history==='easyTop'?[normal(15,reps(12),{feel:'easy'}),normal(8,reps(12),{feel:'easy'})]:
   history==='unmoved'?[normal(22,reps(10)),normal(17,reps(10)),normal(13,reps(10)),normal(8,reps(10))]:
   history==='easierPlateau'?[normal(22,reps(10)),normal(17,reps(10)),normal(13,reps(10),{feel:'easy'}),normal(8,reps(10),{feel:'easy'})]:
   history==='otherCycle'?[normal(15,reps(12),{previousCycle:true,feel:'easy'}),normal(8,reps(12),{previousCycle:true,feel:'easy'})]:
   history==='restChanged'?[normal(15,reps(12),{changedRest:true,feel:'easy'}),normal(8,reps(12),{changedRest:true,feel:'easy'})]:
   history==='missingDose'?[normal(15,reps(12),{missing:true,feel:'easy'}),normal(8,reps(12),{missing:true,feel:'easy'})]:
   history==='gap'?[normal(23,reps(12),{feel:'easy'}),normal(17,reps(12),{feel:'easy'})]:
   history==='partial'?[normal(15,reps(12),{feel:'easy'}),normal(8,reps(12).slice(0,n-1),{partial:true,feel:'easy'})]:
   history==='missedAnchor'?[normal(22,reps(12),{feel:'easy'}),normal(15,reps(12),{feel:'easy'}),normal(8,[],{skipped:true})]:
   history==='otherGym'?[normal(15,reps(12),{feel:'easy'}),normal(8,reps(12),{foreign:true,feel:'easy'})]:
   [normal(15,reps(12),{feel:'hard'}),normal(8,reps(12),{feel:'hard'})];
  p.sessions=[...d.history];
  now=t0+(moved==='later'?3:moved==='earlier'?-2:0)*day;
  p.strideWeekdays=moved==='later'?[2,3,5,6]:moved==='earlier'?[0,1,2,4]:[1,2,4,5];
  const before=JSON.stringify(d), actual=strideRouteProgramAt(p,p.completed,mins), dose=actual.details?.[k];
  const previous=strideProgressionDecision(k,ordinary,now,venue,p,externalSportEvents(now));
  const preview=dose?strideProgressionDecision(k,dose,now,venue,p,externalSportEvents(now)):null;
  const cue=dose?strideProgressionCue(p,k,dose):null;
  const applied=dose?((d.active={programId:p.id,sessionNumber:p.completed+1,gym:venue,coachRevision:strideCoachRevision,logs:[],originalPrescription:structuredClone(actual.details),prescription:structuredClone(actual.details),plan:actual.plan.slice(),i:actual.plan.indexOf(k),s:0}),strideProgressionDecision(k,dose,now,venue,p,externalSportEvents(now))):null;
  const activeCue=dose?strideProgressionCue(p,k,dose):null;
  const charge=dose?stridePrefillWorkSet(d.active,k)?.kg??null:null;
  d.active=null;
  if(before!==JSON.stringify(d))bad.push('mutation');
  if(actual.plan?.some(x=>!safeAvailable(x)))bad.push('incompatible');
  if(actual.plan?.reduce((a,x)=>a+actual.details[x].minutes,0)>mins+.01)bad.push('budget');
  const credits={};
  if(actual.valid)for(const x of actual.plan)if(!isTimed(x))for(const [m,v] of Object.entries(muscleCredits(x)))credits[m]=(credits[m]||0)+v*actual.details[x].sets;
  out.push({level,experience,slot,focus,preference,sport,k,history,moved,mins,plan:actual.plan,credits,allDoses:Object.fromEntries((actual.plan||[]).map(x=>[x,actual.details[x]])),kind:actual.kind,planned:plannedSets(p,k,now),dose,
   previous,preview,applied,cue,activeCue,charge,phase:cyclePhase(p).phase});
 }
 for(const mins of [15,30,45,60,75,90,120])
 for(const level of ['beginner','regular'])for(const slot of [10,11,13])for(const moved of ['no','earlier','later'])
 for(const history of ['none','reps','easyTop','unmoved','easierPlateau','otherCycle','restChanged','missingDose','gap','partial','missedAnchor','otherGym','hard'])
 fixture({level,experience:'new',slot,focus:'muscle',preference:'',sport:true,k:slot===10?'press':'hip',history,moved,mins});
 for(const level of ['beginner','regular'])for(const slot of [0,3,5,11])for(const preference of ['','two','three'])
 for(const history of ['none','reps','unmoved'])for(const sport of [true,false])
 fixture({level,experience:sport?'new':'some',slot,focus:'muscle',preference,sport,k:slot===0?'press':'hip',history,moved:'no',mins:75});
 return {out,bad};
}
const result=vm.runInNewContext(stubs+mods+'\n'+core.split(startup)[0]+';('+run.toString()+')();',{structuredClone,console});
assert.deepEqual([...result.bad],[]);
console.log(JSON.stringify({version:crypto.createHash('sha256').update(html).digest('hex'),count:result.out.length,rows:result.out}));
