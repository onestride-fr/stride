'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const [htmlPath,assetRoot,product='candidate']=process.argv.slice(2);
const expected='87300d44d52853863ae602f89bb4760333965ff3535f05f5bf07029ab40a003d';
const html=fs.readFileSync(htmlPath,'utf8'), core=[...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script\s*>/gi)].find(x=>x[2].length>100000)[2];
const startup='strideInstallExerciseGallery();if';
assert(core.includes(startup));
const files=['stride-coach-force.js','stride-coach-consolidation.js','stride-coach-resistance-experience.js','stride-coach-gym-intro.js','stride-coach-safety.js','stride-coach-weekdays.js','stride-coach-aerobic.js','onestride-local-sharing.js','stride-gym-expansion.js'];
const mods=files.map(f=>fs.readFileSync(path.join(assetRoot,f),'utf8')).join('\n');
const stubs=String.raw`var window=globalThis,navigator={userAgent:''},location={href:'https://synthetic.invalid/demo2/',origin:'https://synthetic.invalid',pathname:'/demo2/',search:''},localStorage={getItem:()=>null,setItem:()=>{},removeItem:()=>{}},sessionStorage=localStorage;
const el=()=>new Proxy(function(){},{get(t,p){if(p==='then')return ()=>{};if(p==='length')return 0;if(p===Symbol.iterator)return function*(){};if(p==='classList'||p==='dataset'||p==='style')return {};return el();},apply(){return el();}}), document=el(), fetch=()=>Promise.reject(Error("no network")), URL=class {constructor(x){this.href=x;this.pathname='/';this.searchParams={get:()=>null,has:()=>false};}}, URLSearchParams=class {get(){return null}has(){return false}};
window.addEventListener=()=>{};window.matchMedia=()=>({matches:false});window.location=location;window.document=document;window.localStorage=localStorage;
const matchMedia=window.matchMedia, setTimeout=()=>0, clearTimeout=()=>{}, setInterval=()=>0, clearInterval=()=>{}, registration=()=>{};
`;

