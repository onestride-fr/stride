'use strict';
// Run with Node 22+ and CHROME_BIN pointing to a local Chrome/Chromium executable.
// Only loopback and an empty disposable Chromium profile are used.
const fs=require('node:fs'),path=require('node:path'),os=require('node:os'),http=require('node:http'),assert=require('node:assert/strict');
const {spawn}=require('node:child_process');
const root=path.resolve(process.argv[2]||path.join(__dirname,'..'));
if(!process.env.CHROME_BIN)throw Error('Set CHROME_BIN to a locally installed Chromium executable.');
const mime={'.html':'text/html','.js':'application/javascript','.css':'text/css','.json':'application/json','.webmanifest':'application/manifest+json','.svg':'image/svg+xml','.webp':'image/webp','.png':'image/png'};
let artHits=0,artOriginDisabled=false,simulatedOriginOffline=false,servingRoot=root;
const server=http.createServer((req,res)=>{
 if(simulatedOriginOffline){req.socket.destroy();return;}
 let file=path.resolve(servingRoot,'.'+new URL(req.url,'http://127.0.0.1').pathname);
 if(file===servingRoot)file=path.join(servingRoot,'index.html');
 if(file.endsWith('.webp')||file.endsWith('/index.html'))res.setHeader('Cache-Control','no-store');
 if(file.endsWith('/viren-v1/emerald-leg-r2.webp')){artHits++;if(artOriginDisabled){res.writeHead(503).end('offline-fixture');return;}}
 if(!file.startsWith(servingRoot+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile()){res.writeHead(404).end();return;}
 res.setHeader('content-type',mime[path.extname(file)]||'application/octet-stream');fs.createReadStream(file).pipe(res);
});
const sleep=n=>new Promise(r=>setTimeout(r,n));
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 let chrome,ws;
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'onestride-rest-fixture-'));
 try{
  chrome=spawn(process.env.CHROME_BIN,['--headless','--no-sandbox','--disable-dev-shm-usage','--disable-gpu','--no-first-run','--no-default-browser-check','--remote-debugging-port=0','--user-data-dir='+dir,'about:blank'],{stdio:['ignore','ignore','pipe']});
  let port, spawnFailure, browserError='';
  chrome.on('error',error=>{spawnFailure=error.message;});
  chrome.stderr.on('data',data=>{browserError=(browserError+String(data)).slice(-3000);});
  for(let i=0;i<300&&!port&&!spawnFailure&&chrome.exitCode===null;i++){try{port=Number(fs.readFileSync(path.join(dir,'DevToolsActivePort'),'utf8').split('\n')[0]);}catch{}if(!port)await sleep(100);}
  assert(port,'Chrome did not start or expose its isolated debugger; exit '+chrome.exitCode+' '+(spawnFailure||'')+'\n'+browserError);
  const tab=(await(await fetch('http://127.0.0.1:'+port+'/json/list')).json()).find(x=>x.type==='page');
  ws=new WebSocket(tab.webSocketDebuggerUrl);
  await new Promise((ok,no)=>{ws.addEventListener('open',ok,{once:true});ws.addEventListener('error',no,{once:true});});
  let id=0;
  const pending=new Map(),failures=[];
  ws.addEventListener('message',e=>{
   const m=JSON.parse(e.data);
   if(m.id&&pending.has(m.id)){const [ok,no]=pending.get(m.id);pending.delete(m.id);m.error?no(Error(JSON.stringify(m.error))):ok(m.result);}
   if(m.method==='Runtime.exceptionThrown')failures.push(m.params.exceptionDetails.exception?.description||m.params.exceptionDetails.text);
  });
  const ask=(method,params={})=>new Promise((ok,no)=>{const ticket=++id;pending.set(ticket,[ok,no]);ws.send(JSON.stringify({id:ticket,method,params}));});
  const ev=async expression=>{const out=await ask('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(out.exceptionDetails)throw Error(out.exceptionDetails.exception?.description||out.exceptionDetails.text);return out.result.value;};
  await ask('Page.enable');await ask('Runtime.enable');await ask('Network.enable');
  await ask('Network.setBlockedURLs',{urls:['https://*','http://github*','http://localhost*']});
  await ask('Page.addScriptToEvaluateOnNewDocument',{source:"navigator.serviceWorker?.register&&(window.qaNativeRegister=navigator.serviceWorker.register.bind(navigator.serviceWorker),navigator.serviceWorker.register=()=>Promise.resolve());window.alert=(message)=>{throw Error('Unexpected alert: '+message)};"});
  await ask('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});
  await ask('Page.navigate',{url:'http://127.0.0.1:'+server.address().port});
  let ready=false;
  for(let i=0;i<80;i++){if(await ev("typeof strideOpenRestInsert==='function' && typeof strideWorkoutProgress==='function'")){ready=true;break;}await sleep(100);}
  assert(ready,'Démo did not initialize');
  const expected=process.argv[3]==='prototype'?'cablelatbar':'lat';
  const seed=function({decl,prior}){
   const at=Date.now(),venue='Salle QA fictive', id='qa-skill-only';
   const make=(days,k,kg)=>{const end=at-days*864e5;return {start:end-1800e3,end,gym:venue,
    closureKind:'finished',originalPlan:[k],originalPrescription:{[k]:{sets:3,reps:'8–12'}},feedback:{difficulty:'normal'},logs:[1,2,3].map(setNumber=>({k,gym:venue,status:'complete',feel:'normal',reps:10,kg,setNumber,date:end-60e3}))}};
   d={...d,name:'QA fictif',birthDate:'1984-01-01',level:'regular',strideResistanceExperience:decl,strideGymConfirmed:true,strideGoalsConfirmed:true,
    gym:venue,coachScreen:'none',active:null,program:null,history:[make(11,'cablelatbar',15),make(18,'cablelatbar',15)],programHistory:[],health:[],readiness:[],settings:{},lastDuration:45,
    focus:'back',secondary:[],strideOnce:null};
   if(prior)d.history.push(make(24,'lat',65));
   d.program={id,name:'Programme fictif',started:at,completed:0,frequency:3,weeks:8,total:24,focus:'back',secondary:[],sessions:[],changes:[],partialSessions:[],strideWeekdays:[1,3,5]};
   const tier=sessionKind(d.program,0);
   d.history.forEach(h=>h.sessionKind=tier);
   profiles={current:'skill-fake',items:{'skill-fake':{name:d.name,data:d}}};
   gyms={[venue]:{present:['bike','row','leg','ham','hip','shoulder','curl','tri','pec','pal','incline','lat','cablelatbar','press'],absent:[]}};
   show('home');
   if(document.getElementById('duration'))document.getElementById('duration').value='45';
   return JSON.stringify(d.history);
  };
  const results=[];
  for(const variant of [{decl:'familiar',prior:false,hit:expected},{decl:'returning',prior:false,hit:'lat'},{decl:'familiar',prior:true,hit:'lat'}]){
   const history=await ev('('+seed.toString()+')('+JSON.stringify(variant)+')');
   const pre=await ev("({weeks:[0,1,2,3,4,5].map(i=>{const x=strideRouteProgramAt(d.program,i,45);return {kind:x.kind,plan:x.plan}}),home:!!Array.from(document.querySelectorAll('#app button')).find(b=>b.textContent.includes('C’est parti'))})");
   assert(pre.home,'missing real home launch button '+JSON.stringify(pre));
   await ev("Array.from(document.querySelectorAll('#app button')).find(b=>b.textContent.includes('C’est parti')).click()");
   for(let i=0;i<40&&!await ev('!!d.active');i++)await sleep(100);
   const launched=await ev("d.active&&{plan:d.active.plan,dose:d.active.prescription,history:JSON.stringify(d.history),logs:d.active.logs}");
   assert(launched,'home launch did not create active session: '+await ev('app.textContent.slice(0,1000)'));
   assert(launched.plan.includes(variant.hit)&&!(launched.plan.includes('lat')&&launched.plan.includes('cablelatbar')),JSON.stringify({variant,launched,pre}));
   assert.equal(launched.history,history);assert.deepEqual(launched.logs,[]);
   // The test cursor jumps past the earlier exercise without logging anything; the actual training UI renders the selected station.
   await ev("d.active.i=d.active.plan.indexOf("+JSON.stringify(variant.hit)+");d.active.rest=0;show('train')");
   const view=await ev("({title:document.querySelector('.routeinstruction h2')?.textContent,kg:document.querySelector('#kg')?.value,guide:!![...document.querySelectorAll('.routehelp button')].find(b=>b.textContent.includes('Guide'))})");
   assert(view.guide&&view.title,'training venue / Guide absent '+JSON.stringify(view));
   if(variant.hit==='cablelatbar')assert.equal(view.kg,'15','no charge borrowed or automatically increased');
   if(variant.prior)assert.equal(view.kg,'65','registered Lat station remains at its known load');
   await ev("[...document.querySelectorAll('.routehelp button')].find(b=>b.textContent.includes('Guide')).click()");
   const guide=await ev("({opened:document.getElementById('techdialog')?.open,text:document.getElementById('techdialog')?.textContent?.slice(0,450),zero:d.active.logs.length===0})");
   assert(guide.opened&&guide.zero&&guide.text.includes(view.title),'wrong Guide unexpectedly changed the session '+JSON.stringify(guide));
   await ev("document.getElementById('techdialog').close()");
   let replay=null;
   if(variant.hit==='cablelatbar'){
    const type=await ev('d.active.sessionKind'),sameTypeLater=pre.weeks.findIndex((x,i)=>i>0&&x.kind===type&&x.plan.includes('cablelatbar'));
    assert(sameTypeLater>0,'same type not stable in Parcours '+JSON.stringify(pre.weeks));
    for(let i=0;i<3;i++){
     await ev("document.getElementById('strideWorkSetAction').click()");
     const logs=await ev("d.active.logs.filter(z=>z.k==='cablelatbar').map(z=>[z.setNumber,z.kg])");
     assert.deepEqual(logs,Array.from({length:i+1},(_,k)=>[k+1,15]));
     const resumed=await ev("(()=>{const b=[...document.querySelectorAll('#app button')].find(x=>x.textContent.trim()==='Reprendre maintenant');if(!b)return false;b.click();return true;})()");
     assert(resumed,'real rest action missing for set '+i);
    }
    // Advance the fixture to the real end screen without performing the other movements. The three logged target sets are native.
    await ev("d.active.i=d.active.plan.length;d.active.rest=0;show('train');Array.from(document.querySelectorAll('#app button')).find(b=>b.textContent==='Terminer la séance').click()");
    await ev("document.getElementById('feedbackdialog').querySelector('.stride-feedback-actions button').click()");
    replay=await ev("(()=>{const h=d.history.find(h=>h.programId===d.program.id);const projected=strideRouteProgramAt(d.program,"+sameTypeLater+",45);return {completed:d.program.completed,journal:h&&{kind:h.sessionKind,close:h.closureKind,original:h.originalPlan,marker:h.originalPrescription?.cablelatbar?.strideQaStationPreference,logs:h.logs.filter(z=>z.k==='cablelatbar').map(z=>[z.setNumber,z.kg])},projected:{kind:projected.kind,plan:projected.plan},i:"+sameTypeLater+"};})()");
    assert.equal(replay.completed,1,JSON.stringify(replay));assert.equal(replay.journal?.close,'finished');
    assert.equal(replay.journal?.marker,'qa-v1-lat-cable-bar');assert.equal(replay.journal?.kind,type);
    assert.deepEqual(replay.journal.logs,[[1,15],[2,15],[3,15]]);assert(replay.projected.plan.includes('cablelatbar'),JSON.stringify(replay));
    const guarded=await ev("(()=>{const j=d.history.find(h=>h.programId===d.program.id),mark=j.originalPrescription.cablelatbar.strideQaStationPreference,index="+sameTypeLater+",origin=d.gym,other='Seconde salle fictive',p=d.program;let badMarker,otherRoom,health;try{j.originalPrescription.cablelatbar.strideQaStationPreference='invalid';badMarker=strideRouteProgramAt(p,index,45).plan;j.originalPrescription.cablelatbar.strideQaStationPreference=mark;gyms[other]=structuredClone(gyms[origin]);d.gym=other;otherRoom=strideRouteProgramAt(p,index,45).plan;d.gym=origin;d.painExcluded=['cablelatbar'];health=strideRouteProgramAt(p,index,45).plan;}finally{delete gyms[other];d.gym=origin;delete d.painExcluded;j.originalPrescription.cablelatbar.strideQaStationPreference=mark;}return {badMarker,otherRoom,health};})()");
    for(const [state,plan] of Object.entries(guarded))assert(!plan.includes('cablelatbar'),'refusal failed for '+state+' '+plan);
    const compare=[];
    for(let index=1;index<=sameTypeLater;index++){
     const offset=index*3*864e5;
     // Virtual time is confined to the disposable browser; comparable slots are days apart.
     await ev("(()=>{window.qaActualClock||=(Date.now.bind(Date));Date.now=()=>window.qaActualClock()+"+offset+";show('home');if(document.getElementById('duration'))document.getElementById('duration').value='45';})()");
     const plan=await ev("strideRouteProgramAt(d.program,d.program.completed,45)");
     await ev("Array.from(document.querySelectorAll('#app button')).find(b=>b.textContent.includes('C’est parti')).click()");
     for(let i=0;i<40&&!await ev('!!d.active');i++)await sleep(100);
     const run=await ev("d.active&&{i:d.active.sessionNumber,kind:d.active.sessionKind,plan:d.active.plan,marker:d.active.originalPrescription?.cablelatbar?.strideQaStationPreference}");
     assert(run,'subsequent native launch refused: '+await ev('app.textContent.slice(0,800)'));
     assert.deepEqual(run.plan,plan.plan,'Parcours and actual launch disagree at slot '+index);
     assert.equal(run.kind,pre.weeks[index].kind);
     if(index!==sameTypeLater){
      assert(!run.plan.includes('cablelatbar'),'preference drifted to another session type');
      // Unrelated exercise execution is staged from prescription. We test native launch/closure here, not those exercises.
      await ev("(()=>{const a=d.active,at=Date.now();a.plan.forEach(k=>{const info=a.prescription[k];if(info.reps&&typeof info.reps==='string')for(let i=0;i<info.sets;i++)a.logs.push({k,kg:12,reps:8,status:'complete',setNumber:i+1,feel:'normal',gym:a.gym,date:at-20});else a.logs.push({k,durationSeconds:Math.max(60,Number(info.minutes||5)*60),status:'complete',feel:'normal',gym:a.gym,date:at-20});});a.i=a.plan.length;a.rest=0;show('train');Array.from(document.querySelectorAll('#app button')).find(b=>b.textContent==='Terminer la séance').click();document.getElementById('feedbackdialog').querySelector('.stride-feedback-actions button').click();})()");
      assert.equal(await ev('d.program.completed'),index+1,'native closure after staged work failed');
     }else{
      assert(run.plan.includes('cablelatbar')&&run.marker==='qa-v1-lat-cable-bar','compatible reminder did not retain the adopted station '+JSON.stringify({run,plan,expected:pre.weeks[index]}));
      // Reload from the canonical saved active session at the same fixture time.
      await ask('Page.addScriptToEvaluateOnNewDocument',{source:"{const wall=Date.now.bind(Date);Date.now=()=>wall()+"+offset+";}"});
      await ask('Page.reload',{ignoreCache:false});
      let resumed=null;
      for(let j=0;j<40&&!resumed;j++){
       const candidate=await ev("typeof d==='object'&&d.active&&{kind:d.active.sessionKind,plan:d.active.plan,marker:d.active.originalPrescription?.cablelatbar?.strideQaStationPreference,gym:d.active.gym}");
       if(candidate)resumed=candidate;else await sleep(100);
      }
      assert(resumed,'canonical active restorable after reload');
      assert.deepEqual(resumed,{kind:run.kind,plan:run.plan,marker:run.marker,gym:'Salle QA fictive'});
      await ev("(()=>{const a=d.active;a.i=a.plan.indexOf('cablelatbar');a.rest=0;show('train');})()");
      assert.equal(await ev("document.querySelector('#kg').value"),'15','reloading reminder must not change load');
     }
     compare.push(run);
    }
    replay={...replay,guarded,compare};

   }
   results.push({variant,opening:launched.plan,dose:launched.dose[variant.hit],view,trajectoryPreviews:pre.weeks,replay});
  }
  assert.deepEqual(failures,[],'runtime exceptions');
  console.log(JSON.stringify({expected,results,network:'loopback; fake profiles; cursor seeded for Guide, no performed workouts'},null,2));
 }finally{
  if(ws?.readyState===WebSocket.OPEN)ws.send(JSON.stringify({id:-1,method:'Browser.close'}));
  if(chrome&&chrome.exitCode===null&&chrome.signalCode===null){
   const exited=new Promise(resolve=>chrome.once('exit',resolve));
   await Promise.race([exited,sleep(750)]);
   if(chrome.exitCode===null&&chrome.signalCode===null){chrome.kill();await Promise.race([exited,sleep(2000)]);}
   if(chrome.exitCode===null&&chrome.signalCode===null){chrome.kill('SIGKILL');await Promise.race([exited,sleep(1000)]);}
  }
  ws?.close();server.close();server.closeAllConnections?.();
  try{fs.rmSync(dir,{recursive:true,force:true,maxRetries:10,retryDelay:100});}
  catch(error){if(!['EBUSY','ENOTEMPTY'].includes(error?.code))throw error;console.warn('Disposable Chrome profile cleanup deferred to the isolated runner:',error.code);}
 }
})().catch(err=>{console.error(err);process.exitCode=1;});
