const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),http=require('node:http'),crypto=require('node:crypto');
const {chromium}=require('playwright');
const root=path.resolve(process.argv[2]), mode=process.argv[3];
assert(['same','gym-home','home-gym','gym-gym'].includes(mode),mode);
const gymA='Salle A fictive',gymB='Salle B fictive',home='Maison';
const from=mode==='home-gym'?home:gymA,to=mode==='same'?gymA:mode==='gym-home'?home:gymB;
const authored=mode==='home-gym'?'dbpress':'press',authoredLoad=mode==='home-gym'?8:22.5;
const expectedKey=mode==='gym-home'?'dbpress':authored,chosen=mode==='gym-home'?8:mode==='same'?22.5:12.5;
const hash=x=>crypto.createHash('sha256').update(x).digest('hex');
const digest={html:hash(fs.readFileSync(root+'/index.html')),module:hash(fs.readFileSync(root+'/onestride-creations.js'))};
const cache=/const C='([^']+)'/.exec(fs.readFileSync(root+'/sw.js','utf8'))[1];
const mime={js:'application/javascript',css:'text/css',html:'text/html',json:'application/json',webmanifest:'application/manifest+json'};
const server=http.createServer((req,res)=>{
 const name=new URL(req.url,'http://127.0.0.1').pathname.slice(1)||'index.html',file=path.resolve(root,name);
 if(!file.startsWith(root+'/')||!fs.existsSync(file)||!fs.statSync(file).isFile())return res.writeHead(404).end();
 res.writeHead(200,{'Content-Type':mime[name.split('.').pop()]||'application/octet-stream','Cache-Control':'no-store'}).end(fs.readFileSync(file));
});
const stop=()=>new Promise(r=>{server.close(r);server.closeAllConnections()});
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_BIN,args:['--no-sandbox','--disable-background-networking','--no-proxy-server','--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1']});
 const ctx=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
 ctx.setDefaultTimeout(12000);
 let p;
 const alerts=[], errors=[], actual=[];
 let allowedRouteFallback=false;
 ctx.on('page',q=>{q.on('dialog',async x=>{alerts.push([x.type(),x.message()]);await x.accept()});q.on('pageerror',e=>errors.push(String(e)))});
 try{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const url='http://127.0.0.1:'+server.address().port+'/';
 const assure=()=>p.waitForFunction(async key=>{
  const r=await navigator.serviceWorker.getRegistration();
  return r?.active?.state==='activated'&&navigator.serviceWorker.controller?.state==='activated'&&!r.installing&&!r.waiting&&(await caches.keys()).includes(key);
 },cache,{timeout:45000});
 p=await ctx.newPage();await p.goto(url);await assure();
 const ev=(x,arg)=>p.evaluate(x,arg), click=t=>p.getByText(t,{exact:true}).first().click();
 const disk=()=>ev('localStorage.getItem(profileKey)');
 const coach=()=>ev('JSON.stringify(d.program)');
 const model=()=>ev('JSON.stringify(d.manualPlans)');
 const h=()=>ev('structuredClone(d.history)');
 const slotState=()=>ev('structuredClone(d.active)');
 const settle=()=>p.waitForFunction("!document.querySelector('#creations[data-pending]')");
 const op=async(o,i=0)=>{await p.locator('[data-op="'+o+'"]').nth(i).click();await settle()};
 const fill=(sel,v)=>p.locator(sel).first().fill(String(v));
 const lib=async()=>{
  if(await p.locator('#goaldialog[open]').count())await p.keyboard.press('Escape');
  await p.waitForFunction('!document.querySelector("#goaldialog[open]")');
  await ev("show('home')");await click('◎ Objectifs');await click('Mes créations · Créer une séance');
  await p.waitForSelector('#creations[open]');
 };
 const submit=async()=>{await p.locator('#creations [type=submit]').click();await settle()};
 const closeLib=async()=>{
  if(await p.locator('#creations[open]').count())await p.keyboard.press('Escape');
  await p.waitForFunction('!document.querySelector("#creations[open]")');
  if(await p.locator('#goaldialog[open]').count())await p.keyboard.press('Escape');
 };
 const probe=async(where)=>{
  await p.close();
  p=await ctx.newPage();const res=await p.goto(url+'?qa='+where,{waitUntil:'domcontentloaded'});
  assert.equal(res.fromServiceWorker(),true);assert.equal(hash(await res.body()),digest.html);
  await assure();
  assert.equal(await ev('navigator.onLine'),false);
  const dig=await ev(async()=>{
   const src=[...document.scripts].find(e=>e.src.includes('onestride-creations.js')).src;
   const r=await caches.match(src);
   if(!r)throw Error('No versioned module in real worker cache');
   return [...new Uint8Array(await crypto.subtle.digest('SHA-256',await r.arrayBuffer()))].map(x=>x.toString(16).padStart(2,'0')).join('');
  });
  assert.equal(dig,digest.module);
 };
 await ev(({from,gymA,gymB})=>{
  d={gym:from,birthDate:'1990-01-01',level:'regular',coachScreen:'none',strideGymConfirmed:true,strideGoalsConfirmed:true,
     strideHomeGear:{items:['mat','dumbbells','bench'],details:{dumbbells:[5,8]}},history:[],active:null,
     health:[{weight:70,date:100}],readiness:[],program:{id:'QA-COACH-KEEP',completed:0,weeks:4,total:8,frequency:2,focus:'upper',started:Date.now(),sessions:[],changes:[]}};
  profiles={current:'qa-resume-venue',items:{'qa-resume-venue':{name:'Profil fictif CH7',data:d}}};
  gyms={[gymA]:{present:['press','dbpress','row'],absent:[]},[gymB]:{present:['press','dbpress','row'],absent:[]}};
  save();show('home');
 },{from,gymA,gymB});
 await lib();await op('plan');await fill('#planName','Programme manuel fictif');await fill('#planGoal','Force générale fictive');
 await fill('#planStart','2030-03-25');await op('slot-new');await fill('#manualName','Trois séries fictives');
 await p.selectOption('[aria-label=Catalogue]',authored);await op('add');
 await fill('[data-key=kg]',authoredLoad);await fill('[data-key=reps]',8);
 await fill('[data-key=count]',3);await fill('[data-key=rest]',0);
 await submit();await op('save-plan');
 const baseline=await model(), coachBase=await coach(), before=await disk();
 let launchDefault=null, afterReplace=null;
 if(mode==='same')await op('continue');
 else{
  await op('temporary');await p.selectOption('#oncePlace',to);await op('back');
  assert.equal(await disk(),before,'Cancelling draft before start writes nothing');
  await op('temporary');await p.selectOption('#oncePlace',to);
  if(mode==='gym-home'){
   const options=await p.locator('select[data-replace]').first().locator('option').evaluateAll(xs=>xs.map(x=>x.value));
   assert(options.includes(expectedKey),JSON.stringify({options,expectedKey}));
   await p.locator('select[data-replace]').first().selectOption(expectedKey);
   await op('replace');
   afterReplace=await p.locator('[data-key=kg]').first().inputValue();
   assert.equal(afterReplace,'0');
  }else{
   assert.equal(await p.locator('#creations [role=alert]').count(),0);
   launchDefault=await p.locator('[data-key=kg]').first().inputValue();
   assert.equal(launchDefault,String(authoredLoad),'Do not erase observed default transfer evidence');
  }
  await fill('[data-key=kg]',chosen);await submit();
 }
 await p.waitForFunction('!!d.active',{},{timeout:12000});
 let opened=await slotState();
 assert.equal(opened.gym,to);assert.equal(await ev('d.gym'),from);
 assert.equal(opened.plan[0],expectedKey);assert.equal(opened.prescription[expectedKey].sets,3);
 assert.equal(await p.inputValue('#kg'),String(chosen));
 actual.push({where:'first native open',profileGym:from,activeGym:opened.gym,key:expectedKey,kg:chosen,authoredLoad,launchDefault,afterReplace});
 await p.click('#strideWorkSetAction');
 await p.waitForFunction('d.active.logs.length===1');
 const activeSaved=await disk(), activeBefore=await slotState();
 assert.equal(activeBefore.logs[0].kg,chosen);
 assert.equal(await coach(),coachBase);assert.equal(await model(),baseline);
 // The actual origin is stopped, not merely a seeded online flag.
 await stop();assert(!server.listening);await ctx.setOffline(true);
 assert.equal(await ev("navigator.onLine||fetch('/random-uncached-qa-ch7-sentinel').then(()=>true,()=>false)"),false);
 await probe('active-reload');
 assert.equal(await disk(),activeSaved);assert.deepEqual(await slotState(),activeBefore);
 assert.equal(await ev('d.gym'),from);
 const resume=p.getByRole('button',{name:/^Reprendre/}).first();
 if(await resume.isVisible())await resume.click();
 else {allowedRouteFallback=true;await ev("show('train')")}
 await p.waitForFunction("!!document.querySelector('.routework')");
 const stopButton=p.locator('button[onclick="stopSession()"]:visible').first();
 if(await stopButton.count())await stopButton.click();
 else {
  await p.getByRole('button',{name:'Options de la séance'}).click();
  await p.getByRole('button',{name:'Terminer la séance maintenant',exact:true}).click();
 }
 const feedback=p.locator('#stopreason');
 await feedback.waitFor();
 await feedback.selectOption('time');
 await click('Enregistrer mon bilan');
 await p.waitForFunction('d.active===null&&d.history.length===1');
 const partial=(await h())[0];
 assert.equal(partial.closureKind,'interrupted');assert.equal(partial.logs.length,1);
 assert.equal(partial.feedback.stopReason,'time');assert.equal(partial.gym,to);
 assert.equal(partial.s,1);assert.equal(partial.i,0);assert.equal(partial.manualSlot,0);
 const stoppedDisk=await disk();
 await probe('interrupted-reload');
 assert.equal(await disk(),stoppedDisk);assert.deepEqual(await h(),[partial]);
 await lib();
 assert.equal(await p.getByRole('button',{name:'Reprendre les séries restantes',exact:true}).count(),1);
 const count=alerts.length;
 await op('continue');
 if(mode!=='same'){
  assert.match(alerts.at(-1)[1],/Lieu différent ou indisponible/);
  assert.equal(alerts.length,count+1);
  assert.equal(await disk(),stoppedDisk);assert.equal(await slotState(),null);
  assert.deepEqual(await h(),[partial]);
  await closeLib();await probe('after-blocked-resume');
  assert.equal(await disk(),stoppedDisk);
  assert.deepEqual(await h(),[partial]);
  assert.equal(await slotState(),null);
  actual.push({where:'resume refused',message:alerts.at(-1)[1],journal:1,dosedSets:1,coachAdvanced:false});
 }else{
  await p.waitForFunction('!!d.active');
  const remainder=await slotState();
  assert.equal(remainder.manualResumedFrom,partial.start);
  assert.equal(remainder.gym,from);
  assert.equal(remainder.prescription[expectedKey].sets,2);assert.equal(remainder.logs.length,0);
  for(let i=0;i<2;i++){assert.equal(await p.inputValue('#kg'),String(chosen));await p.click('#strideWorkSetAction');}
  await click('Terminer la séance');await click('Enregistrer mon bilan');
  await p.waitForFunction('!d.active&&d.history.length===2');
  const journal=await h();assert.deepEqual(journal[0],partial);
  assert.equal(journal[1].closureKind,'finished');assert.equal(journal[1].manualResumedFrom,partial.start);
  assert.equal(journal[1].logs.length,2);assert.equal(journal[1].manualSlot,0);
  const doneDisk=await disk();await probe('after-closure');
  assert.equal(await disk(),doneDisk);assert.deepEqual(await h(),journal);
  actual.push({where:'same-room control finished',partial:1,finished:1,uniqueFinished:journal.filter(x=>x.closureKind==='finished').length,totalSets:3,coachAdvanced:false});
 }
 assert.equal(await coach(),coachBase);assert.equal(await model(),baseline);assert.equal(await ev('d.gym'),from);
 assert.deepEqual(errors,[]);
 console.log('CH7_REMAINDER_WITNESS',JSON.stringify({mode,from,to,cache,digest,allowedRouteFallback,actual,noPublication:true}));
 }finally{await browser.close();if(server.listening)await stop()}
})().catch(e=>{console.error(e);process.exitCode=1});