function run(short){
 const RealDate=Date,day=864e5,t0=RealDate.UTC(2026,1,16,18);
 let now=t0;
 window.Date=class FixtureDate extends RealDate{
  constructor(...a){super(...(a.length?a:[now]));}static now(){return now;}
 };
 const venue='Salle fictive',results=[],bad=[];
 const chest=['press','dbpress','incline','cablepress','cablecross','cablefly','cableflylow','cableflyhigh','pec','freepushup','freeinclinepush','smithpress','barbench'];
 const glutes=['hip','glutebridge','kick','abduct','glutebridgefloor','glutequadruped','donkey','cablekick','hipthrust','dbhip'];
 const lower=['leg','hack','belt','ham','lyingham','legext','calf','dead','hip','kick','abduct','glutebridge','kbgoblet'];
 const upper=['press','dbpress','row','dbrow','incline','lat','shoulder','pec','curl','tri','rear','pal'];
 const present=['bike','press','row','leg','hip','lat','shoulder','ham','calf','pec','legext','curl','tri','pal','rear','abduct','incline','kick','dead','eq_bench','eq_mat','kbgoblet','eq_kettlebell','dbpress','dbrow','glutebridge'];
 const scenarios={
   confirmed:{present,absent:[]},
   noMainPress:{present:present.filter(x=>x!=='press'),absent:['press']},
   noMainHip:{present:present.filter(x=>x!=='hip'),absent:['hip']},
   basic:{present:['bike','press','row','hip','leg','lat','kick','ham','pal','eq_bench','eq_mat'],absent:['incline','pec','lyingham','legext','glutebridge']},
 };
 const reachable=(keys)=>keys.filter(x=>Object.hasOwn(E,x)&&exercisePresent(x)&&safeAvailable(x));
 const role=k=>upper.includes(k)?'upper':lower.includes(k)?'lower':'other';
 const range=x=>String(x??'').match(/^\s*(\d+)(?:\s*[-–]\s*(\d+))?(?:\s+par c[oô]t[eé])?\s*$/);
 const workoutKinds={chest:['upperA','upperB','fullA','fullB','push'],glutes:['lowerA','lowerB','fullA','fullB','lowerFocus','lowerSplit']};
 const compareKeys=k=>JSON.stringify(k);
 function count(s,keys){return (s.plan||[]).filter(k=>keys.includes(k)).reduce((a,k)=>a+(s.details[k]?.sets||0),0);}
 function summarize(s,f){
  const keys=s.plan||[];
  const directKeys=f.focus==='chest'?chest:glutes, patternSecond=f.focus==='chest'?lower:upper;
  const partial=s.supplemental||!s.valid;
  return {kind:s.kind,keys,valid:!!s.valid,supplemental:!!s.supplemental,advisory:!!s.priorityAdvisory,
   direct:count(s,directKeys), opposite:count(s,patternSecond),requested:(s.warnings||[]).join(' '),
   regionRole:workoutKinds[f.focus].includes(s.kind),confirmed:keys.filter(k=>exercisePresent(k)),
   directKeys:keys.filter(k=>directKeys.includes(k)),
   minutes:keys.reduce((a,k)=>a+(s.details[k]?.minutes||0),0),
   safe:keys.every(safeAvailable),credits:keys.filter(k=>!isTimed(k)).reduce((all,k)=>{
    for(const [m,c] of Object.entries(muscleCredits(k)))all[m]=(all[m]||0)+c*(s.details[k]?.sets||0);return all;
   },{}),doses:Object.fromEntries(keys.map(k=>[k,s.details[k]]))};
 }
 function append(p,s,t){
  if(!s.valid||s.supplemental||s.priorityAdvisory)return false;
  const logs=[];
  for(const k of s.plan){const d=s.details[k];if(isTimed(k)){logs.push({k,status:'complete',durationSeconds:Math.round(d.minutes*60),date:t+60000,gym:venue,kg:0,reps:0});continue;}
   const h=range(d.reps);
   for(let j=1;j<=d.sets;j++)logs.push({k,gym:venue,date:t+20*60000,setNumber:j,status:'complete',feel:'normal',kg:k==='press'?30:k==='hip'?25:15,reps:h?+h[1]:8});
  }
  const record={programId:p.id,sessionNumber:p.completed+1,start:t,end:t+Math.max(30,s.plan.reduce((n,k)=>n+s.details[k].minutes,0))*60000,
   gym:venue,originalGym:venue,sessionKind:s.kind,originalPrescription:structuredClone(s.details),originalPlan:s.plan.slice(),feedback:{difficulty:'normal',fatigue:'normal'},closureKind:'finished',logs};
  d.history.push(record);p.sessions.push(record);p.completed++;
  return true;
 }
 function init(f){
  const p={id:'priorite-fictif-'+f.id,name:'Cycle fictif',focus:f.focus,secondary:f.secondary,frequency:f.freq,strideWeekdays:[...f.days],
   weeks:8,completed:0,total:f.freq*8,created:t0-2*day,started:t0-2*day,sessions:[],changes:[]};
  d={name:'Profil fictif',history:[],programHistory:[],health:[],photos:[],settings:{},active:null,focus:p.focus,secondary:p.secondary,
   level:f.level,preferredFrequency:f.freq,birthDate:'1988-01-01',gym:venue,coachScreen:'none',lastDuration:f.mins,readiness:[],strideGymConfirmed:true,
   strideGoalsConfirmed:true,strideResistanceExperience:'familiar',program:p};
  profiles.items={force:{name:d.name,data:d}};profiles.current='force';gyms[venue]=structuredClone(scenarios[f.mat]);
  return p;
 }
 const schedules={2:[1,4],3:[1,3,5],4:[1,2,4,5]};
 for(const focus of ['chest','glutes'])
 for(const secondaryChoice of ['balanced','muscle','opposite'])
 for(const mins of short?[30,45]:[30,45,60])
 for(const freq of short?[3]:[2,3])
 for(const level of short?['regular']:['regular','advanced'])
 for(const mat of ['confirmed','basic',focus==='chest'?'noMainPress':'noMainHip']){
  const secondary=[secondaryChoice==='opposite'?(focus==='chest'?'legs':'upper'):secondaryChoice];
  const f={id:results.length,focus,secondary,mins,freq,level,mat,days:schedules[freq]};
  const p=init(f),rows=[],start=Array.from({length:short?4:6},(_,w)=>f.days.map(d=>w*7+(d+6)%7)).flat();
  for(let n=0;n<start.length;n++){
   const i=p.completed;now=t0+start[n]*day;
   const before=JSON.stringify(d),raw=coachPrescription(f.mins,p,now);
   const stock=strideRouteProgramAt(p,i,f.mins),rawAligned=strideRouteOrdered(raw,strideRouteProgramKey(p,f.mins),strideRouteFull(raw));
   const summary=summarize(stock,f), parity=compareKeys([stock.kind,stock.plan,stock.details])===compareKeys([rawAligned.kind,rawAligned.plan,rawAligned.details]);
   const direct=focus==='chest'?chest:glutes;
   const available=reachable(direct);
   let solo=null;
   // Matched sensitivity only, not a feature proposal or a quantified entitlement.
   // Preserve the past and all non-goal context, and require the immediate session type and direct opposite group to remain.
   if(summary.valid&&!summary.supplemental&&summary.regionRole&&available.length&&summary.direct<=1){
    const c={...p,secondary:[]};
    solo=summarize(strideRouteProgramAt(c,i,f.mins),f);
   }
   if(before!==JSON.stringify(d))bad.push([f.id,n,'mutation']);
   if(!summary.safe||summary.minutes>f.mins+.001)bad.push([f.id,n,'eligibility/time']);
   const proof=!!(solo&&solo.valid&&!solo.supplemental&&solo.kind===summary.kind&&solo.opposite>=summary.opposite&&
       solo.direct>=2&&solo.directKeys.some(k=>available.includes(k)));
   // Leave the selected goals and history identical. Reuse an actual native wider
   // prescription, including sets/reps/rest, and test the single replacement
   // arithmetically against the short slot and recent credited volume.
   const swaps=[];
   if(summary.valid&&!summary.supplemental&&!summary.advisory&&summary.regionRole&&available.length&&summary.direct<=1&&f.mins<=45){
    const wider=strideRouteProgramAt(p,i,f.mins+15);
    const weekly=strideGymTargetWeeklyCounts(p,now);
    const accessory=['curl','tri','pal','rear','abduct','legext','calf','pec'];
    for(const k of available.filter(k=>wider.plan.includes(k)&&wider.details[k]?.sets>=2&&!summary.keys.includes(k)))
    for(const out of [null,...summary.keys.filter(x=>accessory.includes(x)&&!direct.includes(x))]){
     const dose=wider.details[k],removed=summary.doses[out];
     const total=summary.minutes+dose.minutes-(removed?.minutes||0);
     if(total>f.mins+.001||wider.kind!==summary.kind)continue;
     const incoming=muscleCredits(k),outgoing=out?muscleCredits(out):{};
     const check=Object.fromEntries(Object.entries(incoming).map(([m,w])=>[m,{prior:weekly[m]||0,slot:summary.credits[m]||0,remove:(outgoing[m]||0)*(removed?.sets||0),add:w*dose.sets,cap:goalCap(p,m)}]));
     if(Object.values(check).some(x=>x.prior+x.slot-x.remove+x.add>x.cap+.001))continue;
     swaps.push({k,out,total,dose,check});
    }
   }
   rows.push({k:n,i,at:new Date(now).toISOString(),summary,available,solo,parity,proof,swaps});
   append(p,raw,now);
  }
  results.push({f,final:p.completed,rows});
 }
 return {results,bad};
}
const digest=crypto.createHash('sha256').update(html).digest('hex');
assert.equal(digest,expected);
const report=vm.runInNewContext(stubs+mods+'\n'+core.split(startup)[0]+';('+run.toString()+')('+String(process.argv.includes("--short"))+');',{structuredClone,console});
console.log(JSON.stringify({version:digest,...report}));

