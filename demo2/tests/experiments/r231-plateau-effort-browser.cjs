'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),http=require('node:http'),{spawn}=require('node:child_process');
const root=path.resolve(process.argv[2]),experiment=path.resolve(process.argv[3]),crypto=require('node:crypto');
const sourceHash=crypto.createHash('sha256').update(fs.readFileSync(path.join(root,'index.html'))).digest('hex');
const patched=process.argv[4]?fs.readFileSync(process.argv[4]):require('node:child_process').execFileSync(process.execPath,[experiment,path.join(root,'index.html'),'--emit-index'],{maxBuffer:3*1024*1024});
const candidateHash=crypto.createHash('sha256').update(patched).digest('hex');
const mime={'.html':'text/html','.js':'application/javascript','.mjs':'application/javascript','.css':'text/css','.json':'application/json','.webmanifest':'application/manifest+json','.svg':'image/svg+xml','.webp':'image/webp','.png':'image/png'};
const srv=http.createServer((q,s)=>{const u=new URL(q.url,'http://127.0.0.1'); if(u.pathname==='/'&&u.searchParams.get('candidate')==='1'){s.setHeader('content-type','text/html');s.end(patched);return;} let p=path.join(root,u.pathname);if(p.endsWith('/'))p+='index.html';if(!p.startsWith(root+'/')||!fs.existsSync(p)||!fs.statSync(p).isFile()){s.writeHead(404).end();return} s.setHeader('content-type',mime[path.extname(p)]||'application/octet-stream');fs.createReadStream(p).pipe(s)});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 await new Promise(r=>srv.listen(0,'127.0.0.1',r));
 const testProfile=fs.mkdtempSync('/tmp/onestride-connected-isolated-');
 const child=spawn(process.env.CHROME_BIN||path.resolve('local-browser/chrome-headless-shell-linux64/chrome-headless-shell'),['--no-sandbox','--disable-dev-shm-usage','--remote-debugging-port=9888','--user-data-dir='+testProfile,'about:blank'],{stdio:'ignore'});
 try{
 let tab;
 for(let i=0;i<60;i++){try{tab=(await(await fetch('http://127.0.0.1:9888/json/list')).json()).find(x=>x.type==='page');if(tab)break;}catch{}await sleep(100)}assert(tab);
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

 const results={};
 for(const label of ['baseline','candidate']){
  await ask('Page.navigate',{url:'http://127.0.0.1:'+srv.address().port+'/?candidate='+(label==='candidate'?1:0)});
  let ready=false;
  for(let i=0;i<80;i++){if(await ev("typeof strideRouteProgramAt==='function' && typeof strideHomePreview==='function'")){ready=true;break;}await sleep(100);}
  if(!ready)throw Error(JSON.stringify({ label,failures, browser: await ev('({url:location.href,title:document.title, text:document.body?.textContent?.slice(0,100), helper:typeof strideRouteProgramAt, home:typeof strideHomePreview})') }));
  results[label]=await ev("("+(function(){
   const now=Date.now(),day=86400000,gym='Salle fictive',examples=[];

   for (const {name,effort,shape,level='regular'} of [
    {name:'four normal sets',effort:['normal','normal','normal','normal']},
    {name:'two fresh easy workouts',effort:['normal','normal','easy','easy']},
    {name:'only one easy workout',effort:['normal','normal','normal','easy']},
    {name:'easy then hard',effort:['normal','normal','easy','hard']},
    {name:'reps fell despite easy',effort:['normal','normal','easy','easy'],shape:[0,0,1,0]},
    {name:'advanced two fresh easy',effort:['normal','normal','easy','easy'],level:'advanced'}
   ]){
    const p={id:'fixture-p',name:'Programme fictif',focus:'chest',secondary:[],total:24,weeks:8,frequency:3,completed:21,sessions:[],started:now-50*day,strideVolumeGoalChangedAt:0,changes:[]};
    d={name:'Profil fictif',history:[],programHistory:[],health:[],photos:[],settings:{},active:null,focus:'chest',secondary:[],level,preferredFrequency:3,birthDate:'1990-01-01',gym,coachScreen:'none',lastDuration:60,readiness:[],strideGymConfirmed:true,strideGoalsConfirmed:true,program:p};
    profiles.items={fixture:{name:d.name,data:d}};profiles.current='fixture';
    const planning=strideRouteProgramAt(p,p.completed,strideRouteTarget());
    const lead=planning.plan.find(k=>!isTimed(k)&&strideCompound(k)), dose=planning.details[lead];
    if(!lead||!dose)throw Error('Missing native planned anchor '+JSON.stringify(planning));
    const low=Number(String(dose.reps).match(/^\d+/)?.[0]);
    if(!low)throw Error('Missing native reps '+JSON.stringify(dose));
    d.history=[25,18,11,4].map((ago,i)=>({gym,programId:p.id,end: now-ago*day,feedback:{difficulty:'normal',fatigue:'normal'},originalPrescription:{[lead]:dose},
     logs:Array.from({length:dose.sets},(_,j)=>({k:lead,setNumber:j+1,kg:35,status:'complete',reps:low+1+(shape?.[i]||0),feel:effort[i]}))}));
    show('journey');
    const trigger=document.querySelector('button[onclick="strideUpcomingSession()"]');
    if(!trigger)throw Error('Missing Parcours preview button');
    const snapshot=JSON.stringify(d);
    trigger.click();
    const dialog=document.querySelector('#strideUpcomingSession');
    const cue=dialog?.querySelector('[data-stride-progression]')?.textContent||'';
    const livePlan=strideRouteProgramAt(p,p.completed,strideRouteTarget());
    examples.push({name,lead,cue,shown:!!dialog?.open,unchanged:snapshot===JSON.stringify(d), plan:livePlan.plan,
      dose:livePlan.details[lead]});
    dialog?.remove();
    strideUpcomingSession(p.completed+1);
    const future=document.querySelector('#strideUpcomingSession');
    if(!future?.open||future.querySelector('[data-stride-progression]'))throw Error('historical cue on future preview');
    future.remove();
    d.active={fixture:true,prescription:{[lead]:dose},coachRevision:'0.3.125'};
    const active=JSON.stringify(d);
    strideUpcomingSession(p.completed);
    if(document.querySelector('#strideUpcomingSession')||active!==JSON.stringify(d))throw Error('preview touched active session');
   }


   return examples;
  }).toString()+")()");
 }
 for(let i=0;i<results.baseline.length;i++){
  const a=results.baseline[i],b=results.candidate[i];
  assert(a.shown&&b.shown&&a.unchanged&&b.unchanged, a.name);
  assert.deepEqual(a.plan,b.plan,a.name);
  assert.deepEqual(a.dose,b.dose,a.name);
  if([1,5].includes(i)){
   assert.match(a.cue,/quatre derniers passages comparables sont stables/i,a.name);
   assert.match(b.cue,/deux derniers passages comparables étaient faciles/i,a.name);
   assert.match(b.cue,new RegExp((Number(b.dose.reps.match(/^\d+/)[0])+2)+' répétitions? avec la même charge','i'),a.name);
  }else assert.equal(a.cue,b.cue,a.name);
 }
 assert.deepEqual(failures,[]);
 console.log(JSON.stringify({sourceHash,candidateHash,mobile:'Chromium emulation 390×844, HTTP loopback only',comparisons:results.baseline.length,uiExamples:results,failures},null,2));
 }finally{child.kill();srv.close();fs.rmSync(testProfile,{recursive:true,force:true});}


})().catch(err=>{console.error(err);process.exitCode=1});
