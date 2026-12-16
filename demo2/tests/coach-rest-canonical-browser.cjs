'use strict';
const fs=require('node:fs'),http=require('node:http'),path=require('node:path'),assert=require('node:assert/strict'),crypto=require('node:crypto'),{chromium}=require('playwright-core');
const root=path.resolve(process.argv[2]),mode=process.argv[3],baseSha=process.argv[4];
assert.equal(crypto.createHash('sha256').update(fs.readFileSync(path.join(root,'index.html'))).digest('hex'),baseSha);
const mime={'.html':'text/html','.css':'text/css','.js':'text/javascript','.json':'application/json','.webp':'image/webp','.svg':'image/svg+xml'};
const srv=http.createServer((q,s)=>{let p=path.join(root,new URL(q.url,'http://127.0.0.1').pathname);if(p.endsWith('/'))p+='index.html';if(!p.startsWith(root+path.sep)||!fs.existsSync(p)||!fs.statSync(p).isFile())return s.writeHead(404).end();s.setHeader('Content-Type',mime[path.extname(p)]||'application/octet-stream');s.setHeader('Cache-Control','no-store');fs.createReadStream(p).pipe(s)});
async function seed(pg){
 return pg.evaluate(()=>{
  const gym='Salle fictive',start=Date.now()-600000,dose={sets:2,reps:'8–12',rest:75,minutes:6},plan=['hip','leg','ham'],prescription=Object.fromEntries(plan.map(k=>[k,{...dose}]));
  d={name:'Profil test',history:[],health:[],photos:[],settings:{},lastDuration:55,goal:95,theme:'green',powerCharacter:'male',focus:'glutes',level:'regular',birthDate:'1990-01-01',
   gym,strideGymConfirmed:true,strideGoalsConfirmed:true,coachScreen:'none',
   program:{id:'fixture',focus:'glutes',secondary:[],frequency:3,weeks:5,completed:0,total:15,started:start-86400000,sessions:[],changes:[],gym},
   active:{programId:'fixture',sessionNumber:1,plan,originalPlan:[...plan],prescription,originalPrescription:structuredClone(prescription),i:0,s:1,rest:Date.now()+150000,start,mins:55,plannedMinutes:55,targetMinutes:55,coachRevision:strideCoachRevision,gym,logs:[{k:'hip',setNumber:1,reps:10,kg:20,feel:'normal',status:'complete',date:start+300000,gym}],deferred:[],skips:[]}};
  profiles={current:'fixture',items:{fixture:{name:d.name,data:d},peer:{name:'Témoin fictif',data:{history:[],marker:'keep'}}}};
  gyms={[gym]:{present:['hip','leg','ham','abduct','kick','cablekick','pec','row','lat','shoulder'],absent:[]}};gymQueue=[];
  localStorage.setItem(profileKey,JSON.stringify(profiles));localStorage.setItem(gymKey,JSON.stringify(gyms));show('train');
  return {keys:strideRestProgramCandidates(d.active).map(x=>x.k),rest:d.active.rest,program:JSON.stringify(d.program)};
 });
}
async function prepare(pg,count){
 await pg.getByRole('button',{name:/Ajouter un exercice/}).tap();
 const dialog=pg.locator('#strideRestInsert[open]');await dialog.waitFor();
 const checks=dialog.getByRole('checkbox');
 assert(await checks.count()>=count,'Fixture must expose two eligible exercises');
 for(let i=0;i<count;i++)await checks.nth(i).check();
 return {dialog,checks,confirm:dialog.locator('[data-rest-confirm]')};
}
const newState=p=>p.evaluate(()=>{const all=JSON.parse(localStorage.getItem(profileKey)),z=all.items.fixture.data;return {raw:localStorage.getItem(profileKey),a:z.active,history:z.history,program:z.program,other:all.items.peer.data}});
(async()=>{
 await new Promise(r=>srv.listen(0,'127.0.0.1',r));
 const base='http://127.0.0.1:'+srv.address().port+'/';
 const browser=await chromium.launch({executablePath:process.env.CHROME_BIN,headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
 try{for(const [scenario,w,h] of [['other-add',390,844],['other-series',844,390],['normal',390,844],...(mode==='candidate'?[['stale-resume',390,844],['stale-resume',844,390]]:[])]){
  const ctx=await browser.newContext({viewport:{width:w,height:h},isMobile:true,hasTouch:true,locale:'fr-FR',serviceWorkers:'block'});
  const errors=[];await ctx.route('**/*',r=>r.request().url().startsWith(base)?r.continue():r.abort());
  const pg=await ctx.newPage();pg.on('pageerror',e=>errors.push(String(e)));
  await pg.goto(base);await pg.waitForFunction(()=>typeof strideOpenRestInsert==='function');
  const orig=await seed(pg);assert(orig.keys.length>=2,JSON.stringify(orig));
  let other=pg, stale=null;
  if(scenario!=='normal'){
   other=await ctx.newPage();other.on('pageerror',e=>errors.push(String(e)));await other.goto(base);
   await other.waitForFunction(()=>!!d.active);await other.evaluate(()=>show('train'));
   stale=await prepare(pg,2);
  }
  if(scenario==='other-add'){
   const ahead=await prepare(other,1);await ahead.confirm.tap();await ahead.dialog.waitFor({state:'detached'});
  }else if(['other-series','stale-resume'].includes(scenario)){
   await other.getByRole('button',{name:'Reprendre maintenant',exact:true}).tap();
   await other.locator('#kg').fill('31');await other.locator('#reps').fill('9');
   await other.locator('#strideWorkSetAction').tap();await other.waitForFunction(()=>d.active.logs.length===2&&d.active.rest>0);
  }else stale=await prepare(pg,2);
  await pg.bringToFront();
  const before=await newState(pg);
  const browserBefore=await pg.evaluate(()=>{window.qaActive=d.active;window.qaCanonicalWrites=0;
   const set=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(k===profileKey)window.qaCanonicalWrites++;return set.call(this,k,v);};
   return {rest:d.active.rest,timer:!!document.querySelector('.stride-pause-timer'),selection:document.querySelectorAll('input[data-rest-pick]:checked').length};});
  assert(browserBefore.timer&&browserBefore.selection===2);
  if(!await stale.confirm.isDisabled())await stale.confirm.tap();
  const after=await newState(pg);
  const ui=await pg.evaluate(()=>({writes:window.qaCanonicalWrites,ref:d.active===window.qaActive,rest:d.active.rest,dialog:!!document.querySelector('#strideRestInsert[open]'),selected:document.querySelectorAll('input[data-rest-pick]:checked').length,status:document.querySelector('#strideRestInsert .stride-rest-write-notice')?.textContent||document.querySelector('[data-rest-insert-status]')?.textContent,halt:document.querySelector('[data-rest-confirm]')?.disabled}));
  if(scenario==='normal'){assert(ui.writes===1&&!ui.dialog&&ui.ref&&ui.rest===orig.rest);assert.deepEqual(after.a.strideRestInserted,orig.keys.slice(0,2));}
  else if(mode==='stock'){
   assert(ui.writes===1&&!ui.dialog&&after.raw!==before.raw,'Stock must reproduce stale write');
   if(scenario==='other-add')assert.equal(before.a.strideRestInserted.length,1);
   if(scenario==='other-series'){assert.equal(before.a.logs.length,2);assert.equal(after.a.logs.length,1);}
  }else{
   assert.equal(after.raw,before.raw);assert.equal(ui.writes,0);assert(ui.ref&&ui.dialog&&ui.selected===2&&ui.halt&&/autre onglet|autre fenêtre/.test(ui.status),JSON.stringify(ui));assert.equal(ui.rest,browserBefore.rest);
   await stale.confirm.evaluate(b=>b.click());assert.equal((await newState(pg)).raw,before.raw);
  }
  assert.deepEqual(after.history,before.history);assert.deepEqual(after.program,before.program);assert.deepEqual(after.other,before.other);
  if(scenario==='stale-resume'){
   assert.equal(before.a.logs.length,2);
   const close=stale.dialog.getByRole('button',{name:'Retour au chrono',exact:true});await close.focus();await pg.keyboard.press('Enter');await stale.dialog.waitFor({state:'detached'});
   const focus=await pg.waitForFunction(()=>document.activeElement?.matches('[data-stride-reload-rest]'),null,{timeout:2500}).then(()=>true).catch(async()=>{throw Error(JSON.stringify(await pg.evaluate(()=>({focused:document.activeElement?.outerHTML?.slice(0,180),reloader:document.querySelector('[data-stride-reload-rest]')?.outerHTML,hidden:document.querySelector('.stride-rest-write-notice')?.hidden}))))});
   const pause=pg.getByRole('button',{name:'Reprendre maintenant',exact:true});
   await pause.tap();
   assert.equal((await newState(pg)).raw,before.raw);
   await pg.getByRole('button',{name:/Ajouter une série à/}).tap();
   assert.equal((await newState(pg)).raw,before.raw);
   pg.once('dialog',d=>d.accept());
   await pg.getByRole('button',{name:'Terminer',exact:true}).tap();
   assert.equal(await pg.locator('#feedbackdialog').count(),0);
   assert.equal((await newState(pg)).raw,before.raw);
   await pg.getByRole('button',{name:'Recharger la séance',exact:true}).tap();
   await pg.waitForFunction(()=>d.active?.logs?.length===2);
   assert.equal((await newState(pg)).raw,before.raw);
   console.log(JSON.stringify({mode,scenario,realButtons:true,reloadRecovered:2,unchangedBytes:true,closeFocus:focus,status:ui.status}));
   assert.deepEqual(errors,[]);
   await ctx.close();continue;
  }
  await pg.reload();await pg.waitForFunction(()=>!!d.active);
  const afterReload=await newState(pg);
  assert.deepEqual(afterReload.a.logs,after.a.logs);assert.deepEqual(afterReload.a.plan,after.a.plan);assert.equal(afterReload.a.rest,after.a.rest);assert.deepEqual(afterReload.history,after.history);
  assert.deepEqual(errors,[]);
  console.log(JSON.stringify({mode,scenario,viewport:[w,h],after:after.a.logs.length,before:before.a.logs.length,insertedBefore:before.a.strideRestInserted,insertedAfter:after.a.strideRestInserted,ui,persisted:afterReload.a.logs.length}));
  await ctx.close();
 }
 if(mode==='stock'){
  const ctx=await browser.newContext({viewport:{width:844,height:390},isMobile:true,hasTouch:true,locale:'fr-FR',serviceWorkers:'block'});
  await ctx.route('**/*',r=>r.request().url().startsWith(base)?r.continue():r.abort());
  const pg=await ctx.newPage();await pg.goto(base);await pg.waitForFunction(()=>typeof strideOpenRestInsert==='function');await seed(pg);
  await pg.getByRole('button',{name:'Voir la séance',exact:true}).tap();
  const dlg=pg.locator('#strideActiveRestSession[open]'),handle=dlg.locator('[data-route-handle]').first();
  await handle.focus();await handle.press('ArrowDown');
  const b=await dlg.getByRole('button',{name:'Retour au chrono',exact:true}).boundingBox();
  console.log(JSON.stringify({stockCompactBack:b,aboveViewport:!!b&&b.y<0}));
  await ctx.close();
 }
 if(mode==='candidate')for(const [w,h] of [[390,844],[844,390]]){
  const ctx=await browser.newContext({viewport:{width:w,height:h},isMobile:true,hasTouch:true,locale:'fr-FR',serviceWorkers:'block'});
  await ctx.route('**/*',r=>r.request().url().startsWith(base)?r.continue():r.abort());
  const pg=await ctx.newPage();
  const errors=[];pg.on('pageerror',e=>errors.push(String(e)));
  pg.on('dialog',async d=>d.message().startsWith('Terminer')?d.accept():d.dismiss());
  await pg.goto(base);await pg.waitForFunction(()=>typeof strideOpenRestInsert==='function');await seed(pg);
  const neighbor=await ctx.newPage();await neighbor.goto(base);await neighbor.waitForFunction(()=>!!d.active);
  await neighbor.evaluate(()=>{
   const disk=JSON.parse(localStorage.getItem(profileKey));
   disk.items.peer.data.history.push({synthetic:true});disk.items.peer.name='Voisin actualisé';
   localStorage.setItem(profileKey,JSON.stringify(disk));
  });
  await neighbor.close();await pg.bringToFront();
  const orig=await newState(pg);assert.deepEqual(orig.other.history,[{synthetic:true}]);
  const series=pg.locator('.stride-rest-extra-set'),resume=pg.getByRole('button',{name:'Reprendre maintenant',exact:true});
  const beginQuota=()=>pg.evaluate(()=>{
   const f=Storage.prototype.setItem;
   window.qaOriginalSet=f;window.qaFailedWrites=0;
   Storage.prototype.setItem=function(k,v){if(k===profileKey){window.qaFailedWrites++;throw new DOMException('quota fixture','QuotaExceededError');}return f.call(this,k,v);};
  });
  const endQuota=()=>pg.evaluate(()=>{Storage.prototype.setItem=window.qaOriginalSet;});
  await beginQuota();await series.tap();
  assert.equal(await series.getAttribute('aria-pressed'),'false');
  assert.equal((await newState(pg)).raw,orig.raw);
  await resume.tap();assert(await resume.isVisible());assert.equal((await newState(pg)).raw,orig.raw);
  await pg.getByRole('button',{name:'Terminer',exact:true}).tap();assert.equal(await pg.locator('#feedbackdialog').count(),0);
  assert.equal((await newState(pg)).raw,orig.raw);assert.match(await pg.locator('.stride-rest-write-notice').first().textContent(),/impossible.*intacte/i);
  await endQuota();await series.tap();assert.equal(await series.getAttribute('aria-pressed'),'true');
  const selected=await newState(pg);assert(selected.a.restSetChoice);assert.equal(selected.a.rest,orig.a.rest);
  await pg.reload();await pg.waitForFunction(()=>!!d.active?.restSetChoice);await pg.evaluate(()=>show('train'));
  assert.equal(await series.getAttribute('aria-pressed'),'true');await series.tap();assert.equal(await series.getAttribute('aria-pressed'),'false');
  assert.equal((await newState(pg)).a.restSetChoice,undefined);
  const view=pg.getByRole('button',{name:'Voir la séance',exact:true});await view.tap();
  const dlg=pg.locator('#strideActiveRestSession[open]'),handle=dlg.locator('[data-route-handle]').first();
  assert(await handle.isVisible());await handle.focus();await handle.press('ArrowDown');
  const moved=await newState(pg);assert.deepEqual(moved.a.plan,['hip','ham','leg']);assert.equal(moved.a.rest,orig.a.rest);
  const back=dlg.getByRole('button',{name:'Retour au chrono',exact:true});
  const box=await back.boundingBox();
  assert(box&&box.y>=0&&box.y+box.height<=h,JSON.stringify({w,h,box}));
  await back.tap();await dlg.waitFor({state:'detached'});assert(await view.isVisible());
  // An old on-disk record can lack the optional Coach revision; the global Coach revision is unchanged.
  await pg.evaluate(()=>{delete d.active.coachRevision;d.active.rest=Date.now()-50;persistProfiles();});
  await pg.reload({waitUntil:'domcontentloaded'});await pg.waitForFunction(()=>!!d.active&&!Object.hasOwn(d.active,'coachRevision'));
  await beginQuota();
  const old=await newState(pg);await pg.evaluate(()=>show('train'));
  assert(await resume.isVisible());await pg.waitForTimeout(550);
  assert.equal(await pg.evaluate(()=>window.qaFailedWrites),1,'automatic expiration must not retry on a timer loop');
  assert.equal((await newState(pg)).raw,old.raw);
  assert.equal(await pg.locator('#clock').textContent(),'00:00');
  await endQuota();await resume.tap();await pg.locator('#strideWorkSetAction').waitFor();
  const final=await newState(pg);assert.equal(final.a.rest,0);assert.deepEqual(final.a.logs,orig.a.logs);
  assert.deepEqual(final.program,orig.program);assert.deepEqual(final.history,orig.history);assert.deepEqual(final.other,orig.other);
  await pg.evaluate(()=>strideFinishExerciseRest(d.active));assert.equal((await newState(pg)).raw,final.raw);
  assert.deepEqual(errors,[]);console.log(JSON.stringify({viewport:[w,h],quotaRetry:true,stopNeverOpenedFalseBilan:true,choiceDurableAndReversible:true,reorderedByKeyboard:true,legacyExpirationOneAttempt:true,replayNoWrite:true,oldRecordActuallyReloaded:true,oldHistoryAndUpdatedNeighborPreserved:true}));
  await ctx.close();
 }
 }finally{await browser.close();srv.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});