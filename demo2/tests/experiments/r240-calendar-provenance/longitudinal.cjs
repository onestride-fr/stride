'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const [htmlPath,assetRoot,product='candidate']=process.argv.slice(2);
const selected=process.argv.includes('--prototype'), noCatchup=process.argv.includes('--no-catchup');
const expected='e6496ca95f319080d9165c75f24a84a7fb927736b39f1c98c2b04b669cd79082';
const html=fs.readFileSync(htmlPath,'utf8'), core=[...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script\s*>/gi)].find(x=>x[2].length>100000)[2];
const startup='strideInstallExerciseGallery();if';
assert(core.includes(startup));
const files=['stride-coach-force.js','stride-coach-consolidation.js','stride-coach-resistance-experience.js','stride-coach-gym-intro.js','stride-coach-safety.js','stride-coach-weekdays.js','stride-coach-aerobic.js','onestride-local-sharing.js','stride-gym-expansion.js'];
const mods=files.map(f=>fs.readFileSync(path.join(assetRoot,f),'utf8')).join('\n');
const stubs=String.raw`var window=globalThis,navigator={userAgent:''},location={hostname:'demo-qa.onestride.invalid',href:'https://synthetic.invalid/demo2/',origin:'https://synthetic.invalid',pathname:'/demo2/',search:''},localStorage={getItem:()=>null,setItem:()=>{},removeItem:()=>{}},sessionStorage=localStorage;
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
 const confirmed=['bike','press','row','leg','hip','lat','shoulder','ham','calf','pec','legext','curl','tri','pal','rear','abduct','incline','kick','dead','eq_bench','eq_mat','kbgoblet','eq_kettlebell','dbpress','dbrow','glutebridge','lowrow','cablelatbar','cablefly'];
 const pool=['press','row','leg','hip','lat','ham','shoulder','dbpress','dbrow'];
 const family={press:'pushH',dbpress:'pushH',incline:'pushH',row:'pullH',dbrow:'pullH',lowrow:'pullH',lat:'pullV',cablelatbar:'pullV',shoulder:'pushV',rear:'rear',
   leg:'knee',hack:'knee',belt:'knee',kbgoblet:'knee',hip:'hip',glutebridge:'hip',ham:'ham',lyingham:'ham',abduct:'abduct',kick:'hipIso',pec:'chestIso',cablefly:'chestIso',curl:'curl',tri:'tri',legext:'kneeIso',calf:'calf',pal:'core',dead:'core'};
 const major=['pushH','pullH','pullV','pushV','knee','hip','ham'];
 const basics=['pushH','pullH','pullV','knee','hip','ham','chestIso'];
 const accessory=['pal','dead','curl','tri','calf','rear','abduct','legext'];
 const regions={pushH:'upper',pullH:'upper',pullV:'upper',pushV:'upper',chestIso:'upper',knee:'lower',hip:'lower',ham:'lower',hipIso:'lower'};
 const relevant={glutes:['hip','hipIso','abduct'],chest:['pushH','chestIso']};
 const nextDays={2:[1,4],3:[1,3,5]};
 const when=(days,weeks)=>Array.from({length:weeks},(_,w)=>days.map(d=>w*7+(d+6)%7).sort((a,b)=>a-b)).flat();
 const active=(p,mins,n)=>strideRouteProgramAt(p,p.completed,mins);
 const stock=(p,mins)=>{if(strideGymJournalIssue(d.program))return strideGymJournalRefusal();const seed=strideColdGymResolution(p,p.completed);const s=coachPrescription(mins,seed?.p||p,now);return strideRouteOrdered(s,strideRouteProgramKey(p,mins),strideRouteFull(s));};
 const mood=()=>({difficulty:'normal',fatigue:'normal'});
 const lastGood=(k,p,t)=>{
  const rows=d.history.filter(h=>h.end<t&&h.end>=t-21*day&&h.programId===p.id&&h.gym===venue&&strideComparableProgramSample(h)&&
   h.originalPrescription?.[k]&&h.logs.some(z=>z.k===k)).slice(-2);
  if(rows.length<2)return null;
  let dose=rows.at(-1).originalPrescription[k];
  if(![2,3].includes(dose.sets)||!Number.isFinite(dose.minutes)||dose.reps.includes('par côté')||
     rows.some(h=>{const x=h.originalPrescription[k],logs=h.logs.filter(z=>z.k===k);
      return x.sets!==dose.sets||x.rest!==dose.rest||x.reps!==dose.reps||logs.length!==dose.sets||
       logs.some(z=>z.status!=='complete'||z.feel!=='normal'||z.gym!==venue);
     }))return null;
  return dose;
 };
 function append(p,s,t){
  if(!s.valid||s.supplemental||s.priorityAdvisory)return false;
  const fresh=strideRuntimeGymStrategy(p);if(fresh)p.strideWeekStrategy=fresh;
  const logs=[];
  for(const k of s.plan){const dose=s.details[k];
   if(isTimed(k)){logs.push({k,status:'complete',date:t+60000,gym:d.gym,durationSeconds:Math.round(dose.minutes*60),kg:0,reps:0});continue;}
   const range=String(dose.reps??'').match(/^\s*(\d+)/);
   for(let j=1;j<=dose.sets;j++)logs.push({k,status:'complete',feel:'normal',date:t+20*60000,gym:d.gym,setNumber:j,kg:k==='press'?30:k==='row'?25:20,reps:range?+range[1]:8});
  }
  const h={programId:p.id,sessionNumber:p.completed+1,start:t,end:t+Math.max(30,s.plan.reduce((n,k)=>n+s.details[k].minutes,0))*60000,
   gym:d.gym,originalGym:d.gym,sessionKind:s.kind,originalPrescription:structuredClone(s.details),originalPlan:s.plan.slice(),feedback:mood(),closureKind:'finished',logs};
  if(s.qaColdVolume&&!p.completed)p.strideColdFullBodyV1=s.qaColdVolume;
  if(s.qaColdVolume&&typeof strideColdCalendarStamp==='function'){const first=strideColdCalendarStamp(p,h.start),last=strideColdCalendarStamp(p,h.end);if(strideColdCalendarStampMatches(first,last))h.strideColdScheduleWitnessV1={...first,finished:true};}
  d.history.push(h);p.sessions.push(h);p.completed++;return true;
 }
 function counts(s){
  const c={};
  for(const k of s.plan||[])if(!isTimed(k))for(const [m,w] of Object.entries(muscleCredits(k)))c[m]=(c[m]||0)+w*s.details[k].sets;
  return c;
 }
 const duration=s=>s.plan.reduce((v,k)=>v+s.details[k].minutes,0);
 const outline=s=>({kind:s.kind,plan:s.plan,valid:!!s.valid,supplemental:!!s.supplemental,
  doses:Object.fromEntries(s.plan.map(k=>[k,[s.details[k].sets,s.details[k].reps,s.details[k].rest,s.details[k].minutes]])),
  credits:counts(s),mins:duration(s),families:[...new Set(s.plan.map(k=>family[k]).filter(Boolean))]});
 const snapshot=()=>structuredClone(d);
 const restore=x=>{d=structuredClone(x);profiles.items.force.data=d;return d.program;};
 function initial(f){
  const p={id:'full-fictif-'+f.id,focus:f.focus,secondary:f.secondary,frequency:f.freq,strideWeekdays:[...f.days],
   weeks:8,completed:0,total:f.freq*8,created:t0-2*day,started:t0-2*day,sessions:[],changes:[]};
  d={name:'Profil fictif',history:[],programHistory:[],health:[],photos:[],settings:{},active:null,focus:p.focus,secondary:p.secondary,
   level:f.level,preferredFrequency:f.freq,birthDate:'1988-01-01',gym:venue,coachScreen:'none',lastDuration:f.mins,readiness:[],strideGymConfirmed:true,
   strideGoalsConfirmed:true,strideResistanceExperience:f.experience,program:p};
  profiles.items={force:{name:d.name,data:d}};profiles.current='force';
  gyms[venue]={present:f.mat==='limited'?confirmed.filter(k=>!['hip','lat','lowrow','ham','pec'].includes(k)):confirmed,absent:f.mat==='limited'?['hip','lat','lowrow','ham','pec']:[]};
  return p;
 }
 function shadow(state,start,current,dates,mins,variant){
  const p=restore(state);now=start;
  if(!append(p,current,start))return [];
  return dates.map((it,j)=>{
   const at=it+(j===0?(variant==='move-later'?day:variant==='move-earlier'?-day:0):0);
   now=Math.max(at,(d.history.at(-1)?.end||0)+2*3600000);
   const pRaw=weeklyCounts(now),pEff=strideGymTargetWeeklyCounts(p,now);
   const s=stock(p,mins),q=outline(s),credit=q.credits;
   const floors=major.map(m=>m).filter(m=>q.families.includes(m));
   const snapshot={at:now,slot:p.completed,outline:q,protected:floorCopy(floors,q),
    capBreach:Object.fromEntries(Object.keys(credit).map(g=>[g,[Math.max(0,(pRaw[g]||0)+credit[g]-goalCap(p,g)),Math.max(0,(pEff[g]||0)+credit[g]-goalCap(p,g))]]))};
   append(p,s,now);return snapshot;
  });
 }
 function floorCopy(families,outline){
  return Object.fromEntries(outline.plan.filter(k=>families.includes(family[k])).map(k=>[k,outline.doses[k]]));
 }
 const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
 const reasons={noComparableDose:0,capRejected:0,outOfTime:0,repereFallback:0,nextRejected:0,strictAccepted:0};
 for(const [level,experience] of [['beginner','new'],['regular','familiar'],['regular','new']])
 for(const freq of [2,3])for(const mins of [45,60])for(const set of [['balanced',[]],['glutes',['balanced']],['chest',['balanced']]])
 for(const mat of ['confirmed'])for(const drift of ['none','missed','calendar','fatigue','restriction','new-venue','removed','legacy'])for(const weeks of [8,12]){
  if((level!=='regular'||experience!=='familiar'||freq!==3||set[0]!=='balanced')&&!['none','new-venue'].includes(drift))continue;
  const f={id:results.length,level,experience,freq,mins,focus:set[0],secondary:set[1],mat,drift,weeks,days:nextDays[freq]};
  let p=initial(f);p.weeks=weeks;p.total=weeks*freq;
  const dates=when(f.days,weeks),rows=[]; const fullVenue=structuredClone(gyms[venue]);const foreign='Salle de repli fictive';gyms[foreign]=structuredClone(fullVenue);
  if(drift==='legacy'){p.completed=1;delete p.sessions;}
  for(let n=0;n<dates.length;n++){
   const attempt=p.completed;
   const week=Math.floor(n/freq),within=n%freq;
   if(p.completed>=p.total)break;
   if(drift==='missed'&&[2,5,8,11].includes(week)&&within===1){rows.push({n,attempt,skipped:true});continue;}
   let t=t0+dates[n]*day+((drift==='calendar'&&[2,3,6,9].includes(week)&&within===1)?-day:0);
   t=Math.max(t,(d.history.at(-1)?.end||0)+2*3600000);now=t;
   const switched=week>=2&&week<=3;
   p.strideWeekdays=drift==='calendar'&&switched?(freq===3?[1,2,5]:[1,3]):f.days.slice();
   d.gym=drift==='new-venue'&&switched?foreign:venue;
   gyms[venue]=structuredClone(fullVenue);
   if(drift==='removed'&&switched){gyms[venue].present=gyms[venue].present.filter(k=>k!=='ham');gyms[venue].absent.push('ham');}
   d.painExcluded=drift==='restriction'&&switched?['ham','hip']:[];
   if(drift==='fatigue'&&within===0&&[2,5,8,11].includes(week)&&d.history.length){d.history.at(-1).feedback.fatigue='high';d.readiness=[{date:now,day:localDay(now),sleep:4,sleepQuality:'poor',energy:'low',stress:'normal',soreness:'none',symptoms:'no'}];}else d.readiness=[];
   const seed=snapshot(), normal=active(p,mins,attempt), comparison=stock(p,mins), keys=normal.plan||[], q=outline(normal);
   if(!same(seed,snapshot()))bad.push([f.id,n,'previewMutation']);
   if(!keys.every(safeAvailable)||q.mins>mins+.001)bad.push([f.id,n,'safety/budget']);
   const parity=same(q,outline(comparison));
   const neutral={...p};delete neutral.strideColdFullBodyV1;
   const exactGuardParity=normal.qaColdVolume||!p.strideColdFullBodyV1?null:same(q,outline(stock(neutral,mins)));
   const baselineRaw=weeklyCounts(t),baselineEffective=strideGymTargetWeeklyCounts(p,t);
   const wanted=relevant[p.focus]||relevant[p.secondary[0]]||[];
   const slots=keys.map(k=>regions[family[k]]).filter(Boolean);
   const lacksPriority=wanted.length&&keys.every(k=>!wanted.includes(family[k]));
   const lacksRegion=!slots.includes('upper')||!slots.includes('lower');
   const directWeights=Object.fromEntries(keys.map(k=>[k,[exercisePresent(k),safeAvailable(k),family[k]||null]]));
   const possibilities=[];
   if(false&&n>=freq*2&&n+3<dates.length&&q.valid&&!q.supplemental&&!normal.priorityAdvisory&&['fullA','fullB'].includes(normal.kind)&&(lacksPriority||lacksRegion)){
    for(const k of pool.filter(x=>!keys.includes(x)&&exercisePresent(x)&&safeAvailable(x)&&
      ((lacksPriority&&wanted.includes(family[x]))||(lacksRegion&&!slots.includes(regions[family[x]]))))) {
     const dPast=lastGood(k,p,t);
     if(!dPast){reasons.noComparableDose++;continue;}
     for(const drop of keys.filter(x=>accessory.includes(x)||
       (major.includes(family[x])&&keys.some(o=>o!==x&&family[o]===family[x])))){
      if(normal.details[drop].sets!==dPast.sets){reasons.repereFallback++;continue;}
      const plan=keys.map(x=>x===drop?k:x),details={...normal.details,[k]:structuredClone(dPast)};delete details[drop];
      const alt={...normal,plan,details};const co=counts(alt),bCo=counts(normal);
      const caps=Object.fromEntries(Object.keys(co).map(m=>[m,goalCap(p,m)]));
      if(duration(alt)>mins+.001){reasons.outOfTime++;continue;}
      if(Object.keys(co).some(m=>co[m]>(bCo[m]||0)+.001&&((baselineRaw[m]||0)+co[m]>caps[m]+.001||
            (baselineEffective[m]||0)+co[m]>caps[m]+.001))){reasons.capRejected++;continue;}
      const follow=[];
      for(const variant of ['as-planned','move-later','move-earlier']){
       const next=dates.slice(n+1,n+4).map(dayNo=>t0+day*dayNo);
       const a=shadow(seed,t,normal,next,mins,variant),b=shadow(seed,t,alt,next,mins,variant);
       const harmed=a.some((r,i)=>{
        const x=b[i];return !x||r.slot!==x.slot||!x.outline.valid||x.outline.supplemental||
         Object.entries(x.capBreach).some(([m,v])=>v.some((more,i)=>more>(r.capBreach[m]?.[i]||0)+.001))||
         Object.entries(r.protected).some(([k,dose])=>!same(x.protected[k],dose));
       });
       follow.push({variant,harmed,base:a.map(x=>({slot:x.slot,protected:x.protected,over:x.capBreach})),
         withSwap:b.map(x=>({slot:x.slot,protected:x.protected,over:x.capBreach}))});
      }
      const accepted=follow.every(x=>!x.harmed);
      if(accepted)reasons.strictAccepted++;else reasons.nextRejected++;
      possibilities.push({k,drop,accepted,alternative:outline(alt),follow});
      p=restore(seed);now=t;
     }
    }
   }
   const caps=Object.fromEntries(Object.keys(q.credits).map(m=>[m,goalCap(p,m)]));
   const creditBreach=Object.fromEntries(Object.entries(q.credits).filter(([m,c])=>c+(baselineRaw[m]||0)>caps[m]+.001||c+(baselineEffective[m]||0)>caps[m]+.001).map(([m,c])=>[m,[Math.max(0,c+(baselineRaw[m]||0)-caps[m]),Math.max(0,c+(baselineEffective[m]||0)-caps[m])]]));
   rows.push({n,attempt,t,week,parity,stock:q,origin:!!p.strideColdFullBodyV1,admitted:!!normal.qaColdVolume,switch:switched,readiness:readinessState(t).factor,exactGuardParity,variant:strideRuntimeGymStrategy(p),lacksPriority,lacksRegion,directWeights,baselineRaw,baselineEffective,creditBreach,cold:!!normal.qaColdVolume,volume:q.plan.reduce((v,k)=>v+(isTimed(k)?0:q.doses[k][0]),0),estimate:strideEstimateTarget(normal,mins).planned,reservedTarget:normal.remaining,possibilities});
   append(p,comparison,t);
  }
  results.push({f,final:p.completed,rows});
 }
 return {results,bad,reasons,settings:{timeZone:'Europe/Paris',noCarryForward:'missed slots stay skipped; programme advances only after actual synthetic completion'}};
}
const digest=crypto.createHash('sha256').update(html).digest('hex');
assert.equal(digest,noCatchup?'908b65cbb98e1f0e25ae6f5455ee28c57cd3d4b4dcbd549191204d68f21edbed':selected?'707a2138906bf1dbd81ae5b544de4ec38e425b4241e4d7572588d71fa7812271':expected);
const report=vm.runInNewContext(stubs+mods+'\n'+core.split(startup)[0]+';('+run.toString()+')();',{structuredClone,console});
console.log(JSON.stringify({version:digest,...report}));

