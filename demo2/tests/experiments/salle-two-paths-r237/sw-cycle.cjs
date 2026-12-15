'use strict';
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict'),crypto=require('node:crypto'),os=require('node:os');
const {chromium}=require('playwright');
const [stock,stage]=process.argv.slice(2);
const digest=b=>crypto.createHash('sha256').update(b).digest('hex');
const html=dir=>digest(fs.readFileSync(path.join(dir,'index.html')));
let mode='old',offline=false;
const keys={old:'stride-demo-current-v1.0.184-r237-catalogue-5',new:'stride-demo-current-v1.0.184-r237-two-salle-local-catalogue-5'};
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript','.mjs':'text/javascript','.css':'text/css','.webmanifest':'application/manifest+json','.json':'application/json','.svg':'image/svg+xml','.png':'image/png','.webp':'image/webp'};
const misses=[];
const server=http.createServer((req,res)=>{
 if(offline){req.socket.destroy();return;}
 const u=new URL(req.url,'http://127.0.0.1'),file=u.pathname==='/'?'index.html':u.pathname.slice(1);
 if(file.split('/').includes('..')){res.writeHead(400).end();return;}
 let f=path.join(mode==='old'?stock:stage,file);
 if(!fs.existsSync(f)||!fs.statSync(f).isFile())f=path.join(stage,file);
 if(!fs.existsSync(f)||!fs.statSync(f).isFile()){misses.push(u.pathname);res.writeHead(404).end();return;}
 res.writeHead(200,{'Content-Type':types[path.extname(f)]||'application/octet-stream','Cache-Control':'no-store'});
 fs.createReadStream(f).pipe(res);
});
const root=fs.mkdtempSync(path.join(os.tmpdir(),'stride-twosalle-sw-'));
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const url='http://127.0.0.1:'+server.address().port;
 const c=await chromium.launchPersistentContext(root,{headless:true,executablePath:process.env.STRIDE_CHROMIUM,viewport:{width:390,height:844},args:['--no-sandbox','--disable-dev-shm-usage']});
 try{
  await c.route('**/*',r=>r.request().url().startsWith(url+'/')?r.continue():r.abort());
  const pg=c.pages()[0]||await c.newPage();
  const wait=fn=>pg.waitForFunction(fn,{},{timeout:12000});
  const app=()=>wait(()=>typeof coachPrescription==='function'&&typeof strideRouteProgramAt==='function'&&!!navigator.serviceWorker.controller);
  const report=[];
  async function verify(want){
   const k=keys[want],old=k==='stride-demo-current-v1.0.184-r237-catalogue-5'?'stride-demo-current-v1.0.184-r237-two-salle-local-catalogue-5':'stride-demo-current-v1.0.184-r237-catalogue-5';
   await pg.waitForFunction(([must,not])=>navigator.serviceWorker.controller&&caches.keys().then(a=>a.includes(must)&&!a.includes(not)),[k,old],{timeout:12000});
   const session=await c.newCDPSession(pg);
   const {frameTree}=await session.send('Page.getFrameTree');
   const {storageKey}=await session.send('Storage.getStorageKeyForFrame',{frameId:frameTree.frame.id});
   const {caches:storage}=await session.send('CacheStorage.requestCacheNames',{storageKey});
   const selected=storage.find(x=>x.cacheName===k);
   assert(selected,'worker cache missing '+JSON.stringify(storage)+' / '+storageKey+' JS '+JSON.stringify(await pg.evaluate(()=>caches.keys())));
   let list=[];for(let attempt=0;attempt<100;attempt++){({cacheDataEntries:list}=await session.send('CacheStorage.requestEntries',{cacheId:selected.cacheId,skipCount:0,pageSize:200}));if(list.some(x=>new URL(x.requestURL).pathname.endsWith('/index.html')))break;await new Promise(r=>setTimeout(r,90));}
   const cached=async(file)=>{
    const hit=list.find(x=>new URL(x.requestURL).pathname.endsWith('/'+file));
    assert(hit,'Missing '+file+' in '+k+'; '+list.map(x=>x.requestURL).slice(0,12));
    const {response}=await session.send('CacheStorage.requestCachedResponse',{cacheId:selected.cacheId,requestURL:hit.requestURL,requestHeaders:hit.requestHeaders});
    return Buffer.from(response.body,'base64');
   };
   const source=await cached('index.html'),imports={};
   for(const file of ['stride-coach-weekdays.js','stride-coach-force.js','stride-coach-safety.js','stride-coach-gym-intro.js'])imports[file]=digest(await cached(file));
   const check={cache:k,html:digest(source),imports,htmlMarker:source.toString().includes('function strideConfirmedUpperVolumeLimit'),
    appVariant:await pg.evaluate(()=>typeof strideConfirmedUpperVolumeLimit==='function'&&typeof strideQaFullBOptionalHam==='function')};
   await session.detach();
   assert.equal(check.html,html(want==='old'?stock:stage));
   const importsExpected=Object.fromEntries(Object.keys(check.imports).map(f=>[f,digest(fs.readFileSync(path.join(stage,f)))]));
   assert.deepEqual(check.imports,importsExpected);
   assert.equal(check.appVariant,want==='new');assert.equal(check.htmlMarker,want==='new');
   report.push(check);
  }
  await pg.goto(url);await pg.reload();await app();await verify('old');
  const first=await pg.evaluate(async()=>{
   const venue='Salle fictive aller-retour',t=Date.now();
   const profile={name:'Isolé SW',settings:{},health:[],photos:[],active:null,history:[],programHistory:[],readiness:[],gym:venue,
    coachScreen:'none',birthDate:'1988-03-10',level:'regular',focus:'balanced',secondary:[],preferredFrequency:3,strideGymConfirmed:true,strideGoalsConfirmed:true,strideResistanceExperience:'familiar',lastDuration:30};
   profile.program={id:'loopback-sw-fiction',name:'Fictif SW',focus:'balanced',secondary:[],gym:venue,frequency:3,weeks:4,total:12,completed:0,
     created:t-86400000,started:t-86400000,sessions:[],changes:[]};
   d=profile;profiles.items={test:{name:'Isolé SW',data:d}};profiles.current='test';
   gyms[venue]={present:['bike','press','row','lat','leg','hip','ham','pal','dead','eq_mat','eq_bench'],absent:[]};
   persistProfiles();show('home');document.querySelector('#duration').value='30';
   document.querySelector('button[onclick="start()"]').click();
   for(let i=0;i<100&&!d.active;i++)await new Promise(r=>setTimeout(r,20));
   if(!d.active)throw Error('No initial active');
   return {completed:d.program.completed,plan:d.active.plan};
  });
  assert.equal(first.completed,0);
  await pg.evaluate(()=>{
   const startCardio=document.getElementById('strideCardioAction');
   if(startCardio){startCardio.click();const x=d.active.cardioTimer;const delta=x.end-Date.now()+1000;x.start-=delta;x.end-=delta;strideUpdateCardioAction();document.getElementById('strideCardioAction').click();}
   if(d.active.rest)document.querySelector('button[onclick="strideFinishExerciseRest(d.active)"]').click();
   if(!document.querySelector('#strideWorkSetAction'))throw Error('No initial work-set button');
   const reps=document.querySelector('#reps'),kg=document.querySelector('#kg');
   if(reps){reps.value='10';reps.dispatchEvent(new Event('input',{bubbles:true}));}
   if(kg){kg.value='25';kg.dispatchEvent(new Event('input',{bubbles:true}));}
   document.querySelector('#strideWorkSetAction').click();
  });
  const snapshot=()=>pg.evaluate(()=>JSON.stringify([d.program,d.active,d.history]));
  const original=await snapshot();assert(JSON.parse(original)[1]?.logs.length>=2);
  for(const name of ['new','old']){
   mode=name;
   await pg.evaluate(async()=>{const r=await navigator.serviceWorker.getRegistration();await r.update();});
   const wanted=keys[name];await pg.waitForFunction(k=>caches.keys().then(a=>a.includes(k)),wanted,{timeout:12000});
   await pg.reload();await app();await verify(name);assert.equal(await snapshot(),original,'Active/history changed across worker transition');
  }
  offline=true;await c.setOffline(true);await pg.reload();await app();
  assert.equal(await snapshot(),original,'Cold offline reload changed active');
  const closed=await pg.evaluate(async()=>{
   show('home');if(!document.querySelector('#strideWorkSetAction')&&!document.getElementById('strideCardioAction')){await start();}
   for(let i=0;i<180&&d.active&&d.active.i<d.active.plan.length;i++){
    const a=d.active;
    if(a.rest){document.querySelector('button[onclick="strideFinishExerciseRest(d.active)"]').click();continue;}
    const cardio=document.getElementById('strideCardioAction');
    if(cardio){if(!a.cardioTimer)cardio.click();const x=a.cardioTimer;const delta=x.end-Date.now()+1000;x.start-=delta;x.end-=delta;strideUpdateCardioAction();document.getElementById('strideCardioAction').click();continue;}
    const reps=document.querySelector('#reps'),kg=document.querySelector('#kg');
    if(reps){reps.value='10';reps.dispatchEvent(new Event('input',{bubbles:true}));}
    if(kg){kg.value='25';kg.dispatchEvent(new Event('input',{bubbles:true}));}
    document.querySelector('#strideWorkSetAction').click();
   }
   document.querySelector('button[onclick="finish()"]').click();
   document.querySelector('#feedbackdialog button[onclick="commitFeedback()"]').click();
   return {active:d.active,completed:d.program.completed,history:d.history.length,logs:d.history[0]?.logs.length};
  });
  assert.equal(closed.active,null);assert.equal(closed.completed,1);assert.equal(closed.history,1);assert(closed.logs>=2);
  const done=await snapshot();await pg.reload();await app();assert.equal(await snapshot(),done,'Closed session changed on offline reload');
  console.log(JSON.stringify({workerReports:report,initial: first,closed,missing:[...new Set(misses)]},null,2));
 }finally{await c.close();}
})().catch(e=>{console.error(e);process.exitCode=1;}).finally(()=>{server.close();fs.rmSync(root,{recursive:true,force:true});});
