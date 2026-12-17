'use strict';
// Local origin only. No intercepted application requests, no real profile.
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const {execFileSync}=require('node:child_process');
const root=path.resolve(__dirname,'..');
const programmes=process.argv.includes('--programmes');
const library=process.argv.includes('--bibliotheque');
const prior=library?'b4fd79ef2191c9304ab13336d4a409980a84f8b2':programmes?'a1317de5':'f2beffa';
const scripts=library?['index.html','stride-coach-resistance-experience.js','coach-salle-exercise-variation.js']:['index.html','onestride-creations.js'];
const previous=new Map(['sw.js',...scripts].map(name=>
 [name,execFileSync('git',['show',prior+':demo2/'+name],{cwd:root,maxBuffer:16000000})]));
let old=true;
const server=http.createServer((req,res)=>{
 const name=new URL(req.url,'http://127.0.0.1').pathname.slice(1)||'index.html';
 const file=path.resolve(root,name);
 if(old&&library&&name==='onestride-creations.js')return res.writeHead(404).end();
 if(!(old&&previous.has(name))&&(!file.startsWith(root+'/')||!fs.existsSync(file)||!fs.statSync(file).isFile()))return res.writeHead(404).end();
 const mime={js:'application/javascript',css:'text/css',html:'text/html',webp:'image/webp',json:'application/json',webmanifest:'application/manifest+json'};
 res.writeHead(200,{'Content-Type':mime[name.split('.').pop()]||'application/octet-stream','Cache-Control':'no-store'});
 res.end(old&&previous.has(name)?previous.get(name):fs.readFileSync(file));
});
const listen=port=>new Promise(r=>server.listen(port,'127.0.0.1',r));
const stop=()=>new Promise(r=>{server.close(r);server.closeAllConnections()});
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_BIN||'/usr/bin/chromium',
  args:['--no-sandbox','--disable-background-networking','--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1']});
 const ctx=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
 ctx.setDefaultTimeout(5000);
 const errors=[],alerts=[];
 ctx.on('page',p=>{
  p.on('pageerror',e=>errors.push(String(e)));
  p.on('dialog',async m=>{alerts.push(m.message());if(ctx.cancelNext){ctx.cancelNext=false;await m.dismiss()}else await m.accept()});
 });
 try{
 await listen(0);
 const port=server.address().port,url='http://127.0.0.1:'+port+'/';
 const rootKey='coach-demo2-v1.0.211-r264',base=library?'coach-demo2-v1.0.212-r265':rootKey+(programmes?'-personalisation-native-2':''),native=rootKey+'-personalisation-copies-locales-1';
 let p=await ctx.newPage();
 const ev=x=>p.evaluate(x),click=t=>p.getByText(t,{exact:true}).first().click();
 const activate=async key=>{
  for(let n=0;n<300;n++){
   if(await p.evaluate(async key=>{
   const reg=await navigator.serviceWorker.getRegistration();
   return reg?.active?.state==='activated'&&navigator.serviceWorker.controller?.state==='activated'&&
    !reg.installing&&!reg.waiting&&await caches.has(key)&&!(await caches.keys()).some(k=>k.startsWith('coach-demo2-')&&k!==key);
  },key)){console.log('activated',key);return}
   await new Promise(r=>setTimeout(r,100));
  }
  throw Error('worker activation timeout '+key);
 };
 const cut=async()=>{
  await stop();await ctx.setOffline(true);
  assert.equal(await ev('navigator.onLine'),false);
  assert.equal(await ev("fetch('/uncached-sentinel').then(()=>true,()=>false)"),false);
 };
 const reopen=async()=>{
  await p.close();p=await ctx.newPage();
  const response=await p.goto(url);
  assert(response.fromServiceWorker());assert.equal(await ev('navigator.onLine'),false);
 };
 await p.goto(url);await activate(base);
 old=false;await ev('navigator.serviceWorker.ready.then(r=>r.update()).then(()=>true)');await activate(native);
 await cut();await reopen();
 await ev(`d={...d,gym:'QA',name:'Ada',coachScreen:'none',birthDate:'1990-01-01',level:'regular',strideGymConfirmed:true,strideGoalsConfirmed:true,
 health:[{weight:71,date:100}],readiness:[],program:{id:123,completed:0,weeks:4,total:8,frequency:2,focus:'upper',started:Date.now(),sessions:[],changes:[]}};
 profiles={current:'qa',items:{qa:{name:'Ada',data:d},qb:{name:'Ben',data:structuredClone(d)}}};
 gyms={QA:{present:['press','row'],absent:[]}};save();show('home');void 0`);
 if(library){
  const portable=await require('./bibliotheque-scenario.cjs')({ctx,url,ev,click,reopen,page:()=>p,alerts});
  // A fresh device has no profile, previous registry or shared cookies.
  await listen(port);
  const fresh=await browser.newContext();
  try{
   const target=await fresh.newPage();target.setDefaultTimeout(7000);
   target.on('pageerror',e=>errors.push(String(e)));
   target.on('dialog',async m=>{console.log(m.message());await m.accept()});
   await target.goto(url);
   await target.waitForFunction('navigator.serviceWorker.controller?.state==="activated"');
   await stop();await fresh.setOffline(true);
   assert((await target.reload()).fromServiceWorker());
   assert.equal(await target.evaluate('profiles.current'),null);
   await target.setInputFiles('#welcomeRestore',{name:'portable.json',mimeType:'application/json',buffer:portable});
   await target.waitForFunction('profiles.current!==null');
   await target.reload();
   assert.deepEqual(await target.evaluate('[d.manualLibrary.owner===profiles.current,d.manualLibrary.models[0].received,d.manualFavorites[0]===d.manualLibrary.models[0].id,d.manualPlans[0].weeks.length,d.history.length,d.health[0].weight,d.program.completed]'),[true,true,true,2,1,71,0]);
   console.log('Portable hors ligne depuis accueil vierge, profil seul, bibliothèque, favori, Parcours, Journal et mesures rechargés OK');
  }finally{await fresh.close();if(server.listening)await stop()}
 }else if(programmes){
  await require('./programmes-scenario.cjs')({ctx,url,ev,click,reopen,page:()=>p,alerts});
 }else{
 const protectedData="JSON.stringify([d.program,d.health,profiles.items.qb])",before=await ev(protectedData);
 await click('◎ Objectifs');await click('Mes créations · Créer une séance');await click('Créer une séance');
 await p.fill('#manualName','Circuit QA');await p.fill('#rounds','2');
 for(const [k,kg,reps] of [['press',0,9],['row',17.5,8],['press',12,6]]){
  await p.selectOption('#creations select',k);await click('Ajouter');
  for(const [name,value] of Object.entries({kg,reps,rest:0,restAfter:0}))
   await p.locator('[data-key='+name+']').last().fill(String(value));
 }
 await p.locator('#creations [type=submit]').click();await click('Lancer');
 const block="window.realWrite=Storage.prototype.setItem;Storage.prototype.setItem=()=>{throw new DOMException('QA','QuotaExceededError')};void 0";
 const unblock="Storage.prototype.setItem=realWrite;void 0";
 let inProgress;
 for(let i=0;i<6;i++){
  const [kg,reps]=[[0,9],[17.5,8],[12,6]][i%3];
  assert.equal(await p.inputValue('#kg'),String(kg));assert.equal(await p.inputValue('#reps'),String(reps));
  if(!i){await ev(block);await p.click('#strideWorkSetAction');assert.equal(await ev('d.active.logs.length'),0);await ev(unblock)}
  await p.click('#strideWorkSetAction');
  assert.equal(await ev('d.active.logs.length'),i+1);
  if(i===1){
   await ev('routeBackup()');
   const saved=p.waitForEvent('download');await click('Exporter le profil actif');
   inProgress=fs.readFileSync(await (await saved).path());
   await reopen();await ev("show('history')");await click('Reprendre · Circuit QA');
   console.log('offline tab closed and reopened at step 3');
  }
 }
 await click('Terminer la séance');await ev(block);await click('Enregistrer mon bilan');
 assert.equal(await ev('d.history.length'),0);assert.equal(await ev('d.active.logs.length'),6);await ev(unblock);
 await click('Enregistrer mon bilan');await click('Circuit QA');
 assert.equal(await p.locator('.exercisehistory').count(),6);
 assert.equal(await ev(protectedData),before);
 assert.deepEqual(await ev('d.history[0].logs.map(z=>[z.k,z.kg,z.reps,z.round])'),
  [1,2].flatMap(round=>[['press',0,9,round],['row',17.5,8,round],['press',12,6,round]]));
 const original=await ev('JSON.stringify(d.history)');
 console.log('native 6 occurrences, 2 rounds, quota on set and finish, protected data OK');
 await ev('routeBackup()');
 const pending=p.waitForEvent('download');await click('Exporter le profil actif');
 const file=await (await pending).path();
 const restore=()=>p.setInputFiles('#restorefile',{name:'qa.json',mimeType:'application/json',buffer:fs.readFileSync(file)});
 await ev(block);await restore();await p.waitForFunction("document.querySelector('#restorefile')?.value===''");await ev(unblock);
 assert.equal(await ev('Object.keys(profiles.items).length'),2);
 await restore();await p.waitForFunction('Object.keys(profiles.items).length===3');
 const restored=await ev('Object.values(profiles.items)[2].data.history');
 assert.equal(restored[0].manualOwner,await ev('Object.keys(profiles.items)[2]'));
 assert.deepEqual(restored,JSON.parse(original).map(h=>({...h,manualOwner:restored[0].manualOwner})));
 assert.equal(await ev('Object.values(profiles.items)[2].data.manualLibrary.models[0].draft.rounds'),2);
 assert.equal(await ev(protectedData),before);
 console.log('backup download, failed restore, non-destructive restore OK');
 await ev('routeBackup()');
 await p.setInputFiles('#restorefile',{name:'active.json',mimeType:'application/json',buffer:inProgress});
 await p.waitForFunction('Object.keys(profiles.items).length===4');
 const restoredId=await ev('Object.keys(profiles.items)[3]');
 await ev("switchProfile("+JSON.stringify(restoredId)+")");
 await ev("show('history')");await click('Reprendre · Circuit QA');
 assert.equal(await p.inputValue('#kg'),'12');assert.equal(await p.inputValue('#reps'),'6');
 assert.equal(await ev('d.active.logs.length'),2);
 await ev("switchProfile('qa')");
 assert.equal(await ev(protectedData),before);
 console.log('active backup restored to a new profile and resumed at step 3');
 }
 const rollbackJournal=await ev('JSON.stringify(d.history)');
 const disk=await ev('localStorage.getItem(profileKey)');
 const other=await ctx.newPage();await other.goto(url);
 assert.equal(await other.evaluate('localStorage.getItem(profileKey)'),disk);
 old=true;await listen(port);await ctx.setOffline(false);
 await ev('navigator.serviceWorker.ready.then(r=>r.update()).then(()=>true)');await activate(base);
 await cut();
 await other.reload();assert.equal(await other.evaluate('localStorage.getItem(profileKey)'),disk);
 await other.close();await reopen();
 assert.equal(await ev('localStorage.getItem(profileKey)'),disk);
 assert.equal(await ev('JSON.stringify(d.history)'),rollbackJournal);
 const digest=require('node:crypto').createHash;
 for(const name of scripts){
  const cached=await pageDigest(name);
  assert.equal(cached,digest('sha256').update(previous.get(name)).digest('hex'));
  console.log('rollback SHA-256 verified',name,cached);
 }
 async function pageDigest(name){
  return p.evaluate(async name=>{
   const url=name==='index.html'?location.href:[...document.scripts].find(s=>s.src.includes(name)).src;
   const response=await fetch(url);
   const hash=await crypto.subtle.digest('SHA-256',await response.arrayBuffer());
   return [...new Uint8Array(hash)].map(n=>n.toString(16).padStart(2,'0')).join('');
  },name);
 }
 assert.deepEqual(errors,[]);
 console.log('rollback offline, profile store byte-identical, alerts',alerts);
 }finally{await browser.close();if(server.listening)await stop()}
})().catch(e=>{console.error(e);process.exitCode=1});
