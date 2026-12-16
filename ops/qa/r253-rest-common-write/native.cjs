'use strict';
const fs=require('node:fs'),http=require('node:http'),path=require('node:path'),assert=require('node:assert/strict'),crypto=require('node:crypto'),{chromium}=require('playwright-core');
const root=path.resolve(process.argv[2]),mode=process.argv[3],baseSha=process.argv[4];
assert.equal(crypto.createHash('sha256').update(fs.readFileSync(path.join(root,'index.html'))).digest('hex'),baseSha);
const mime={'.html':'text/html','.css':'text/css','.js':'text/javascript','.json':'application/json','.webp':'image/webp','.svg':'image/svg+xml'};
const srv=http.createServer((q,s)=>{let p=path.join(root,new URL(q.url,'http://127.0.0.1').pathname);if(p.endsWith('/'))p+='index.html';if(!p.startsWith(root+path.sep)||!fs.existsSync(p)||!fs.statSync(p).isFile())return s.writeHead(404).end();s.setHeader('Content-Type',mime[path.extname(p)]||'application/octet-stream');s.setHeader('Cache-Control','no-store');fs.createReadStream(p).pipe(s)});
async function seed(pg,legacy=''){
 return pg.evaluate(legacy=>{
  const gym='Salle fictive',start=Date.now()-600000,dose={sets:2,reps:'8–12',rest:75,minutes:6},plan=['hip','leg','ham'],prescription=Object.fromEntries(plan.map(k=>[k,{...dose}]));
  d={name:'Profil test',history:[],health:[],photos:[],settings:{},lastDuration:55,goal:95,theme:'green',powerCharacter:'male',focus:'glutes',level:'regular',birthDate:'1990-01-01',
   gym,strideGymConfirmed:true,strideGoalsConfirmed:true,coachScreen:'none',
   program:{id:'fixture',focus:'glutes',secondary:[],frequency:3,weeks:5,completed:0,total:15,started:start-86400000,sessions:[],changes:[],gym},
   active:{programId:'fixture',sessionNumber:1,plan,originalPlan:[...plan],prescription,originalPrescription:structuredClone(prescription),i:0,s:1,rest:Date.now()+(legacy==='legacy-conflict'?8500:legacy?2600:150000),start,mins:55,plannedMinutes:55,targetMinutes:55,coachRevision:legacy?'0.3.124':strideCoachRevision,gym,logs:[{k:'hip',setNumber:1,reps:10,kg:20,feel:'normal',status:'complete',date:start+300000,gym}],deferred:[],skips:[]}};
  profiles={current:'fixture',items:{fixture:{name:d.name,data:d},peer:{name:'Témoin fictif',data:{history:[],marker:'keep'}}}};
  gyms={[gym]:{present:['hip','leg','ham','abduct','kick','cablekick','pec','row','lat','shoulder'],absent:[]}};gymQueue=[];
  localStorage.setItem(profileKey,JSON.stringify(profiles));localStorage.setItem(gymKey,JSON.stringify(gyms));show('train');
  return {keys:strideRestProgramCandidates(d.active).map(x=>x.k),rest:d.active.rest,program:JSON.stringify(d.program)};
 },legacy);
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
 try{for(const [scenario,w,h] of [['other-add',390,844],['other-series',844,390],['normal',390,844],...(mode==='candidate'?[['other-extra-choice',390,844],['quota',390,844],['legacy-expiry',390,844],['legacy-conflict',390,844],['legacy-migration',390,844],['machine-conflict',390,844],['machine-normal',390,844]]:[])]){
  const ctx=await browser.newContext({viewport:{width:w,height:h},isMobile:true,hasTouch:true,locale:'fr-FR',serviceWorkers:'block'});
  const errors=[];await ctx.route('**/*',r=>r.request().url().startsWith(base)?r.continue():r.abort());
  const pg=await ctx.newPage();pg.on('pageerror',e=>errors.push(String(e)));
  await pg.goto(base);await pg.waitForFunction(()=>typeof strideOpenRestInsert==='function');pg.on('dialog',d=>d.accept());
  const orig=await seed(pg,['legacy-conflict','legacy-expiry'].includes(scenario)?scenario:'');assert(orig.keys.length>=2,JSON.stringify(orig));
  if(scenario==='legacy-migration'){
   await pg.evaluate(()=>{
    localStorage.setItem(legacyStorageKey+'-profiles',localStorage.getItem(profileKey));
    localStorage.setItem(legacyStorageKey+'-gyms',localStorage.getItem(gymKey));
    localStorage.removeItem(profileKey);localStorage.removeItem(gymKey);localStorage.removeItem(strideStorageKey+'-migration-complete');
   });
   await pg.reload();await pg.waitForFunction(()=>!!d.active);
   assert(await pg.evaluate(()=>localStorage.getItem(strideStorageKey+'-migration-complete')==='1'&&key===strideStorageKey));
   await pg.getByRole('button',{name:/Reprendre l’exercice|Reprendre →/}).first().tap();
   const pk=await prepare(pg,2);await pk.confirm.tap();await pk.dialog.waitFor({state:'detached'});
   const recovered=await newState(pg);assert.deepEqual(recovered.a.strideRestInserted,orig.keys.slice(0,2));
   assert.equal(recovered.a.rest,orig.rest);assert.equal(recovered.a.logs.length,1);
   await pg.reload();await pg.waitForFunction(()=>!!d.active);assert.deepEqual((await newState(pg)).a.strideRestInserted,recovered.a.strideRestInserted);
   console.log(JSON.stringify({mode,scenario,nativeLegacyKeyMigrated:true,normalInsert:true,historyPreserved:true}));
   assert.deepEqual(errors,[]);await ctx.close();continue;
  }
  if(scenario.startsWith('machine-')){
   await pg.evaluate(()=>{
    const a=d.active;a.i=1;a.s=0;a.logs.push({...a.logs[0],setNumber:2,kg:22});
    a.deferred=['ham'];a.pendingSets={ham:0};a.occupiedAttemptAt={ham:a.start};
    save();show('train');
   });
   if(scenario==='machine-conflict'){
    const fresh=await ctx.newPage();fresh.on('pageerror',e=>errors.push(String(e)));await fresh.goto(base);await fresh.waitForFunction(()=>!!d.active);await fresh.evaluate(()=>show('train'));
    await fresh.getByRole('button',{name:'Reprendre maintenant',exact:true}).tap();await fresh.locator('#kg').fill('37');await fresh.locator('#reps').fill('10');
    await fresh.locator('#strideWorkSetAction').tap();await fresh.waitForFunction(()=>d.active.logs.length===3&&d.active.rest>0);
   }
   await pg.bringToFront();
   const beforeMachine=await newState(pg);
   await pg.getByRole('button',{name:'Machine libérée',exact:true}).tap();
   await pg.getByRole('button',{name:/Garder l’exercice en cours/}).tap();
   const afterMachine=await newState(pg);
   if(scenario==='machine-conflict'){
    assert.equal(afterMachine.raw,beforeMachine.raw);assert.equal(afterMachine.a.logs.length,3);
    assert.match(await pg.locator('[data-stride-recovery-write-status]').textContent(),/autre onglet/);
   }else{
    assert.equal(afterMachine.a.logs.length,2);assert.equal(afterMachine.a.rest,orig.rest);
    assert.equal(afterMachine.a.occupiedAttemptAt.ham,undefined);assert.deepEqual(afterMachine.a.pendingSets,beforeMachine.a.pendingSets);
   }
   assert.deepEqual(afterMachine.history,beforeMachine.history);assert.deepEqual(afterMachine.other,beforeMachine.other);
   await pg.reload();await pg.waitForFunction(()=>!!d.active);assert.deepEqual((await newState(pg)).a.logs,afterMachine.a.logs);
   console.log(JSON.stringify({mode,scenario,updatedOtherPreserved:beforeMachine.a.logs.length===afterMachine.a.logs.length,successOrRefusal:scenario.endsWith('conflict')?'refusal':'success'}));
   assert.deepEqual(errors,[]);await ctx.close();continue;
  }
  if(scenario==='legacy-expiry'){
   await pg.waitForFunction(()=>d.active?.rest===0,undefined,{timeout:8000});
   const v=await newState(pg);assert.equal(v.a.rest,0);assert.equal(v.a.logs.length,1);assert.equal(v.history.length,0);
   await pg.reload();await pg.waitForFunction(()=>!!d.active);
   assert.equal((await newState(pg)).a.rest,0);
   console.log(JSON.stringify({scenario,mode,normalAutoExpiryOldRevision:true,logs:v.a.logs.length}));
   assert.deepEqual(errors,[]);await ctx.close();continue;
  }
  if(scenario==='quota'){
   const addSet=pg.getByRole('button',{name:/Ajouter une série/});
   await addSet.tap();assert.equal(await addSet.getAttribute('aria-pressed'),'true');
   const staged=await newState(pg);assert(staged.a.restSetChoice);assert.equal(staged.a.rest,orig.rest);
   await pg.evaluate(()=>{const original=Storage.prototype.setItem;window.qaQuota=true;
     Storage.prototype.setItem=function(k,v){if(k===profileKey&&window.qaQuota)throw new DOMException('QA quota','QuotaExceededError');return original.call(this,k,v);}});
   await pg.getByRole('button',{name:'Reprendre maintenant',exact:true}).tap();
   assert.equal((await newState(pg)).raw,staged.raw);
   assert(await pg.evaluate(()=>d.active.rest>0&&!!d.active.restSetChoice&&!!document.querySelector('.stride-pause-timer')));
   assert.match(await pg.locator('[data-stride-recovery-write-status]').textContent(),/stockage/);
   // No fake success; release the failure and retry the same rest action.
   await pg.evaluate(()=>window.qaQuota=false);
   await pg.getByRole('button',{name:'Reprendre maintenant',exact:true}).tap();
   await pg.waitForFunction(()=>d.active.rest===0);
   const resumed=await newState(pg);assert.equal(resumed.a.prescription.hip.sets,3);assert(!resumed.a.restSetChoice);assert.equal(resumed.a.logs.length,1);assert.equal(resumed.history.length,0);
   await pg.reload();await pg.waitForFunction(()=>!!d.active);
   assert.equal((await newState(pg)).a.prescription.hip.sets,3);
   console.log(JSON.stringify({scenario,mode,stagedRestChoice:true,failedResumeDidNotAdvance:true,actualRetrySets:resumed.a.prescription.hip.sets}));
   assert.deepEqual(errors,[]);await ctx.close();continue;
  }
  let other=pg, stale=null;
  if(scenario!=='normal'){
   other=await ctx.newPage();other.on('pageerror',e=>errors.push(String(e)));await other.goto(base);
   await other.waitForFunction(()=>!!d.active);await other.evaluate(()=>show('train'));
   if(scenario!=='legacy-conflict')stale=await prepare(pg,2);
  }
  if(scenario==='other-add'){
   const ahead=await prepare(other,1);await ahead.confirm.tap();await ahead.dialog.waitFor({state:'detached'});
  }else if(scenario==='other-extra-choice'){
   await other.getByRole('button',{name:/Ajouter une série/}).tap();
   assert((await newState(other)).a.restSetChoice,'latest extra series choice must be durably stored');
  }else if(['other-series','legacy-conflict'].includes(scenario)){
   await other.getByRole('button',{name:'Reprendre maintenant',exact:true}).tap();
   await other.locator('#kg').fill('31');await other.locator('#reps').fill('9');
   await other.locator('#strideWorkSetAction').tap();await other.waitForFunction(()=>d.active.logs.length===2&&d.active.rest>0);
  }else stale=await prepare(pg,2);
  await pg.bringToFront();
  const before=await newState(pg);
  if(scenario==='legacy-conflict'){
   assert.equal(before.a.logs.length,2);
   await pg.waitForFunction(()=>document.querySelector('#clock')?.textContent==='00:00'&&document.querySelector('[data-stride-recovery-write-status]')?.textContent.includes('autre onglet'),undefined,{timeout:15000});
   assert.equal((await newState(pg)).raw,before.raw);assert(await pg.evaluate(rest=>d.active.rest===rest,orig.rest));
   await pg.reload();await pg.waitForFunction(()=>d.active?.logs.length===2);
   assert.deepEqual((await newState(pg)).a.logs,before.a.logs);
   assert.deepEqual(errors,[]);
   console.log(JSON.stringify({mode,scenario,staleAutoExpiryBlocked:true,deviceTimer:'00:00',newerSeriesSurvived:true}));
   await ctx.close();continue;
  }
  const browserBefore=await pg.evaluate(()=>{window.qaActive=d.active;window.qaCanonicalWrites=0;
   const set=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(k===profileKey)window.qaCanonicalWrites++;return set.call(this,k,v);};
   return {rest:d.active.rest,timer:!!document.querySelector('.stride-pause-timer'),selection:document.querySelectorAll('input[data-rest-pick]:checked').length};});
  assert(browserBefore.timer&&browserBefore.selection===2);
  await stale.confirm.tap();
  const after=await newState(pg);
  const ui=await pg.evaluate(()=>({writes:window.qaCanonicalWrites,ref:d.active===window.qaActive,rest:d.active.rest,dialog:!!document.querySelector('#strideRestInsert[open]'),selected:document.querySelectorAll('input[data-rest-pick]:checked').length,status:document.querySelector('[data-rest-insert-status]')?.textContent,halt:document.querySelector('[data-rest-confirm]')?.disabled}));
  if(scenario==='normal'){assert(ui.writes===1&&!ui.dialog&&ui.ref&&ui.rest===orig.rest);assert.deepEqual(after.a.strideRestInserted,orig.keys.slice(0,2));}
  else if(mode==='stock'){
   assert(ui.writes===1&&!ui.dialog&&after.raw!==before.raw,'Stock must reproduce stale write');
   if(scenario==='other-add')assert.equal(before.a.strideRestInserted.length,1);
   if(scenario==='other-series'){assert.equal(before.a.logs.length,2);assert.equal(after.a.logs.length,1);}
  }else{
   assert.equal(after.raw,before.raw);assert.equal(ui.writes,0);assert(ui.ref&&ui.dialog&&ui.selected===2&&ui.halt&&/autre onglet|autre fenêtre/.test(ui.status),JSON.stringify(ui));assert.equal(ui.rest,browserBefore.rest);
   await stale.confirm.evaluate(b=>b.click());assert.equal((await newState(pg)).raw,before.raw);
   await stale.dialog.getByRole('button',{name:'Retour au chrono',exact:true}).tap();await stale.dialog.waitFor({state:'detached'});
   await pg.getByRole('button',{name:'Reprendre maintenant',exact:true}).tap();
   assert.equal((await newState(pg)).raw,before.raw,'manual Resume must not undo the protected insert');
   await pg.getByRole('button',{name:/Ajouter une série/}).tap();
   assert.equal((await newState(pg)).raw,before.raw,'rest extra-set must not undo the protected insert');
   await pg.getByRole('button',{name:'Terminer',exact:true}).tap();
   assert.equal((await newState(pg)).raw,before.raw,'stop confirmation must not undo the protected insert');
   const followUp=await pg.evaluate(()=>({writes:window.qaCanonicalWrites,stillSameRef:d.active===window.qaActive,stillRest:d.active.rest,feedback:!!document.getElementById('feedbackdialog')}));
   assert.deepEqual(followUp,{writes:0,stillSameRef:true,stillRest:browserBefore.rest,feedback:false});
   console.log(JSON.stringify({mode,scenario,followUp,protectedActions:['Reprendre','Ajouter une série','Terminer']}));
  }
  assert.deepEqual(after.history,before.history);assert.deepEqual(after.program,before.program);assert.deepEqual(after.other,before.other);
  await pg.reload();await pg.waitForFunction(()=>!!d.active);
  const afterReload=await newState(pg);
  assert.deepEqual(afterReload.a.logs,after.a.logs);assert.deepEqual(afterReload.a.plan,after.a.plan);assert.equal(afterReload.a.rest,after.a.rest);assert.deepEqual(afterReload.history,after.history);
  assert.deepEqual(errors,[]);
  console.log(JSON.stringify({mode,scenario,viewport:[w,h],after:after.a.logs.length,before:before.a.logs.length,insertedBefore:before.a.strideRestInserted,insertedAfter:after.a.strideRestInserted,ui,persisted:afterReload.a.logs.length}));
  await ctx.close();
 }}finally{await browser.close();srv.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});