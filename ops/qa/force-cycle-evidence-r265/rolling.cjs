'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),http=require('node:http');
const {chromium}=require('playwright');
const root=path.resolve(process.argv[2]);
const weeks=Number(process.argv[3]);
assert([8,12].includes(weeks));
const mime={'.html':'text/html','.js':'application/javascript','.mjs':'application/javascript','.css':'text/css','.json':'application/json','.webmanifest':'application/manifest+json','.svg':'image/svg+xml','.webp':'image/webp','.png':'image/png'};
const srv=http.createServer((q,s)=>{let p=path.join(root,new URL(q.url,'http://127.0.0.1').pathname);if(p.endsWith('/'))p+='index.html';if(!p.startsWith(root+'/')||!fs.existsSync(p)||!fs.statSync(p).isFile()){s.writeHead(404).end();return} s.setHeader('content-type',mime[path.extname(p)]||'application/octet-stream');fs.createReadStream(p).pipe(s)});
(async()=>{
 await new Promise(r=>srv.listen(0,'127.0.0.1',r));
 let browser;
 try{
 browser=await chromium.launch({executablePath:process.env.STRIDE_CHROMIUM||undefined,args:['--no-sandbox','--disable-dev-shm-usage','--no-proxy-server']});
 const ctx=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,serviceWorkers:'block',timezoneId:'Europe/Paris'});
 const origin='http://127.0.0.1:'+srv.address().port;
 await ctx.route('**/*',r=>new URL(r.request().url()).origin===origin?r.continue():r.abort());
 const tab=await ctx.newPage(),failures=[];
 tab.on('pageerror',err=>failures.push(err.message));
 await tab.goto(origin,{waitUntil:'domcontentloaded'});
 await tab.waitForFunction(()=>typeof strideRouteProgramAt==='function'&&typeof strideHomePreview==='function');
 const livePilot=await tab.evaluate("typeof forcePilot?.decideFromHistory==='function'&&typeof forcePilot?.forceRoleAdvice==='function'&&globalThis.__strideForcePilot===true");
 assert.equal(livePilot,true,'real Force module and default flag must be loaded');
 const run=()=>tab.evaluate(`(()=>{
  const real=Date,day=864e5;let clock=0;
  window.Date=class extends real{constructor(...a){super(...(a.length?a:[clock]));}static now(){return clock;}};
  const t0=Date.UTC(2026,7,3,14), rows=[];
  const all=Object.keys(E).filter(k=>!k.startsWith('strideVid_')&&!k.startsWith('strideWarm'));
  const target=['press','row','lat'];
  for(const weeks of [${weeks}]) for(const [focus,frequency,level,history] of [['strength',4,'advanced','progress'],['strength',4,'advanced','stalled'],['strength',4,'advanced','break'],['strength',4,'advanced','resumed'],['strength',4,'advanced','fatigue'],['strength',4,'regular','stalled'],['strength',4,'beginner','stalled'],['muscle',4,'advanced','stalled'],['strength',2,'advanced','stalled'],['strength',3,'advanced','stalled']]){
   const duration=focus==='strength'&&frequency===4&&level==='advanced'?30:90,id=[weeks,focus,frequency,level,history].join(':'),venue='Salle test A';
   const p={id,focus,secondary:[],frequency,weeks,completed:0,total:weeks*frequency,started:t0-day,sessions:[],changes:[],strideWeekdays:(frequency===4?[1,2,4,6]:frequency===3?[1,3,5]:[1,4]),coachSplit:''};
   d={name:'Profil fictif',history:[],programHistory:[],health:[],photos:[],settings:{},active:null,focus,secondary:[],level,preferredFrequency:frequency,birthDate:'1990-01-01',gym:venue,coachScreen:'none',lastDuration:duration,strideResistanceExperience:'experienced',readiness:[],externalSports:[],strideGymConfirmed:true,strideGoalsConfirmed:true,program:p};
   profiles.items={fixture:{name:d.name,data:d}};profiles.current='fixture';
   gyms[venue]={present:all,absent:[]};gyms['Salle test B']={present:all,absent:[]};
   const row={id,weeks,frequency,level,duration,history,focus,layout:weekKinds(p),steps:[],issues:[]};
   const roleCounts={};
   for(let i=0;i<weeks*frequency;i++){
    const w=Math.floor(i/frequency),pivot=Math.ceil(weeks*.45)+1,disrupt=w===pivot;
    const offset=(frequency===4?[0,1,3,5]:frequency===3?[0,2,4]:[0,3])[i%frequency];
    const now=t0+(w*7+offset+(history==='break'&&w>=pivot?18:0))*day;clock=now;
    d.gym=disrupt&&history==='venue'?'Salle test B':venue;
    const absent=disrupt&&history==='equipment'?target:[];
    gyms[venue]={present:all.filter(k=>!absent.includes(k)),absent};
    if(disrupt&&history==='health'&&i%frequency===0)d.coachScreen='medical';else d.coachScreen='none';
    const before=JSON.stringify(d),spec=coachPrescription(duration,p,now);
    const cue=Boolean(strideForceUpcomingCue(p,spec));
    if(before!==JSON.stringify(d))row.issues.push([i,'mutation']);
    const keys=spec.plan.filter(k=>!isTimed(k)), seconds=spec.plan.reduce((n,k)=>n+spec.details[k].minutes,0);
    if(spec.valid&&(seconds>duration+.001||spec.plan.some(k=>!safeAvailable(k))||!spec.plan.length))row.issues.push([i,'contrainte']);
    if(!spec.valid&&!spec.warnings?.length)row.issues.push([i,'sans explication']);
    const roles=keys.filter(k=>spec.details[k].strideForceRole).map(k=>[k,spec.details[k].strideForceRole,spec.details[k].reps]);
    if(roles.length>1||roles.some(([k,role,reps])=>!target.includes(k)||focus!=='strength'||spec.details[k].sets!==3||!['upperA','upperB'].includes(spec.kind)||reps!==(role==='force'?'5–7':'8–10')||disrupt&&['venue','equipment'].includes(history)||spec.supplemental||!spec.valid))row.issues.push([i,'role',roles]);
    const step={i,w,cue,journalBefore:d.history.length,dayAllowed:p.strideWeekdays.includes(new Date(now).getDay()),kind:spec.kind,ok:spec.valid,dose:keys.map(k=>[k,spec.details[k].sets,spec.details[k].rest,spec.details[k].reps]),minutes:seconds,roles};
    if(spec.valid&&!spec.supplemental){
     const partial=disrupt&&history==='partial'&&i%4===0, hard=disrupt&&history==='fatigue'&&i%4===0;
     const logs=keys.flatMap(k=>{const dose=spec.details[k],parts=String(dose.reps||'').match(/[0-9]+/g)?.map(Number)||[8,12],hi=parts.at(-1),lo=parts[0],feel=hard?'hard':'normal';
      const role=dose.strideForceRole,mark=k+'/'+role;
      if(role)roleCounts[mark]=(roleCounts[mark]||0)+1;
      const doseRep=role?Math.min(hi,lo+(history==='progress'||history==='break'?+(roleCounts[mark]>1):0)):hi;
      return Array.from({length:Math.max(1,dose.sets-(partial?1:0))},(_,j)=>({k,reps:doseRep,kg:30,feel,setNumber:j+1,gym:d.gym,date:now,status:partial?'partial':'complete'}));});
     const h={gym:d.gym,originalGym:d.gym,programId:p.id,sessionNumber:p.completed+1,sessionKind:spec.kind,start:now-40*60000,end:now,originalPlan:[...spec.plan],originalPrescription:structuredClone(spec.details),logs,partial,feedback:{fatigue:hard?'high':'normal',difficulty:hard?'hard':'normal'}};
     if(disrupt&&i%4===0&&history==='resumed'){h.originalGym='Salle test B';h.resumeEvents=[{fromGym:'Salle test B',toGym:venue}];}
     if(disrupt&&i%4===0&&history==='missing-ledger'){h.logs=[];h.partial=true;}
     d.history.push(h);if(!partial&&!h.partial){p.completed++;p.sessions.push(h);}
     if(disrupt&&history==='foreign'&&i%4===0)d.history.push({...h,oneOff:true,once:true,programId:'autre',start:now+3600000,end:now+7200000});
    }
    row.steps.push(step);
   }
   rows.push(row);
  }
  return rows;
 })()`);
 const rows=await run();
 assert.equal(rows.length,10);
 assert.deepEqual(failures,[]);
 assert(rows.every(r=>!r.issues.length),JSON.stringify(rows.flatMap(r=>r.issues).slice(0,8)));
 console.log(JSON.stringify(rows));
 }finally{await browser?.close();srv.close()}
})().catch(err=>{console.error(err);process.exitCode=1;});
