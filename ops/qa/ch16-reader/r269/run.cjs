'use strict';
const {refs}=require('../../ch16-pwa/contract.cjs');
const {chromium}=require('playwright');
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),os=require('node:os');
const {execFileSync}=require('node:child_process'),assert=require('node:assert/strict');
const hash=value=>require('node:crypto').createHash('sha256').update(value).digest('hex');
const record=event=>console.log(JSON.stringify(event));
const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'stride-pwa-'));
const root=name=>typeof name==='number'?path.join(tmp,String(name)):path.join(tmp,String(name),'demo2');
let version='main',offline=false,origin;
const mime={'.html':'text/html','.js':'application/javascript','.css':'text/css','.json':'application/json','.webmanifest':'application/manifest+json','.webp':'image/webp','.png':'image/png','.svg':'image/svg+xml'};
const server=http.createServer((req,res)=>{
 if(offline)return req.socket.destroy();
 const url=new URL(req.url,origin);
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
 const result=await p.evaluate(async()=>[BUILD,(await caches.keys()).includes('ch16-review-'+BUILD),navigator.onLine,await fetch('/no-cache').then(()=>true,()=>false)]);
 assert.deepEqual(result,[build,true,false,false]);
 record({offlineShell:result});
}
const build=require('./build.cjs');
const src=build.stage(tmp);
for(const n of [10,11])build.make(tmp,src,n);
const cache={main:fs.readFileSync(path.join(src,'sw.js'),'utf8').match(/const C='([^']+)'/)[1]};
async function rest(browser,inter){
 const {ctx,p,errors}=await ordinary(browser,'rest');
 if(inter){
  await p.evaluate(()=>{delete d.active.restSetChoice;strideFinishExerciseRest(d.active)});
  await submit(p,9);
  await p.evaluate(()=>strideFinishExerciseRest(d.active));await submit(p,10);
 }
 const before=await disk(p);
 const plan=before.active.plan;
 const rows=await p.evaluate(()=>strideRestProgramCandidates(d.active));
 assert.equal(rows.length,5);
 assert.equal(new Set(rows.map(x=>x.k)).size,5);
 await p.click('.stride-rest-add-exercise');
 const boxes=p.locator('[data-rest-pick]');
 assert.equal(await boxes.count(),5);
 assert(await p.locator('[data-rest-confirm]').isDisabled());
 await p.locator('[data-rest-options] [data-stride-picker-art]').first().click();
 await p.waitForSelector('#strideLargeViewer[open]');
 await p.click('#strideLargeViewer header button');
 assert.deepEqual(await disk(p),before);
 await boxes.first().check();
 assert.deepEqual(await disk(p),before);
 await p.click('[data-rest-confirm]');
 const after=await disk(p),a=after.active;
 assert.deepEqual(a.plan,[plan[0],rows[0].k,plan[1]]);
 assert.deepEqual(a.logs,before.active.logs);
 assert.deepEqual(a.originalPlan,before.active.originalPlan);
 assert.deepEqual(a.rest,before.active.rest);
 assert.deepEqual(after.history,before.history);
 assert.deepEqual(after.program,before.program);
 const duplicate=await p.evaluate(row=>strideApplyRestInsert(d.active,[row]),rows[0]);
 assert.equal(duplicate,false);
 assert.deepEqual(await disk(p),after);
 await p.evaluate(()=>{d.active.temporaryUnavailable=Object.keys(E)});
 await p.click('.stride-rest-add-exercise');
 const unavailable=await p.locator('[data-rest-no-complement]').innerText({timeout:3000});
 assert(unavailable);assert.deepEqual(await disk(p),after);
 record({inter,preview:true,unavailable,choices:rows.map(z=>z.k),plan:a.plan,kg:a.logs.map(x=>x.kg),timer:true,duplicate,errors});
 assert.deepEqual(errors,[]);
 await ctx.close();
}
const rows=q=>q.evaluate(()=>archive());
const raw=q=>q.evaluate(()=>legacy());
async function blocked(q,reason){
 await q.waitForFunction(code=>document.querySelector('#status').textContent.includes(code),reason);
 assert(await q.getByRole('heading',{name:'Activation refusée · HOLD'}).isVisible());
 assert(await q.locator('#confirm').isDisabled());
}
async function transition(browser){
 const {ctx,p,errors}=await ordinary(browser,'rest');
 await watch(p);
 const q=await ctx.newPage();await navigate(q);
 await switchTo(q,10);await stillLegacy(p);
 await blocked(q,'WRITER_UNFENCED');
 const initial=await raw(q);
 record({visible:await q.textContent('h1'),reason:await q.textContent('#status')});
 const original=await p.evaluate(()=>JSON.parse(localStorage.getItem(profileKey)));
 const profile=structuredClone(original);
 delete profile.items.neighbor;
 const a=profile.items.test.data.active;
 a.originalPlan=['dbpress','dblateral','dbrow'];a.plan=['dbrow','dbpress','dblateral'];
 a.i=a.s=0;a.pendingSets={dbpress:1};
 Object.assign(a.logs[0],{biset:'A',technique:'super',setNumber:1,status:'complete',partner:'dbrow',afterIndex:0,movedFrom:2});
 const payload=JSON.stringify({profiles:profile,revision:1,lineage:'synthetic',gyms:'{}'});
 const backup=JSON.stringify({format:'qa-r265-profile-1',digest:hash(payload),payload});
 // Native constraint failure before commit, then offline restart.
 await q.evaluate(()=>{
  const proto=IDBObjectStore.prototype,add=proto.add;
  proto.add=function(v){proto.add=add;add.call(this,{...v,id:1});return add.call(this,{...v,id:1})};
 });
 await q.click('#import');await q.waitForFunction(()=>document.querySelector('#status').textContent.includes('Key already'));
 assert.deepEqual(await rows(q),[]);assert.equal(await raw(q),initial);
 await navigate(q);await blocked(q,'WRITER_UNFENCED');
 await q.click('#import');await q.waitForSelector('#copies pre');
 await q.click('#confirm');await blocked(q,'WRITER_UNFENCED');
 const frozen=await rows(q);
 assert.equal(frozen[0].source,initial);
 // Deterministically hold the captured bytes before starting the real transaction.
 await q.evaluate(()=>{
  const original=archive;
  archive=async entry=>{
   if(entry){archive=original;await new Promise(resolve=>window.releaseCapture=resolve)}
   return original(entry);
  };
 });
 await q.click('#import');await q.waitForFunction(()=>!!window.releaseCapture);
 assert.deepEqual(await rows(q),frozen);
 // Real r269 UI writes before the second copy commits.
 await p.getByRole('button',{name:'Reprendre maintenant',exact:true}).click();
 await q.evaluate(()=>releaseCapture());
 await q.waitForSelector('#copies pre:nth-child(2)');
 await blocked(q,'SOURCE_CHANGED');
 record({afterOldWrite:await q.textContent('#status')});
 const edited=await raw(q);
 assert.notEqual(initial,edited);assert.equal((await rows(q))[1].source,initial);
 await navigate(q);await blocked(q,'SOURCE_CHANGED');
 assert.equal(await raw(q),edited);
 await q.setInputFiles('#file',{name:'fixture.json',mimeType:'application/json',buffer:Buffer.from(backup)});
 await q.waitForSelector('#copies pre:nth-child(3)');
 const staged=await rows(q);
 await navigate(q);await blocked(q,'WRITER_UNFENCED');
 assert.deepEqual(await rows(q),staged);
 assert.equal(await raw(q),edited);
 await q.setInputFiles('#file',{name:'retry.json',mimeType:'application/json',buffer:Buffer.from(backup)});
 await q.waitForSelector('#copies pre:nth-child(4)');
 const retry=await rows(q);
 assert.equal(retry[3].backup,backup);
 assert.equal(staged[2].source,edited);assert.equal(staged[2].backup,backup);
 // Synthetic competing old client updates both journals in the confirmation window.
 await p.evaluate(()=>{
  const src=JSON.parse(localStorage.getItem(profileKey));
  for(const k of ['test','neighbor'])src.items[k].data.history.push({id:'parallel-'+k});
  localStorage.setItem(profileKey,JSON.stringify(src));
 });
 await blocked(q,'SOURCE_CHANGED');
 const concurrent=await raw(q);
 assert.notEqual(concurrent,edited);assert.deepEqual(await rows(q),retry);
 await q.click('#import');await q.waitForSelector('#copies pre:nth-child(5)');
 const retained=await rows(q);assert.equal(retained[4].source,concurrent);
 await switchTo(q,11);await blocked(q,'WRITER_UNFENCED');
 assert.equal(await raw(q),concurrent);assert.deepEqual(await rows(q),retained);
 // The old document can still destroy the two competing entries in localStorage.
 await submit(p,10);await blocked(q,'SOURCE_CHANGED');
 const lost=await raw(q);
 assert(!lost.includes('parallel-neighbor')&&!lost.includes('parallel-test'));
 assert(concurrent.includes('parallel-neighbor')&&concurrent.includes('parallel-test'));
 assert.deepEqual(await rows(q),retained);
 await navigate(q);await blocked(q,'SOURCE_CHANGED');
 assert.deepEqual(await rows(q),retained);assert.equal(await raw(q),lost);
 assert.deepEqual(errors,[]);
 record({rollback:'review-only 11',abort:'atomic',legacy:[initial,edited,concurrent,lost].map(hash),
  preserved:retained.map(x=>hash(x.source)),backup:hash(backup),plan:a.plan,kg:a.logs[0].kg,
  movedFrom:a.logs[0].movedFrom,afterIndex:a.logs[0].afterIndex,
  oldLost:['parallel-test','parallel-neighbor'],restoredAutomatically:false,activation:false});
 await ctx.close();
}

(async()=>{
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 origin='http://127.0.0.1:'+server.address().port;
 const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox']});
 try{
 record({browser:browser.version(),base:build.base,worker:hash(fs.readFileSync(path.join(src,'sw.js'))),html:hash(fs.readFileSync(path.join(src,'index.html')))});
 for(const testName of ['recovery-advisory','reset-options','end-bonus-advisory','extra-series']){
 const out=execFileSync(process.execPath,[path.join(src,'tests/coach-'+testName+'.cjs'),src],{encoding:'utf8'});
 record({testName,out:out.trim().slice(-160)});
 }
 require('./rest.cjs')(src,tmp,record);
 if(process.argv[2]!=='rest')await transition(browser);
 await rest(browser,false);await rest(browser,true);
 record({suite:process.argv[2]||'all',complete:true,admission:'HOLD'});
 }finally{await browser.close();server.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
