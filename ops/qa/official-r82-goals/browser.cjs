const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict');
const {chromium}=require('playwright-core');
const base=process.argv[2],candidate=process.argv[3],exe=process.argv[4];
const mime={'.html':'text/html; charset=utf-8','.js':'application/javascript','.mjs':'application/javascript','.css':'text/css','.json':'application/json','.webmanifest':'application/manifest+json'};
const srv=http.createServer((req,res)=>{
 const m=/^\/(stock|candidate)\/(.*)$/.exec(new URL(req.url,'http://127.0.0.1').pathname);
 if(!m){res.writeHead(404).end();return;}
 const rel=m[2]||'index.html';
 const file=path.resolve(m[1]==='candidate'&&rel==='index.html'?candidate:base,rel);
 if(!file.startsWith(path.resolve(m[1]==='candidate'&&rel==='index.html'?candidate:base)+'/')||!fs.existsSync(file)){res.writeHead(404).end();return;}
 res.writeHead(200,{'Content-Type':mime[path.extname(file)]||'application/octet-stream','Cache-Control':'no-store'});fs.createReadStream(file).pipe(res);
});
(async()=>{
 await new Promise(resolve=>srv.listen(0,'127.0.0.1',resolve));
 const origin='http://127.0.0.1:'+srv.address().port;
 const browser=await chromium.launch({executablePath:exe,headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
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
   assert.match(await goals.locator('#strideOfficialWeek').innerText(),/rythme actuel : 3 séances/);
   assert.equal(await goals.locator('#strideOfficialWeek ol li').count(),3);
   assert.ok(await goals.locator('#strideOfficialWeek ol li').first().innerText()!=='Pas de séance compatible avec les réglages actuels.');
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
  for(const [w,h] of [[390,844],[844,390]]){
   const stock=await run('stock',w,h),tested=await run('candidate',w,h);
   assert.deepEqual(tested.nativeFields,stock.nativeFields);
   assert.deepEqual(tested.payload,stock.payload);
   assert.deepEqual(tested.final,stock.final);
   assert.deepEqual(tested.errors,stock.errors);
   console.log('PASS '+w+'×'+h+': Objectifs → aperçu sans écriture → Séance ponctuelle stock → retour → partage à deux comptes fictifs et liens Accueil/Parcours, payload et sauvegarde stock identiques');
  }
 }finally{await browser.close();}
})().catch(err=>{console.error(err);process.exitCode=1;}).finally(()=>srv.close());
