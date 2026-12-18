const {readFileSync}=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const root=process.argv[2], deps=path.join(root,'tools/node_modules');
const {default:chromium}=require(path.join(deps,'@sparticuz/chromium/build/index.js'));
const puppeteer=require(path.join(deps,'puppeteer-core'));
const checksum=x=>crypto.createHash('sha256').update(x).digest('hex');
const keys=['stride-demo-current-v1.0.216-r269-catalogue-5-c1847c59ceb805a3','stride-demo-current-v1.0.216-r269-catalogue-5-4cfadd3b41275251'];
const html=['c1847c59ceb805a35c49cf486daa70fa891bac6507084a435b7c99bb5828f0a8','4cfadd3b412752510a2c11b6a0c45556a7699156258197f43a830f53a1fc60c0'];
const core='/coach-salle-exercise-variation.js';
const parse={'.html':'text/html','.js':'text/javascript','.json':'application/json','.css':'text/css','.webmanifest':'application/manifest+json','.webp':'image/webp','.png':'image/png'};
(async()=>{
let arm=0,broken=false,cut=false,rejected=0,missing=0,browser;
const app=i=>path.join(root,i?'candidate':'stock','demo2');
for(let i=0;i<2;i++)assert.equal(checksum(readFileSync(path.join(app(i),'index.html'))),html[i]);
const server=http.createServer((r,s)=>{
 if(cut){rejected++; return r.socket.destroy();}
 const u=new URL(r.url,'http://127.0.0.1'), f=u.pathname==='/'?'/index.html':u.pathname;
 if(broken&&f===core){missing++;s.writeHead(404,{'Cache-Control':'no-store'});return s.end();}
 try{const b=readFileSync(path.join(app(arm),f));s.writeHead(200,{'Content-Type':parse[path.extname(f)]||'application/octet-stream','Cache-Control':'no-store'});s.end(b);}
 catch{s.writeHead(404,{'Cache-Control':'no-store'});s.end();}
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
try{
 const home='http://127.0.0.1:'+server.address().port+'/';
 browser=await puppeteer.launch({executablePath:await chromium.executablePath(),headless:true,args:[...chromium.args.filter(a=>a!=='--single-process'),'--no-proxy-server','--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1, EXCLUDE localhost']});
 const p=await browser.newPage();await p.setViewport({width:390,height:844});p.setDefaultTimeout(13000);
 p.on('dialog',d=>d.accept());const errors=[];p.on('pageerror',e=>errors.push(String(e)));
 const nav=async(i,fromOffline=false)=>{
   const n=rejected,r=await p.goto(home,{waitUntil:'domcontentloaded'});
   assert.equal(checksum(await r.buffer()),html[i]);
   if(fromOffline){assert.equal(r.fromServiceWorker(),true);assert.ok(rejected>n);}
 };
 const cache=async(i)=>p.waitForFunction(async key=>{
   const reg=await navigator.serviceWorker.getRegistration();
   const c=await caches.keys();
   return navigator.serviceWorker.controller&&reg?.active?.state==='activated'&&!reg.installing&&c.filter(k=>k.startsWith('stride-demo-current-')).length===1&&c.includes(key)&&Boolean(await (await caches.open(key)).match('./index.html'));
 },{},keys[i]);
 const update=()=>p.evaluate(async()=>{try{await (await navigator.serviceWorker.getRegistration()).update();}catch{}});
 const state=()=>p.evaluate(()=>JSON.stringify([d.program,d.history,d.active,d.strideSessionOrders]));
 await nav(0);await cache(0);
 await p.evaluate(()=>{
   const gym='QA',k='test-only';
   d={gym,theme:'green',birthDate:'1994-07-01',strideGymConfirmed:true,strideGoalsConfirmed:true,
   lastDuration:45,focus:'balanced',secondary:[],level:'beginner',strideResistanceExperience:'new',coachScreen:'none',
   history:[],health:[],photos:[],readiness:[],settings:{},active:null};
   profiles={current:k,items:{[k]:{name:'Fictif',data:d}}};
   gyms={QA:{present:Object.keys(E).filter(x=>!x.startsWith('strideVid_')),absent:[]}};
   localStorage.setItem(gymKey,JSON.stringify(gyms));d.program=strideProgramDraft(8,3,undefined,Date.now(),'qa-cycle');
   show('home');save();
 });
 await p.evaluate(()=>{show('journey');strideUpcomingSession()});
 await p.waitForSelector('#strideUpcomingSession[open] [data-route-handle]');
 const handles=await p.$$('#strideUpcomingSession[open] button[data-route-handle]:not(:disabled)');
 assert.ok(handles.length>1);
 await handles[1].focus();await p.keyboard.press('ArrowUp');
 await p.waitForFunction(()=>document.querySelector('[data-stride-route-status]')?.textContent==='Ordre enregistré.');
 const manual=await p.evaluate(()=>d.strideSessionOrders[strideRouteProgramKey(d.program,45)]);
 assert.ok(new Set(manual).size>1);
 await p.evaluate(()=>{document.querySelector('#strideUpcomingSession').close();show('home')});
 await p.locator('#duration').fill('45');
 await p.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>x.offsetWidth&&x.textContent.includes('C’est parti'));if(!b)throw Error('Home start unavailable');b.click()});
 await p.waitForFunction(()=>d.active||document.querySelector('[data-stride-ordinary-launch]'));
 if(!(await p.evaluate(()=>!!d.active)))await p.click('[data-stride-ordinary-launch]');
 await p.waitForFunction(()=>!!d.active);
 const savedSet=await p.evaluate(()=>{
   const Clock=Date;let now=Date.now();
   window.Date=class extends Clock{constructor(...a){super(...(a.length?a:[now]));}static now(){return now;}};
   const click=e=>{if(!e||e.disabled)throw Error('Native control unavailable');e.click()};
   try{
    for(let i=0;i<20;i++){
     const a=d.active,recover=document.querySelector('button[onclick="strideFinishExerciseRest(d.active)"]');
     if(recover){now=Math.max(now,a.rest||now)+1000;click(recover);continue}
     const timer=document.getElementById('strideCardioAction');
     if(timer){click(timer);now=a.cardioTimer.end+1000;strideUpdateCardioAction();click(document.getElementById('strideCardioAction'));continue}
     const exercise=a.plan[a.i];
     document.getElementById('kg').value='20';
     document.getElementById('reps').value='10';
     click(document.getElementById('strideWorkSetAction'));
     return {exercise,kg:20,reps:10};
    }
    throw Error('No strength set completed');
   }finally{window.Date=Clock}
 }); const active=await state();assert.ok(active.includes(savedSet.exercise));
 assert.ok(JSON.parse(active)[2].plan.length>1);
 assert.deepEqual(JSON.parse(active)[2].plan.filter(k=>manual.includes(k)),manual);
 assert.ok(Object.values(JSON.parse(active)[3]).some(list=>JSON.stringify(list)===JSON.stringify(manual)));

 arm=1;broken=true;await update();await cache(1);await nav(1);
 assert.equal(missing,0,'guarded shell should not request the missing module');
 assert.equal(await p.evaluate(async core=>(await fetch(core+'?v=1')).status,core),404);
 assert.equal(await state(),active);
 cut=true;await nav(1,true);assert.equal(await state(),active);
 cut=false;arm=0;const badRollback=missing;await update();
 await p.waitForFunction(async()=>!(await navigator.serviceWorker.getRegistration())?.installing);
 assert.ok(missing>badRollback,'the stock worker rollback must request its original dependency');
 assert.equal(await p.evaluate(async key=>Boolean(await (await caches.open(key)).match('./index.html')),keys[0]),false);
 assert.equal(await p.evaluate(async key=>Boolean(await (await caches.open(key)).match('./index.html')),keys[1]),true);
 cut=true;await nav(1,true);assert.equal(await state(),active);
 cut=false;broken=false;await update();await cache(0);await nav(0);assert.equal(await state(),active);
 cut=true;await nav(0,true);assert.equal(await state(),active);
 await p.evaluate(()=>{show('journey');const b=[...document.querySelectorAll('button')].find(x=>x.offsetWidth&&x.textContent.includes('Reprendre ma séance'));if(!b)throw Error('Resume unavailable');b.click()});
 await p.evaluate(()=>{
   const Clock=Date;let now=Clock.now();
   window.Date=class extends Clock{constructor(...a){super(...(a.length?a:[now]));}static now(){return now;}};
   const click=e=>{if(!e||e.disabled)throw Error('Native control unavailable');e.click()};
   try{
    for(let i=0;i<130;i++){
     const a=d.active;if(a.i>=a.plan.length)break;
     const rest=document.querySelector('button[onclick="strideFinishExerciseRest(d.active)"]');
     if(rest){now=Math.max(now,a.rest||now)+1000;click(rest);continue}
     const timer=document.getElementById('strideCardioAction');
     if(timer){if(!a.cardioTimer?.end)click(timer);now=a.cardioTimer.end+1000;strideUpdateCardioAction();click(document.getElementById('strideCardioAction'));continue}
     const k=a.plan[a.i],nums=String(a.prescription[k]?.reps||'').match(/\d+/g)?.map(Number);
     document.getElementById('kg').value='20';
     document.getElementById('reps').value=String(nums?.[0]??10);click(document.getElementById('strideWorkSetAction'));
    }
    if(d.active.i<d.active.plan.length)throw Error('Program not complete');
    click(document.querySelector('button[onclick="finish()"]'));
   }finally{window.Date=Clock}
 });
 await p.select('#fd','easy');await p.select('#ff','low');
 await p.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(x=>x.offsetWidth&&x.textContent.includes('Enregistrer mon bilan'));if(!b)throw Error('Close unavailable');b.click()});
 await p.waitForFunction(()=>!d.active);
 const saved=await state();
 const payload=JSON.parse(saved);
 assert.ok(Object.values(payload[3]).some(list=>JSON.stringify(list)===JSON.stringify(manual)));
 assert.equal(payload[0].completed,1);
 assert.equal(payload[1].length,1);
 assert.equal(payload[1][0].programId,payload[0].id);
 assert.ok(payload[1][0].logs.some(l=>l.k===savedSet.exercise&&Number(l.reps??l.rep??l.r)===10));
 await nav(0,true);
 assert.equal(await state(),saved);assert.equal(errors.length,0,errors.join('; '));
 console.log(JSON.stringify({stock:html[0],candidate:html[1],realChromium:await browser.version(),core404:missing,tcpRejections:rejected,oldOfflineShell:true,newOfflineShell:true,savedSet,manualOrder:manual,activeProgramJournalUnchanged:true,rollbackWithMissingDependencyRefused:true,rollbackAfterRestoringDependency:true,uniqueOfflineClosure:true,pageErrors:errors}));

}finally{await browser?.close();server.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
