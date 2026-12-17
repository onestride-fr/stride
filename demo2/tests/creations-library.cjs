const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_BIN||'/usr/bin/chromium',args:['--no-sandbox']});
 try{
 const p=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,serviceWorkers:'block'});
 p.setDefaultTimeout(2500);
 const dialogs=[];
 p.on('dialog',async x=>{dialogs.push(x.message());console.log(x.message());await x.accept()});
 const errors=[];p.on('pageerror',e=>errors.push(String(e)));
 await p.route('**/*',r=>{
  const u=new URL(r.request().url()),root=path.resolve(__dirname,'..'),file=path.resolve(root,'.'+u.pathname);
  return u.origin==='http://localhost'&&file.startsWith(root+'/')&&fs.existsSync(file)&&fs.statSync(file).isFile()?r.fulfill({path:file}):r.abort();
 });
 await p.goto('http://localhost/index.html');
 const ev=x=>p.evaluate(x),click=t=>p.getByText(t,{exact:true}).first().click();
 await ev(`d={...d,gym:'QA',name:'Ada',coachScreen:'none',birthDate:'1990-01-01',level:'regular',strideGymConfirmed:true,strideGoalsConfirmed:true,readiness:[],program:{id:123,completed:0,weeks:4,total:8,frequency:2,focus:'upper',started:Date.now(),sessions:[],changes:[]}};
 profiles={current:'qa',items:{qa:{name:'Ada',data:d},qb:{name:'Ben',data:structuredClone(d)}}};gyms={QA:{present:['press','row'],absent:[]}};save();show('home');void 0`);
 const dump=async()=>console.log((await p.locator('body').innerText()).slice(-800),await ev("Array.from(document.querySelectorAll('dialog[open]')).map(x=>x.id)"));
 try{
 await p.context().setOffline(true);
 const open=async()=>{await click('◎ Objectifs');await click('Mes créations · Créer une séance')};
 const settle=()=>p.waitForFunction("!document.querySelector('#creations[data-pending]')");
 const op=async action=>{await p.locator('[data-op="'+action+'"]').first().click();await settle()};
 const venue=async gym=>ev(`d.gym=${JSON.stringify(gym)};d.strideHomeGear={items:['mat'],custom:[]};save();show('home');void 0`);
 const create=async(name,k)=>{
  await open();await op('new');await p.fill('#manualName',name);
  await p.selectOption('#creations select',k);await op('add');
  await p.fill('[data-key=kg]',k==='press'?'18':'0');
  await p.locator('#creations [type=submit]').click();
 };
 const home=async()=>{await op('close');await p.waitForFunction('!history.state?.creations');await ev("document.querySelector('#goaldialog')?.remove();show('home')")};
 const program=await ev('JSON.stringify(d.program)');
 await create('Salle A','press');await home();
 await venue('Maison');await create('Maison B','bird');
 await op('plan');await p.fill('#planName','Mixte');
 await op('week');await p.locator('#weeks select[data-plan=model]').last().selectOption({index:1});
 await op('save-plan');await op('continue');
 assert.match(dialogs.at(-1),/Lieu/);
 assert.equal(await ev('d.active'),null);
 await home();await venue('QA');
 for(const [step,kg] of [[0,'18'],[1,'0']]){
  if(step)await venue('Maison');
  await open();await op('continue');
  assert.equal(await p.inputValue('#kg'),kg);
  assert.equal(await ev('d.active.manualSlot'),step);
  await p.click('#strideWorkSetAction');await click('Terminer la séance');await click('Enregistrer mon bilan');
  assert.equal(await ev('JSON.stringify(d.program)'),program);
  await ev("show('home')");
 }
 await open();await p.getByText('Programme terminé',{exact:true}).waitFor();
 assert.deepEqual(await ev('d.history.map(x=>[x.gym,x.manualWeek])'),[['QA',1],['Maison',2]]);
 console.log('2 semaines, lieu incompatible refusé, Salle puis Maison, Journal et Coach OK');
 const libraryAction=(op,i=0)=>p.locator('[data-type=session][data-op="'+op+'"][data-i="'+i+'"]').click();
 await libraryAction('favorite',1);await settle();
 await p.check('#onlyFavorites');
 assert.equal(await p.locator('[data-creation]:visible').count(),1);
 await libraryAction('duplicate',1);
 await p.fill('#manualName','Copie maison');await p.fill('[data-key=reps]','15');
 await p.locator('#creations [type=submit]').click();
 await p.fill('#libraryQuery','copie maison');
 assert.equal(await p.locator('[data-creation]:visible').count(),1);
 await p.fill('#libraryQuery','');
 await p.locator('[data-op=duplicate][data-type=program]').click();await settle();
 assert.equal(await ev('d.manualPlans.length'),2);
 assert.equal(await ev('d.manualPlans[0].id!==d.manualPlans[1].id'),true);
 assert.equal(await p.locator('[data-op=continue]').count(),1);
 await home();await p.reload();await ev("show('home')");await open();
 await p.check('#onlyFavorites');
 assert.equal(await p.locator('[data-creation]:visible h3').innerText(),'Maison B');
 await p.uncheck('#onlyFavorites');
 const models=await ev("JSON.parse(localStorage.getItem('onestride.manual.templates.v1:qa')).models");
 assert.equal(models[1].draft.exercises[0].series[0].reps,10);
 assert.equal(models[2].draft.exercises[0].series[0].reps,15);
 assert.notEqual(models[1].draft.exercises[0].occurrence,models[2].draft.exercises[0].occurrence);
 console.log('favoris après recharge, recherche, copies de séance et programme indépendantes OK');
 const download=async type=>{
  const promise=p.waitForEvent('download');
  await p.locator('[data-op=copy][data-type='+type+']').first().click();
  const raw=fs.readFileSync(await (await promise).path(),'utf8');
  assert.doesNotMatch(raw,/kg|history|health|QA|Salle A|Ada|Mixte|Maison B|occurrence|owner|manualModelId|birthDate|18/);
  return JSON.parse(raw);
 };
 const session=await download('session'),plan=await download('program');
 assert.deepEqual(plan.weeks,[[0],[1]]);
 assert.deepEqual(session.sessions[0].exercises[0].series,[{rest:120,reps:10}]);
 const source=await ev("JSON.stringify([profiles.items.qa,localStorage.getItem('onestride.manual.templates.v1:qa')])");
 await home();await ev("switchProfile('qb')");await venue('QA');await open();
 const upload=payload=>p.setInputFiles('#copyFile',{name:'copie.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(payload))});
 const dirty=structuredClone(session);dirty.sessions[0].exercises[0].series[0].kg=90;
 const refused=p.waitForEvent('dialog');await upload(dirty);assert.match((await refused).message(),/incompatible/);
 assert.equal(await ev("localStorage.getItem('onestride.manual.templates.v1:qb')"),null);
 await upload(session);assert.equal(await p.inputValue('[data-key=kg]'),'0');
 await p.fill('[data-key=kg]','9');await p.locator('#creations [type=submit]').click();
 await upload(plan);await p.fill('#load-0-0','7.5');await op('accept-copy');
 await op('continue');assert.equal(await p.inputValue('#kg'),'7.5');
 assert.equal(await ev("JSON.stringify([profiles.items.qa,localStorage.getItem('onestride.manual.templates.v1:qa')])"),source);
 assert.equal(await ev("JSON.parse(localStorage.getItem('onestride.manual.templates.v1:qb')).models[0].draft.exercises[0].series[0].kg"),9);
 assert.equal(await ev("d.history.length"),0);
 console.log('export/import JSON local sans données privées, champ kg refusé, deux profils et charges indépendantes OK');
 assert.deepEqual(errors,[]);
 }catch(e){await dump();throw e}
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
