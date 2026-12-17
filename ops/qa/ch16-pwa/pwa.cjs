'use strict';
const {refs,verify}=require('./contract.cjs');
const {chromium}=require('playwright');
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),os=require('node:os');
const {execFileSync}=require('node:child_process'),assert=require('node:assert/strict');
const hash=value=>require('node:crypto').createHash('sha256').update(value).digest('hex');
const record=event=>console.log(JSON.stringify(event));
const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'stride-pwa-'));
const root=name=>path.join(tmp,name,'demo2');
const witness=require('./witness.cjs');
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
const staged=process.env.QA_RAW!=='1';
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
 if(offline)record({digest,loaded:await p.evaluate(async()=>[typeof strideBisetSecond,await caches.keys(),await caches.match("./index.html").then(r=>r.text()).then(t=>t.includes("function strideBisetSecond"))])});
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
async function test(browser,legacyWrite){
 const {ctx,p,errors}=await setup(browser);
 await change(p,'candidate');
 await prepare(p);
 const source=await disk(p),first=capture(source);
 record({legacyWrite,first});
 assert.deepEqual([first.from,first.after,first.side,first.rank,first.kg],[6,4,'A',1,8]);
 verify({name:'Test',data:source});
 await change(p,'main');
 const back=capture(await disk(p));
 record({back});
 assert.deepEqual(back,first);
 if(legacyWrite==='stale'){
  const newer=await ctx.newPage();
  await navigate(newer);
  await p.evaluate(()=>show('train'));
  await watch(p);
  await change(newer,'candidate');
  await stillLegacy(p);
  await resume(newer);
  await submit(newer,6);
  const b=capture(await disk(newer));
  const saved=await witness.mark(newer);
  assert.equal(b.side,'B');
  await p.getByRole('button',{name:'Reprendre maintenant',exact:true}).click();
  const actual=capture(await disk(newer));
  record({oldRestAfterB:{ab:await witness.compare(newer,saved),b,actual,lost:actual.logs===first.logs}});
  assert.equal(actual.logs,first.logs);
 }else if(legacyWrite){
  await resume(p);await submit(p,6);
  const a=(await disk(p)).active;
  record({legacyLocalWrite:capture(await disk(p)),last:a.logs.at(-1)});
  assert.equal(a.logs.at(-1).kg,6);
  assert.notEqual(a.logs.at(-1).biset,'B');
  await change(p,'candidate');
  assert.equal(await p.evaluate(()=>strideBisetSecond(d.active)),false);
  record({afterLegacyWrite:capture(await disk(p)),isB:await p.evaluate(()=>strideBisetSecond(d.active))});
 }else{
  await change(p,'candidate');
  assert.deepEqual(capture(await disk(p)),first);
  await twoTabs(p,ctx,first);
 }
 assert.deepEqual(errors,[]);
 await ctx.close();
}
(async()=>{
 let browser;
 try{
  extract('main');extract('candidate');
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  origin='http://127.0.0.1:'+server.address().port+'/';
  browser=await chromium.launch({executablePath:process.env.CHROME_BIN,headless:true});
  record({chromium:browser.version(),node:process.version});
  for(const name of (process.argv.slice(2).length?process.argv.slice(2):['cut','rest','bonus','stale','write','clean'])){
   record({scenario:name});
   if(name==='cut')await interruptedInstall(browser);
   else if(name==='rest'||name==='bonus')await ordinary(browser,name);
   else await test(browser,{stale:'stale',write:true,clean:false}[name]);
  }
  record({admission:'HOLD',reason:'Legacy writer and lossy legacy codec'});
  process.exitCode=2;
 }finally{
  if(browser)await browser.close();
  server.close();fs.rmSync(tmp,{recursive:true,force:true});
 }
})().catch(e=>{console.error(e);process.exitCode=1});

