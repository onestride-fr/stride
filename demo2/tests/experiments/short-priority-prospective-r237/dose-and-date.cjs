'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const [htmlPath,assetRoot,product='candidate']=process.argv.slice(2);
const expected='87300d44d52853863ae602f89bb4760333965ff3535f05f5bf07029ab40a003d';
const html=fs.readFileSync(htmlPath,'utf8'), core=[...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script\s*>/gi)].find(x=>x[2].length>100000)[2];
const startup='strideInstallExerciseGallery();if';
assert(core.includes(startup));
const files=['stride-coach-force.js','stride-coach-consolidation.js','stride-coach-resistance-experience.js','stride-coach-gym-intro.js','stride-coach-safety.js','stride-coach-weekdays.js','stride-coach-aerobic.js','onestride-local-sharing.js','stride-gym-expansion.js'];
const mods=files.map(f=>fs.readFileSync(path.join(assetRoot,f),'utf8')).join('\n');
const stubs=String.raw`var window=globalThis,navigator={userAgent:''},location={hostname:'127.0.0.1',href:'https://synthetic.invalid/demo2/',origin:'https://synthetic.invalid',pathname:'/demo2/',search:''},localStorage={getItem:()=>null,setItem:()=>{},removeItem:()=>{}},sessionStorage=localStorage;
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
 const reachable=(keys)=>keys.filter(x=>exercisePresent(x)&&safeAvailable(x));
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
 for(const focus of ['chest'])
 for(const secondaryChoice of ['balanced'])
 for(const mins of [60])
 for(const freq of [3])
 for(const level of ['regular'])
 for(const mat of ['confirmed']){
  const secondary=[secondaryChoice==='opposite'?(focus==='chest'?'legs':'upper'):secondaryChoice];
  const f={id:results.length,focus,secondary,mins,freq,level,mat,days:schedules[freq]};
  const p=init(f),rows=[],start=Array.from({length:6},(_,w)=>f.days.map(d=>w*7+(d+6)%7)).flat();
  for(let n=0;n<=11;n++){
   const i=p.completed;now=t0+(start[n]+(n===9?dateShift:0))*day;
   const target=n>=8?30:f.mins;
   const before=JSON.stringify(d),raw=coachPrescription(target,p,now,n<8?{forceCheck:true}:{});
   const stock=strideRouteProgramAt(p,i,target),rawAligned=strideRouteOrdered(raw,strideRouteProgramKey(p,target),strideRouteFull(raw));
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
   if(!summary.safe||summary.minutes>target+.001)bad.push([f.id,n,'eligibility/time']);
   const proof=!!(solo&&solo.valid&&!solo.supplemental&&solo.kind===summary.kind&&solo.opposite>=summary.opposite&&
       solo.direct>=2&&solo.directKeys.some(k=>available.includes(k)));
   let diagnostic=null;
   if(n===8){
    const rawCount=weeklyCounts(now), effective=strideGymTargetWeeklyCounts(p,now);
    const groups=['chest','triceps','frontdelts','shoulders','back','core'];
    const cap=Object.fromEntries(groups.map(k=>[k,goalCap(p,k)]));
    const recent=d.history.filter(h=>h.end>=now-7*day);
    const cuts=[];
    for(const h of [...recent].reverse())for(let j=h.logs.length-1;j>=0;j--){
     const x=h.logs[j];if(muscleCredits(x.k).chest)cuts.push([h,x]);
    }
    const original=new Map(recent.map(h=>[h,h.logs]));
    const outcomes=[];
    try{
     for(let c=0;c<=Math.min(cuts.length,4);c++){
      for(const [h,full] of original)h.logs=full.filter(x=>!cuts.slice(0,c).some(([t,z])=>t===h&&z===x));
      const control=strideRouteProgramAt(p,p.completed,30);
      const volume=strideGymTargetWeeklyCounts(p,now);
      outcomes.push({removed:cuts.slice(0,c).map(([h,x])=>[h.sessionNumber,x.k,x.setNumber,muscleCredits(x.k).chest]),
       chest:volume.chest||0,neck:volume.triceps||0,summary:summarize(control,f)});
     }
    }finally{for(const [h,full] of original)h.logs=full;}
    const lastPec=[...recent].reverse().find(h=>h.originalPrescription?.pec&&h.logs.some(x=>x.k==='pec'));
    const dose=lastPec.originalPrescription.pec, primarySets=lastPec.logs.filter(x=>x.k==='pec'&&x.status==='complete').length;
    const short=outcomes[0].summary;
    const minimalWithPec={existing:short.minutes,additional:dose.minutes,total:short.minutes+dose.minutes,existingPressSecondary:effective.triceps,
       pressIf2:effective.triceps+2*muscleCredits('press').triceps,tricepsCap:cap.triceps,pecIfHistorical:(effective.chest||0)+dose.sets,chestCap:cap.chest,
       rawPecIfHistorical:(rawCount.chest||0)+dose.sets,dose,primarySets,historySession:lastPec.sessionNumber};
    const triHistory=[...recent].reverse().find(h=>h.logs.some(x=>x.k==='tri'));
    const tri=triHistory?.logs.findLast(x=>x.k==='tri'),previous=triHistory?.logs;
    let withoutTri=null;
    try{
     if(tri){triHistory.logs=previous.filter(x=>x!==tri);
      const c=strideRouteProgramAt(p,p.completed,30);
      withoutTri={omitted:[triHistory.sessionNumber,tri.k,tri.setNumber],triceps:strideGymTargetWeeklyCounts(p,now).triceps||0,plan:c.plan,doses:Object.fromEntries(c.plan.map(k=>[k,c.details[k]]))};
     }
    }finally{if(tri)triHistory.logs=previous;}
    diagnostic={rawCount,effective,cap,minimalWithPec,withoutTri,pool:resolveGymTemplate(sessionTemplate(p,p.completed)),stationCredits:Object.fromEntries(available.filter(k=>Object.hasOwn(E,k)).map(k=>[k,muscleCredits(k)])),outcomes};
   }
   rows.push({k:n,i,at:new Date(now).toISOString(),summary,available,solo,parity,proof,diagnostic});
   let accepted=raw;
   const beforeRaw=weeklyCounts(now).chest||0;
   if(n===8&&hypotheticalDose>0&&raw.valid&&!raw.plan.includes('pec')&&exercisePresent('pec')&&safeAvailable('pec')){
    const ref=[...d.history].reverse().find(h=>h.originalPrescription?.pec).originalPrescription.pec;
    const dose={...ref,sets:hypotheticalDose,minutes:strideSeriesMinutes(hypotheticalDose,ref.rest,ref.reps)};
    if(beforeRaw+hypotheticalDose<=goalCap(p,'chest')&&summarize(raw,f).minutes+dose.minutes<=f.mins)
     accepted={...raw,plan:['bike','pec','pal'],details:{...raw.details,pec:dose},priorityAdvisory:null};
   }
   const incl=(accepted.details?.pec?.sets||0)+(accepted.details?.press?.sets||0);
   if(n>=8) console.error(JSON.stringify({n,beforeRaw,afterRaw:beforeRaw+incl,cap:goalCap(p,'chest'),incl,dose:hypotheticalDose,plan:accepted.plan,
    minutes:accepted.plan.reduce((s,k)=>s+accepted.details[k].minutes,0)}));
   append(p,accepted,now);
  }
  results.push({f,final:p.completed,rows});
 }
 return {results,bad};
}
const digest=crypto.createHash('sha256').update(html).digest('hex');
if(product==='baseline')assert.equal(digest,expected);else assert.equal(digest,'a776f1c4131978a07a1b91a498c138fb992b20d7abc8161ef9bf81ff9c795884');
const report=vm.runInNewContext(stubs+mods+'\n'+core.split(startup)[0]+';('+run.toString()+')();',{structuredClone,console,productFlag:product,hypotheticalDose:Number(process.argv[5]||0),dateShift:Number(process.argv[6]||0)});
assert.deepEqual([...report.bad],[]);
const r=report.results[0];console.log(JSON.stringify({version:digest,final:r.final,rows:r.rows.slice(8).map(x=>({k:x.k,i:x.i,at:x.at,kind:x.summary.kind,keys:x.summary.keys,direct:x.summary.direct,credit:x.summary.credits.chest||0,advisory:x.summary.advisory,mins:x.summary.minutes,allDoses:x.summary.doses}))},null,2));

