'use strict';
const {refs}=require('../ch16-pwa/contract.cjs');
const {chromium}=require('playwright');
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),os=require('node:os');
const {execFileSync}=require('node:child_process'),assert=require('node:assert/strict');
const hash=value=>require('node:crypto').createHash('sha256').update(value).digest('hex');
const record=event=>console.log(JSON.stringify(event));
const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'stride-pwa-'));
const root=name=>path.join(tmp,String(name),'demo2');
let version='main',offline=false,origin,cut=false,failures=0;
const mime={'.html':'text/html','.js':'application/javascript','.css':'text/css','.json':'application/json','.webmanifest':'application/manifest+json','.webp':'image/webp','.png':'image/png','.svg':'image/svg+xml'};
const server=http.createServer((req,res)=>{
 if(offline)return req.socket.destroy();
 const url=new URL(req.url,origin);
 if(cut&&url.pathname==='/manifest.webmanifest'){
  failures++;
  return req.socket.destroy();
 }
 const f=path.resolve(root(version),'.'+(url.pathname==='/'?'/index.html':url.pathname));
 if(req.method!=='GET'||!f.startsWith(root(version)+path.sep)||!fs.existsSync(f)||!fs.statSync(f).isFile())return res.writeHead(404).end();
 res.setHeader('Cache-Control','no-store');
 res.setHeader('Content-Type',mime[path.extname(f)]||'application/octet-stream');
 fs.createReadStream(f).pipe(res);
});
const cache={};
const staged=true;
function stage(name){
 const ops=path.join(tmp,name,'ops');
 fs.mkdirSync(ops);
 for(const file of ['build-stride-demo-catalogue.py','stride_catalogue_build.py','stride-official-catalogue.js']){
  fs.writeFileSync(path.join(ops,file),execFileSync('git',['show',refs.main+':ops/'+file],{cwd:__dirname}));
 }
 execFileSync('python3',[path.join(ops,'build-stride-demo-catalogue.py'),root(name)]);
 const worker=path.join(root(name),'sw.js');
 fs.writeFileSync(worker,fs.readFileSync(worker,'utf8').replaceAll('coach-demo2-','stride-demo-current-'));
 if(name==='main')assert.equal(hash(fs.readFileSync(path.join(root(name),'index.html'))),'545a5745e07eddf6997c84c11f811e6539e9d48b200bea4330adfcf77ab5b9fe');
}
function extract(name){
 const dir=path.join(tmp,name);
 fs.mkdirSync(dir);
 const archive=execFileSync('git',['archive',refs[name],'demo2'],{cwd:path.resolve(__dirname,'../../..'),maxBuffer:128*1024*1024});
 execFileSync('tar',['-xf','-','-C',dir],{input:archive});
 if(staged)stage(name);
 const sw=fs.readFileSync(path.join(root(name),'sw.js'));
 cache[name]=sw.toString().match(/const C='([^']+)'/)[1];
 record({staged,name,ref:refs[name],cache:cache[name],worker:hash(sw),html:hash(fs.readFileSync(path.join(root(name),'index.html')))});
}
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
async function change(p,next){
 const ctx=p.context();
 await network(ctx,false);
 await p.evaluate(()=>{
  window.workerChanged=false;
  navigator.serviceWorker.addEventListener('controllerchange',()=>window.workerChanged=true,{once:true});
 });
 version=next;
 const q=await ctx.newPage();
 await navigate(q);
 await q.evaluate(async()=>{const r=await navigator.serviceWorker.ready;await r.update()});
 await ready(q);
 await p.waitForFunction(()=>window.workerChanged);
 await q.close();
 await network(ctx,true);
 const digest=await navigate(p);
 await ready(p);
 const probe=await p.evaluate(async()=>[navigator.onLine,await fetch('/network-only-probe').then(()=>true,()=>false)]);
 assert.deepEqual(probe,[false,false]);
 record({active:cache[next],controllerChanged:true,offlineDocument:digest,network:probe});
}
// Same fictional home profile and UI path as coach-16-r264/natural.cjs.
async function seed(p){
 const prior=fs.readFileSync(path.join(root('candidate'),'tests/coach-biset-browser.cjs'),'utf8');
 const fixture=prior.split('const fixture=`')[1].split('`;')[0];
 await p.evaluate('(()=>{'+fixture+'})()');
}
async function prepare(p){
 await seed(p);
 await p.evaluate(home=>{
   Object.assign(d,{active:null,program:null,strideGymConfirmed:true,strideGoalsConfirmed:true,level:'regular',strideResistanceExperience:'familiar',focus:'muscle',lastDuration:60,coachScreen:'none'});
   if(home){d.gym=strideHome;d.homeMode='classic';d.strideHomeGear={items:['mat','dumbbells','bench'],details:{dumbbells:[4,6,8,10]},custom:[]}}
   gyms[d.gym]={present:['dbrow','dbpress','hammercurl','dblateral','dbshoulder','curl','tri','press','row','leg','shoulder','legext','ham','pec','lat','pal'],absent:[]};
   // Only the prior history and equipment are fixtures. Never replace the generated plan.
   const keys=gyms[d.gym].present;
   for(const h of d.history){
     h.end-=14*86400000;
     h.start-=14*86400000;
     h.gym=d.gym;
     h.originalPrescription=Object.fromEntries(keys.map(k=>[k,{sets:3,reps:k==="dbrow"?"8–10 par côté":"8–10",rest:60,minutes:6}]));
     h.logs=keys.flatMap(k=>[1,2,3].map(setNumber=>({k,gym:d.gym,status:"complete",setNumber,kg:8,reps:9,feel:"normal"})));
   }
   save();show('home');
 },true);
 const click=selector=>p.locator(selector).first().click();
 await click('[onclick="goalEditor(true)"]');
 await p.fill('#goaltext','Prendre du muscle');
 await p.selectOption('#preferredfreq','3');
 await click('[onclick="saveGoals()"]');
 await click('[onclick="goalEditor()"]');
 await click('[onclick="strideOnceDialog()"]');
 await p.selectOption('#onceFocus','upper');
 await click('[onclick="strideSaveOnce()"]');
 await click('[onclick="start()"]');
 await p.waitForFunction(()=>!!d.active);
 await advance(p,true);
}
async function advance(p,toPair){
 await p.evaluate(toPair=>{
  const el=id=>document.getElementById(id);
  for(let n=0;n<80;n++){
   const a=d.active,k=a.plan[a.i];
   if(!k&&!toPair)return;
   if(!k||a.partial)throw Error('unexpected end');
   if(a.rest){strideFinishExerciseRest(a);continue}
   if(strideUsesEffortClock(k)){
    if(!a.cardioTimer)strideCardioPrimary();
    const t=a.cardioTimer,ms=t.end-t.start;
    t.start=Date.now()-ms;t.end=Date.now();log();continue;
   }
   const button=document.querySelector(toPair?'[data-choice="super"][data-partner]':'[data-choice="super"]');
   if(button){el('strideMethodLabel').click();button.click()}
   el('kg').value=8;el('reps').value=strideMethodDose(a,k)?.low||9;el('feel').value='normal';
   el('strideWorkSetAction').click();
   if(toPair&&d.active.logs.at(-1).biset==='A')return;
  }
  throw Error('loop');
 },toPair);
}
const disk=p=>p.evaluate(()=>JSON.parse(localStorage.getItem(profileKey)).items.test.data);
function capture(data){
 const a=data.active,z=a.logs.at(-1);
 return {plan:a.plan,i:a.i,s:a.s,pending:a.pendingSets,rank:z.setNumber,side:z.biset,from:z.movedFrom,after:z.afterIndex,kg:z.kg,logs:hash(JSON.stringify(a.logs)),journal:hash(JSON.stringify(data.history))};
}
async function resume(p){
 await p.evaluate(()=>show('train'));
 const button=p.getByRole('button',{name:'Reprendre maintenant',exact:true});
 if(await button.count())await button.click();
 await p.locator('#kg').waitFor();
}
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
function release(build){
 const dir=root(build);
 fs.mkdirSync(dir,{recursive:true});
 for(const name of ['sw.js','store.js','index.html','reader.js','manifest.webmanifest']){
  const src=build===1?execFileSync('git',['show','b78ebd8060009a8d0b4c5883541e8609816643f7:ops/qa/ch16-reader/'+name],{cwd:__dirname,encoding:'utf8'}):fs.readFileSync(path.join(__dirname,name),'utf8');
  fs.writeFileSync(path.join(dir,name),src.replaceAll('__BUILD__',String(build)));
 }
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
async function clickRev(p,id,rev){
 await p.click('#'+id);
 await p.waitForFunction(n=>document.querySelector('#status').textContent.endsWith('Révision '+n),rev);
}
async function reject(p,code,token,cmd){
 const err=await p.evaluate(async([t,c])=>QA.commit(t,c).then(()=>null,e=>e.message),[token,cmd]);
 assert.equal(err,code);record({rejected:code,cmd});
}
async function pairSource(browser){
 const {ctx,p,errors}=await setup(browser);
 await change(p,'candidate');
 await prepare(p);
 await change(p,'main');
 await p.evaluate(()=>show('train'));
 return {ctx,p,errors};
}
async function test(browser,name){
 const {ctx,p,errors}=name==='pair'?await pairSource(browser):await ordinary(browser,name);
 const source=await disk(p);
 await watch(p);
 const q=await ctx.newPage();await navigate(q);
 await switchTo(q,4);await stillLegacy(p);
 const before=await q.evaluate(()=>QA.readLegacy());
 if(name==='rest')await blockedImport(q,before);
 await clickRev(q,'import',1);
 const imported=await head(q);
 assert.deepEqual(imported.raw,before);
 assert.deepEqual(imported.profiles,JSON.parse(before[0]||before[1]));
 assert.deepEqual(imported.profiles.items.test.data,source);
 assert.equal(imported.proof.digest,hash(before[0]||before[1]));
 await q.evaluate(async()=>{
  const snapshot=await QA.read();
  if(!QA.equal(snapshot.h.raw,QA.readLegacy()))throw Error('divergent raw bytes');
 });
 assert.equal(imported.proof.length,Buffer.byteLength(before[0]||before[1]));
 assert.deepEqual(await q.evaluate(()=>QA.readLegacy()),before);
 assert.equal(await q.evaluate(()=>QA.importOnce(BUILD).catch(e=>e.message)),'ALREADY_IMPORTED');
 assert(await q.isDisabled('#B1'));
 const old=await q.evaluate(()=>token);
 await reject(q,'DISABLED',old,'B1');
 record({scenario:name,imported:imported.proof,allFieldsEqual:true,techniques:false});
 if(name==='pair'){
  await provenance(q,imported);
  const frozen=await ctx.newPage();await navigate(frozen);
  await switchTo(q,5);
  await reject(frozen,'STALE_JS',old,'RESET');
  await frozen.close();
  await clickRev(q,'B1',2);
  const b=(await head(q)).profiles.items.test.data.active;
  assert.deepEqual(b.logs.slice(-2).map(z=>[z.biset,z.setNumber,z.kg]),[['A',1,8],['B',1,6]]);
  assert.deepEqual(b.plan.slice(4,7),['dbshoulder','hammercurl','dblateral']);
  assert.equal(b.pendingSets.hammercurl,1);
 }else if(name==='rest'){
  await transactionChecks(ctx,q);
  await clickRev(q,'RESET',3);
  const a=(await head(q)).profiles.items.test.data.active;
  assert.equal(a.logs.length,0);
  assert.deepEqual(a.plan,source.active.originalPlan);
  assert.deepEqual(a.prescription,source.active.originalPrescription);
 }else{
  await clickRev(q,'CLOSE',2);
  const d=(await head(q)).profiles.items.test.data;
  assert.deepEqual(d.history.slice(0,-1),source.history);
  assert.deepEqual(d.history.at(-1).logs,source.active.logs);
  assert.equal(d.active,null);
  assert.equal(d.program.completed,source.program.completed+1);
  await reject(q,'CONFLICT',old,'CLOSE');
 }
 const saved=await head(q),backup=await q.evaluate(()=>QA.backup());
 const [download]=await Promise.all([q.waitForEvent('download'),q.click('#backup')]);
 assert.equal(fs.readFileSync(await download.path(),'utf8'),backup);
 assert.deepEqual(saved.profiles.items.neighbor,imported.profiles.items.neighbor);
 if(name==='pair')record({pair:saved.profiles.items.test.data.active.logs.slice(-2).map(z=>[z.k,z.biset,z.setNumber,z.kg]),pending:saved.profiles.items.test.data.active.pendingSets});
 assert.deepEqual(await q.evaluate(async raw=>(await QA.inspect(raw)).data,backup),saved.profiles.items.test.data);
 await stillLegacy(p);
 if(name==='bonus'){
  await p.locator('[onclick="strideAddFinalExtraSet()"]').click();
  const anyway=p.getByText('Ajouter quand même',{exact:true});
  if(await anyway.count())await anyway.click();
 }else await p.getByRole('button',{name:'Reprendre maintenant',exact:true}).click();
 const legacy=await disk(p);
 assert.notDeepEqual(legacy,source);
 if(name==='bonus')assert.equal(legacy.active.prescription.dbrow.sets,4);
 if(name==='rest')assert.equal(legacy.active.prescription.dbpress.sets,4);
 assert.deepEqual(await head(q),saved);
 assert.equal(await q.evaluate(()=>QA.backup()),backup);
 await reject(q,'LEGACY_CONFLICT',await q.evaluate(()=>token),'RESET');
 await q.locator('details').last().locator('summary').click();
 await q.click('#inspect');
 await q.waitForFunction(()=>document.querySelector('#legacy').textContent.length>0);
 const viewed=await q.evaluate(()=>JSON.parse(document.querySelector('#legacy').textContent));
 assert.deepEqual(viewed.original,before);
 assert.deepEqual(viewed.current,await q.evaluate(()=>QA.readLegacy()));
 assert.deepEqual(await head(q),saved);
 const priorToken=await q.evaluate(()=>token);
 const stale=await ctx.newPage();await navigate(stale);
 const staleToken=await stale.evaluate(async()=>{const {h,f}=await QA.read();return {rev:h.rev,epoch:f.epoch,build:BUILD}});

 await switchTo(q,6);
 assert.deepEqual(await head(q),saved);
 await reject(q,'STALE_JS',priorToken,'RESET');
 await reject(stale,'STALE_JS',staleToken,'B1');
 await stale.close();
 assert(await q.isDisabled('#B1'));
 assert(await q.isDisabled('#keep'));
 await q.locator('details').last().locator('summary').click();
 await q.click('#inspect');
 await clickRev(q,'keep',saved.rev+1);
 await navigate(q);
 const kept=await head(q);
 assert.deepEqual(kept.profiles,saved.profiles);
 const archived=await q.evaluate(async bytes=>{const doc=await QA.inspect(bytes);return [doc.rev,doc.readonly,doc.data]},backup);
 assert.deepEqual(archived,[saved.rev,true,saved.profiles.items.test.data]);
 record({backupRevisions:[imported.rev,saved.rev,kept.rev],digest:hash(backup),verifiedAfterFallback:true});
 assert.equal(kept.rev,saved.rev+1);
 assert.equal(await q.evaluate(()=>QA.importOnce(BUILD).catch(e=>e.message)),'ALREADY_IMPORTED');
 assert.deepEqual(await q.evaluate(()=>QA.readLegacy()),viewed.current);
 const d=kept.profiles.items.test.data;
 assert.deepEqual(kept.profiles.items.neighbor,imported.profiles.items.neighbor);
 assert.deepEqual(d.history.slice(0,source.history.length),source.history);
 record({name,legacyLogs:legacy.active.logs.length,activeLogs:d.active?.logs.length??null,
  previousJournalIntact:true,neighbor:name==='pair'?'not seeded':'unchanged',legacyJournal:legacy.history.length,activeJournal:d.history.length,isolatedDigest:hash(JSON.stringify(d)),
  unchangedAfterLegacyWrite:true,readOnly:true,rollback:6,rev:kept.rev});
 assert.deepEqual(errors,[]);
 await ctx.close();
}
async function transactionChecks(ctx,q){
 const t=await q.evaluate(()=>token);
 const r=await ctx.newPage();await navigate(r);
 const before=await head(q);
 // Cause a real IndexedDB constraint violation after staging both writes.
 const failure=await q.evaluate(async t=>{
  const put=IDBObjectStore.prototype.put;
  try{
   IDBObjectStore.prototype.put=function(v,k){
    const out=put.call(this,v,k);
    if(k==='head')this.add('duplicate','head');
    return out;
   };
   return await QA.commit(t,'EXTRA').then(()=>null,e=>e.name);
  }finally{IDBObjectStore.prototype.put=put}
 },t);
 assert.equal(failure,'ConstraintError');
 assert.deepEqual(await head(q),before);
 await navigate(q);
 const both=await Promise.all([q,r].map(tab=>tab.evaluate(async t=>QA.commit(t,'EXTRA').catch(e=>e.message),t)));
 assert.deepEqual(both.map(String).sort(),['2','CONFLICT']);
 const after=await head(q);
 assert.equal(after.profiles.items.test.data.active.prescription.dbpress.sets,4);
 assert.equal(after.profiles.items.test.data.active.rest,before.profiles.items.test.data.active.rest);
 await r.close();await q.click('#refresh');
 await q.waitForFunction(()=>token.rev===2);
 record({abort:failure,unchanged:true,retry:both,restPreserved:true});
}
async function provenance(q,h){
 const a=h.profiles.items.test.data.active;
 const vm=require('node:vm');
 for(const name of ['main','base','candidate']){
  const g={TextEncoder,structuredClone};
  vm.runInNewContext(execFileSync('git',['show',refs[name]+':demo2/backup-core.js'],{cwd:__dirname,encoding:'utf8'}),g);
  const bytes=JSON.stringify(g.StrideBackupCore.snapshot(structuredClone(h.profiles.items.test)));
  const view=await q.evaluate(async raw=>{
   const r=await QA.inspect(raw);
   return [r.kind,r.readonly,await QA.sha(raw)];
  },bytes);
  assert.deepEqual(view,[name==='candidate'?'pair':'inconsistent',true,hash(bytes)]);
  record({codec:name,classification:view[0],readonly:view[1],digest:view[2]});
 }
 assert.deepEqual(await head(q),h);
 const cases=await q.evaluate(a=>{
  const mutations=[
   x=>delete x.logs.at(-1).afterIndex,x=>delete x.logs.at(-1).movedFrom,
   x=>x.logs.at(-1).movedFrom='6',x=>x.logs.at(-1).afterIndex=-1,
   x=>x.logs.at(-1).movedFrom=5,x=>x.logs.at(-1).movedFrom=80,
   x=>x.logs.at(-1).partner='dbpress',x=>x.logs.at(-1).setNumber=2,
   x=>x.pendingSets.dbshoulder=2,x=>x.originalPlan.reverse(),
   x=>x.plan.reverse(),x=>x.logs.at(-1).biset='B',x=>x.logs.at(-1).kg=NaN
  ];
  return mutations.map(m=>{const x=structuredClone(a);m(x);try{QA.pair(x);return false}catch{return true}});
 },a);
 assert(cases.every(Boolean));
 const snap=await q.evaluate(()=>QA.backup());
 const result=await q.evaluate(async snap=>{
  const parsed=await QA.inspect(snap),bad=JSON.parse(snap);
  bad.payload+=' ';
  return [parsed.rev,await QA.inspect(JSON.stringify(bad)).catch(e=>e.message),parsed.readonly];
 },snap);
 assert.deepEqual(result,[1,'DIGEST',true]);
 record({malformedRejected:cases.length,backup:result});
}
(async()=>{
 let browser;
 try{
  extract('main');extract('candidate');[1,4,5,6].forEach(release);
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  origin='http://127.0.0.1:'+server.address().port+'/';
  browser=await chromium.launch({executablePath:process.env.CHROME_BIN||'/usr/bin/chromium'});
  record({chromium:browser.version(),node:process.version});
  for(const name of (process.argv.length>2?process.argv.slice(2):['contract','rest','bonus','pair'])){
   if(name==='contract')await contract(browser);else await test(browser,name);
  }
  record({prototype:'verified locally',admission:'HOLD'});
 }finally{
  if(browser)await browser.close();
  server.close();fs.rmSync(tmp,{recursive:true,force:true});
 }
})().catch(e=>{console.error(e);process.exitCode=1});

async function blockedImport(p,before){
 // Inject only the refusal. The transaction and its rollback are native.
 const error=await p.evaluate(async()=>{
  const add=IDBObjectStore.prototype.add;
  try{
   IDBObjectStore.prototype.add=function(value,key){
    if(key==='revision:1')throw new DOMException('QA refusal','QuotaExceededError');
    return add.call(this,value,key);
   };
   return await QA.importOnce(BUILD).then(()=>null,e=>e.name);
  }finally{IDBObjectStore.prototype.add=add}
 });
 assert.equal(error,'QuotaExceededError');
 assert.equal(await head(p),undefined);
 assert.deepEqual(await p.evaluate(()=>QA.readLegacy()),before);
 record({injectedRefusal:error,emptyHead:true,legacyUnchanged:true});
}

// Exercise the exact previous QA writer and the independent Codex 2 decoder.
async function contract(browser){
 const ref='f3d5c67078747ceb110912ec2d200b033b0566e5';
 const moduleText=execFileSync('git',['show',ref+':demo2/onestride-creations.js'],{cwd:__dirname,encoding:'utf8'});
 const decoder=await browser.newPage();
 await decoder.evaluate(()=>{window.E={}});
 await decoder.addScriptTag({content:moduleText});
 const manualLibrary={version:1,owner:'test',revision:7,models:[{
  id:'qa-model',venueRef:'Salle test',draft:{version:1,title:'Tirage',venueId:'current',
   exercises:[{occurrence:'row1',exercise:'dbrow',mode:'reps',restAfter:60,series:[{rest:60,reps:9,kg:8}]}]}
 }]};
 const decode=data=>decoder.evaluate(data=>StrideCreations.snapshot('test',data),data);
 const fixture=await decode({manualLibrary,manualFavorites:[]});
 assert.deepEqual(fixture.manualLibrary,manualLibrary);
 const {ctx,p,errors}=await ordinary(browser,'rest');
 await p.evaluate(f=>{Object.assign(d,f);save()},fixture);
 const old=await ctx.newPage();await navigate(old);await switchTo(old,1);
 await clickRev(old,'import',1);
 const baseline=await head(old),oldToken=await old.evaluate(()=>token);
 const a=await ctx.newPage();await navigate(a);
 await switchTo(a,4);
 await reject(old,'STALE_JS',oldToken,'EXTRA');
 assert.deepEqual(await head(a),baseline);
 assert.equal(await a.evaluate(()=>QA.importOnce(BUILD).catch(e=>e.message)),'ALREADY_IMPORTED');
 const b=await ctx.newPage();await navigate(b);
 const ticket=page=>page.evaluate(async()=>QA.ticket(await QA.read(),BUILD));
 const initial=await ticket(a);
 const req={operation:'qa-fav-1',selected:true,id:'qa-model'};
 const favorite=(tab,t,op)=>tab.evaluate(([t,op])=>QA.favorite(t,op).catch(e=>e.message),[t,op]);
 const extra=(tab,t)=>tab.evaluate(t=>QA.commit(t,'EXTRA').catch(e=>e.message),t);
 for(const [t,op,code] of [
  [{...initial,owner:'neighbor'},req,'OWNER'],
  [{...initial,attempt:0},req,'ATTEMPT'],
  [initial,{...req,history:[]},'SHAPE'],
  [initial,{...req,active:null},'SHAPE'],
  [initial,{...req,id:'absent'},'MODEL']
 ])assert.equal(await favorite(b,t,op),code);
 assert.deepEqual(await head(a),baseline);
 const race=await Promise.all([favorite(b,initial,req),extra(a,initial)]);
 assert.equal(race.filter(x=>x==='CONFLICT').length,1);
 const second=await ticket(a);
 const accepted=race[0]==='CONFLICT'?second:initial;
 if(race[0]==='CONFLICT')assert.deepEqual(await favorite(b,second,req),{rev:3,replayed:false});
 else assert.equal(await extra(a,second),3);
 const saved=await head(a);
 await reject(a,'ATTEMPT',{...await ticket(a),attempt:null},'RESET');
 await reject(a,'OWNER',{...await ticket(a),owner:'neighbor'},'RESET');
 const expected=structuredClone(baseline.profiles);
 expected.items.test.data.manualFavorites=['qa-model'];
 expected.items.test.data.active.prescription.dbpress.sets++;
 assert.equal(saved.rev,3);
 assert.deepEqual(saved.profiles,expected);
 assert.deepEqual(await decode(saved.profiles.items.test.data),expected.items.test.data);
 await decoder.close();
 assert.deepEqual(await favorite(b,accepted,req),{rev:accepted.rev+1,replayed:true});
 assert.equal(await favorite(b,accepted,{...req,selected:false}),'OPERATION_REUSED');
 assert.deepEqual(await head(a),saved);
 // A background legacy writer changes a sidecar, then a different profile.
 await p.evaluate(()=>localStorage.setItem('onestride.manual.templates.v1:neighbor','{"revision":8}'));
 const pending=await ticket(a);
 await reject(a,'LEGACY_CONFLICT',pending,'RESET');
 await reject(a,'LIBRARY_DIVERGED',pending,'KEEP');
 await p.evaluate(()=>{
  localStorage.removeItem('onestride.manual.templates.v1:neighbor');
  const obj=JSON.parse(localStorage.getItem(profileKey));
  obj.items.test.data.history.push({id:'legacy-entry'});
  localStorage.setItem(profileKey,JSON.stringify(obj));
 });
 await reject(a,'JOURNAL_DIVERGED',await ticket(a),'KEEP');
 await p.evaluate(()=>{
  const obj=JSON.parse(localStorage.getItem(profileKey));
  obj.items.neighbor.data.history.push({id:'outside'});
  localStorage.setItem(profileKey,JSON.stringify(obj));
 });
 await reject(a,'SOURCE_CHANGED',pending,'KEEP');
 const drift=await ticket(b);
 await reject(a,'OWNER_DIVERGED',drift,'KEEP');
 assert.equal(await favorite(b,drift,{...req,operation:'qa-fav-2',selected:false}),'LEGACY_CONFLICT');
 await navigate(a);
 assert.deepEqual(await head(a),saved);
 record({contract:ref,decoderSHA256:hash(moduleText),oldWriter:'b78ebd8',race,rev:saved.rev,
  replayWithoutWrite:true,ownerAttemptAndPayloadRejected:true,sidecarAndNeighborBlocked:true,
  series:saved.profiles.items.test.data.active.logs.length,journal:saved.profiles.items.test.data.history.length,
  exactProfilesExceptFavoriteAndExtra:true,decoderRoundTrip:true});
 assert.deepEqual(errors,[]);
 await ctx.close();
}
