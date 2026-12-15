'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const [htmlPath,assetRoot,product='candidate']=process.argv.slice(2);
const expected='87300d44d52853863ae602f89bb4760333965ff3535f05f5bf07029ab40a003d';
const html=fs.readFileSync(htmlPath,'utf8'), core=[...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script\s*>/gi)].find(x=>x[2].length>100000)[2];
const startup='strideInstallExerciseGallery();if';
assert(core.includes(startup));
const files=['stride-coach-force.js','stride-coach-consolidation.js','stride-coach-resistance-experience.js','stride-coach-gym-intro.js','stride-coach-safety.js','stride-coach-weekdays.js','stride-coach-aerobic.js','onestride-local-sharing.js','stride-gym-expansion.js'];
const mods=files.map(f=>fs.readFileSync(path.join(assetRoot,f),'utf8')).join('\n');
const stubs=String.raw`var window=globalThis,navigator={userAgent:''},location={href:'https://synthetic.invalid/demo2/',origin:'https://synthetic.invalid',hostname:'127.0.0.1',pathname:'/demo2/',search:''},localStorage={getItem:()=>null,setItem:()=>{},removeItem:()=>{}},sessionStorage=localStorage;
const el=()=>new Proxy(function(){},{get(t,p){if(p==='then')return ()=>{};if(p==='length')return 0;if(p===Symbol.iterator)return function*(){};if(p==='classList'||p==='dataset'||p==='style')return {};return el();},apply(){return el();}}), document=el(), fetch=()=>Promise.reject(Error("no network")), URL=class {constructor(x){this.href=x;this.pathname='/';this.searchParams={get:()=>null,has:()=>false};}}, URLSearchParams=class {get(){return null}has(){return false}};
window.addEventListener=()=>{};window.matchMedia=()=>({matches:false});window.location=location;window.document=document;window.localStorage=localStorage;
const matchMedia=window.matchMedia, setTimeout=()=>0, clearTimeout=()=>{}, setInterval=()=>0, clearInterval=()=>{}, registration=()=>{};
`;
function run(quick){
 const RealDate=Date,day=864e5, t0=RealDate.UTC(2026,1,16,18);
 let now=t0;
 window.Date=class FixtureDate extends RealDate{
  constructor(...a){super(...(a.length?a:[now]));}static now(){return now;}
 };
 const venue='Salle fictive',results=[],violations=[];
 // Test oracle, not the allocator: a row represents observed movement/target;
 // heavy primary exposure needs >=2 working sets, <=8 reps and a prescribed rest >=90 s.
 const groups={press:'chest',dbpress:'chest',incline:'chest',cablepress:'chest',bench:'chest',
  row:'back',dbrow:'back',lowrow:'back',lat:'back',cablelatbar:'back',cablelatrope:'back',pulley:'back',pullup:'back',assistpull:'back',
  leg:'quads',hack:'quads',belt:'quads',squat:'quads',squatbar:'quads',dbsquat:'quads',kbgoblet:'quads',smithsquat:'quads',
  hip:'glutes',glutebridge:'glutes',dead:'posterior',rdl:'posterior',barbellrdl:'posterior',
  shoulder:'shoulders',dbshoulder:'shoulders'};
 const actualLeg=['quads','glutes','posterior'];
 const range=x=>String(x??'').match(/^\s*(\d+)(?:\s*[-–]\s*(\d+))?(?:\s+par c[oô]t[eé])?\s*$/);
 const upper=['chest','back','shoulders'];
 const snap=()=>JSON.stringify([d.program,d.history,d.active]);
 const occurrences=(days)=>Array.from({length:8},(_,w)=>days.map(d=>w*7+(d+6)%7).sort((a,b)=>a-b)).flat();
 const present=['bike','press','row','leg','hip','lat','shoulder','ham','calf','pec','legext','curl','tri','pal','rear','abduct','incline','kick','dead','eq_bench','eq_mat','kbgoblet','eq_kettlebell','dbpress','dbrow'];
 const restrictions={none:[],noPress:['press','incline','dbpress','pec','cablepress','shoulder','dbshoulder'],noRow:['row','dbrow','lowrow','lat','pulley','pullup','assistpull']};
 const identity=s=>JSON.stringify([s.kind,s.plan,s.details,s.supplemental,s.priorityAdvisory]);
 const selected=(spec,group)=>spec.plan.filter(k=>groups[k]===group);
 function summarize(spec,mins,t,region){
  const doses=spec.details||{},keys=spec.plan||[], allowed=keys.every(k=>safeAvailable(k)),unique=keys.length===new Set(keys).size;
  const ordinary=keys.reduce((total,k)=>total+(Number.isFinite(doses[k]?.minutes)?doses[k].minutes:0),0);
  const compounds=keys.filter(k=>Object.hasOwn(groups,k)&&!isTimed(k));
  const map=Object.fromEntries(compounds.map(k=>[k,doses[k]]));
  const anchorKeys=compounds.filter(k=>{const h=range(doses[k]?.reps);return h&&+(h[2]||h[1])<=8&&doses[k]?.sets>=2&&doses[k]?.rest>=90;});
  const byGroup=Object.fromEntries([...new Set(Object.values(groups))].map(g=>[g,
   compounds.filter(k=>groups[k]===g).reduce((s,k)=>s+(doses[k]?.sets||0),0)]));
  const wc=strideGymTargetWeeklyCounts(d.program,t),caps={};for(const k of keys)if(!isTimed(k))for(const [g,c] of Object.entries(muscleCredits(k))){
   const x=caps[g]??={incoming:wc[g]||0,slot:0,cap:goalCap(d.program,g)};
   x.slot+=c*doses[k].sets;
  }
  const coachNote=String((spec.warnings||[]).join(' '));
  const explained=/rep[eè]re|priorit[eé]|alternat|cadence|programme|mat[eé]riel|r[eé]cup[eé]rat/i.test(coachNote);
  const targetGroups=region==='upper'?upper:region==='lower'?actualLeg:null;
  return {kind:spec.kind,valid:!!spec.valid,supplemental:!!spec.supplemental,reason:spec.reason||null,keys, map,anchorKeys,byGroup,
   confirmed:keys.filter(k=>exercisePresent(k)),directTarget:targetGroups?targetGroups.reduce((v,k)=>v+byGroup[k],0):compounds.length,minutes:ordinary,allowed,unique,caps,note:coachNote,explained,
   suspectedAccessoryOnly:spec.valid&&!spec.supplemental&&!compounds.length};
 }
 const rested=Object.freeze({difficulty:'normal',fatigue:'normal'});
 function append(p,spec,t,mode){
  const kin=spec.kind, old=p.completed, logs=[];
  if(!spec.valid||spec.supplemental)return false; // no fictitious advance through a blocked programme slot
  for(const k of spec.plan){
   const dose=spec.details[k];
   if(isTimed(k)){logs.push({k,status:'complete',durationSeconds:Math.round(dose.minutes*60),date:t+60000,gym:venue,kg:0,reps:0});continue;}
   const h=range(dose.reps);
   for(let j=1;j<=dose.sets;j++)logs.push({k,gym:venue,date:t+20*60000,setNumber:j,status:'complete',feel:'normal',kg:k==='press'?30:k==='row'?25:20,reps:h?+h[1]:8});
  }
  const record={programId:p.id,sessionNumber:old+1,start:t,end:t+Math.max(30,spec.plan.reduce((n,k)=>n+spec.details[k].minutes,0))*60000,
   gym:venue,originalGym:venue,sessionKind:kin,originalPrescription:structuredClone(spec.details),originalPlan:spec.plan.slice(),feedback:rested,closureKind:'finished',logs};
  if(mode==='part'&&old===15&&!d.history.some(h=>h.partial&&h.sessionNumber===old+1)){record.partial=true;record.closureKind='interrupted';record.logs=record.logs.slice(0,3);}
  d.history.push(record);p.sessions.push(record);
  if(!record.partial)p.completed++;
  return !record.partial;
 }
 function init(f){
  const p={id:'force-fictif-'+f.id,name:'Cycle Force fictif',focus:'strength',secondary:f.secondary,frequency:3,strideWeekdays:[...f.days],
   weeks:8,completed:0,total:24,created:t0-2*day,started:t0-2*day,sessions:[],changes:[],...(f.layout?{coachSplit:f.layout}:{})};
  d={name:'Profil fictif Force',history:[],programHistory:[],health:[],photos:[],settings:{},active:null,focus:p.focus,secondary:p.secondary,
   level:f.level,preferredFrequency:3,birthDate:'1988-01-01',gym:venue,coachScreen:'none',lastDuration:f.mins,readiness:[],strideGymConfirmed:true,
   strideGoalsConfirmed:true,strideResistanceExperience:'familiar',program:p};
  profiles.items={force:{name:d.name,data:d}};profiles.current='force';
  gyms[venue]={present:present.filter(k=>!f.excluded.includes(k)),absent:f.excluded};
  return p;
 }
 const repHints=[];
 for(const weeks of [4,8,12])for(const frequency of [2,3])for(const level of ['beginner','regular'])
 for(const mode of ['nominal','miss','hard','partial','gap','venue','restart','unconfirmed','unknown-set']){
  const days=frequency===2?[1,4]:[1,3,5],f={id:results.length,days,mins:45,level,secondary:[],drift:'none',excluded:[]};
  const p=init(f);p.frequency=frequency;p.weeks=weeks;p.total=weeks*frequency;p.focus='balanced';
  d.focus='balanced';d.preferredFrequency=frequency;d.strideResistanceExperience=level==='regular'?'returning':'new';d.sportFrequency=1;p.sportFrequency=1;
  const calendar=Array.from({length:weeks+4},(_,w)=>days.map(x=>w*7+(x+6)%7)).flat();
  const rows=[],seen=new Map(),atStep=Math.max(4,frequency*2);
  for(let n=0;n<calendar.length&&p.completed<p.total;n++){
   now=t0+(calendar[n]+(mode==='gap'&&n>=atStep?21:0))*day;
   if(n===atStep&&mode==='miss'){rows.push({n,missed:true});continue;}
   d.gym=venue;d.strideGymConfirmed=true;
   if(n===atStep&&mode==='venue'){d.gym='Salle fictive nouvelle';gyms[d.gym]={present:[...present],absent:[]};}
   if(n===atStep&&mode==='restart')p.strideVolumeGoalChangedAt=now;
   if(n===atStep&&mode==='unconfirmed')d.strideGymConfirmed=false;
   if(n===atStep&&mode==='hard'&&d.history.length)d.history.at(-1).feedback={difficulty:'hard',fatigue:'high'};
   if(n===atStep&&mode==='partial'&&d.history.length){
    const k=strideRouteProgramAt(p,p.completed,f.mins).plan.find(k=>!isTimed(k)&&strideCompound(k));
    const prev=d.history.filter(x=>x.logs.some(z=>z.k===k)).at(-1)||d.history.at(-1),interrupted=structuredClone(prev);
    interrupted.start=now-2*3600000;interrupted.end=now-1.5*3600000;interrupted.partial=true;
    interrupted.sessionNumber=p.completed+1;interrupted.closureKind='interrupted';
    interrupted.logs=interrupted.logs.map(z=>({...z,date:now-1.75*3600000}));
    d.history.push(interrupted);
   }
   if(n===atStep&&mode==='unknown-set'&&d.history.length){
    const k=strideRouteProgramAt(p,p.completed,f.mins).plan.find(k=>!isTimed(k)&&strideCompound(k));
    const log=d.history.filter(x=>x.logs.some(z=>z.k===k)).at(-1)?.logs.find(z=>z.k===k&&z.setNumber);if(log)delete log.setNumber;
   }
   const before=snap(),i=p.completed,plan=strideRouteProgramAt(p,i,f.mins);
   const lead=plan.plan.find(k=>!isTimed(k)&&strideCompound(k)),dose=plan.details[lead];
   const probe=lead&&strideProgressionCue(p,lead,dose),q=probe?.includes('celle qui te limite');
   const raw=coachPrescription(f.mins,p,now),a=strideRouteOrdered(raw,strideRouteProgramKey(p,f.mins),strideRouteFull(raw));
   if(before!==snap()||identity(a)!==identity(plan))violations.push([f.id,n,'preview or launch mismatch']);
   const dangerous=n===atStep&&['hard','partial','gap','venue','restart','unconfirmed','unknown-set'].includes(mode);
   if(q&&(dangerous||cyclePhase(p).phase==='base'||cyclePhase(p).phase==='review'))violations.push([f.id,n,'unsafe precision cue',mode]);
   rows.push({n,i,lead,dose,plan:plan.plan,details:plan.details,valid:plan.valid,probe,precision:!!q,dangerous,at:now,phase:cyclePhase(p).phase});
   if(q)repHints.push({weeks,frequency,level,mode,n,i,lead,dose,prior:d.history.slice(-3).map(h=>[h.sessionNumber,h.logs.filter(z=>z.k===lead).map(z=>z.reps)]),probe});
   if(append(p,a,now,'none')){
    const actual=d.history.at(-1);actual.gym=d.gym;actual.originalGym=d.gym;
    for(const log of actual.logs){
     log.gym=d.gym;
     const prescribed=a.details[log.k],target=range(prescribed.reps);
     if(!target||isTimed(log.k)||!log.setNumber)continue;
     const idx=seen.get(log.k)||0,low=+target[1],high=+(target[2]||target[1]);
     const bottleneck=Math.min(high,low+1+Math.floor(idx/2));
     log.reps=log.setNumber===prescribed.sets?bottleneck:Math.min(high,bottleneck+(log.setNumber===1?3:2));
     log.loadKind='external';
    }
    for(const k of a.plan)seen.set(k,(seen.get(k)||0)+1);
   }
  }
  results.push({f:{...f,weeks,frequency,mode},rows,final:p.completed});
 }
 return {results,violations,repHints};
}
const digest=crypto.createHash('sha256').update(html).digest('hex');
if(product==='baseline')assert.equal(digest,expected);else if(product==='source-only')assert.equal(digest,'13e19577f875f485b16935aae3a646bfeb5420257bfed370dd9c57145256673e');
const report=vm.runInNewContext(stubs+mods+'\n'+core.split(startup)[0]+';('+run.toString()+')('+String(process.argv.includes("--quick"))+');',{structuredClone,console,forceQaFingerprint:s=>crypto.createHash('sha256').update(s).digest('hex')});
console.log(JSON.stringify({version:digest,product,count:report.results.length,...report}));

