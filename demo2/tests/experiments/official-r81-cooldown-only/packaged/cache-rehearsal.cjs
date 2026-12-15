'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),http=require('node:http'),{spawn}=require('node:child_process'),crypto=require('node:crypto'),net=require('node:net');


const [baseDir,candidateDir,pinsFile]=process.argv.slice(2);
const {R81,PRE}=require('./package.cjs'),pins=JSON.parse(fs.readFileSync(pinsFile));
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const h=(d,f)=>sha(fs.readFileSync(path.join(d,f)));
const old=path.resolve(baseDir),next=path.resolve(candidateDir);
const newHTML=pins.changed.find(x=>x.path==='index.html').rehearsal;
assert.equal(h(old,'index.html'),R81.files['index.html']);
assert.equal(h(next,'index.html'),newHTML);
let root=old,offline=false;
const mime={'.html':'text/html','.js':'application/javascript','.mjs':'application/javascript','.css':'text/css','.json':'application/json','.webmanifest':'application/manifest+json','.svg':'image/svg+xml','.webp':'image/webp','.png':'image/png'};
const srv=http.createServer((q,s)=>{if(offline){q.socket.destroy();return;}s.setHeader('Cache-Control','no-store');let p=path.join(root,new URL(q.url,'http://127.0.0.1').pathname);if(p.endsWith('/'))p+='index.html';if(!p.startsWith(root+'/')||!fs.existsSync(p)||!fs.statSync(p).isFile()){s.writeHead(404).end();return} s.setHeader('content-type',mime[path.extname(p)]||'application/octet-stream');fs.createReadStream(p).pipe(s)});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 const testProfile=fs.mkdtempSync(path.resolve(process.env.QA_TMP_ROOT||process.cwd(),'.rollback-gate-'));
 await new Promise(r=>srv.listen(0,'127.0.0.1',r));
 const port=await new Promise(r=>{const s=net.createServer();s.listen(0,'127.0.0.1',()=>{const p=s.address().port;s.close(()=>r(p));});});
 const child=spawn(process.env.CHROME_BIN||path.resolve('local-browser/chrome-headless-shell-linux64/chrome-headless-shell'),['--headless=new','--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE localhost, EXCLUDE 127.0.0.1','--no-sandbox','--disable-dev-shm-usage','--remote-debugging-port='+port,'--user-data-dir='+testProfile,'about:blank'],{stdio:'ignore'});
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
 const nav=async()=>{await ask('Page.navigate',{url:base});await wait("document.readyState==='complete' && typeof strideRouteProgramAt==='function' && typeof d==='object'")};
 await ask('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});
 function bothAssets(){return pins.art.map(x=>({path:x.sample,sha:x.sha}));}
 const mediaName='stride-officiel-illustrations-v7-1';
 const cacheSHA=(name,file)=>ev(`(async()=>{const c=await caches.open(${JSON.stringify(name)}),r=await c.match('./'+${JSON.stringify(file)});if(!r)return null;return [...new Uint8Array(await crypto.subtle.digest('SHA-256',await r.arrayBuffer()))].map(x=>x.toString(16).padStart(2,'0')).join('')})()`);
 const webSHA=file=>ev(`(async()=>{const r=await fetch('./'+${JSON.stringify(file)});if(!r.ok)throw Error('Fetch '+r.status);return [...new Uint8Array(await crypto.subtle.digest('SHA-256',await r.arrayBuffer()))].map(x=>x.toString(16).padStart(2,'0')).join('')})()`);
 const shell=async (current,obsolete,digest)=>{
  await wait(`navigator.serviceWorker && !!navigator.serviceWorker.controller`);
  await wait(`caches.keys().then(a=>a.includes(${JSON.stringify(current)})&&!${obsolete?'a.includes('+JSON.stringify(obsolete)+')':'false'})`);
  assert.equal(await cacheSHA(current,'index.html'),digest);
 };
 async function assets(){
  for(const sample of bothAssets()){
   assert.equal(await webSHA(sample.path),sample.sha);
   assert.equal(await cacheSHA(mediaName,sample.path),sample.sha);
  }
  assert(await ev("caches.keys().then(x=>x.includes('stride-officiel-illustrations-v7-1'))"));
 }
 function version(v){
  return ev("({meta:document.querySelector('meta[name=application-version]').content,version:window.strideCoachRevision??null})").then(x=>assert.equal(x.meta,v));
 }
 const stored=()=>ev("JSON.parse(localStorage.getItem(profileKey))");
 const dState=()=>ev("JSON.parse(JSON.stringify(d))");
 const fresh=async()=>{await nav();await version(R81.version);await shell(R81.shell,null,R81.files['index.html']);};
 await fresh(); // cold start without existing profile first
 await assets();
 const original=await ev(`(()=>{
  const t=Date.now(),venue='Maison',p={id:'cycle',name:'Cycle fictif',focus:'muscle',secondary:['balanced'],frequency:3,weeks:8,completed:2,total:24,started:t-30*86400000,sessions:[],changes:[]};
  const old={gym:venue,programId:'previous',start:t-86400000,end:t-86000000,logs:[{k:'strideSquat',setNumber:1,kg:0,reps:9,status:'complete',feel:'normal'}]};
  const plan=['strideWarm','strideSquat','strideCool'],one={k:'strideSquat',setNumber:1,reps:9,kg:0,feel:'normal',status:'complete',date:t-10000};
  const prescription={strideWarm:{minutes:3,sets:1},strideSquat:{sets:2,reps:'8–12'},strideCool:{sets:1,minutes:3}};
  const data={name:'Profil fictif isolé',program:p,history:[old],active:{programId:p.id,sessionNumber:3,sessionKind:'lowerA',start:t-600000,plan,originalPlan:[...plan],i:2,s:0,rest:0,mins:45,targetMinutes:45,plannedMinutes:15,gym:venue,logs:[one,{...one,setNumber:2}],skips:[],deferred:[],skipEvents:[],prescription,originalPrescription:structuredClone(prescription)},health:[],photos:[],settings:{strideSquat:{position:1}},focus:p.focus,secondary:['balanced'],level:'regular',preferredFrequency:3,birthDate:'1988-01-01',gym:venue,coachScreen:'none',strideGymConfirmed:true,strideGoalsConfirmed:true};
  profiles={current:'test',items:{test:{id:'test',name:data.name,data},other:{id:'other',data:{marker:'unchanged'},name:'Autre profil fictif'}}};
  d=data;persistProfiles();return JSON.stringify(profiles);
 })()`);
 const state=JSON.parse(original);
 root=next;await ev("navigator.serviceWorker.getRegistration().then(r=>r.update()).catch(()=>{})");
 await shell(PRE.shell,R81.shell,newHTML);
 await nav();await version(PRE.version);assert.deepEqual(await stored(),state,'Upgrade must not write profile state');
 offline=true;await nav();await version(PRE.version);assert.deepEqual(await stored(),state,'Offline reopen must not write profile state');
 await assets();
 await ev(`(()=>{
  show('train');
  const b=[...document.querySelectorAll('button')].find(x=>x.textContent.trim()==='Passer cette phase');
  if(!b)throw Error('Missing native offline action');
  b.click();b.click();
  const end=document.querySelector('[onclick="finish()"]');
  end.click();
  const saveButton=document.querySelector('#feedbackdialog [onclick="commitFeedback()"]');
  saveButton.click();saveButton.click();
 })()`);
 const completed=await stored();
 assert.equal(completed.items.test.data.program.completed,3);
 assert.equal(completed.items.test.data.active,null);
 assert.equal(completed.items.test.data.history.length,2);
 assert.deepEqual(completed.items.test.data.history[0],state.items.test.data.history[0]);
 assert.deepEqual(completed.items.other,state.items.other);
 const h=completed.items.test.data.history[1];
 assert(h.skipEvents.some(x=>x.k==='strideCool'&&x.reason==='optional_phase'),'Optional stat absent in offline save');
 offline=false;root=old;
 await nav();await version(R81.version);
 const refreshed=await ev("navigator.serviceWorker.getRegistration().then(r=>r.update()).then(()=>null,e=>String(e))");
 assert.equal(refreshed,null,'Real service-worker rollback update did not succeed');
 await shell(R81.shell,PRE.shell,R81.files['index.html']);
 await nav();await version(R81.version);
 assert.deepEqual(await stored(),completed,'Rollback must keep optional history marker and program progress exactly');
 offline=true;await nav();await version(R81.version);await assets();
 assert.deepEqual(await stored(),completed);
 assert.deepEqual(failures,[]);
 console.log(JSON.stringify({reference:r81(),candidate:PRE,publicR81HTML:R81.files['index.html'],candidateHTML:newHTML,mediaCache:mediaName,mediaAssets:bothAssets(),checks:['first install exact r81 shell','upgrade exact cached package HTML and shell eviction','fictional active workout unchanged on upgrade and offline reopen','two true approved artwork samples load offline in candidate','offline native cooldown skip and close persisted once','rollback exact r81 cached bytes with media entries retained','previous Journal/current progress/other profiles retained on rollback offline']},null,2));
 function r81(){return {version:R81.version,revision:R81.revision,shell:R81.shell};}
 }finally{child.kill();srv.close();fs.rmSync(testProfile,{recursive:true,force:true})}
})().catch(err=>{console.error(err);process.exitCode=1});
