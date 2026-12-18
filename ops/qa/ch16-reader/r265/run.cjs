'use strict';
const {refs}=require('../../ch16-pwa/contract.cjs');
const {chromium}=require('playwright');
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),os=require('node:os');
const {execFileSync}=require('node:child_process'),assert=require('node:assert/strict');
const hash=value=>require('node:crypto').createHash('sha256').update(value).digest('hex');
const record=event=>console.log(JSON.stringify(event));
const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'stride-pwa-'));
const root=name=>typeof name==='number'?path.join(tmp,String(name)):path.join(tmp,String(name),'demo2');
let version='main',offline=false,origin,cut=false,failures=0;
const mime={'.html':'text/html','.js':'application/javascript','.css':'text/css','.json':'application/json','.webmanifest':'application/manifest+json','.webp':'image/webp','.png':'image/png','.svg':'image/svg+xml'};
const server=http.createServer((req,res)=>{
 if(offline)return req.socket.destroy();
 const url=new URL(req.url,origin);
 if(cut&&url.pathname==='/manifest.webmanifest'){
  failures++;
  return req.socket.destroy();
 }
 let f=path.resolve(root(version),'.'+(url.pathname==='/'?'/index.html':url.pathname));
 if(typeof version==='number'&&!fs.existsSync(f)&&f.startsWith(root(version)+path.sep)&&!url.pathname.endsWith('.html'))f=path.resolve(root('main'),'.'+url.pathname);
 if(req.method!=='GET'||!(f.startsWith(root(version)+path.sep)||f.startsWith(root('main')+path.sep))||!fs.existsSync(f)||!fs.statSync(f).isFile())return res.writeHead(404).end();
 res.setHeader('Cache-Control','no-store');
 res.setHeader('Content-Type',mime[path.extname(f)]||'application/octet-stream');
 fs.createReadStream(f).pipe(res);
});
async function network(ctx,down){
 offline=down;
 await ctx.setOffline(down);
}
async function navigate(p){
 const response=await p.goto(origin,{waitUntil:'domcontentloaded',timeout:20000});
 assert(response.ok());
 if(offline)assert(response.fromServiceWorker());
 const digest=hash(await response.body());
 assert.equal(digest,hash(fs.readFileSync(path.join(root(version),'index.html'))));
 const capable=await p.evaluate(()=>typeof strideBisetSecond==='function');
 assert.equal(capable,version==='candidate');
 return digest;
}
async function ready(p){
 const deadline=Date.now()+30000;
 while(Date.now()<deadline){
  if(await p.evaluate(async expected=>{
  const keys=(await caches.keys()).filter(k=>/^(coach-demo2-|stride-demo-current-)/.test(k));
  const r=await navigator.serviceWorker.getRegistration();
  return navigator.serviceWorker.controller&&r?.active?.state==='activated'&&keys.length===1&&keys[0]===expected;
  },cache[version]))return;
  await new Promise(resolve=>setTimeout(resolve,100));
 }
 throw Error('worker activation timeout '+version+' '+await p.evaluate(()=>caches.keys()));
}
async function seed(p){
 const prior=execFileSync('git',['show',refs.candidate+':demo2/tests/coach-biset-browser.cjs'],{encoding:'utf8'});
 const fixture=prior.split('const fixture=`')[1].split('`;')[0];
 await p.evaluate('(()=>{'+fixture+'})()');
}
const disk=p=>p.evaluate(()=>JSON.parse(localStorage.getItem(profileKey)).items.test.data);
async function submit(p,kg){
 await p.locator('#kg').fill(String(kg));
 await p.locator('#reps').fill('9');
 await p.locator('#strideWorkSetAction').click();
}
async function setup(browser){
 const ctx=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,locale:'fr-FR'});
 await ctx.route('**/*',r=>r.request().url().startsWith(origin)?r.continue():r.abort());
 ctx.setDefaultTimeout(10000);
 const errors=[];
 ctx.on('page',tab=>{
  tab.on('dialog',dlg=>dlg.accept());
  tab.on('pageerror',err=>errors.push(err.message));
 });
 const p=await ctx.newPage();
 version='main';
 await network(ctx,false);
 await navigate(p);await ready(p);
 return {ctx,p,errors};
}
async function watch(p){
 await p.evaluate(()=>{
  window.identity=performance.timeOrigin;
  window.changed=false;
  navigator.serviceWorker.addEventListener('controllerchange',()=>window.changed=true);
 });
}
async function stillLegacy(p){
 const legacy=await p.evaluate(()=>[window.identity===performance.timeOrigin,window.changed,typeof strideBisetSecond, navigator.onLine]);
 record({sameDocument_controllerChange_reader_online:legacy});
 assert.deepEqual(legacy,[true,true,'undefined',false]);
}
async function ordinary(browser,name){
 const {ctx,p,errors}=await setup(browser);
 await seed(p);
 await p.evaluate(()=>{
  profiles.items.neighbor={name:'Témoin fictif',data:{history:[{id:'unchanged'}],marker:17}};
  d.manualLibrary={owner:"test",models:[{id:"one"}]};
  d.program=strideProgramDraft(6,3);
  d.active.programId=d.program.id;
  d.active.sessionNumber=d.program.completed+1;
  gyms[d.gym].present=Object.keys(E);
  localStorage.setItem(gymKey,JSON.stringify(gyms));
  save();render();
 });
 await submit(p,8);
 if(name==='bonus'){
  await p.evaluate(()=>{
   for(let n=0;n<12;n++){
    const a=d.active;
    if(a.rest)strideFinishExerciseRest(a);
    if(!a.plan[a.i])return;
    document.getElementById('kg').value=8;
    document.getElementById('reps').value=9;
    document.getElementById('strideWorkSetAction').click();
   }
   throw Error('not at bonus');
  });
 }else{
  await p.locator('.stride-rest-extra-set').click();
  assert(await p.evaluate(()=>!!d.active.restSetChoice));
 }
 return {ctx,p,errors};
}
async function switchTo(p,build){
 const ctx=p.context();
 await network(ctx,false);
 version=build;
 await watch(p);
 const nav=await ctx.newPage();
 await navigate(nav);
 await nav.evaluate(async()=>{const r=await navigator.serviceWorker.ready;await r.update()});
 await p.waitForFunction(()=>window.changed,null,{timeout:30000});
 await nav.close();
 await network(ctx,true);
 await navigate(p);
 await p.waitForFunction(n=>document.querySelector('#status')?.textContent.includes('Version '+n),build);
 const result=await p.evaluate(async()=>[BUILD,(await QA.read()).f.build,navigator.onLine,await fetch('/no-cache').then(()=>true,()=>false)]);
 assert.deepEqual(result,[build,build,false,false]);
 record({offlineShell:result});
}
const head=p=>p.evaluate(async()=>(await QA.read()).h);
const build=require('./build.cjs');
const src=build.stage(tmp);
for(const n of [7,8,9])build.make(tmp,src,n);
const cache={main:fs.readFileSync(path.join(src,'sw.js'),'utf8').match(/const C='([^']+)'/)[1]};
const data=h=>h.profiles.items.test.data;
async function settled(q){
 await q.evaluate(()=>pending);
 const msg=await q.textContent('#status');
 if(!await q.locator('#frame').count())throw Error(msg);
 return data(await head(q));
}
async function train(q){
 await q.waitForSelector('#frame');
 const f=q.frames().find(x=>x.parentFrame());
 await f.waitForFunction(()=>typeof show==='function'&&!!d.active);
 await f.evaluate(()=>show('train'));
 await settled(q);
 return f;
}
async function test(browser,name){
 const {ctx,p,errors}=await ordinary(browser,name);
 if(name==='pair')await p.evaluate(()=>{
  const key=profileKey,obj=JSON.parse(localStorage.getItem(key)),a=obj.items.test.data.active;
  a.originalPlan=['dbpress','dblateral','dbrow'];a.plan=['dbrow','dbpress','dblateral'];
  a.i=a.s=0;a.pendingSets={dbpress:1};
  Object.assign(a.logs[0],{biset:'A',technique:'super',setNumber:1,status:'complete',partner:'dbrow',afterIndex:0,movedFrom:2});
  localStorage.setItem(key,JSON.stringify(obj));
 });
 const source=await disk(p);
 await watch(p);
 const q=await ctx.newPage();
 q.on('pageerror',e=>console.error(e.message));
 await navigate(q);await switchTo(q,7);
 await q.click('#import');
 await q.waitForFunction(()=>token?.rev===1);
 const first=await head(q);
 assert.deepEqual(data(first),source);
 if(name==='pair'){
  assert.equal(first.proof.kind,'pair-readonly');
  assert.equal(await q.locator('#frame').count(),0);
  const checks=await q.evaluate(async()=>{
   const d=QA.data((await QA.read()).h);
   return [null,'2',1,3,2.5].map(v=>{d.active.logs[0].movedFrom=v;return QA.mode(d)});
  });
  assert(checks.every(k=>k==='review'));
  await switchTo(q,8);await switchTo(q,9);
  assert.deepEqual(await head(q),first);
  await stillLegacy(p);
  await p.getByRole('button',{name:'Reprendre maintenant',exact:true}).click();
  assert.equal((await disk(p)).active.logs[0].movedFrom,undefined);
  assert.deepEqual(await head(q),first);
  await q.click('#refresh');await refused(q,'LEGACY_CONFLICT');
  record({legacyLostMove:true,readOnly:source.active.plan,move:source.active.logs[0].movedFrom,after:source.active.logs[0].afterIndex,kg:source.active.logs[0].kg,checks});
  await ctx.close();return;
 }
 let f=await train(q);
 if(name==='insert'){
  const key=await f.evaluate(()=>{
   const a=d.active,[row]=strideRestProgramCandidates(a);
   if(!row||!strideApplyRestInsert(a,[row]))throw Error('INSERT');
   return row.k;
  });
  const inserted=(await settled(q)).active;
  assert.deepEqual(inserted.logs,source.active.logs);
  assert.deepEqual(inserted.plan,['dbpress',key,'dbrow']);
  await navigate(q);f=await train(q);
  assert.deepEqual((await settled(q)).active,inserted);
  record({restInsert:key,plan:inserted.plan,kg:inserted.logs[0].kg});
  await ctx.close();return;
 }
 if(name==='rest'){
  const stale=await ctx.newPage();await navigate(stale);
  const other=await train(stale);
  await f.getByText('Reprendre maintenant',{exact:true}).click();
  await settled(q);
  const ok=await head(q);
  await other.getByText('Reprendre maintenant',{exact:true}).click();
  await refused(stale,'CONFLICT');
  assert.deepEqual(await head(q),ok);
  await stale.close();
  await q.evaluate(()=>{
   const proto=IDBObjectStore.prototype,put=proto.put;
   proto.put=function(v,k){proto.put=put;return this.add(v,k)};
  });
  await submit(f,10);
  await q.waitForSelector('#frame',{state:'detached'});
  assert.deepEqual(await head(q),ok);
  record({abort:await q.textContent('#status'),confirmed:ok.rev});
  await q.click('#refresh');f=await train(q);
  await submit(f,10);
  const a=(await settled(q)).active;
  assert.deepEqual(a.logs.map(x=>x.kg),[8,10]);
  const beforeStop=await head(q);
  await f.evaluate(()=>stopSession());
  const stopped=await settled(q);assert(stopped.active.partial);
  await navigate(q);f=await train(q);
  assert.deepEqual(data(await head(q)),stopped);
  await f.evaluate(()=>resumeStopped());
  const resumed=(await settled(q)).active;
  assert(!resumed.partial);assert.deepEqual(resumed.logs,a.logs);
  record({beforeStop:beforeStop.rev,resumed:(await head(q)).rev,kg:resumed.logs.map(x=>x.kg),plan:resumed.plan});
  await f.evaluate(()=>strideRestartSessionNow(true));
  assert.equal((await settled(q)).active.logs.length,0);
  assert.equal((await head(q)).lastEvent,'RESET_EXERCISE');
  await submit(f,11);await settled(q);
  await f.evaluate(()=>strideRestartSessionNow(false));
  const reset=(await settled(q)).active;
  assert.equal(reset.logs.length,0);assert.deepEqual(reset.plan,source.active.originalPlan);
  assert.equal((await head(q)).lastEvent,'RESET');
 }else{
  await f.locator('[onclick="strideAddFinalExtraSet()"]').click();
  const anyway=f.getByText('Ajouter quand même',{exact:true});
  if(await anyway.count())await anyway.click();
  await settled(q);
  await submit(f,12);await settled(q);
  await f.evaluate(()=>{if(d.active.rest)strideFinishExerciseRest(d.active)});
  await settled(q);
  const key=await f.evaluate(()=>{
   const a=d.active,[row]=strideBonusPlan(a,'back');
   strideSetBonusDraft(a,[{k:row.k,group:'back'}]);strideAppendBonus();return row.k;
  });
  let current=(await settled(q)).active;
  assert.equal(current.plan.at(-1),key);
  for(let i=0;i<8&&current.i<current.plan.length;i++){
   if(current.rest)await f.evaluate(()=>strideFinishExerciseRest(d.active));
   await settled(q);await submit(f,9);current=(await settled(q)).active;
  }
  if(current.rest)await f.evaluate(()=>strideFinishExerciseRest(d.active));
  assert(current.logs.some(z=>z.k===key));
  await settled(q);
  await f.locator('[onclick="finish()"]').click();
  const beforeClose=await q.evaluate(()=>token);
  await f.locator('[onclick="commitFeedback()"]').click();
  const closed=await settled(q);
  assert.deepEqual(closed.history.slice(0,-1),source.history);
  assert.deepEqual(closed.history.at(-1).logs,current.logs);
  assert.equal(closed.program.completed,source.program.completed+1);
  assert.equal(closed.active,null);
  const replay=await q.evaluate(async()=>JSON.stringify(QA.project((await QA.read()).h)));
  await assert.rejects(q.evaluate(([t,b])=>QA.save(t,b),[beforeClose,replay]),/CONFLICT/);
  assert.deepEqual(data(await head(q)),closed);
  record({duplicateClosure:'CONFLICT',entries:closed.history.length});
 }
 const saved=await head(q);
 assert.deepEqual(first.profiles.items.neighbor,saved.profiles.items.neighbor);
 await stillLegacy(p);
 if(name==='bonus'){
  await p.locator('[onclick="strideAddFinalExtraSet()"]').click();
  const anyway=p.getByText('Ajouter quand même',{exact:true});
  if(await anyway.count())await anyway.click();
 }else await p.getByRole('button',{name:'Reprendre maintenant',exact:true}).click();
 assert.notDeepEqual(await disk(p),source);assert.deepEqual(await head(q),saved);
 await q.click('#refresh');await refused(q,'LEGACY_CONFLICT');
 await q.click('summary');await q.click('#inspect');
 await q.click('#keep');await q.waitForFunction(n=>token.rev===n,saved.rev+1);
 const stable=await head(q);assert.deepEqual(stable.profiles,saved.profiles);
 const old=await ctx.newPage();await navigate(old);await old.waitForSelector('#frame');
 await old.evaluate(()=>window.oldToken=token);
 await switchTo(q,8);
 await assert.rejects(old.evaluate(()=>QA.favorite(oldToken,{operation:'stale',id:'one',selected:true})),/STALE_JS/);
 await switchTo(q,9);assert.deepEqual(await head(q),stable);
 record({name,rev:saved.rev,event:saved.lastEvent,history:data(saved).history.length,kg:data(saved).history.at(-1).logs?.map(x=>x.kg),neighbor:true,oldWriterIsolated:true,obsolete:'STALE_JS',errors});
 assert.deepEqual(errors,[]);
 await restoreTest(q,browser,stable);
 await ctx.close();
}
async function refused(q,code){
 await q.waitForFunction(c=>document.querySelector('#status').textContent.includes(c),code);
 assert.equal(await q.locator('#frame').count(),0);record({rejected:code});
}
async function restoreTest(q,browser,h){
 const [file]=await Promise.all([q.waitForEvent('download'),q.click('#backup')]);
 const filename=await file.path(),raw=fs.readFileSync(filename,'utf8');
 assert.deepEqual(Object.keys(JSON.parse(JSON.parse(raw).payload).profiles.items),['test']);
 await assert.rejects(q.evaluate(s=>QA.inspect(s),raw.replace('"payload":"','"payload":" ')),/DIGEST/);
 async function preview(p){
  await p.click('summary');await p.setInputFiles('#file',filename);
  await p.waitForFunction(()=>!document.querySelector('#confirm').disabled);
 }
 await preview(q);
 const rival=await q.context().newPage();await navigate(rival);await rival.waitForSelector('#frame');
 const op={id:'one',operation:'race',selected:true};
 const result=await rival.evaluate(o=>QA.favorite(token,o),op);
 assert.equal(result.rev,h.rev+1);
 assert((await rival.evaluate(o=>QA.favorite(token,o),op)).replayed);
 await q.click('#confirm');await refused(q,'CONFLICT');
 const won=await head(q);
 const expected=structuredClone(h.profiles);expected.items.test.data.manualFavorites=['one'];
 assert.deepEqual(won.profiles,expected);
 await q.click('#refresh');await q.waitForSelector('#frame');
 await q.evaluate(()=>document.querySelector('#file').value='');
 await q.setInputFiles('#file',filename);await q.click('#confirm');await refused(q,'RESTORE_CONFLICT');
 assert.deepEqual(await head(q),won);
 const fresh=await browser.newContext();
 await network(fresh,false);
 const p=await fresh.newPage();p.setDefaultTimeout(10000);
 await navigate(p);await p.evaluate(()=>navigator.serviceWorker.ready.then(()=>true));
 await network(fresh,true);await navigate(p);
 await p.waitForFunction(()=>!!token);
 await preview(p);await p.click('#confirm');await p.waitForSelector('#frame');
 const restored=await head(p);
 assert.deepEqual(data(restored),data(h));assert.equal(restored.gyms,h.gyms);
 assert.equal(await p.evaluate(()=>QA.restore(preview.text,token)),'IDENTICAL');
 assert.deepEqual(await head(p),restored);
 record({offlineRestore:h.rev,download:hash(raw),duplicate:'IDENTICAL',tamper:'DIGEST',concurrentFavorite:won.rev,profilesPreserved:true});
 await fresh.close();
 await q.click('#refresh');await q.waitForSelector('#frame');
 await q.evaluate(()=>document.querySelector('#file').value='');
 await q.setInputFiles('#file',filename);
 await q.waitForFunction(()=>!document.querySelector('#confirm').disabled);
 const changed=await rival.evaluate(()=>{
  const key='stride-demo-web-v1-profiles',legacy=JSON.parse(localStorage.getItem(key));
  legacy.items.neighbor.data.history.push({id:'concurrent'});
  localStorage.setItem(key,JSON.stringify(legacy));return localStorage.getItem(key);
 });
 await q.click('#confirm');await refused(q,'LEGACY_CONFLICT');
 assert.equal(await q.evaluate(()=>QA.readLegacy()[0]),changed);
 assert.deepEqual(await head(q),won);
 await q.click('#inspect');await q.click('#keep');await refused(q,'OWNER_DIVERGED');
 assert.deepEqual(await head(q),won);
 record({neighborDuringConfirm:'preserved',isolatedRev:won.rev});
}

(async()=>{
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 origin='http://127.0.0.1:'+server.address().port;
 const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox']});
 try{
 record({browser:browser.version(),base:build.base,html:hash(fs.readFileSync(path.join(src,'index.html')))});
 for(const testName of ['recovery-advisory','reset-options','end-bonus-advisory','extra-series']){
 const out=execFileSync(process.execPath,[path.join(src,'tests/coach-'+testName+'.cjs'),src],{encoding:'utf8'});
 record({testName,out:out.trim().slice(-160)});
 }
 for(const name of (process.argv[2]?[process.argv[2]]:['rest','bonus','pair','insert']))await test(browser,name);
 record({suite:process.argv[2]||'all',complete:true,admission:'HOLD'});
 }finally{await browser.close();server.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
