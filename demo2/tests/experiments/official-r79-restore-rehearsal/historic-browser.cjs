'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),http=require('node:http'),{spawn}=require('node:child_process'),net=require('node:net');
const source=path.resolve(process.argv[2]);
const file=fs.statSync(source).isDirectory()?path.join(source,'index.html'):source;
const root=path.dirname(file),offline=false;
const crypto=require('node:crypto'),html=fs.readFileSync(file,'utf8');
const digest=crypto.createHash('sha256').update(html).digest('hex');
if(!process.env.EXACT_RAW)assert.equal(digest,'b4a6427a48ab41a40e5a48864461c7470f4da6431c06eeea42caaf3adb623236');
if(process.env.EXACT_RAW)assert.equal(digest,process.env.EXACT_RAW);
const start=html.indexOf("function strideBackupData(x){");
const end=html.indexOf("async function strideRestoreAll",start);
const before=html.slice(start,end);
const after=before.replace(" return x",` const object=o=>!!o&&typeof o==='object'&&!Array.isArray(o);
 const key=k=>typeof k==='string'&&k.length>0;
 const keys=a=>Array.isArray(a)&&a.every(key);
 const records=a=>Array.isArray(a)&&a.every(row=>object(row)&&key(row.k));
 const entry=o=>object(o)&&records(o.logs)&&
   ['plan','originalPlan','skips','deferred'].every(field=>o[field]==null||keys(o[field]))&&
   (o.skipEvents==null||records(o.skipEvents));
 if(!x.history.every(entry)||x.active!=null&&(!entry(x.active)||!keys(x.active.plan)||!x.active.plan.length||
    !Number.isInteger(x.active.i)||x.active.i<0||x.active.i>x.active.plan.length||
    !Number.isInteger(x.active.s)||x.active.s<0))throw Error('Journal ou séance en cours incompatibles');
 return x`);
assert.notEqual(before,after);
assert.equal((before.match(/return x/g)||[]).length,1);
const testHtml=(process.env.BASELINE==='1'||process.env.APPLIED==='1')?html:html.slice(0,start)+after+html.slice(end);
if(process.argv.includes('--emit-index')){process.stdout.write(testHtml);process.exit(0)}
let servedRoot=root,servedHtml=testHtml;const oldRoot=path.resolve(process.argv[3]),oldHtml=fs.readFileSync(path.join(oldRoot,'index.html'),'utf8');
const mime={'.html':'text/html','.js':'application/javascript','.mjs':'application/javascript','.css':'text/css','.json':'application/json','.webmanifest':'application/manifest+json','.svg':'image/svg+xml','.webp':'image/webp','.png':'image/png'};
const srv=http.createServer((q,s)=>{if(offline){q.socket.destroy();return;}s.setHeader('Cache-Control','no-store');let p=path.join(servedRoot,new URL(q.url,'http://127.0.0.1').pathname);if(p.endsWith('/'))p+='index.html';if(!p.startsWith(servedRoot+'/')||!fs.existsSync(p)||!fs.statSync(p).isFile()){s.writeHead(404).end();return} s.setHeader('content-type',mime[path.extname(p)]||'application/octet-stream');if(p===path.join(servedRoot,'index.html'))return s.end(servedHtml);fs.createReadStream(p).pipe(s)});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 const testProfile=fs.mkdtempSync(path.resolve('.quality-r231-fixture-'));
 await new Promise(r=>srv.listen(0,'127.0.0.1',r));
 const port=await new Promise(r=>{const s=net.createServer();s.listen(0,'127.0.0.1',()=>{const p=s.address().port;s.close(()=>r(p));});});
 const child=spawn(process.env.CHROME_BIN||path.resolve('local-browser/chrome-headless-shell-linux64/chrome-headless-shell'),['--no-sandbox','--disable-dev-shm-usage','--remote-debugging-port='+port,'--user-data-dir='+testProfile,'about:blank'],{stdio:'ignore'});
 try{
 let tab;
 for(let i=0;i<60;i++){try{tab=(await(await fetch('http://127.0.0.1:'+port+'/json/list')).json()).find(x=>x.type==='page');if(tab)break;}catch{}await sleep(100)}assert(tab);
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
 const base='http://127.0.0.1:'+srv.address().port+'/';
 const wait=async q=>{for(let i=0;i<180;i++){if(await ev(q))return;await sleep(100)}throw Error('Délai : '+q);};
 const nav=async()=>{await ask('Page.navigate',{url:base});await wait("document.readyState==='complete' && typeof restore==='function' && typeof d==='object'")};
 await ask('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});
 servedRoot=oldRoot;servedHtml=oldHtml;await nav();


 const exported=await ev(`(async()=>{
  const data={name:'Natif historique fictif',history:[],health:[],photos:[],active:null,settings:{},lastDuration:15,focus:'muscle',level:'regular',birthDate:'1988-01-01',gym:'Maison',coachScreen:'none',strideGymConfirmed:true,strideGoalsConfirmed:true,
   program:{id:'old-native',name:'Cycle fictif',focus:'muscle',secondary:['balanced'],frequency:2,weeks:8,completed:0,total:16,started:Date.now()-86400000,sessions:[],changes:[]}};
  profiles={current:'test',items:{test:{id:'test',name:data.name,data}}};d=data;persistProfiles();show('home');
  await start(true);
  if(!d.active?.plan?.length)throw Error('Legacy native launch had no active session; page='+page);
  let blob;const url=URL.createObjectURL,click=HTMLAnchorElement.prototype.click;URL.createObjectURL=b=>(blob=b,url(b));HTMLAnchorElement.prototype.click=function(){};
  try{backup();return JSON.parse(await blob.text());}finally{URL.createObjectURL=url;HTMLAnchorElement.prototype.click=click;}
 })()`);
 assert(exported.data.active.plan.length>0&&exported.data.active.i===0&&exported.data.active.s===0);
 servedRoot=root;servedHtml=testHtml;await nav();
 const fromRestore=await ev(`(async(payload)=>{
  const receiver={name:'Destination fictive',history:[],health:[],photos:[],settings:{},active:null,gym:'Maison'};
  profiles={current:'target',items:{target:{id:'target',name:receiver.name,data:receiver}}};d=receiver;persistProfiles();show('history');
  const alerts=[];window.alert=s=>alerts.push(s);window.confirm=()=>true;
  await restore({files:[new File([JSON.stringify(payload)],'native-old.json')],value:'native-old.json'});return {active:d.active,alerts};
 })(${JSON.stringify(exported)})`);
 assert.deepEqual(fromRestore.alerts,[]);
 assert.deepEqual(fromRestore.active,exported.data.active);
 console.log(JSON.stringify({exactCandidateBase:digest,oldVersion:fs.readFileSync(path.join(oldRoot,'VERSION'),'utf8').trim(),oldBuild:fs.existsSync(path.join(oldRoot,'BUILD_REVISION'))?fs.readFileSync(path.join(oldRoot,'BUILD_REVISION'),'utf8').trim():null,nativeOldBackup:true,activeFields:Object.keys(exported.data.active),activePlan:exported.data.active.plan,identicalRestore:true,externalRequests:'blocked'},null,2));
 }finally{child.kill();srv.close();fs.rmSync(testProfile,{recursive:true,force:true})}
})().catch(err=>{console.error(err);process.exitCode=1;});

