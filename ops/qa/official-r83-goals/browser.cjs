const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict');
const {chromium}=require('playwright-core');
const base=process.argv[2],candidate=process.argv[3],exe=process.argv[4];
const mime={'.html':'text/html; charset=utf-8','.js':'application/javascript','.mjs':'application/javascript','.css':'text/css','.json':'application/json','.webmanifest':'application/manifest+json'};
let phase='stock',off=false;
const srv=http.createServer((req,res)=>{
 if(off&&req.url.startsWith('/warm/')){req.socket.destroy();return;}
 const m=/^\/(stock|candidate|warm)\/(.*)$/.exec(new URL(req.url,'http://127.0.0.1').pathname);
 if(!m){res.writeHead(404).end();return;}
 const rel=m[2]||'index.html';
 const set=m[1]==='warm'?phase:m[1];const dir=set==='candidate'&&fs.existsSync(path.resolve(candidate,rel))?candidate:base;
 const file=path.resolve(dir,rel);
 if(!file.startsWith(path.resolve(dir)+'/')||!fs.existsSync(file)){res.writeHead(404).end();return;}
 res.writeHead(200,{'Content-Type':mime[path.extname(file)]||'application/octet-stream','Cache-Control':'no-store'});fs.createReadStream(file).pipe(res);
});
(async()=>{
 await new Promise(resolve=>srv.listen(0,'127.0.0.1',resolve));
 const origin='http://127.0.0.1:'+srv.address().port;
 const browser=await chromium.launch({executablePath:exe,headless:true,args:['--no-sandbox','--disable-dev-shm-usage','--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE localhost, EXCLUDE 127.0.0.1']});
 async function run(variant,width,height){
  const ctx=await browser.newContext({viewport:{width,height},serviceWorkers:'block',reducedMotion:'reduce'});
  await ctx.route('**/*',r=>new URL(r.request().url()).origin===origin?r.continue():r.abort());
  const pg=await ctx.newPage();const errors=[];pg.on('pageerror',e=>errors.push(e.message));pg.on('dialog',dlg=>dlg.accept());
  await pg.goto(origin+'/'+variant+'/',{waitUntil:'domcontentloaded'});
  await pg.waitForFunction(()=>typeof goalEditor==='function'&&typeof strideOnceDialog==='function');
  await pg.evaluate(()=>{
   window.OneStrideAssociationRequired=false;
   document.querySelectorAll('dialog[open]').forEach(x=>x.remove());
   const copy={history:[],health:[],active:null,gym:strideHome,strideGymConfirmed:true,birthDate:'1988-01-08',theme:'green',homeMode:'classic',focus:'balanced',secondary:['core'],coachScreen:'none',level:'regular',lastDuration:45,strideGoalsConfirmed:true,
    program:{id:'qa-prog',name:'QA plan',focus:'balanced',secondary:['core'],frequency:3,weeks:5,method:'full',total:15,completed:1,sessions:[],pool:[],changes:[]}};
   profiles={current:'test-owner',items:{'test-owner':{name:'Compte fictif',accountId:'fictional-owner',data:copy}}};d=copy;
   window.qaShareCalls=[];
   window.OneStrideAccount={queue(){},ownsForm(){return false;},listenInvites(){},async sharing(n,args){
    window.qaShareCalls.push({n,args});
    if(n==='onestride_find_identifiants')return [{id:'fictional-a',handle:'Test-alpha'},{id:'fictional-b',handle:'Test-beta'}];
    if(n==='onestride_invite_workout')return {id:'local-only'};
    return [];
   }};
   save();show('home');document.querySelector('nav').style.visibility='';
   window.qaBefore=JSON.stringify(d);
  });
  const button=pg.getByRole('button',{name:'Objectifs',exact:true}); 
  if(await button.count())await button.click();else {const go=pg.locator('button[onclick="goalEditor()"]').first();await go.click();}
  const goals=pg.locator('#goaldialog');
  await goals.waitFor({state:'visible'});
  assert.equal(await pg.locator('#goaldialog #focus').inputValue(),'balanced');
  assert.equal(await goals.locator('#secondary button').count(),1);
  if(variant==='candidate'){
   assert.equal(await goals.locator('.stride-off-goal-card').count(),4);
   const preview=goals.getByRole('button',{name:'Voir l’explication de la semaine type'});
   await preview.click();
   assert.match(await goals.locator('#strideOfficialWeek').innerText(),/Son rythme est conservé/);
   assert.equal(await goals.locator('#strideOfficialWeek ol > li').count(),2);
   const dates=goals.locator('#strideOfficialWeekPosition');
   assert.match(await dates.locator('option[value="start"]').textContent(),/Semaine 1 \/ 5/);
   assert.match(await dates.locator('option[value="middle"]').textContent(),/Semaine 3 \/ 5/);
   assert.match(await dates.locator('option[value="last"]').textContent(),/Semaine 5 \/ 5/);
   const prescriptions=async()=>{
    const exos=goals.locator('ul[aria-label="Exercices et prescriptions proposées"]');
    assert.ok(await exos.count()>0);
    const doses=goals.locator('[data-stride-official-week-dose]');
    assert.ok(await doses.count()>0);
    const texts=await doses.allTextContents();
    for(const word of ['Séries :','Répétitions :','Repos :','Durée'])assert.ok(texts.some(x=>x.includes(word)),JSON.stringify(texts));
   };
   await prescriptions();
   for(const pos of ['middle','last']){
    await dates.selectOption(pos);
    assert.equal(await dates.inputValue(),pos);
    await prescriptions();
    assert.equal(await goals.locator('#strideOfficialWeek ol > li').count(),3);
    assert.ok((await goals.locator('#strideOfficialWeek ol > li').allTextContents()).some(t=>t.includes('Voir les exercices proposés')));
   }
   await dates.selectOption('start');
   assert.equal(await goals.locator('#strideOfficialWeek ol > li').count(),2);
   assert.equal(await pg.evaluate(()=>document.querySelector('meta[name=application-version]').content),'1.2.23');
   // Planned projections remain read-only at other cycle lengths, including collapsed checkpoints.
   for(const weeks of [1,2,4,8,12]){
    await pg.evaluate(w=>{d.program.weeks=w;d.program.total=w*d.program.frequency;},weeks);
    await preview.click();
    assert.equal(await dates.locator('option').count(),weeks===1?0:Math.min(weeks,3));
    if(weeks!==1)assert.match(await dates.locator('option[value="last"]').textContent(),new RegExp('Semaine '+weeks+' \\/ '+weeks));
   }
   await pg.evaluate(()=>{d.program.weeks=5;d.program.total=15;d.program.completed=0;});
   await preview.click();
   assert.equal(await goals.locator('#strideOfficialWeek ol > li').count(),3);
   await dates.selectOption('last');
   assert.equal(await goals.locator('#strideOfficialWeek ol > li').count(),3);
   await pg.evaluate(()=>{window.qaProgramInProgress=d.program;d.program=null;delete document.getElementById('goaldialog').dataset.strideOfficialWeek;});
   await preview.click();
   assert.equal(await dates.locator('option').count(),3);
   await dates.selectOption('middle');assert.equal(await dates.inputValue(),'middle');
   await dates.selectOption('last');assert.equal(await dates.inputValue(),'last');
   assert.equal(await pg.evaluate(()=>d.program),null);
   await pg.evaluate(()=>{d.program=window.qaProgramInProgress;d.program.completed=1;delete document.getElementById('goaldialog').dataset.strideOfficialWeek;});
   // Move the in-memory fixture back to its saved snapshot before protection comparisons.
   await pg.evaluate(()=>{d.program.weeks=5;d.program.total=15;});
   await preview.click();
   assert.equal(await pg.evaluate(()=>JSON.stringify(d)===window.qaBefore),true);
   assert.equal(await pg.evaluate(()=>JSON.stringify(profiles.items[profiles.current].data)===window.qaBefore),true);
   await goals.locator('#goaltext').fill('Douleur au genou');
   await preview.click();
   assert.match(await goals.locator('#strideOfficialWeek').innerText(),/Aperçu indisponible/);
   await goals.locator('#goaltext').fill('');
   await goals.locator('#secondary button').click();
   assert.equal(await goals.locator('#secondary button').count(),0);
   assert.equal(await goals.locator('#secondaryPicker').isVisible(),true);
  }
  await goals.getByRole('button',{name:/séance ponctuelle/i}).click();
  const once=pg.locator('#strideOnceDialog');await once.waitFor({state:'visible'});
  const nativeFields=await once.locator('input, select, textarea, button').evaluateAll(nodes=>nodes.map(x=>[x.tagName,x.id,x.textContent.trim(),x.getAttribute('onclick')]));
  assert.match(await once.innerText(),/Préparer et partager/);
  await once.getByRole('button',{name:'Retour aux objectifs'}).click();await goals.waitFor({state:'visible'});
  await goals.getByRole('button',{name:/séance ponctuelle/i}).click();
  await once.getByRole('button',{name:/Préparer et partager/}).click();
  const share=pg.locator('#strideSharingOffer');await share.waitFor({state:'visible'});
  const search=share.locator('#strideShareNeedle');await search.fill('test');
  await share.locator('[data-share-results] button').first().click();
  await share.locator('[data-share-results] button').nth(1).click();
  await share.locator('[data-share-send]').click();
  await pg.waitForFunction(()=>document.querySelector('[data-share-status]')?.textContent.includes('Invitations envoyées'));
  await pg.waitForFunction(()=>window.qaShareCalls.filter(x=>x.n==='onestride_invite_workout').length===2);
  const calls=await pg.evaluate(()=>({calls:window.qaShareCalls.filter(x=>x.n==='onestride_invite_workout'),program:d.program,history:d.history,invite:d.strideOnce.shareRecipients}));
  assert.deepEqual(calls.calls.map(c=>c.args.target),['fictional-a','fictional-b']);
  assert.ok(calls.calls[0].args.payload.steps.length>0);
  assert.deepEqual(calls.calls[0].args.payload,calls.calls[1].args.payload);
  assert.equal(calls.program.completed,1);assert.equal(calls.program.id,'qa-prog');assert.deepEqual(calls.history,[]);
  assert.deepEqual(calls.invite,['Test-alpha','Test-beta']);
  await share.locator('[data-share-close]').click();
  const openPrepared=async selector=>{
   const shortcut=pg.locator(selector).first();await shortcut.click();
   const preview=pg.locator('#strideUpcomingSession');
   await preview.getByRole('button',{name:'Inviter des utilisateurs OneStride'}).click();
   await share.waitFor({state:'visible'});
   await share.locator('[data-share-close]').click();
  };
  await openPrepared('button[onclick="stridePreviewPreparedOnce()"]');
  await pg.locator('nav button[data-route="journey"]').click();
  await openPrepared('button[onclick="stridePreviewPreparedOnce()"]');
  await pg.locator('nav button[data-route="home"]').click();
  await pg.locator('button[onclick="goalEditor()"]').first().click();
  await goals.locator('#focus').selectOption('upper');
  await goals.locator('button[onclick="saveGoals()"]').click();
  const final=await pg.evaluate(()=>({program:d.program,history:d.history,focus:d.focus,shared:d.strideOnce.shareRecipients,invites:window.qaShareCalls.filter(x=>x.n==='onestride_invite_workout').length}));
  assert.equal(final.program.id,'qa-prog');assert.equal(final.program.completed,1);assert.equal(final.program.frequency,3);
  assert.equal(final.focus,'upper');assert.equal(final.program.focus,'upper');assert.equal(final.invites,2);
  assert.deepEqual(final.history,[]);
  await ctx.close();return {nativeFields,payload:calls.calls[0].args.payload,final,errors};
 }
 try{
  const warm=async()=>{
   const ctx=await browser.newContext({viewport:{width:390,height:844},serviceWorkers:'allow'});
   const pg=await ctx.newPage();
   await pg.goto(origin+'/warm/',{waitUntil:'domcontentloaded'});
   await pg.waitForFunction(()=>navigator.serviceWorker.controller);
   const stockName='stride-officiel-shell-v1.2.22-r82-art-cooldown',nextName='stride-officiel-shell-v1.2.23-r83-goals';
   await pg.waitForFunction(async key=>(await caches.keys()).includes(key),stockName);
   const before=await pg.evaluate(()=>{
    window.OneStrideAssociationRequired=false;
    const a={start:1712345678901,i:0,s:1,rest:Date.now()+65000,plan:['press','row'],prescription:{press:{sets:2,reps:'8–12',rest:90}},logs:[{k:'press',reps:8,kg:15,status:'complete'}],gym:strideHome,programId:'warm'};
    const row={history:[{name:'Témoin QA synthétique',logs:[{k:'leg',reps:10,kg:25}]}],program:{id:'warm',completed:1,frequency:3,weeks:5,total:15},health:[],active:a,settings:{},birthDate:'1990-01-01',gym:strideHome,strideGymConfirmed:true};
    d=row;profiles={current:'warm',items:{warm:{name:'Témoin synthétique',data:row}}};save();
    window.qaOldWorker=navigator.serviceWorker.controller;
    return localStorage.getItem(profileKey);
   });
   phase='candidate';
   await pg.evaluate(async()=>{const registration=await navigator.serviceWorker.getRegistration();await registration.update();});
   await pg.waitForFunction(async({oldKey,newKey})=>{
    const names=await caches.keys();
    const cache=await caches.open(newKey),index=await cache.match('./index.html');
    return navigator.serviceWorker.controller!==window.qaOldWorker&&!names.includes(oldKey)&&!!index&&(await index.text()).includes('application-version" content="1.2.23');
   },{oldKey:stockName,newKey:nextName});
   await pg.goto(origin+'/warm/index.html?verify=online-r83',{waitUntil:'domcontentloaded'});
   assert.equal(await pg.evaluate(()=>document.querySelector('meta[name=application-version]').content),'1.2.23');
   off=true;
   const reply=await pg.goto(origin+'/warm/index.html',{waitUntil:'domcontentloaded'});
   const trace=await pg.evaluate(async key=>({url:location.href,version:document.querySelector('meta[name=application-version]')?.content,cacheKeys:await caches.keys(),control:navigator.serviceWorker.controller?.scriptURL,
    cached:(await (await caches.open(key)).match('./index.html'))?.headers.get('Content-Type')}),nextName);
   console.log('Warm diagnostic offline',JSON.stringify({...trace,response:reply?.status(),fromSW:reply?.fromServiceWorker()}));
   assert.equal(trace.version,'1.2.23');
   assert.equal(await pg.evaluate(()=>localStorage.getItem(profileKey)),before);
   assert.equal(await pg.evaluate(()=>!!navigator.serviceWorker.controller),true);
   assert.ok(await pg.evaluate(()=>typeof strideOnceDialog==='function'&&typeof strideOfficialGoalPreview==='function'));
   off=false;
   await ctx.close();
   console.log('PASS warm: réel r82 → r83, activation SW, cache ancien remplacé, recharge offline et profil avec séance/journal byte-identique.');
  };
  for(const [w,h] of [[390,844],[844,390]]){
   const stock=await run('stock',w,h),tested=await run('candidate',w,h);
   assert.deepEqual(tested.nativeFields,stock.nativeFields);
   assert.deepEqual(tested.payload,stock.payload);
   assert.deepEqual(tested.final,stock.final);
   assert.deepEqual(tested.errors,stock.errors);
   console.log('PASS '+w+'×'+h+': Objectifs → début/milieu/fin sans écriture → Séance ponctuelle stock → retour → partage à deux comptes fictifs et liens Accueil/Parcours, payload et sauvegarde stock identiques');
  }
  if(process.env.QA_SKIP_WARM!=='1')await warm();
 }finally{await browser.close();}
})().catch(err=>{console.error(err);process.exitCode=1;}).finally(()=>srv.close());
