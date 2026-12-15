const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict');
const {chromium}=require('playwright-core');
const root=path.resolve(process.argv[2]||'demo2'),exe=process.argv[3];
const mime={'.html':'text/html; charset=utf-8','.js':'application/javascript','.mjs':'application/javascript','.css':'text/css','.json':'application/json','.webmanifest':'application/manifest+json','.webp':'image/webp','.svg':'image/svg+xml'};
const srv=http.createServer((req,res)=>{
 const rel=new URL(req.url,'http://127.0.0.1').pathname.slice(1)||'index.html';
 const file=path.resolve(root,rel);
 if(!file.startsWith(root+'/')||!fs.existsSync(file)||!fs.statSync(file).isFile()){res.writeHead(404).end();return;}
 res.writeHead(200,{'Content-Type':mime[path.extname(file)]||'application/octet-stream','Cache-Control':'no-store'});fs.createReadStream(file).pipe(res);
});
(async()=>{
 await new Promise(resolve=>srv.listen(0,'127.0.0.1',resolve));
 const origin='http://127.0.0.1:'+srv.address().port;
 const browser=await chromium.launch({executablePath:exe,headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
 try{
 for(const [width,height] of [[390,844],[844,390]]){
  const ctx=await browser.newContext({viewport:{width,height},serviceWorkers:'block',reducedMotion:'reduce'});
  await ctx.route('**/*',r=>new URL(r.request().url()).origin===origin?r.continue():r.abort());
  const pg=await ctx.newPage();pg.on('dialog',dlg=>dlg.accept());
  await pg.goto(origin+'/',{waitUntil:'domcontentloaded'});
  await pg.waitForFunction(()=>typeof strideBonusDraft==='function'&&typeof render==='function');
  const state=()=>pg.evaluate(()=>({program:structuredClone(d.program),history:structuredClone(d.history),active:structuredClone(d.active)}));
  await pg.evaluate(()=>{
   document.querySelectorAll('dialog[open]').forEach(x=>x.remove());
   const gym='QA salle fictive',start=Date.now()-3*3600000,keys=['hip','press'];
   const p={id:'bonus-qa',name:'Programme fictif',focus:'glutes',secondary:[],total:24,weeks:8,frequency:3,completed:0,sessions:[{plan:['curl']}],started:start-86400000,changes:[]};
   const doses={hip:{sets:2,reps:'8–12',rest:90,minutes:6},press:{sets:1,reps:'8–12',rest:90,minutes:4}};
   const a={coachRevision:strideCoachRevision,gym,programId:p.id,sessionNumber:1,sessionKind:'lowerA',sessionName:'Fessiers',plan:keys,originalPlan:[...keys],prescription:doses,originalPrescription:structuredClone(doses),videoMeta:{},i:2,s:0,sets:2,rest:0,start,plannedMinutes:45,
    logs:['hip','hip','press'].map((k,i)=>({k,setNumber:i===2?1:i+1,status:'complete',reps:9,kg:15,feel:'normal',date:start+i})),
    skips:['leg'],skipEvents:[{k:'leg',reason:'abandon',date:start}],pendingSets:{}};
   d={...d,name:'Profil fictif',active:a,history:[],programHistory:[],health:[],photos:[],settings:{},focus:'glutes',secondary:[],level:'regular',
      preferredFrequency:3,strideHomeGear:{items:[],custom:[],details:{}},birthDate:'1990-01-01',gym,coachScreen:'none',lastDuration:45,readiness:[],strideGymConfirmed:true,strideGoalsConfirmed:true,
      program:p};
   profiles={current:'fixture',items:{fixture:{name:d.name,data:d}}};
   gyms[gym]={present:['hip','press','abduct','kick','glutebridge','curl','tri','ham','lat'],absent:[]};save();show('train');
  });
  const start=await state();
  const end=pg.locator('.routefinish'),dialog=pg.locator('#strideEndBonusDialog');
  await end.waitFor({state:'visible'});
  assert.equal(await end.locator('input[type="checkbox"]').count(),0);
  assert.equal(await end.locator('.stride-bonus-counter').count(),0);
  assert.equal(await end.getByRole('button',{name:'Continuer la séance'}).count(),0);
  const open=()=>end.getByRole('button',{name:'Compléments pour cette séance'}).click();
  const inside=()=>dialog.locator('[data-end-bonus-choice]');
  await open();const labels=await dialog.locator('.stride-exercise-picker-label').allTextContents();
  assert.ok(labels.length>=2,JSON.stringify(labels));assert.ok(labels.every(x=>/fessiers/i.test(x)),JSON.stringify(labels));
  const firstPreview=dialog.locator('[data-end-bonus-preview]').first();
  await firstPreview.click();await pg.locator('#strideExerciseInfo').waitFor({state:'visible'});
  await pg.keyboard.press('Escape');await pg.locator('#strideExerciseInfo').waitFor({state:'hidden'});
  await inside().first().check();assert.deepEqual(await state(),start);
  await dialog.getByRole('button',{name:'Retour au bilan',exact:true}).click();
  await open();assert.equal(await inside().first().isChecked(),false);
  await inside().first().check();await inside().nth(1).check();
  await dialog.getByRole('button',{name:'Garder mes choix'}).click();
  assert.deepEqual(await state(),start);
  await end.getByRole('button',{name:'Ajouter des exos hors programme'}).click();
  await dialog.getByRole('button',{name:'Bras',exact:true}).click();
  const extraLabels=await dialog.locator('.stride-exercise-picker-label').allTextContents();
  assert.ok(extraLabels.length>0,JSON.stringify(extraLabels));assert.ok(!extraLabels.some(x=>/biceps.*machine|curl biceps/i.test(x)),JSON.stringify(extraLabels));
  await inside().first().check();
  assert.ok((await inside().count()===1)||!(await inside().nth(1).isEnabled()));
  await dialog.getByRole('button',{name:'Garder mes choix'}).click();
  const packed=await pg.evaluate(()=>strideBonusDraft(d.active));assert.equal(packed.length,3);assert.equal(new Set(packed.map(x=>x.k)).size,3);
  assert.deepEqual(await state(),start);
  // Remove and restore one checkbox to verify it is not applied when merely checked.
  await open();await inside().first().uncheck();await dialog.getByRole('button',{name:'Garder mes choix'}).click();
  assert.equal(await pg.evaluate(()=>strideBonusDraft(d.active).length),2);
  await open();await inside().first().check();await dialog.getByRole('button',{name:'Garder mes choix'}).click();
  assert.deepEqual(await state(),start);
  await pg.reload({waitUntil:'domcontentloaded'});await pg.waitForFunction(()=>typeof strideAppendBonus==='function'&&d?.active?.programId==='bonus-qa');
  await pg.evaluate(()=>{document.querySelectorAll('dialog[open]').forEach(x=>x.remove());gyms[d.gym]={present:['hip','press','abduct','kick','glutebridge','curl','tri','ham','lat'],absent:[]};show('train');});
  assert.equal(await pg.evaluate(()=>strideBonusDraft(d.active).length),3);
  const before=await state();
  await pg.evaluate(()=>{window.qaSet=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(this===localStorage&&k===profileKey)throw new DOMException('QA quota','QuotaExceededError');return window.qaSet.call(this,k,v);};});
  const apply=end.getByRole('button',{name:'Continuer la séance'});
  await apply.click();assert.match(await end.locator('[data-end-bonus-status]').innerText(),/inchangée/);
  assert.deepEqual(await state(),before);
  await pg.evaluate(()=>{Storage.prototype.setItem=window.qaSet;});
  await apply.click();
  const after=await state();assert.equal(after.active.plan.length,before.active.plan.length+3);
  assert.equal(after.active.i,before.active.i);assert.equal(after.active.logs.length,before.active.logs.length);
  assert.deepEqual(after.program,before.program);assert.deepEqual(after.history,before.history);
  assert.equal(await pg.evaluate(()=>strideBonusDraft(d.active).length),0);
  assert.equal(await pg.evaluate(()=>Object.values(d.active.prescription).slice(-3).every(x=>x.sets<=2)),true);
  console.log('PASS '+width+'×'+height+': real end, modal/group/cases/gallery, no duplicate, draft reload, quota rollback, one append, unchanged logs and programme.');
  await ctx.close();
 }
 }finally{await browser.close();}
})().catch(err=>{console.error(err);process.exitCode=1;}).finally(()=>srv.close());
