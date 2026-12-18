const {readFileSync}=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const root=process.argv[2], deps=path.join(root,'tools/node_modules');
const {default:chromium}=require(path.join(deps,'@sparticuz/chromium/build/index.js'));
const puppeteer=require(path.join(deps,'puppeteer-core'));
const checksum=x=>crypto.createHash('sha256').update(x).digest('hex');
const keys=['stride-demo-current-v1.0.216-r269-catalogue-5-c1847c59ceb805a3','stride-demo-current-v1.0.216-r269-catalogue-5-2d0a14bee51c9598'];
const hashes=['c1847c59ceb805a35c49cf486daa70fa891bac6507084a435b7c99bb5828f0a8','2d0a14bee51c9598d77f456fc926de02cc5faf71253ef96b292a0e1747146f6d'];
const core='/coach-salle-exercise-variation.js', mimes={'.html':'text/html','.js':'text/javascript','.json':'application/json','.css':'text/css','.webmanifest':'application/manifest+json'};
(async()=>{
 let arm=0,broken=false,cut=false,missing=0,browser;
 const app=i=>path.join(root,i?'candidate':'stock','demo2');
 for(let i=0;i<2;i++)assert.equal(checksum(readFileSync(path.join(app(i),'index.html'))),hashes[i]);
 const server=http.createServer((r,s)=>{
   if(cut)return r.socket.destroy();
   const u=new URL(r.url,'http://127.0.0.1'), f=u.pathname==='/'?'/index.html':u.pathname;
   if(broken&&f===core){missing++;s.writeHead(404,{'Cache-Control':'no-store'});return s.end();}
   try{const b=readFileSync(path.join(app(arm),f));s.writeHead(200,{'Content-Type':mimes[path.extname(f)]||'application/octet-stream','Cache-Control':'no-store'});s.end(b);}
   catch{s.writeHead(404,{'Cache-Control':'no-store'});s.end();}
 });
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 try{
 const home='http://127.0.0.1:'+server.address().port+'/';
 browser=await puppeteer.launch({executablePath:await chromium.executablePath(),headless:true,args:[...chromium.args.filter(a=>a!=='--single-process'),'--no-proxy-server','--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1, EXCLUDE localhost']});
 const nave=async(p,i)=>{const response=await p.goto(home,{waitUntil:'domcontentloaded'});assert.equal(checksum(await response.buffer()),hashes[i]);return response;};
 const cache=(p,i)=>p.waitForFunction(async key=>(await caches.keys()).includes(key)&&Boolean(await(await caches.open(key)).match('./index.html'))&&navigator.serviceWorker.controller,{},keys[i]);
 const compare=[];
 for(const test of [
 {freq:2,days:[1,4],minutes:90,level:'regular',focus:'upper',secondary:['glutes'],gear:'weights',experience:'familiar',sports:''},
 ]){
 const arms=[];
 for(const candidate of [false,true]){
   const context=await browser.createBrowserContext(), p=await context.newPage(), errors=[];
   p.setDefaultTimeout(13000);await p.setViewport({width:390,height:844});p.on('pageerror',e=>errors.push(String(e)));p.on('dialog',d=>d.accept());
   await p.evaluateOnNewDocument(()=>{const D=Date;window.qaNow=Date.parse('2026-01-05T18:00:00Z');window.Date=class extends D{constructor(...a){super(...(a.length?a:[window.qaNow]));}static now(){return window.qaNow;}};});
   cut=false;arm=0;await nave(p,0);await cache(p,0);
   if(candidate){
    arm=1;
    await p.evaluate(async()=>await(await navigator.serviceWorker.getRegistration()).update());
    await cache(p,1);
    await p.waitForFunction(async key=>!(await caches.keys()).includes(key)&&(await navigator.serviceWorker.getRegistration())?.active?.state==='activated',{},keys[0]);
    await nave(p,1);
   }
   await p.evaluate(({freq,days,minutes,level,focus,sports,gear,experience,secondary})=>{
     const gym=strideHome,k='test-only';
     localStorage.setItem('onestride-goal-pilot:'+k,'on');
     d={gym,theme:'green',birthDate:'1994-07-01',strideGymConfirmed:true,strideGoalsConfirmed:true,
      lastDuration:minutes,focus,secondary,level,strideResistanceExperience:experience,sports,homeMode:'classic',strideHomeGear:gear==='weights'?{items:['mat','dumbbells','bench','kettlebell'],details:{dumbbells:[5],kettlebell:[6]}}:{items:['mat','bands'],details:{}},
      sportFrequency:sports?1:0,preferredFrequency:freq,stridePreferredWeekdays:days,coachScreen:'none',
      history:[],health:[],photos:[],readiness:[],settings:{},active:null};
     profiles={current:k,items:{[k]:{name:'Fictif',data:d}}};gyms={QA:{present:Object.keys(E).filter(x=>!x.startsWith('strideVid_')),absent:[]}};
     localStorage.setItem(gymKey,JSON.stringify(gyms));show('home');save();goalEditor(true);
   },test);
   const button=needle=>p.evaluate(text=>{const b=[...document.querySelectorAll('button')].find(x=>x.offsetWidth&&x.textContent.includes(text));if(!b)throw Error('Missing button: '+text);b.click()},needle);
   await p.select('#focus',test.focus);
   await p.select('#level',test.level);
   await p.select('#preferredfreq',String(test.freq));
   await p.select('#sportfreq',test.sports?'2':'0');
   if(test.sports)await p.type('#sports',test.sports);
   for(const g of test.secondary)await p.select('#secondaryPicker',g);
   await p.click('button[onclick="saveGoals()"]');
   await p.waitForFunction(()=>d.program&&d.program.completed===0);
   assert.equal(await p.evaluate(()=>d.program.frequency),test.freq);
   const traj=[];
   for(let j=0;j<test.freq*3;j++){
   if(j)await p.evaluate(delta=>{window.qaNow+=delta*86400000;show('home')},(test.days[j%test.freq]-test.days[(j-1)%test.freq]+7)%7);
   let prior=null;
   if(j===5){
    prior=await p.evaluate(()=>JSON.stringify(d.history));
    assert.equal(JSON.parse(prior).filter(h=>h.logs?.some(z=>z.k==='kbgoblet'&&z.kg===6&&z.reps>0)).length,2);
    await p.evaluate(()=>show('home'));
    await button('Lieu');
    await p.waitForSelector('#dashsettings button[onclick="strideEquipmentDialog()"]',{visible:true});
    await button('Modifier mon matériel Maison');
    await p.$eval('#stridegear_kettlebell', e=>{if(!e.checked)throw Error('kettlebell absent before edit');e.closest('details').open=true;});
    await p.click('#stridegear_kettlebell');
    await button('Enregistrer mon matériel');
    await p.waitForSelector('#dashsettings[open]');
    await p.evaluate(()=>document.querySelector('#dashsettings[open]').close());
    assert.equal(await p.evaluate(()=>strideGear('kettlebell')),false);
    assert.equal(await p.evaluate(()=>JSON.stringify(d.history)),prior);
   }
   const old=await p.evaluate(()=>JSON.stringify([d.program,d.history,d.active]));
   await p.evaluate(()=>{show('journey');strideUpcomingSession()});
   await p.waitForSelector('#strideUpcomingSession[open]');
   const pane=await p.$eval('#strideUpcomingSession',x=>x.innerText); const preview=await p.evaluate(n=>{
    const prog=d.program,raw=strideRouteProgramAt(prog,prog.completed,n),ordinary=strideQaOrdinaryChoice(raw,n,prog),
    spec=ordinary?strideRouteOrdered(ordinary,strideRouteProgramKey(prog,n),strideRouteFull(ordinary)):raw;
    return {plan:spec.plan,dose:spec.plan.map(k=>[k,spec.details[k]?.sets??null,spec.details[k]?.reps??null,spec.details[k]?.rest??null]),estimated:strideEstimateTarget(spec,n).planned}},test.minutes);
   assert.ok(preview.plan.length>1); assert.ok(preview.estimated<=test.minutes);;assert.equal(await p.evaluate(()=>JSON.stringify([d.program,d.history,d.active])),old);
   await p.evaluate(()=>{document.querySelector('#strideUpcomingSession').close();show('home')});
   await p.select('#duration',String(test.minutes));await button('C’est parti');
   await p.waitForFunction(()=>d.active||document.querySelector('[data-stride-ordinary-launch]'));
   if(!(await p.evaluate(()=>!!d.active)))await p.click('[data-stride-ordinary-launch]');
   const actual=await p.evaluate(()=>{
     const a=d.active,s=a.originalPrescription;
     return {id:d.program.id,days:d.program.strideWeekdays,roles:weekKinds(d.program),plan:a.plan,labels:a.plan.map(k=>strideGuidedTextStep(k)?E[k][0]:strideRouteExerciseName(k)),dose:a.plan.map(k=>[k,s[k]?.sets??null,s[k]?.reps??null,s[k]?.rest??null])};
   });
   if(j===5){
    assert.ok(!actual.plan.some(k=>k.startsWith('kb')),JSON.stringify(actual.plan));
    assert.ok(!actual.dose.some(z=>z[2]==='9–12'&&z[0]==='kbgoblet'));
   }
   assert.deepEqual(actual.plan,preview.plan); assert.deepEqual(actual.dose,preview.dose);
   if(test.gear==='bands')assert.ok(!actual.plan.includes('dbrow')&&!actual.plan.includes('trxrow'));
   assert.ok(await p.evaluate(()=>d.active.plan.every(k=>safeAvailable(k))));
   if(j===2||j===5){
    assert.ok(await p.evaluate(()=>!d.active.originalPrescription.dbpress||!('homeRangeCandidate' in d.active.originalPrescription.dbpress)));
    const ref=await p.evaluate(()=>JSON.stringify([d.active,d.program,d.history]));
    const now=await p.evaluate(()=>window.qaNow);
    cut=true; const offline=await nave(p,Number(candidate)); assert.equal(offline.fromServiceWorker(),true);
    await p.evaluate(now=>{window.qaNow=now;show('train')},now);
    assert.equal(await p.evaluate(()=>JSON.stringify([d.active,d.program,d.history])),ref);
    cut=false;
   }
   const sets=await p.evaluate(()=>{
     let count=0; const click=e=>{if(!e||e.disabled)throw Error('Native control unavailable');e.click()};
     for(let i=0;i<130;i++){
      const a=d.active;if(a.i>=a.plan.length)break;
      const rest=document.querySelector('button[onclick="strideFinishExerciseRest(d.active)"]');
      if(rest){window.qaNow=Math.max(window.qaNow,a.rest||window.qaNow)+1000;click(rest);continue}
      const timer=document.getElementById('strideCardioAction');
      if(timer){if(!a.cardioTimer?.end)click(timer);window.qaNow=a.cardioTimer.end+1000;strideUpdateCardioAction();click(document.getElementById('strideCardioAction'));continue}
      const k=a.plan[a.i],nums=String(a.prescription[k]?.reps||'').match(/\d+/g)?.map(Number);
      document.getElementById('kg').value=['dbpress','dbrow','dbshoulder','hammercurl','dblateral'].includes(k)?'5':['kbgoblet','kbdead'].includes(k)?'6':'0';
      document.getElementById('reps').value=String(nums?.at(-1)??10);if(document.getElementById('feel'))document.getElementById('feel').value='easy';click(document.getElementById('strideWorkSetAction'));count++;
     }
     if(d.active.i<d.active.plan.length||!count)throw Error('Missing strength sets');
     return count;
   });
   await p.evaluate(()=>document.querySelector('button[onclick="finish()"]').click());
   await p.select('#fd','easy');await p.select('#ff','low');await button('Enregistrer mon bilan');
   await p.waitForFunction(()=>!d.active);
   const outcome=await p.evaluate((id,done)=>({one:d.history.length===done&&d.history.every(h=>h.programId===id)&&d.program.completed===done,done:d.program.completed}),actual.id,j+1);
   if(prior)assert.equal(await p.evaluate(old=>JSON.stringify(d.history.filter(h=>JSON.parse(old).some(x=>x.sessionNumber===h.sessionNumber))),prior),prior);
   assert.equal(outcome.one,true);assert.equal(errors.length,0,errors.join('; '));
   traj.push({actual,sets,outcome,estimate:preview.estimated,notice:pane.includes('sans exercice ajouté'),gap:pane.toLowerCase().includes('pas de tirage')});
   }
   cut=true; const offline=await nave(p,Number(candidate));
   assert.equal(offline.fromServiceWorker(),true);
   assert.equal(await p.evaluate((id,n)=>!d.active&&d.history.length===n&&d.history.every(h=>h.programId===id)&&d.program.completed===n,traj[0].actual.id,traj.length),true);
   cut=false;
   for(const t of traj)delete t.actual.id; arms.push(traj);await context.close();
 }
 if(test.gear==='bands'){
   assert.deepEqual(arms[0].map(t=>t.actual),arms[1].map(t=>t.actual));
   assert.ok(arms[1].some(t=>t.notice));
   assert.ok(arms[1].some(t=>t.gap));
 }
 for(const arm of arms)assert.equal(arm[5].outcome.done,6);
 const result=arms.map(a=>a.map(t=>({plan:t.actual.plan,doses:t.actual.dose,sets:t.sets,estimate:t.estimate,gap:t.gap,notice:t.notice})));
 compare.push({test,closures:arms.flat().length,result});
 }
 console.log(JSON.stringify({version:await browser.version(),hashes,core404:missing,comparisons:compare}));
 }finally{await browser?.close();server.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
