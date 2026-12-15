'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),http=require('node:http'),{spawn}=require('node:child_process');
const root=path.resolve(process.argv[2]);
const mime={'.html':'text/html','.js':'application/javascript','.mjs':'application/javascript','.css':'text/css','.json':'application/json','.webmanifest':'application/manifest+json','.svg':'image/svg+xml','.webp':'image/webp','.png':'image/png'};
const srv=http.createServer((q,s)=>{let p=path.join(root,new URL(q.url,'http://127.0.0.1').pathname);if(p.endsWith('/'))p+='index.html';if(!p.startsWith(root+'/')||!fs.existsSync(p)||!fs.statSync(p).isFile()){s.writeHead(404).end();return} s.setHeader('content-type',mime[path.extname(p)]||'application/octet-stream');fs.createReadStream(p).pipe(s)});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 await new Promise(r=>srv.listen(0,'127.0.0.1',r));
 const testProfile=fs.mkdtempSync('/tmp/onestride-connected-isolated-');
 const child=spawn(process.env.STRIDE_CHROMIUM||path.resolve('local-browser/chrome-headless-shell-linux64/chrome-headless-shell'),['--no-sandbox','--disable-dev-shm-usage','--remote-debugging-port=9849','--user-data-dir='+testProfile,'about:blank'],{stdio:'ignore'});
 try{
 let tab;
 for(let i=0;i<60;i++){try{tab=(await(await fetch('http://127.0.0.1:9849/json/list')).json()).find(x=>x.type==='page');if(tab)break;}catch{}await sleep(100)}assert(tab);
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
 let ready=false;
 for(let i=0;i<80;i++){if(await ev("typeof E==='object' && typeof strideMannequinEntry==='function' && typeof movementPatterns==='object'")){ready=true;break;}await sleep(100);}
 assert(ready,'OneStride shell booted');
 const report=await ev("("+(function(){
 const names=Object.fromEntries(Object.entries(E).map(([id,e])=>[id,e[0]]));
 const atlas=window.STRIDE_DEMO_EXERCISE_ATLAS||{};
 const extension=window.StrideGymExpansion?.entries||{};
 const keys=Object.keys(names);
 const sameContext=JSON.stringify(d);
 const groupOf=id=> typeof muscleFor==='function'?muscleFor(id):'';
 const normalized=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
 const named=(rx)=>keys.filter(k=>rx.test(normalized(names[k])));
 const reading=(id)=>({id,label:names[id]??extension[id]?.name??null,registered:Object.hasOwn(E,id),definedOnlyInExpansion:!Object.hasOwn(E,id)&&Object.hasOwn(extension,id),assetMappedByDemoAtlas:Object.hasOwn(atlas,id),mannequin:Boolean(strideMannequinEntry(id)),pattern:movementPatterns[id]??extension[id]?.pattern??null,equipment:equipmentDeps[id]??extension[id]?.requires??null});
 const IDs=['rdl','kbdead','deadlift','strideWallPush','trxpress','pushup','bench-incline-pushup','reverse-lunge','split-squat','smithsquat','strideSquat','kbgoblet','kick'];
 const patternFamilies={};
 const regions={};
 for(const k of keys){const family=movementPatterns[k]||'(sans famille)';(patternFamilies[family]||=[]).push(k);const group=String(groupOf(k)||'(sans region)');(regions[group]||=[]).push(k);}
 const measured={registeredCount:keys.length,namedMoves:{romanian:named(/roumain|romanian/),pushups:named(/pompe|push.?up/),classic:named(/^(pompes( classiques| au sol| standards)?|push.?up(s)?)$/),knees:named(/pompes.*(sur (les )?genoux|genoux au sol)|kneel.*push.?up/),benchIncline:named(/pompes.*(incline|banc|sur support)|incline.*push.?up/),donkey:named(/donkey|coup de pied.*ane/)},specified:IDs.map(reading),patternFamilies,regions,unchanged:sameContext===JSON.stringify(d)};
 return measured;
 }).toString()+")()");
 assert(report.unchanged,'Read-only scan changed profile');
 assert.deepEqual(failures,[],'Unexpected browser exceptions during boot');
 console.log(JSON.stringify(report,null,2));ws.close();
 }finally{child.kill();srv.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
