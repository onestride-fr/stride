const {readFileSync,existsSync}=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const root=process.argv[2], deps=path.join(root,'tools/node_modules');
const {default:chromium}=require(path.join(deps,'@sparticuz/chromium/build/index.js'));
const puppeteer=require(path.join(deps,'puppeteer-core'));
const checksum=x=>crypto.createHash('sha256').update(x).digest('hex');


const core='/coach-salle-exercise-variation.js', mimes={'.html':'text/html','.js':'text/javascript','.json':'application/json','.css':'text/css','.webmanifest':'application/manifest+json'};
(async()=>{
 let arm=0,broken=false,cut=false,missing=0,browser;
 const app=i=>path.join(root,['stock','guarded','manual-preserved'][i],'demo2');
 const builds=existsSync(app(2))?[0,1,2]:[0,1];
 const hashes=builds.map(i=>checksum(readFileSync(path.join(app(i),'index.html'))));
 const keys=builds.map(i=>readFileSync(path.join(app(i),'sw.js'),'utf8').match(/const C='([^']+)'/)[1]);
 assert.equal(hashes[0],'c1847c59ceb805a35c49cf486daa70fa891bac6507084a435b7c99bb5828f0a8');assert.equal(hashes[1],'51f0a539bd8a2b8627bd2189a1355e1fbbdfe4e3db66fb96217551bec3092e42');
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
 for(const scenario of ['active']){
 const test={freq:4,days:[1,2,4,6],minutes:60,level:'regular',focus:'balanced',sports:''}, arms=[];
 for(const build of [1]){
   broken=false;cut=false;arm=build;
   const context=await browser.createBrowserContext(), p=await context.newPage(), errors=[];
   p.setDefaultTimeout(13000);await p.setViewport({width:390,height:844});p.on('pageerror',e=>errors.push(String(e)));p.on('dialog',d=>d.accept());
   await p.evaluateOnNewDocument(()=>{const D=Date;window.qaNow=Date.parse('2026-01-05T18:00:00Z');window.Date=class extends D{constructor(...a){super(...(a.length?a:[window.qaNow]));}static now(){return window.qaNow;}};});
   await nave(p,build); await cache(p,build);
   await p.evaluate(({freq,days,minutes,level,focus,sports})=>{
     const gym='QA',k='test-only';
     localStorage.setItem('onestride-goal-pilot:'+k,'on');
     d={gym,theme:'green',birthDate:'1994-07-01',strideGymConfirmed:true,strideGoalsConfirmed:true,
      lastDuration:minutes,focus,secondary:[],level,strideResistanceExperience:'familiar',sports,
      sportFrequency:sports?1:0,preferredFrequency:freq,stridePreferredWeekdays:days,coachScreen:'none',
      history:[],health:[],photos:[],readiness:[],settings:{},active:null};
     profiles={current:k,items:{[k]:{name:'Fictif',data:d}}};gyms={QA:{present:Object.keys(E).filter(x=>!x.startsWith('strideVid_')),absent:[]}};
     localStorage.setItem(gymKey,JSON.stringify(gyms));show('home');save();programDialog();programSetup();
   },test);
   const button=needle=>p.evaluate(text=>{const b=[...document.querySelectorAll('button')].find(x=>x.offsetWidth&&x.textContent.includes(text));if(!b)throw Error('Missing button: '+text);b.click()},needle);
   await p.select('#pfreq',String(test.freq));await button('Accepter mon programme');
   const traj=[];let requested=null;
   for(let j=0;j<7;j++){
   if(j)await p.evaluate(delta=>{window.qaNow+=delta*86400000;show('home')},(test.days[j%test.freq]-test.days[(j-1)%test.freq]+7)%7);
   if(j===6){
     const pair=['hammercurl','cablecurl'];
     if(scenario==='absent'||scenario==='manual')await p.evaluate(pair=>{
       gyms.QA.absent=pair; localStorage.setItem(gymKey,JSON.stringify(gyms));save();
     },pair);
     if(scenario==='excluded')await p.evaluate(pair=>{d.excluded=pair;save();},pair);
     if(scenario==='manual'){
       await p.evaluate(()=>{show('journey');strideUpcomingSession()});
       const h=await p.waitForSelector('#strideUpcomingSession button[data-route-handle][aria-label^="Déplacer Biceps Curl"]');
       await h.focus();await p.keyboard.press('ArrowUp');await p.waitForFunction(()=>document.querySelector('[data-stride-route-status]')?.textContent==='Ordre enregistré.');
       requested=await p.evaluate(()=>d.strideSessionOrders[strideRouteProgramKey(d.program,60)]);
       assert.ok(requested.includes('curl'));
       await p.evaluate(()=>{document.querySelector('#strideUpcomingSession').close();gyms.QA.absent=[];localStorage.setItem(gymKey,JSON.stringify(gyms));save()});
     }
   }
   const old=await p.evaluate(()=>JSON.stringify([d.program,d.history,d.active]));
   await p.evaluate(()=>{show('journey');strideUpcomingSession()});
   await p.waitForSelector('#strideUpcomingSession[open]');
   const preview=await p.$$eval('.stride-route-preview-row .journey-step b',els=>els.map(e=>e.textContent));
   assert.ok(preview.length>1);assert.equal(await p.evaluate(()=>JSON.stringify([d.program,d.history,d.active])),old);
   await p.evaluate(()=>{document.querySelector('#strideUpcomingSession').close();show('home')});
   await p.select('#duration',String(test.minutes));await button('C’est parti');
   await p.waitForFunction(()=>d.active||document.querySelector('[data-stride-ordinary-launch]'));
   if(!(await p.evaluate(()=>!!d.active)))await p.click('[data-stride-ordinary-launch]');
   const actual=await p.evaluate(()=>{
     const a=d.active,s=a.originalPrescription;
     return {id:d.program.id,days:d.program.strideWeekdays,roles:weekKinds(d.program),plan:a.plan,labels:a.plan.map(k=>strideGuidedTextStep(k)?E[k][0]:strideRouteExerciseName(k)),dose:a.plan.map(k=>[k,s[k]?.sets??null,s[k]?.reps??null,s[k]?.rest??null])};
   });
   assert.deepEqual(actual.labels,preview);
   if(j===6&&scenario==='active'){
      const active=await p.evaluate(()=>JSON.stringify(d.active));
      const tick=await p.evaluate(()=>{gyms.QA.absent=['hammercurl','cablecurl'];localStorage.setItem(gymKey,JSON.stringify(gyms));return Date.now()});
      const trace=()=>p.evaluate(()=>({program:{id:d.program.id,completed:d.program.completed},journal:d.history.length,
        gym:gymName(),activeGym:d.active.gym,inventory:{bike:exercisePresent('bike'),hammercurl:exercisePresent('hammercurl'),absent:gyms[gymName()]?.absent||null,
        availableBike:safeAvailable('bike')},position:[d.active.i,d.active.s],plan:d.active.plan,
        partial:!!d.active.partial,stoppedAt:d.active.stoppedAt??null,skipEvents:d.active.skipEvents||[],logs:d.active.logs.length}));
      const original=await trace();
      cut=true;
      const offline=await nave(p,build);assert.equal(offline.fromServiceWorker(),true);
      await p.evaluate(t=>{window.qaNow=t},tick);
      const reloaded=await trace();
      await p.evaluate(()=>show('train'));
      const opened=await trace();
      assert.deepEqual(opened.plan,original.plan);
      assert.deepEqual(reloaded.program,original.program);
      assert.equal(reloaded.journal,original.journal);
      console.log(JSON.stringify({version:await browser.version(),hash:hashes[build],scenario:'hand-edit fictional inventory then reload active session offline',original,reloaded,opened},null,2));
      await context.close();return;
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
      document.getElementById('kg').value='20';
      document.getElementById('reps').value=String(nums?.[0]??10);click(document.getElementById('strideWorkSetAction'));count++;
     }
     if(d.active.i<d.active.plan.length||!count)throw Error('Missing strength sets');
     return count;
   });
   await p.evaluate(()=>document.querySelector('button[onclick="finish()"]').click());
   await p.select('#fd','easy');await p.select('#ff','low');await button('Enregistrer mon bilan');
   await p.waitForFunction(()=>!d.active);
   const outcome=await p.evaluate((id,done)=>({one:d.history.length===done&&d.history.every(h=>h.programId===id)&&d.program.completed===done,done:d.program.completed}),actual.id,j+1);
   assert.equal(outcome.one,true);assert.equal(errors.length,0,errors.join('; '));
   traj.push({actual,sets,outcome});
   }
   for(const t of traj)delete t.actual.id;arms.push({build,requested,week1:traj[2],week2:traj[6],closures:traj.length});await context.close();
 }
 for(const arm of arms){
   assert.ok(arm.week1.actual.plan.includes('hammercurl'));
   assert.ok(arm.week2.actual.plan.includes('press')&&arm.week2.actual.plan.includes('row'));assert.ok(!arm.week2.actual.plan.includes('cablecurl'));
   assert.equal(arm.week2.actual.plan.includes('hammercurl'),scenario==='reference'||scenario==='active'||scenario==='manual'&&arm.build===1);
   if(scenario==='manual'){
     const same=JSON.stringify(arm.week2.actual.plan.filter(k=>k!=='bike'))===JSON.stringify(arm.requested);
     assert.equal(same,arm.build===2,JSON.stringify(arm));
   }
 }
 compare.push({scenario,arms});
 }
 console.log(JSON.stringify({version:await browser.version(),hashes,comparisons:compare}));
 }finally{await browser?.close();server.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
