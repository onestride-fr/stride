'use strict';
// Run with Node 22+ and CHROME_BIN pointing to a local Chrome/Chromium executable.
// Only loopback and an empty disposable Chromium profile are used.
const fs=require('node:fs'),path=require('node:path'),os=require('node:os'),http=require('node:http'),assert=require('node:assert/strict');
const {spawn}=require('node:child_process');
const root=path.resolve(process.argv[2]||path.join(__dirname,'..'));
if(!process.env.CHROME_BIN)throw Error('Set CHROME_BIN to a locally installed Chromium executable.');
const mime={'.html':'text/html','.js':'application/javascript','.css':'text/css','.json':'application/json','.webmanifest':'application/manifest+json','.svg':'image/svg+xml','.webp':'image/webp','.png':'image/png'};
let artHits=0,artOriginDisabled=false,simulatedOriginOffline=false,servingRoot=root;
const server=http.createServer((req,res)=>{
 if(simulatedOriginOffline){req.socket.destroy();return;}
 let file=path.resolve(servingRoot,'.'+new URL(req.url,'http://127.0.0.1').pathname);
 if(file===servingRoot)file=path.join(servingRoot,'index.html');
 if(file.endsWith('.webp')||file.endsWith('/index.html'))res.setHeader('Cache-Control','no-store');
 if(file.endsWith('/viren-v1/emerald-leg-r2.webp')){artHits++;if(artOriginDisabled){res.writeHead(503).end('offline-fixture');return;}}
 if(!file.startsWith(servingRoot+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile()){res.writeHead(404).end();return;}
 res.setHeader('content-type',mime[path.extname(file)]||'application/octet-stream');fs.createReadStream(file).pipe(res);
});
const sleep=n=>new Promise(r=>setTimeout(r,n));
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 let chrome,ws;
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'onestride-rest-fixture-'));
 try{
  chrome=spawn(process.env.CHROME_BIN,['--headless','--no-sandbox','--disable-dev-shm-usage','--disable-gpu','--no-first-run','--no-default-browser-check','--remote-debugging-port=0','--user-data-dir='+dir,'about:blank'],{stdio:['ignore','ignore','pipe']});
  let port, spawnFailure, browserError='';
  chrome.on('error',error=>{spawnFailure=error.message;});
  chrome.stderr.on('data',data=>{browserError=(browserError+String(data)).slice(-3000);});
  for(let i=0;i<300&&!port&&!spawnFailure&&chrome.exitCode===null;i++){try{port=Number(fs.readFileSync(path.join(dir,'DevToolsActivePort'),'utf8').split('\n')[0]);}catch{}if(!port)await sleep(100);}
  assert(port,'Chrome did not start or expose its isolated debugger; exit '+chrome.exitCode+' '+(spawnFailure||'')+'\n'+browserError);
  const tab=(await(await fetch('http://127.0.0.1:'+port+'/json/list')).json()).find(x=>x.type==='page');
  ws=new WebSocket(tab.webSocketDebuggerUrl);
  await new Promise((ok,no)=>{ws.addEventListener('open',ok,{once:true});ws.addEventListener('error',no,{once:true});});
  let id=0;
  const pending=new Map(),failures=[];
  ws.addEventListener('message',e=>{
   const m=JSON.parse(e.data);
   if(m.id&&pending.has(m.id)){const [ok,no]=pending.get(m.id);pending.delete(m.id);m.error?no(Error(JSON.stringify(m.error))):ok(m.result);}
   if(m.method==='Runtime.exceptionThrown')failures.push(m.params.exceptionDetails.exception?.description||m.params.exceptionDetails.text);
  });
  const ask=(method,params={})=>new Promise((ok,no)=>{const ticket=++id;pending.set(ticket,[ok,no]);ws.send(JSON.stringify({id:ticket,method,params}));});
  const ev=async expression=>{const out=await ask('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(out.exceptionDetails)throw Error(out.exceptionDetails.exception?.description||out.exceptionDetails.text);return out.result.value;};
  await ask('Page.enable');await ask('Runtime.enable');await ask('Network.enable');
  await ask('Network.setBlockedURLs',{urls:['https://*','http://github*','http://localhost*']});
  await ask('Page.addScriptToEvaluateOnNewDocument',{source:"navigator.serviceWorker?.register&&(window.qaNativeRegister=navigator.serviceWorker.register.bind(navigator.serviceWorker),navigator.serviceWorker.register=()=>Promise.resolve());window.alert=(message)=>{throw Error('Unexpected alert: '+message)};"});
  await ask('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});
  await ask('Page.navigate',{url:'http://127.0.0.1:'+server.address().port});
  let ready=false;
  for(let i=0;i<80;i++){if(await ev("typeof strideOpenRestInsert==='function' && typeof strideWorkoutProgress==='function'")){ready=true;break;}await sleep(100);}
  assert(ready,'candidate did not initialize');
  const install=function(){
   window.qa=(name,setup)=>{
    const start=Date.now()-120000,gym=setup.home?'Maison':'Salle fictive',keys=setup.keys||['press','row','leg','tri'];
    const p={id:'fixture-program',name:'Programme fictif',focus:'balanced',secondary:[],total:24,weeks:8,frequency:3,completed:0,sessions:[],started:start-86400000,changes:[]};
    const doses=Object.fromEntries(keys.map(k=>[k,{sets:2,reps:'8–12',rest:90,minutes:6}]));
    const i=setup.i??0,completed=setup.completed??1,s=setup.s??(i===0?completed:0);
    const a={coachRevision:strideCoachRevision,gym,programId:p.id,sessionNumber:1,sessionKind:'fullA',sessionName:name,
     plan:[...keys],originalPlan:[...keys],prescription:doses,originalPrescription:structuredClone(doses),videoMeta:{},i,s,sets:2,rest:Date.now()+65000,
     start,plannedMinutes:45,logs:Array.from({length:completed},(_,n)=>({k:keys[0],setNumber:n+1,status:'complete',reps:9,kg:15,feel:'normal',date:start+n})),
     skips:['lat'],skipEvents:[{k:'lat',reason:'abandon',date:start}],pendingSets:{}};
    d={...d,name:'Profil fictif',active:a,history:[],programHistory:[],health:[],photos:[],settings:{},focus:'balanced',secondary:[],level:'regular',
      preferredFrequency:3,strideHomeGear:{items:[],custom:[],details:{}},birthDate:'1990-01-01',gym,coachScreen:'none',lastDuration:45,readiness:[],strideGymConfirmed:true,strideGoalsConfirmed:true,
      program:p};
    profiles={current:'fixture',items:{fixture:{name:d.name,data:d}}};
    gyms[gym]={present:[...keys,'hip','kick','lat'],absent:[]};
    show('train');
   };
   window.qaSnapshot=()=>({plan:[...d.active.plan],rest:d.active.rest,work:d.active.i,s:d.active.s,logs:d.active.logs.length,
     done:d.program.completed,history:d.history.length});
   window.qaButton=(root,name)=>[...document.querySelectorAll(root+' button')].find(x=>x.textContent.trim()===name);
  };
  await ev('('+install.toString()+')()');
 for(const [w,h] of [[320,568],[390,844],[844,390],[640,360]]){
 await ask('Emulation.setDeviceMetricsOverride',{width:w,height:h,deviceScaleFactor:1,mobile:true});
 const m=await ev('('+function(){
 qa('Bandeau stable',{i:1,s:0,completed:2});
 const snap=()=>({y:[...document.querySelectorAll('.stride-rest-action-tiles>button,#clock,.stride-rest-core>.stride-rest-next,.stride-pause-actions>button,.stride-rest-view>button,.stride-rest-stop>button')].map(x=>Math.round(x.getBoundingClientRect().top*100)/100),overflow:app.scrollHeight-app.clientHeight,visible:!!document.querySelector('.stride-rest-upcoming'),focus:!!document.querySelector('.stride-rest-upcoming-slot button'),seriesProbe:(()=>{const e=document.querySelector('.stride-rest-core .stride-rest-series');if(!e)return null;const card=e.closest('.stride-rest-next');return [card,e.parentElement,e,card.querySelector('button')].filter(Boolean).map(x=>{const s=getComputedStyle(x),b=x.getBoundingClientRect();return {text:x.textContent,rect:[b.x,b.y,b.width,b.height,b.bottom],display:s.display,padding:s.padding,position:s.position,align:s.alignItems,font:s.fontSize,line:s.lineHeight,overflow:s.overflow};});})(),seriesFits:(()=>{const el=document.querySelector('.stride-rest-core .stride-rest-series');return !el||el.getBoundingClientRect().bottom<=el.closest('.stride-rest-next').getBoundingClientRect().bottom+1;})()});
 const absent=snap();document.querySelector('.stride-rest-extra-set').click();const added=snap();document.querySelector('.stride-rest-extra-set').click();return {absent,added,removed:snap()};
 }.toString()+')()');
 console.log(JSON.stringify({w,h,m}));assert(!m.absent.visible&&m.added.visible&&!m.removed.visible);for(const o of Object.values(m))assert(o.seriesFits&&(o.visible||!o.focus)&&o.overflow<=1&&o.y.every((y,i)=>Math.abs(y-m.absent.y[i])<=1),JSON.stringify({w,h,m}));
 }
  await ev("qa('Machine libérée',{i:1,s:0,completed:2});d.active.pendingSets={leg:0};d.active.occupiedAttemptAt={leg:Date.now()-1000};render()");
  const busy=await ev("(()=>{const take=()=>({shown:!!document.querySelector('.stride-busy-return'),buttons:['.stride-pause-actions>button','.stride-rest-view>button','.stride-rest-stop>button'].map(x=>document.querySelector(x).getBoundingClientRect().top)});const a=take();document.querySelector('.stride-rest-extra-set').click();return {before:a,after:take()};})()");
  console.log(JSON.stringify({busy}));assert(busy.before.shown&&!busy.after.shown);
  if(process.env.QA_PREVIOUS_ROOT){
   const url='http://127.0.0.1:'+server.address().port+'/';
   servingRoot=path.resolve(process.env.QA_PREVIOUS_ROOT);
   await ask('Page.navigate',{url:url+'?stock=1'});
   const wait=async (expr)=>{for(let i=0;i<100;i++){if(await ev(expr))return;await sleep(100);}throw Error(expr);};
   await wait("document.querySelector('meta[name=application-version]')?.content==='1.0.194'");
   await ev('qaNativeRegister("./sw.js")');
   await wait("(async()=>!!navigator.serviceWorker.controller&&(await caches.keys()).some(k=>k.includes('r247')))()");
   servingRoot=root;
   await ev("(async()=>{const reg=await navigator.serviceWorker.getRegistration();await reg.update()})()");
   await wait("(async()=>{const x=await caches.keys();return x.some(k=>k.includes('r248'))&&!x.some(k=>k.includes('r247'))})()");
   await ask('Page.reload',{ignoreCache:false});
   await wait("document.querySelector('meta[name=application-version]')?.content==='1.0.195'");
   const sha=require('node:crypto').createHash('sha256').update(fs.readFileSync(path.join(root,'stride-session-ui.css'))).digest('hex');
   const got=await ev("(async()=>{const href=document.querySelector('link[href*=stride-session-ui]').href;const bytes=await (await caches.match(href)).arrayBuffer();return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),x=>x.toString(16).padStart(2,'0')).join('')})()");
   assert.equal(got,sha);
   const jsSha=require('node:crypto').createHash('sha256').update(fs.readFileSync(path.join(root,'stride-session-ui.js'))).digest('hex');
   const cachedJs=await ev("(async()=>{const src=document.querySelector('script[src*=stride-session-ui]').src;const bytes=await (await caches.match(src)).arrayBuffer();return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),x=>x.toString(16).padStart(2,'0')).join('')})()");
   assert.equal(cachedJs,jsSha);console.log(JSON.stringify({upgrade:'r247→r248',css:got}));
  }
 }finally{
  if(ws?.readyState===WebSocket.OPEN)ws.send(JSON.stringify({id:-1,method:'Browser.close'}));
  if(chrome&&chrome.exitCode===null&&chrome.signalCode===null){
   const exited=new Promise(resolve=>chrome.once('exit',resolve));
   await Promise.race([exited,sleep(750)]);
   if(chrome.exitCode===null&&chrome.signalCode===null){chrome.kill();await Promise.race([exited,sleep(2000)]);}
   if(chrome.exitCode===null&&chrome.signalCode===null){chrome.kill('SIGKILL');await Promise.race([exited,sleep(1000)]);}
  }
  ws?.close();server.close();server.closeAllConnections?.();
  try{fs.rmSync(dir,{recursive:true,force:true,maxRetries:10,retryDelay:100});}
  catch(error){if(!['EBUSY','ENOTEMPTY'].includes(error?.code))throw error;console.warn('Disposable Chrome profile cleanup deferred to the isolated runner:',error.code);}
 }
})().catch(err=>{console.error(err);process.exitCode=1;});
