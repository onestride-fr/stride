'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),http=require('node:http'),path=require('node:path'),{chromium}=require('playwright');
const root=path.resolve(process.argv[2]), types={'.js':'application/javascript','.html':'text/html','.css':'text/css','.json':'application/json','.webp':'image/webp'};
const server=http.createServer((req,res)=>{const url=new URL(req.url,'http://localhost'),f=path.resolve(root,'.'+(url.pathname==='/'?'/index.html':url.pathname));if(!f.startsWith(root+path.sep))return res.writeHead(400).end();res.setHeader('Content-Type',types[path.extname(f)]||'application/octet-stream');res.setHeader('Cache-Control','no-store');try{res.end(fs.readFileSync(f))}catch{res.writeHead(404).end()}});
(async()=>{await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));const base='http://127.0.0.1:'+server.address().port;let browser;
try{
 browser=await chromium.launch({executablePath:process.env.CHROME_BIN||'/usr/bin/chromium',args:['--no-sandbox']});
 const context=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
 await context.route('**/*',r=>r.request().url().startsWith(base+'/')?r.continue():r.abort());
 const page=await context.newPage();let accept=true,dialogs=[];page.on('dialog',async q=>{dialogs.push(q.message());await (accept?q.accept():q.dismiss())});
 await page.goto(base,{waitUntil:'domcontentloaded'});
 await page.waitForFunction(()=>typeof strideCancelUnstartedSession==='function');
 await page.evaluate(()=>{
  document.querySelectorAll('dialog').forEach(d=>d.remove());document.querySelector('nav').style.visibility='';
  const gym='Salle fictive',now=Date.now(),p={id:'cancel-program',name:'Programme fictif',focus:'balanced',secondary:[],method:'full',frequency:3,weeks:4,completed:1,total:12,started:now-604800000,gym,sessions:[{date:now-301000000,start:now-302000000,end:now-301000000,session:1,completed:true}],changes:[]};
  const keys=['hip','press','ham'],dose={sets:2,reps:'8–12',rest:75,minutes:6},rx=Object.fromEntries(keys.map(k=>[k,{...dose}]));
  const active={programId:p.id,sessionNumber:2,start:now-155000000,plan:keys,originalPlan:[...keys],prescription:rx,originalPrescription:structuredClone(rx),i:0,s:0,logs:[],skips:[],deferred:[],rest:0,gym,mins:45,sets:2,coachRevision:strideCoachRevision};
  const history=[{programId:p.id,sessionNumber:1,programSession:1,start:now-302000000,end:now-301000000,status:'complete',plan:['press'],logs:[{k:'press',kg:20,reps:10,status:'complete'}]}];
  d={history,program:p,active,health:[],photos:[],settings:{},gym,level:'regular',focus:'balanced',secondary:[],birthDate:'1990-01-01',lastDuration:45,coachScreen:'none',strideGymConfirmed:true,strideGoalsConfirmed:true};
  profiles={current:'fixture',items:{fixture:{name:'Profil fictif',data:d},other:{name:'Autre profil fictif',data:{history:[],active:{test:'intact'}}}}};
  gyms={[gym]:{present:Object.keys(E),absent:[]}};gymQueue=[];persistProfiles();window.qaCancelBefore=JSON.stringify(d);show('train');
 });
 const snap=await page.evaluate(()=>({active:JSON.parse(qaCancelBefore).active,program:JSON.stringify(d.program),history:JSON.stringify(d.history),other:JSON.stringify(profiles.items.other)}));
 await page.getByRole('button',{name:'Options de la séance'}).click();assert(await page.getByRole('button',{name:'Annuler le démarrage'}).isVisible());
 accept=false;await page.getByRole('button',{name:'Annuler le démarrage'}).click();assert.equal(await page.evaluate(()=>d.active.start),snap.active.start);
 await page.locator('#optionsdialog').getByRole('button',{name:'Retour à la série'}).click();
 await page.locator('#kg').fill('42');
 await page.getByRole('button',{name:'Options de la séance'}).click();
 accept=true;await page.getByRole('button',{name:'Annuler le démarrage'}).click();
 assert.equal(await page.locator('#kg').inputValue(),'42');assert.equal(await page.evaluate(()=>d.active.start),snap.active.start);
 assert.match(dialogs.at(-1),/saisie/);
 await page.locator('#optionsdialog').getByRole('button',{name:'Retour à la série'}).click();
 await page.evaluate(()=>{window.qaReset=a=>{d.active=structuredClone(a);persistProfiles();show('home');};});
 for(const [problem,extra] of Object.entries({set:{logs:[{k:'hip',kg:10,reps:9,status:'complete'}]},warmup:{logs:[{k:'strideWarm',durationSeconds:70,status:'complete'}]},effort:{cardioTimer:{index:0,k:'hip',start:Date.now()-60000,end:Date.now()-1000}},video:{videoOpened:{hip:Date.now()}},resumed:{resumeEvents:[{date:Date.now()}]},adjusted:{setAdjustments:{hip:{sets:3}}}})){
  await page.evaluate(({original,extra})=>qaReset({...original,...extra}),{original:snap.active,extra});
  assert.equal(await page.getByRole('button',{name:'Annuler le démarrage'}).count(),0,problem);
  await page.evaluate(()=>strideCancelUnstartedSession());assert.equal(await page.evaluate(()=>d.active.start),snap.active.start,problem);
 }
 await page.evaluate(original=>qaReset(original),snap.active);
 await page.evaluate(()=>{const real=Storage.prototype.setItem;window.qaStorage=real;Storage.prototype.setItem=function(k,v){if(k===profileKey)throw new DOMException('Test storage full','QuotaExceededError');return real.call(this,k,v);};});
 await page.getByRole('button',{name:'Annuler le démarrage'}).click();
 assert.equal(await page.evaluate(()=>d.active.start),snap.active.start);
 assert.match(dialogs.at(-1),/non enregistrée/);
 await page.evaluate(()=>{Storage.prototype.setItem=qaStorage;});
 await page.getByRole('button',{name:'Annuler le démarrage'}).click();
 await page.getByRole('button',{name:/C.est parti/}).waitFor();
 assert.deepEqual(await page.evaluate(()=>({active:d.active,program:JSON.stringify(d.program),history:JSON.stringify(d.history),other:JSON.stringify(profiles.items.other),saved:JSON.parse(localStorage.getItem(profileKey)).items.fixture.data.active})),{active:null,program:snap.program,history:snap.history,other:snap.other,saved:null});
 await page.reload({waitUntil:'domcontentloaded'});
 await page.getByRole('button',{name:/C.est parti/}).waitFor();
 const restored=await page.evaluate(async prior=>{
  const data={...structuredClone(d),active:prior};
  delete data.strideDismissedStarts;
  await restore({files:[{text:async()=>JSON.stringify({kind:strideStorageKey,version:1,data})}],value:''});
  return {stale:d.active,worked:strideFilterDismissedStarts({...data,active:{...prior,logs:[{k:'hip',reps:10}]}},d).active?.logs[0].reps};
 },snap.active);
 assert.deepEqual(restored,{stale:null,worked:10});
 const launchAfter=Date.now();await page.getByRole('button',{name:/C.est parti/}).click();
 await page.waitForFunction(()=>d.active!==null,undefined,{timeout:7000});
 const relaunched=await page.evaluate(()=>({start:d.active.start,number:d.active.sessionNumber,logs:d.active.logs.length,completed:d.program.completed,history:JSON.stringify(d.history)}));
 assert(relaunched.start>=launchAfter);assert.equal(relaunched.number,2);assert.equal(relaunched.completed,1);assert.equal(relaunched.logs,0);assert.equal(relaunched.history,snap.history);
 console.log(JSON.stringify({nativeFlow:true,dismissalRollbackOnQuota:true,noWorkoutLost:true,staleSameProfileExportBlocked:true,completed:relaunched.completed,number:relaunched.number,historyUnchanged:true,freshStart:true}));

 const original=await page.evaluate(()=>{const a=d.active,k=a.plan.find(key=>!strideUsesEffortClock(key))||a.plan[0];a.i=Math.min(1,a.plan.length-1);a.s=0;a.rest=0;a.logs=[{k,kg:20,reps:9,status:'complete',feel:'normal',date:Date.now(),note:'STRIDE_QA_DISCARDED_RAW_ROW_247'}];persistProfiles();show('train');return JSON.stringify(a);});
 for(const [issue,opts] of Object.entries({shared:{shared:true},injury:{logs:[{k:snap.active.plan[0],kg:0,reps:0,status:'partial',feel:'pain'}]},timer:{cardioTimer:{start:Date.now()-60000,end:Date.now()-1000}}})){
  await page.evaluate(({original,opts})=>{d.active={...JSON.parse(original),...opts};persistProfiles();show('train');},{original,opts});
  await page.evaluate(()=>strideRestartSessionNow());assert.equal(await page.evaluate(()=>d.active.start),relaunched.start,issue);
 }
 const preRestart=await page.evaluate(original=>{d.active=JSON.parse(original);persistProfiles();show('train');return {program:JSON.stringify(d.program),history:JSON.stringify(d.history)};},original);
 await page.getByRole('button',{name:'Options de la séance'}).click();
 const restart=page.getByRole('button',{name:'Recommencer la séance'});
 accept=false;await restart.click();assert.match(dialogs.at(-1),/1 série/);assert.equal(await page.evaluate(()=>JSON.stringify(d.active)),original);
 accept=true;const t=Date.now();await restart.click();await page.waitForFunction(old=>d.active.start!==old,relaunched.start);
 const state=await page.evaluate(async original=>{
  const older=JSON.parse(original),data={...d,active:older},m={...data,active:{...older,logs:[...older.logs,{k:older.plan[0],status:'complete',reps:11}]}}
  return {start:d.active.start,number:d.active.sessionNumber,i:d.active.i,s:d.active.s,logs:d.active.logs.length,
   plan:JSON.stringify(d.active.plan),rx:JSON.stringify(d.active.prescription),program:JSON.stringify(d.program),history:JSON.stringify(d.history),
   sameOld:(await strideFilterRestoredStarts(data,d)).active,newerWork:(await strideFilterRestoredStarts(m,d)).active?.logs.length,
   fileSupplied:(await strideFilterRestoredStarts({...data,strideRestartedAttempts:d.strideRestartedAttempts},{})).active?.logs.length,
   malformed:(await strideFilterRestoredStarts(data,{strideRestartedAttempts:[{id:strideUnstartedSessionId(older),digests:['not-a-sha']}]})).active?.logs.length,
   disk:JSON.parse(localStorage.getItem(profileKey)).items.fixture.data.strideRestartedAttempts};
 },original);
 assert(state.start>=t);assert.equal(state.number,2);assert.equal(state.i,0);assert.equal(state.s,0);assert.equal(state.logs,0);
 assert.equal(state.plan,JSON.stringify(JSON.parse(original).plan));assert.equal(state.rx,JSON.stringify(JSON.parse(original).prescription));
 assert.equal(state.program,preRestart.program);assert.equal(state.history,preRestart.history);assert.equal(state.sameOld,null);assert.equal(state.newerWork,2);assert.equal(state.fileSupplied,1);assert.equal(state.malformed,1);
 const expectedDigest=require('node:crypto').createHash('sha256').update(JSON.stringify(JSON.parse(original).logs[0])).digest('hex');
 assert.deepEqual(Object.keys(state.disk[0]).sort(),['digests','id']);assert.deepEqual(state.disk[0].digests,[expectedDigest]);
 const downloading=page.waitForEvent('download');await page.evaluate(()=>backup());const download=await downloading;
 const raw=fs.readFileSync(await download.path(),'utf8');assert(!raw.includes('STRIDE_QA_DISCARDED_RAW_ROW_247'));
 assert.deepEqual(JSON.parse(raw).data.strideRestartedAttempts,state.disk);
 console.log(JSON.stringify({sameWorkoutRestart:true,actualWarningBeforeReset:true,painSharedTimerRefused:true,olderExactAttemptFiltered:true,newerWorkPreserved:true,sha256OnlyInExport:true,fileSuppliedAndMalformedMarkersIgnored:true,newStart:true,planAndHistoryByteIdentical:true}));

}finally{await browser?.close();server.close();}})().catch(e=>{console.error(e);process.exitCode=1;});