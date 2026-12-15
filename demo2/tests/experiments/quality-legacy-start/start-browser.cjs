'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),http=require('node:http'),{spawn}=require('node:child_process');
const root=path.resolve(process.argv[2]);
const mime={'.html':'text/html','.js':'application/javascript','.mjs':'application/javascript','.css':'text/css','.json':'application/json','.webmanifest':'application/manifest+json','.svg':'image/svg+xml','.webp':'image/webp','.png':'image/png'};
const srv=http.createServer((q,s)=>{let p=path.join(root,new URL(q.url,'http://127.0.0.1').pathname);if(p.endsWith('/'))p+='index.html';if(!p.startsWith(root+'/')||!fs.existsSync(p)||!fs.statSync(p).isFile()){s.writeHead(404).end();return} s.setHeader('content-type',mime[path.extname(p)]||'application/octet-stream');fs.createReadStream(p).pipe(s)});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 await new Promise(r=>srv.listen(0,'127.0.0.1',r));
 const testProfile=fs.mkdtempSync('/tmp/onestride-connected-isolated-');
 const child=spawn(path.resolve('local-browser/chrome-headless-shell-linux64/chrome-headless-shell'),['--no-sandbox','--disable-dev-shm-usage','--remote-debugging-port=9967','--user-data-dir='+testProfile,'about:blank'],{stdio:'ignore'});
 try{
 let tab;
 for(let i=0;i<60;i++){try{tab=(await(await fetch('http://127.0.0.1:9967/json/list')).json()).find(x=>x.type==='page');if(tab)break;}catch{}await sleep(100)}assert(tab);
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
 const {fixture,NOW}=require('./fixture-data.cjs'),rich=fixture(420).data;
 const baseline=process.env.EXPECT_LEGACY_START_FAILURE==='1';
 const result=await ev(`(async()=>{
  const rich=${JSON.stringify(rich)},now=${NOW},venue=rich.gym;
  const eq=(x,y)=>JSON.stringify(x)===JSON.stringify(y);
  const old=Date.now;Date.now=()=>now;
  const errors=[];const previous=window.onunhandledrejection;window.onunhandledrejection=(e)=>{errors.push(String(e.reason));e.preventDefault();};
  let alerts=[];window.alert=s=>alerts.push(s);window.confirm=()=>true;
  window.OneStrideAccount={queue(){}};
  const empty=n=>({name:n,data:{name:n,settings:{},active:null,history:[],programHistory:[],health:[],photos:[]}});
  const reset=()=>{
   document.querySelectorAll('dialog[open]').forEach(x=>x.remove());
   profiles={current:'target',items:{target:empty('Récepteur fictif'),witness:empty('Profil distinct')}};
   gyms[venue]={present:Object.keys(E).filter(k=>!k.startsWith('strideVid_')&&!k.startsWith('strideWarm')),absent:[]};d=profiles.items.target.data;persistProfiles();show('home');
  };
  const upload=async(data)=>{
   routeBackup();const input=document.querySelector('#restorefile');
   const file=new DataTransfer();file.items.add(new File([JSON.stringify({kind:strideStorageKey,data:{...data,photos:[],active:null}})],'prototype-isole.json',{type:'application/json'}));input.files=file.files;
   input.dispatchEvent(new Event('change'));
   for(let i=0;i<60&&input.value;i++)await new Promise(r=>setTimeout(r,20));
   document.getElementById('healthbackup')?.remove();
  };
  const outcomes=[];
  try{
   for(const kind of ['missing-completed','missing-partial','easy-control','hard-control','safety-control']){
    reset();const input=structuredClone(rich);
    const easy={difficulty:'easy',fatigue:'normal'};
    input.active=null;input.strideGymConfirmed=true;input.strideGoalsConfirmed=true;input.coachScreen=kind==='safety-control'?'medical':'none';
    input.program.sessions=[{sessionNumber:2,end:now-5*86400000,...(kind==='missing-completed'?{}:{feedback:easy})},
      {sessionNumber:3,end:now-3*86400000,feedback:kind==='hard-control'?{difficulty:'extreme',fatigue:'high'}:easy}];
    input.program.partialSessions=kind==='missing-partial'?[{start:now-2*86400000,end:now-86400000,validated:1}]:[];
    const priorMessage=errors.length;
    await upload(input);
    show('journey');
    const before=JSON.stringify(d.history),prog=JSON.stringify(d.program),witness=JSON.stringify(profiles.items.witness);
    const spec=strideRouteProgramAt(d.program,d.program.completed,60);
    show('home');document.querySelector('#duration').value='60';
    const button=document.querySelector('button[onclick="start()"]');
    if(!button)throw Error('Missing native start '+kind);
    button.click();
    for(let i=0;i<25&&!d.active&&errors.length===priorMessage&&!document.getElementById('launchadvice');i++)await new Promise(r=>setTimeout(r,20));
    if(JSON.stringify(d.history)!==before||JSON.stringify(d.program)!==prog||JSON.stringify(profiles.items.witness)!==witness)
     throw Error('Historical or other profile mutation '+kind);
    outcomes.push({kind,restored:d.history.length,launched:!!d.active,
     fallbackSets:d.active?.sets??null,
     matches:d.active?eq(d.active.plan,spec.plan)&&eq(d.active.prescription,spec.details):false,
     terminal:errors.slice(priorMessage),denied:kind==='safety-control'&&!d.active&&!!document.getElementById('launchadvice')});
   }
   return outcomes;
  }finally{Date.now=old;window.onunhandledrejection=previous}
 })()`);
 const [missing,partial,easy,hard,safe]=result;
 assert.equal(result.length,5);assert(result.every(o=>o.restored===420));
 if(baseline){
  assert(!missing.launched&&missing.terminal.some(e=>/difficulty/.test(e)),JSON.stringify(missing));
  assert(!partial.launched&&partial.terminal.some(e=>/fatigue/.test(e)),JSON.stringify(partial));
 }else{
  assert(missing.launched&&missing.matches&&missing.fallbackSets===2,JSON.stringify(missing));
  assert(partial.launched&&partial.matches&&partial.fallbackSets===3,JSON.stringify(partial));
 }
 assert(easy.launched&&easy.matches&&easy.fallbackSets===3,JSON.stringify(easy));
 assert(hard.launched&&hard.matches&&hard.fallbackSets===1,JSON.stringify(hard));
 assert(safe.denied,JSON.stringify(safe));assert.deepEqual(failures,[]);
 console.log(JSON.stringify(result,null,2));
 }finally{child.kill();srv.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
