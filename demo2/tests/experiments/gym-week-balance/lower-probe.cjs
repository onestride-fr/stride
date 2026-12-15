'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),http=require('node:http'),{spawn}=require('node:child_process');
const root=path.resolve(process.argv[2]);
const mime={'.html':'text/html','.js':'application/javascript','.mjs':'application/javascript','.css':'text/css','.json':'application/json','.webmanifest':'application/manifest+json','.svg':'image/svg+xml','.webp':'image/webp','.png':'image/png'};
const srv=http.createServer((q,s)=>{let p=path.join(root,new URL(q.url,'http://127.0.0.1').pathname);if(p.endsWith('/'))p+='index.html';if(!p.startsWith(root+'/')||!fs.existsSync(p)||!fs.statSync(p).isFile()){s.writeHead(404).end();return} s.setHeader('content-type',mime[path.extname(p)]||'application/octet-stream');fs.createReadStream(p).pipe(s)});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 await new Promise(r=>srv.listen(0,'127.0.0.1',r));
 const testProfile=fs.mkdtempSync('/tmp/onestride-connected-isolated-');
 const child=spawn((process.env.STRIDE_CHROMIUM || 'chromium'),['--no-sandbox','--disable-dev-shm-usage','--remote-debugging-port=19162','--user-data-dir='+testProfile,'about:blank'],{stdio:'ignore'});
 try{
 let tab;
 for(let i=0;i<60;i++){try{tab=(await(await fetch('http://127.0.0.1:19162/json/list')).json()).find(x=>x.type==='page');if(tab)break;}catch{}await sleep(100)}assert(tab);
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
 const rows=await ev(`(()=>{const out=[],venue='Salle synthétique',now=Date.now();
 const keys=['press','row','leg','ham','hip','bike','lat','shoulder','calf','pec','legext','curl','tri','pal','rear','abduct','incline','kick'];
 for(const weeks of [4,8,12])for(const level of ['beginner','regular','advanced'])
 for(const target of [30,45,60,90])for(const station of [true,false])for(const mode of ['complete','pain']){
  const p={id:'cycle',name:'Cycle fictif',focus:'muscle',secondary:['balanced'],frequency:4,weeks,completed:0,total:weeks*4,created:now-10*86400000,started:now-10*86400000,sessions:[],changes:[]};
  const from=now-2*86400000;
  d={name:'Profil fictif',history:[],programHistory:[],health:[],photos:[],settings:{},active:null,focus:p.focus,secondary:p.secondary,level,preferredFrequency:4,birthDate:'1988-01-01',gym:venue,coachScreen:'none',lastDuration:target,readiness:[],strideGymConfirmed:true,strideGoalsConfirmed:true,program:p};
  gyms[venue]={present:station?keys:keys.filter(k=>k!=='ham'),absent:station?[]:['ham','lyingham','standingham']};
  const kinds=weekKinds(p), idx=kinds.indexOf('lowerB');
  if(idx<0){out.push({weeks,level,target,station,mode,kinds});continue;}
  p.completed=4+idx;
  const historyGroups=[['leg','hip'],['leg','legext'],['leg','calf'],['ham','hip']];
  for(const perf of historyGroups){
   d.history=[{programId:p.id,sessionNumber:5+kinds.indexOf('lowerA'),sessionKind:'lowerA',start:from-900000,end:from,gym:venue,closureKind:'finished',
    feedback:{difficulty:'normal',fatigue:'medium',...(mode==='pain'?{stopReason:'pain'}:{})},
    originalPrescription:Object.fromEntries(perf.map(k=>[k,{sets:2}])),
    logs:perf.flatMap(k=>[1,2].map(n=>({k,setNumber:n,reps:9,status:'complete',gym:venue,feel:mode==='pain'?'pain':'normal',kg:45,date:from})))}];
   const before=JSON.stringify(d),r=coachPrescription(target,p,now);
   out.push({weeks,level,target,station,mode,kinds,perf,changed:before!==JSON.stringify(d),plan:r.plan,details:r.details,warnings:r.warnings,valid:r.valid});
  }
 }
 return out;
 })()`); assert.deepEqual(failures,[]);console.log(JSON.stringify(rows));
 }finally{child.kill();srv.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
