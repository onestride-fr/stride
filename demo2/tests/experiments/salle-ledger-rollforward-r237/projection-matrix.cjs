'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const [htmlPath,assetRoot,product='candidate']=process.argv.slice(2);
const expected='87300d44d52853863ae602f89bb4760333965ff3535f05f5bf07029ab40a003d';
const html=fs.readFileSync(htmlPath,'utf8'), core=[...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script\s*>/gi)].find(x=>x[2].length>100000)[2];
const PROJECTION=fs.readFileSync(path.join(__dirname,'roll-forward.cjs'),'utf8').replace('module.exports={rollForward};','');
const startup='strideInstallExerciseGallery();if';
assert(core.includes(startup));
const files=['stride-coach-force.js','stride-coach-consolidation.js','stride-coach-resistance-experience.js','stride-coach-gym-intro.js','stride-coach-safety.js','stride-coach-weekdays.js','stride-coach-aerobic.js','onestride-local-sharing.js','stride-gym-expansion.js'];
const mods=files.map(f=>fs.readFileSync(path.join(assetRoot,f),'utf8')).join('\n');
const stubs=String.raw`var window=globalThis,navigator={userAgent:''},location={href:'https://synthetic.invalid/demo2/',origin:'https://synthetic.invalid',pathname:'/demo2/',search:''},localStorage={getItem:()=>null,setItem:()=>{},removeItem:()=>{}},sessionStorage=localStorage;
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
 
 const inWorkspace=(state,at,fn)=>{const before=d, clock=now;try{d=state;now=at;return fn();}finally{d=before;now=clock;}};
 const doProject=(p,startDay,min,count,stepDay,knownInterrupt=false)=>rollForward({
  profile:d,
  slots:Array.from({length:count},(_,i)=>({at:startDay+stepDay(i),minutes:min})),
  read:(state,at,budget)=>inWorkspace(state,at,()=>strideRouteProgramAt(state.program,state.program.completed,budget)),
  simulate:(state,plan,at)=>inWorkspace(state,at,()=>{
   append(state.program,plan,at,knownInterrupt?'part':'none');return state.history.at(-1);
  })
 });

 const anyFailure=[];
 for(const days of quick?[[1,3,5]]:[[1,3,5],[1,2,5],[0,2,5]])
 for(const mins of MINUTES)
 for(const level of quick?['advanced']:['advanced','regular'])
 for(const secondary of quick?[[]]:[[],['upper'],['glutes']])
 for(const drift of DRIFTS){
  const f={id:results.length,days,mins,level,secondary,drift,excluded:drift==='missing'?restrictions.noRow:[]};
  const p=init(f),start=occurrences(days),rows=[],safety=[];
  for(let n=0;n<start.length;n++){
   const i=p.completed, perturb=n===16;
   now=t0+(start[n]+(perturb?(drift==='later'?1:drift==='compressed'?-1:0):0))*day;
   if(perturb&&drift==='compressed'&&d.history.at(-1)?.end>=now)now=d.history.at(-1).end+2*3600000;
   if(perturb&&drift==='pain')d.painExcluded=[...restrictions.noPress];
   if(perturb&&drift==='fatigue'&&d.history.length){d.history.at(-1).feedback={difficulty:'normal',fatigue:'high'};}
   const prior=snap(), preview=strideRouteProgramAt(p,i,mins), again=strideRouteProgramAt(p,i,mins), raw=coachPrescription(mins,p,now),
    launch=strideRouteOrdered(raw,strideRouteProgramKey(p,mins),strideRouteFull(raw));
   const rollAhead=[15,16].includes(n)&&preview.valid?Array.from({length:3},(_,j)=>{
    const x=strideRouteProgramAt(p,i+j+1,mins);return summarize(x,mins,now,secondary[0]==='glutes'?'lower':secondary[0]??null);
   }):[];
   const forecast=[0,9,15,16].includes(n)?doProject(p,now,mins,Math.min(4,start.length-n),j=>(start[n+j]-start[n])*day):null;
   const summary=summarize(preview,mins,now,secondary[0]==='glutes'?'lower':secondary[0]??null);
   const week=cyclePhase(p).week;
   if(prior!==snap())violations.push([f.id,n,'previewMutation']);
   if(identity(preview)!==identity(again))violations.push([f.id,n,'identicalContextNotRepeatable']);
   const parity=identity(preview)===identity(launch);
   const parityDiff=parity?null:{kind:launch.kind,keys:launch.plan,valid:launch.valid,changedDoses:preview.plan.filter(k=>JSON.stringify(preview.details[k])!==JSON.stringify(launch.details?.[k]))};
   // Optional protected alternatives are followed only by an explicit separate choice in the app.
   // The closed-loop fixture keeps this slot unadvanced; it does not invent a successful workout.
   if(!summary.allowed||!summary.unique)violations.push([f.id,n,'movementEligibility']);
   if(summary.minutes>mins+.001)violations.push([f.id,n,'budget']);
   if(perturb&&drift==='pain'&&summary.keys.some(k=>restrictions.noPress.includes(k)))violations.push([f.id,n,'restrictionIgnored']);
   rows.push({historyKey:forceQaFingerprint(JSON.stringify([prior,d,gyms[venue]])),at:new Date(now).toISOString(),n,i,week,parity,parityDiff,perturb,summary,allDoses:launch.details,rollAhead,forecast,
    held:!append(p,launch,now,drift)});
   if(perturb&&drift==='pain')d.painExcluded=[];
  }
  results.push({f,final:p.completed,rows});
 }
 return {results,violations};
}
const digest=crypto.createHash('sha256').update(html).digest('hex');
if(product==='baseline')assert.equal(digest,expected);else if(product==='source-only')assert.equal(digest,'13e19577f875f485b16935aae3a646bfeb5420257bfed370dd9c57145256673e');else throw Error('choose baseline or source-only');
const report=vm.runInNewContext(stubs+mods+'\n'+core.split(startup)[0]+'\n'+PROJECTION+';('+run.toString()+')('+String(process.argv.includes("--quick"))+');',{structuredClone,console,DRIFTS:['none','later','compressed','missing','pain','part','fatigue'],MINUTES:[30,45,60],forceQaFingerprint:s=>crypto.createHash('sha256').update(s).digest('hex')});
console.log(JSON.stringify({version:digest,product,count:report.results.length,...report}));