async function twoTabs(p,ctx,first){
 await resume(p);
 const q=await ctx.newPage();
 await navigate(q);
 await resume(q);
 const before=await disk(q);
 assert.deepEqual(capture(before),first);
 await submit(p,6);
 const saved=await disk(p),b=capture(saved);
 record({b});
 assert.deepEqual([b.side,b.rank,b.kg,b.journal],['B',1,6,first.journal]);
 assert.deepEqual(saved.active.logs.slice(0,-1),before.active.logs);
 await submit(q,10);
 const after=await disk(q);
 record({staleTab:capture(after)});
 assert.deepEqual(after.active,saved.active);
 await p.close();
 await navigate(q);
 assert.deepEqual(capture(await disk(q)),b);
 await q.evaluate(()=>show('train'));
 await advance(q,false);
 await q.locator('[onclick="finish()"]').click();
 await q.locator('[onclick="commitFeedback()"]').click();
 const closed=await disk(q);
 assert.deepEqual(closed.history.slice(0,-1),saved.history);
 assert.equal(closed.program.completed,before.program.completed);
 assert(!closed.active);
 const rows=closed.history.at(-1).logs.filter(z=>z.biset);
 const sequence=rows.map(z=>[z.biset,z.setNumber,z.k,z.kg]);
 record({sequence,priorJournal:first.journal,finalJournal:hash(JSON.stringify(closed.history))});
 assert.deepEqual(sequence,[1,2,3].flatMap(i=>[['A',i,'dbshoulder',8],['B',i,'hammercurl',i===1?6:8]]));
 await navigate(q);
 assert.deepEqual((await disk(q)).history,closed.history);
 await q.locator(`[onclick="show('history')"]`).first().click();
 await q.locator('[onclick="sessionDetail(2)"]').click();
 const detail=await q.locator('#sessionpage').innerText();
 assert(detail.includes('Superset A')&&detail.includes('Superset B'));
 record({journalVisible:true,entries:closed.history.length,offline:true});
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
 const initial=await disk(p);
 await watch(p);
 const q=await ctx.newPage();
 await navigate(q);
 await change(q,'candidate');
 await stillLegacy(p);
 assert.deepEqual(capture(await disk(q)),capture(initial));
 await q.evaluate(()=>show('train'));
 if(name==='rest'){
  const inserted=await q.evaluate(()=>{
   const a=d.active,row=strideRestProgramCandidates(a)[0];
   if(!row||!strideApplyRestInsert(a,[row]))throw Error('rest insertion unavailable');
   return row.k;
  });
  const added=await disk(q);
  assert(added.active.plan.includes(inserted));
  assert.equal(added.active.rest,initial.active.rest);
  await q.evaluate(()=>stopSession());
  assert((await disk(q)).active.partial);
  await navigate(q);
  await q.evaluate(()=>resumeStopped());
  const resumed=await disk(q);
  assert(!resumed.active.partial);
  assert.deepEqual(resumed.active.logs,initial.active.logs);
  assert(resumed.active.plan.includes(inserted));
  await q.evaluate(()=>strideRestartSessionNow());
  await navigate(q);
  const reset=await disk(q);
  const saved=await witness.mark(q);
  assert.deepEqual(reset.active.plan,initial.active.originalPlan);
  assert.equal(reset.active.logs.length,0);
  assert.deepEqual(reset.history,initial.history);
  await p.getByRole('button',{name:'Reprendre maintenant',exact:true}).click();
  const leaked=await disk(q);
  record({ab:await witness.compare(q,saved),inserted,restPreserved:true,interruptionResumed:true,reset:reset.active.logs.length,staleSetCount:leaked.active.prescription.dbpress.sets,resurrected:leaked.active.logs.length});
  assert.equal(leaked.active.logs.length,1);
  assert.equal(leaked.active.prescription.dbpress.sets,4);
 }else{
  await q.locator('[onclick="finish()"]').click();
  await q.locator('[onclick="commitFeedback()"]').click();
  const closed=await disk(q);
  const saved=await witness.mark(q);
  assert(!closed.active);
  assert.equal(closed.history.length,initial.history.length+1);
  await p.locator('[onclick="strideAddFinalExtraSet()"]').click();
  const anyway=p.getByText('Ajouter quand même',{exact:true});
  if(await anyway.count())await anyway.click();
  const after=await disk(q);
  record({bonus:{ab:await witness.compare(q,saved),entriesBefore:initial.history.length,entriesClosed:closed.history.length,entriesAfter:after.history.length,activeAgain:!!after.active,sets:after.active?.prescription.dbrow.sets}});
  assert.equal(after.history.length,initial.history.length);
  assert.equal(after.active.prescription.dbrow.sets,4);
 }
 assert.deepEqual(errors,[]);
 await ctx.close();
}

// Break a required Cache.addAll download, wait for the real install to fail,
// then navigate offline before allowing a second install on the same origin.
async function interruptedInstall(browser){
 const {ctx,p,errors}=await setup(browser);
 await seed(p);
 await submit(p,8);
 const before=capture(await disk(p));
 await watch(p);
 cut=true;version='candidate';
 const state=await p.evaluate(async()=>{
  const reg=await navigator.serviceWorker.ready;
  const done=new Promise((resolve,reject)=>{
   const timer=setTimeout(()=>reject(Error('install timeout')),25000);
   reg.addEventListener('updatefound',()=>{
    const worker=reg.installing;
    worker.addEventListener('statechange',()=>{
     if(['redundant','activated'].includes(worker.state)){
      clearTimeout(timer);
      resolve(worker.state);
     }
    });
   },{once:true});
  });
  await reg.update();
  return done;
 });
 assert.equal(state,'redundant');
 assert(failures>0);
 assert.equal(await p.evaluate(()=>window.changed),false);
 await network(ctx,true);
 version='main';
 const old=await navigate(p);
 assert.deepEqual(capture(await disk(p)),before);
 cut=false;
 record({installFailed:state,manifestFailures:failures,offlineFallback:old,draft:before});
 await change(p,'candidate');
 assert.deepEqual(capture(await disk(p)),before);
 record({retry:true,identicalDraftAndHistory:true});
 assert.deepEqual(errors,[]);
 await ctx.close();
}
