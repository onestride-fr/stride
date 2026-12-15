'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),http=require('node:http'),{spawn}=require('node:child_process');
const root=path.resolve(process.argv[2]);
const mime={'.html':'text/html','.js':'application/javascript','.mjs':'application/javascript','.css':'text/css','.json':'application/json','.webmanifest':'application/manifest+json','.svg':'image/svg+xml','.webp':'image/webp','.png':'image/png'};
const srv=http.createServer((q,s)=>{let p=path.join(root,new URL(q.url,'http://127.0.0.1').pathname);if(p.endsWith('/'))p+='index.html';if(!p.startsWith(root+'/')||!fs.existsSync(p)||!fs.statSync(p).isFile()){s.writeHead(404).end();return} s.setHeader('content-type',mime[path.extname(p)]||'application/octet-stream');fs.createReadStream(p).pipe(s)});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 await new Promise(r=>srv.listen(0,'127.0.0.1',r));
 const testProfile=fs.mkdtempSync('/tmp/onestride-connected-isolated-');
 const child=spawn(path.resolve('local-browser/chrome-headless-shell-linux64/chrome-headless-shell'),['--no-sandbox','--disable-dev-shm-usage','--remote-debugging-port=9961','--user-data-dir='+testProfile,'about:blank'],{stdio:'ignore'});
 try{
 let tab;
 for(let i=0;i<60;i++){try{tab=(await(await fetch('http://127.0.0.1:9961/json/list')).json()).find(x=>x.type==='page');if(tab)break;}catch{}await sleep(100)}assert(tab);
 const ws=new WebSocket(tab.webSocketDebuggerUrl);require('node:events').setMaxListeners(0,ws);await new Promise(r=>ws.onopen=r);
 let idx=0;const ask=(method,params={})=>new Promise((resolve,reject)=>{const id=++idx;const f=e=>{const m=JSON.parse(e.data);if(m.id!==id)return;ws.removeEventListener('message',f);m.error?reject(m.error):resolve(m.result)};ws.addEventListener('message',f);ws.send(JSON.stringify({id,method,params}));});
 const ev=async expression=>{let e=await ask('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(e.exceptionDetails)throw new Error(JSON.stringify(e.exceptionDetails));return e.result.value};
 await ask('Page.enable');await ask('Runtime.enable');
 const failures=[];ws.onmessage=(e)=>{const m=JSON.parse(e.data);if(m.method==='Runtime.exceptionThrown')failures.push(m.params.exceptionDetails.exception?.description||m.params.exceptionDetails.text);};


 await ask('Fetch.enable',{patterns:[{urlPattern:'*',requestStage:'Request'}]});
 ws.addEventListener('message',async evt=>{
  const m=JSON.parse(evt.data);if(m.method!=='Fetch.requestPaused')return;
  const {requestId,request}=m.params,u=new URL(request.url);
  await ask(u.hostname==='127.0.0.1'?'Fetch.continueRequest':'Fetch.failRequest',u.hostname==='127.0.0.1'?{requestId}:{requestId,errorReason:'BlockedByClient'}).catch(()=>{});
 });
 await ask('Page.addScriptToEvaluateOnNewDocument',{source:"if('serviceWorker' in navigator)navigator.serviceWorker.register=()=>Promise.resolve();"});
 await ask('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});
 await ask('Page.navigate',{url:'http://127.0.0.1:'+srv.address().port});
 for(let i=0;i<80;i++){if(await ev("typeof strideRouteProgramAt==='function' "))break;await sleep(100)}
 const results=await ev(`(()=>{
  const t0=Date.UTC(2026,7,3,14),DAY=86400000,res=[];
  const keys=['press','row','leg','lat','ham','hip','bike','shoulder','rear','calf','pec','legext','curl','tri','pal','abduct','facepull','dbrow','dbpress','incline','belt','hack','lowrow','lateral','pullover'];
  const schedules={2:[0,3],3:[0,2,4],4:[0,1,3,5],5:[0,1,2,4,5]};
  const mode=['steady','fewer_reps','bad_feel','new_gym','interruption'];
  for(const level of ['regular','advanced'])for(const frequency of [2,3,4,5])
  for(const weeks of [4,8,12])for(const duration of [45,60,90])for(const route of mode)
  for(const declaration of ['new','familiar','unspecified']){
   const p={id:'cycle',name:'Cycle fictif',focus:'strength',secondary:[],frequency,weeks,completed:0,total:weeks*frequency,started:t0-DAY,sessions:[],changes:[]};
   d={name:'Profil fictif',history:[],programHistory:[],health:[],photos:[],settings:{},active:null,focus:p.focus,secondary:p.secondary,level,preferredFrequency:frequency,birthDate:'1988-01-01',gym:'Salle A',coachScreen:'none',lastDuration:duration,readiness:[],strideGymConfirmed:true,strideGoalsConfirmed:true,strideResistanceExperience:declaration,program:p};
   gyms={ 'Salle A':{present:keys,absent:[]},'Salle B':{present:keys,absent:[]}};profiles.items={fixture:{name:d.name,data:d}};profiles.current='fixture';
   const row={level,frequency,weeks,duration,route,declaration,steps:[],issues:[]};
   for(let i=0;i<weeks*frequency;i++){
    const week=Math.floor(i/frequency),dt=route==='interruption'&&week>=2?28:0,now=t0+(week*7+schedules[frequency][i%frequency]+dt)*DAY;
    Date.now=()=>now;p.completed=i;
    d.gym=route==='new_gym'&&week>=2?'Salle B':'Salle A';
    const before=JSON.stringify(d),spec=coachPrescription(duration,p,now);
    if(before!==JSON.stringify(d))row.issues.push('mutation');
    if(spec.valid&&(spec.plan.reduce((n,k)=>n+spec.details[k].minutes,0)>duration+.01||spec.plan.some(k=>!safeAvailable(k))))row.issues.push('budget ou disponibilité');
    const slots=spec.plan.filter(k=>!isTimed(k));
    const intro=slots.filter(k=>spec.details[k].techniqueIntro),handoff=slots.filter(k=>spec.details[k].techniqueHandoff);
    const step={i,valid:spec.valid,kind:spec.kind,station:d.gym,slots,sets:slots.map(k=>[k,spec.details[k].sets]),intro,handoff,reps:slots.map(k=>[k,spec.details[k].reps])};
    row.steps.push(step);
    for(const k of handoff){
     const x=spec.details[k];
     if(x.reps!=='6–8'||x.strideForceRole||x.strengthPhase)row.issues.push('transition incorrecte');
     const attempts=strideRecentAttemptDays(k,now);
     if(attempts.length!==2||attempts.some(a=>a.h.gym!==d.gym||a.interrupted||a.hard)||
        !attempts.at(-1)?.h.originalPrescription?.[k]?.techniqueIntro)row.issues.push('transition sans preuve');
    }
    if(!spec.valid||spec.supplemental)continue;
    const complete=(route!=='interruption'||week!==1||i%frequency>0);
    const hard=route==='bad_feel'&&i%3===0;
    const logs=slots.flatMap(k=>{
     const x=spec.details[k],parts=String(x.reps).match(/[0-9]+/g)?.map(Number)||[8,12],low=parts[0],high=parts.at(-1);
     return Array.from({length:Math.max(1,x.sets-(complete?0:1))},(_,j)=>({k,gym:d.gym,setNumber:j+1,kg:25,reps:route==='fewer_reps'&&week>=2?Math.max(1,low-1):high,date:now,feel:hard?'hard':'normal',status:complete?'complete':'partial'}));
    });
    if(logs.length){
      const h={gym:d.gym,programId:p.id,sessionKind:spec.kind,start:now-40*60000,end:now,originalPlan:[...spec.plan],originalPrescription:structuredClone(spec.details),logs,partial:!complete,feedback:{fatigue:'medium',difficulty:hard?'hard':'normal'}};
      d.history.push(h);if(complete)p.sessions.push(h);
    }
   }
   res.push(row);
  }
  return res;
 })()`);
 assert.equal(results.length,1080);assert.deepEqual(failures,[]);console.log(JSON.stringify(results));
 }finally{child.kill();srv.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
