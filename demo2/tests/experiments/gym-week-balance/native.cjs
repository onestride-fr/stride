'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),http=require('node:http'),{spawn}=require('node:child_process');
const root=path.resolve(process.argv[2]);
const mime={'.html':'text/html','.js':'application/javascript','.mjs':'application/javascript','.css':'text/css','.json':'application/json','.webmanifest':'application/manifest+json','.svg':'image/svg+xml','.webp':'image/webp','.png':'image/png'};
const srv=http.createServer((q,s)=>{let p=path.join(root,new URL(q.url,'http://127.0.0.1').pathname);if(p.endsWith('/'))p+='index.html';if(!p.startsWith(root+'/')||!fs.existsSync(p)||!fs.statSync(p).isFile()){s.writeHead(404).end();return} s.setHeader('content-type',mime[path.extname(p)]||'application/octet-stream');fs.createReadStream(p).pipe(s)});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 await new Promise(r=>srv.listen(0,'127.0.0.1',r));
 const testProfile=fs.mkdtempSync('/tmp/onestride-connected-isolated-');
 const child=spawn((process.env.STRIDE_CHROMIUM || 'chromium'),['--no-sandbox','--disable-dev-shm-usage','--remote-debugging-port=19164','--user-data-dir='+testProfile,'about:blank'],{stdio:'ignore'});
 try{
 let tab;
 for(let i=0;i<60;i++){try{tab=(await(await fetch('http://127.0.0.1:19164/json/list')).json()).find(x=>x.type==='page');if(tab)break;}catch{}await sleep(100)}assert(tab);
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
 for(let i=0;i<80;i++){if(await ev("typeof strideRouteProgramAt==='function' && typeof strideHomePreview==='function'"))break;await sleep(100)}
 const proofs=await ev(`(async()=> {
 const now=Date.now(),venue='Salle synthétique',profiles0=[];
 for(const test of [
  {focus:'glutes',level:'beginner',frequency:2,target:25,reference:'fullA',completed:1},
  {focus:'glutes',level:'regular',frequency:2,target:30,reference:'fullA',completed:1},
  {focus:'muscle',level:'regular',frequency:4,target:30,reference:'lowerA',completed:7},
  {focus:'muscle',level:'advanced',frequency:4,target:45,reference:'lowerA',completed:7}
 ]){
  const {focus,level,frequency,target,reference,completed}=test;
  const p={id:'cycle',name:'Cycle fictif',focus,secondary:['balanced'],frequency,weeks:8,completed,total:frequency*8,created:now-10*86400000,started:now-10*86400000,sessions:[],changes:[]};
  const from=now-2*86400000;
  d={name:'Profil fictif',history:[],programHistory:[],health:[],photos:[],settings:{},active:null,focus,secondary:p.secondary,level,preferredFrequency:frequency,birthDate:'1988-01-01',gym:venue,coachScreen:'none',lastDuration:target,readiness:[],strideGymConfirmed:true,strideGoalsConfirmed:true,strideResistanceExperience:'new',program:p};
  gyms[venue]={present:['press','row','leg','ham','hip','bike','lat','shoulder','calf','pec','legext','curl','tri','pal','rear','abduct','incline','kick'],absent:[]};p.sports='Padel';p.sportFrequency=1;
  const previewFirst=strideRouteProgramAt(p,0,target);
  const completedMoves=reference==='fullA'?['press','hip']:['ham','hip'];
  const original=reference==='fullA'?previewFirst.details:Object.fromEntries(completedMoves.map(k=>[k,{sets:2}]));
  d.history=[{programId:p.id,sessionNumber:reference==='fullA'?1:5+weekKinds(p).indexOf(reference),sessionKind:reference,start:from-900000,end:from,gym:venue,closureKind:'finished',
    feedback:{difficulty:'normal',fatigue:'medium'},originalPrescription:original,
    logs:completedMoves.flatMap(k=>Array.from({length:original[k]?.sets||0},(_,i)=>({k,setNumber:i+1,reps:9,status:'complete',gym:venue,feel:'normal',kg:45,date:from})))}];
  const tag=focus+'-'+level;profiles={current:tag,items:{[tag]:{name:d.name,data:d}}};
  persistProfiles(); const history=JSON.stringify(d.history),before=JSON.stringify(d);
  const pick=strideRouteProgramAt(p,p.completed,target);
  if(JSON.stringify(d)!==before)throw Error('preview mutation');
  if(!pick.warnings.some(w=>w.includes(focus==='glutes'?'hip thrust reste':'Deuxième séance jambes')))throw Error('Unchanged test fixture '+tag+': '+JSON.stringify(pick.warnings));
  show('journey');document.querySelector('button[onclick="strideUpcomingSession()"]').click();
  const dialog=document.getElementById('strideUpcomingSession');
  if(!dialog?.open)throw Error('Missing parcours dialog');
  dialog.querySelector('button[aria-label="Retour au parcours"]').click();
  show('home');document.querySelector('#duration').value=String(target);document.querySelector('button[onclick="start()"]').click();
  for(let i=0;i<90&&!d.active;i++)await new Promise(r=>setTimeout(r,25));
  if(!d.active||JSON.stringify(pick.plan)!==JSON.stringify(d.active.plan)||JSON.stringify(pick.details)!==JSON.stringify(d.active.prescription))throw Error('Preview and start differ: '+tag);
  if(JSON.stringify(d.history)!==history||d.program.completed!==completed)throw Error('History/counter changed');
  const current=JSON.stringify(d.active);show('home');show('workout');
  if(current!==JSON.stringify(d.active))throw Error('Active session changed');
  profiles0.push({tag,target,kind:pick.kind,plan:pick.plan,completed,historyIntact:true});
 }
 return profiles0;
 })()`);
 assert.equal(proofs.length,4);assert.deepEqual(failures,[]);console.log(JSON.stringify(proofs));
 }finally{child.kill();srv.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
