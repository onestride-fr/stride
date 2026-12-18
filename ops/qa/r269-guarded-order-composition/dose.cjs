const {readFileSync}=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const root=process.argv[2], deps=path.join(root,'tools/node_modules');
const {default:chromium}=require(path.join(deps,'@sparticuz/chromium/build/index.js'));
const puppeteer=require(path.join(deps,'puppeteer-core'));
const checksum=x=>crypto.createHash('sha256').update(x).digest('hex');
const editions=['stock','baseline','candidate','legacy'];
const hashes=editions.map(e=>checksum(readFileSync(path.join(root,e,'demo2/index.html'))));
assert.equal(hashes[0],'c1847c59ceb805a35c49cf486daa70fa891bac6507084a435b7c99bb5828f0a8');
assert.equal(new Set(hashes).size,4);
assert.equal(hashes[3],'51f0a539bd8a2b8627bd2189a1355e1fbbdfe4e3db66fb96217551bec3092e42');
const keys=editions.map(e=>/'(stride-demo-current-[^']+)'/.exec(readFileSync(path.join(root,e,'demo2/sw.js'),'utf8'))[1]);
const core='/coach-salle-exercise-variation.js', mimes={'.html':'text/html','.js':'text/javascript','.json':'application/json','.css':'text/css','.webmanifest':'application/manifest+json'};
(async()=>{
 let arm=0,broken=false,cut=false,missing=0,browser;
 const app=i=>path.join(root,editions[i],'demo2');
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
 {freq:2,days:[1,4],minutes:60,level:'beginner',focus:'balanced',sports:'',experience:'new',media:'normal'},
 {freq:2,days:[1,4],minutes:60,level:'regular',focus:'balanced',sports:'Handball et course',experience:'new',media:'normal'},
 {freq:2,days:[1,4],minutes:30,level:'regular',focus:'balanced',sports:'Handball et course',experience:'new',media:'normal'},
 {freq:2,days:[1,4],minutes:60,level:'regular',focus:'balanced',sports:'Handball et course',experience:'new',media:'carry'},
 ]){
 const arms=[];
 for(const finalFlavor of [1,2]){
   let flavor=test.media==='carry'?3:finalFlavor;
   const context=await browser.createBrowserContext(), p=await context.newPage(), errors=[];
   p.setDefaultTimeout(13000);await p.setViewport({width:390,height:844});p.on('pageerror',e=>errors.push(String(e)));p.on('dialog',d=>d.accept());
   await p.evaluateOnNewDocument(()=>{const D=Date;window.qaNow=Date.parse('2026-01-05T18:00:00Z');window.Date=class extends D{constructor(...a){super(...(a.length?a:[window.qaNow]));}static now(){return window.qaNow;}};});
   cut=false;arm=0;await nave(p,0);await cache(p,0);
   arm=flavor;
   await p.evaluate(async()=>await(await navigator.serviceWorker.getRegistration()).update());
   await cache(p,flavor);
   await p.waitForFunction(async key=>!(await caches.keys()).includes(key)&&(await navigator.serviceWorker.getRegistration())?.active?.state==='activated',{},keys[0]);
   await nave(p,flavor);
   await p.evaluate(({freq,days,minutes,level,focus,sports,experience})=>{
     const gym='QA',k='test-only';
     localStorage.setItem('onestride-goal-pilot:'+k,'on');
     d={gym,theme:'green',birthDate:'1994-07-01',strideGymConfirmed:true,strideGoalsConfirmed:true,
      lastDuration:minutes,focus,secondary:[],level,strideResistanceExperience:experience,sports,
      sportFrequency:sports?2:0,preferredFrequency:freq,stridePreferredWeekdays:days,coachScreen:'none',
      history:[],health:[],photos:[],readiness:[],settings:{},active:null};
     profiles={current:k,items:{[k]:{name:'Fictif',data:d}}};gyms={QA:{present:Object.keys(E).filter(x=>!x.startsWith('strideVid_')&&!['cablebartri','preacher','facepull','cableflylow','cablefly','cablecurl','hammercurl','dblateral'].includes(x)),absent:[]}};
     localStorage.setItem(gymKey,JSON.stringify(gyms));show('home');save();programDialog();programSetup();
   },test);
   const button=needle=>p.evaluate(text=>{const b=[...document.querySelectorAll('button')].find(x=>x.offsetWidth&&x.textContent.includes(text));if(!b)throw Error('Missing button: '+text);b.click()},needle);
   await p.select('#pfreq',String(test.freq));await button('Accepter mon programme');
   const traj=[];
   for(let j=0;j<test.freq*3;j++){
   if(j)await p.evaluate(delta=>{window.qaNow+=delta*86400000;show('home')},(test.days[j%test.freq]-test.days[(j-1)%test.freq]+7)%7);
   if(j===2&&test.media==='carry'&&finalFlavor===2){
    const prior=await p.evaluate(()=>JSON.stringify([d.program,d.history,d.active]));
    assert.equal(await p.evaluate(()=>d.history[0].originalPrescription.curl.sets),3);
    const previousKey=keys[flavor]; flavor=2; arm=2;
    const at=await p.evaluate(()=>window.qaNow);
    await p.evaluate(async()=>await(await navigator.serviceWorker.getRegistration()).update());
    await cache(p,flavor);
    await p.waitForFunction(async key=>!(await caches.keys()).includes(key)&&(await navigator.serviceWorker.getRegistration())?.active?.state==='activated',{},previousKey);
    await nave(p,2); await p.evaluate(at=>{window.qaNow=at;show('home')},at);
    assert.equal(await p.evaluate(()=>JSON.stringify([d.program,d.history,d.active])),prior);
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
   const paired=await p.evaluate(()=>Object.fromEntries(['curl'].map(k=>[k,d.active.prescription[k]?.r269DoseBasis||null])));
   if(j===4){const at=await p.evaluate(()=>window.qaNow),state=await p.evaluate(()=>JSON.stringify([d.program,d.active,d.history]));
    cut=true; const offline=await nave(p,flavor); assert.equal(offline.fromServiceWorker(),true);
    await p.evaluate(at=>{window.qaNow=at;show('train')},at);
    assert.equal(await p.evaluate(()=>JSON.stringify([d.program,d.active,d.history])),state);
    cut=false;
   }
   const sets=await p.evaluate(()=>{
     let count=0; const j=d.program.completed; const click=e=>{if(!e||e.disabled)throw Error('Native control unavailable');e.click()};
     for(let i=0;i<130;i++){
      const a=d.active;if(a.i>=a.plan.length)break;
      const rest=document.querySelector('button[onclick="strideFinishExerciseRest(d.active)"]');
      if(rest){window.qaNow=Math.max(window.qaNow,a.rest||window.qaNow)+1000;click(rest);continue}
      const timer=document.getElementById('strideCardioAction');
      if(timer){if(!a.cardioTimer?.end)click(timer);window.qaNow=a.cardioTimer.end+1000;strideUpdateCardioAction();click(document.getElementById('strideCardioAction'));continue}
      const k=a.plan[a.i],nums=String(a.prescription[k]?.reps||'').match(/\d+/g)?.map(Number);
      document.getElementById('kg').value=['curl'].includes(k)?'12':String(10+(j*5));
      document.getElementById('reps').value=String(nums?.[0]??10);if(document.getElementById('feel'))document.getElementById('feel').value='normal';click(document.getElementById('strideWorkSetAction'));count++;
     }
     if(d.active.i<d.active.plan.length||!count)throw Error('Missing strength sets');
     return count;
   });
   await p.evaluate(()=>document.querySelector('button[onclick="finish()"]').click());
   await p.select('#fd','easy');await p.select('#ff','low');await button('Enregistrer mon bilan');
   await p.waitForFunction(()=>!d.active);
   const outcome=await p.evaluate((id,done)=>({one:d.history.length===done&&d.history.every(h=>h.programId===id)&&d.program.completed===done,done:d.program.completed}),actual.id,j+1);
   assert.equal(outcome.one,true);assert.equal(errors.length,0,errors.join('; '));
   traj.push({actual,sets,outcome,paired});
   }
   cut=true; const offline=await nave(p,flavor);
   assert.equal(offline.fromServiceWorker(),true);
   assert.equal(await p.evaluate((id,n)=>!d.active&&d.history.length===n&&d.history.every(h=>h.programId===id)&&d.program.completed===n,traj[0].actual.id,traj.length),true);
   cut=false;
   for(const t of traj)delete t.actual.id; arms.push(traj);await context.close();
 }
 const doses=arm=>arm.map(x=>x.actual.dose.find(v=>v[0]==='curl')?.[1]??null);
 assert.deepEqual(arms[0].map(x=>x.actual.plan),arms[1].map(x=>x.actual.plan));
 assert.deepEqual(arms[0].map(x=>x.actual.dose.filter(v=>v[0]!=='curl')),arms[1].map(x=>x.actual.dose.filter(v=>v[0]!=='curl')));
 if(test.minutes===30)assert.deepEqual(doses(arms[1]),[null,null,null,null,null,null]);
 else if(test.media==='carry'){
  assert.deepEqual(doses(arms[1]),[3,null,3,null,3,null]);
  assert.deepEqual(doses(arms[0]),doses(arms[1]));
 }else{
  assert.deepEqual(doses(arms[1]),[2,null,2,null,3,null]);
  assert.equal(arms[1][4].paired.curl,'tolerance');
  assert.deepEqual(doses(arms[0]),doses(arms[1]));
 }
 const results=arms.map(a=>a.map(x=>({plan:x.actual.plan,dose:x.actual.dose,paired:x.paired})));
 compare.push({test,results,closures:arms.flat().length});
 }
 console.log(JSON.stringify({version:await browser.version(),hashes,core404:missing,comparisons:compare}));
 }finally{await browser?.close();server.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
