'use strict';
// Native Chromium quota, no Storage monkey patch; synthetic profiles only.
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict');
const {chromium}=require('playwright');
const pack=path.resolve(process.argv[2]),mode=process.argv[3];
assert(['base','candidate'].includes(mode));
const mime={'.html':'text/html','.js':'application/javascript','.css':'text/css','.json':'application/json','.webp':'image/webp','.png':'image/png','.webmanifest':'application/manifest+json'};
const srv=http.createServer((q,s)=>{
 let p=path.join(pack,new URL(q.url,'http://127.0.0.1').pathname);if(p.endsWith('/'))p+='index.html';
 if(!p.startsWith(pack+'/')||!fs.existsSync(p)||!fs.statSync(p).isFile())return s.writeHead(404).end();
 s.setHeader('content-type',mime[path.extname(p)]||'application/octet-stream');s.setHeader('cache-control','no-store');fs.createReadStream(p).pipe(s);
});
(async()=>{
 await new Promise(r=>srv.listen(0,'127.0.0.1',r));
 const url='http://127.0.0.1:'+srv.address().port+'/';
 const browser=await chromium.launch({executablePath:process.env.CHROME_BIN,headless:true,
  args:['--no-sandbox','--disable-dev-shm-usage','--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE localhost, EXCLUDE 127.0.0.1','--disable-background-networking','--no-proxy-server']});
 try{
 const ctx=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,locale:'fr-FR'});
 await ctx.route('**/*',r=>new URL(r.request().url()).hostname==='127.0.0.1'?r.continue():r.abort());
 const pg=await ctx.newPage();const dialogs=[],errors=[];pg.on('dialog',async d=>{dialogs.push(d.message());await d.accept()});pg.on('pageerror',e=>errors.push(String(e)));
 const nav=()=>pg.goto(url,{waitUntil:'domcontentloaded'});
 await nav();await pg.waitForFunction(()=>typeof strideAppendBonus==='function');
 await pg.evaluate(()=>{
  const venue='Salle QA fictive',dose={sets:1,reps:'8–12',rest:75,minutes:3},plan=['press'],at=Date.now()-3*60000,days=[1,3,5];
  const program={id:'prog',name:'Cycle fictif',focus:'balanced',secondary:[],frequency:3,weeks:5,completed:0,total:15,started:at-864e5,sessions:[],changes:[],gym:venue,strideWeekdays:days};
  const past={once:true,supplemental:true,sessionName:'Archives QA',plan:['row'],originalPlan:['row'],i:1,s:0,
   start:at-9*864e5,end:at-9*864e5+60000,gym:venue,logs:[{k:'row',kg:15,reps:8,setNumber:1,feel:'normal',status:'complete',date:at-9*864e5}]};
  d={name:'Profil fictif',history:[past],programHistory:[],health:[],photos:[],settings:{press:{seat:4}},lastDuration:45,goal:95,program,level:'regular',birthDate:'1990-01-01',gym:venue,strideGymConfirmed:true,strideGoalsConfirmed:true,coachScreen:'none',strideWeekdays:days,
   active:{programId:'prog',sessionKind:'fullA',plan,originalPlan:[...plan],i:0,s:0,mins:45,targetMinutes:45,plannedMinutes:3,start:at,rest:0,logs:[],skips:[],deferred:[],gym:venue,sessionNumber:1,coachRevision:strideCoachRevision,prescription:{press:dose},originalPrescription:{press:dose}}};
  profiles={current:'test',items:{test:{name:d.name,data:d},peer:{name:'Témoin',data:{history:[],marker:'unchanged'}}}};
  gyms={[venue]:{present:['press','hip','leg','abduct','legext','row','lat'],absent:[]}};gymQueue=[];
  persistProfiles();localStorage.setItem(queueKey,'[]');show('train');
 });
 async function tap(kg='27.5',reps='9',twice=false){
  await pg.evaluate(({kg,reps,twice})=>{
   document.querySelector('#kg').value=kg;document.querySelector('#reps').value=reps;
   const b=document.querySelector('#strideWorkSetAction');b.click();if(twice)b.click();
  },{kg,reps,twice});
 }
 const state=()=>pg.evaluate(()=>{
  const raw=localStorage.getItem(profileKey),bag=JSON.parse(raw),saved=bag.items.test.data,mem=d.active,s= saved.active;
  return {raw,history:saved.history,program:saved.program,weekdays:saved.strideWeekdays,peer:bag.items.peer,settings:saved.settings,
   plan:s?.plan,original:s?.originalPlan,base:s?.strideBonusBase,baseComplete:s?.strideBonusBaseComplete,planMinutes:s?.plannedMinutes,
   savedLogs:s?.logs,memoryLogs:mem?.logs,i:mem?.i,s:mem?.s,memRest:mem?.rest>0,
   work:!!document.querySelector('#strideWorkSetAction'),kg:document.querySelector('#kg')?.value,reps:document.querySelector('#reps')?.value};
 });
 await tap('20','10');
 await pg.evaluate(()=>{strideFinishExerciseRest(d.active,false);show('train')});
 await pg.locator('[data-bonus-mode=outside] select').selectOption('glutes');
 const add=pg.locator('[data-bonus-mode=outside] button[aria-label="Ajouter un exercice"]');
 await add.click();
 await pg.locator('button.stride-bonus-start').click();
 const before=await state();
 assert(before.work&&before.base===1&&before.baseComplete===true&&before.plan.length===2);
 assert.equal(before.savedLogs.length,1);assert.equal(before.history.length,1);assert.deepEqual(before.program.strideWeekdays,[1,3,5]);
 const quota=await pg.evaluate(()=>{
  const filler='qa-quota-padding',prior=localStorage.getItem(profileKey); let low=0,high=8*1024*1024,exception=null;
  localStorage.setItem(filler,'');
  while(low+1<high){
   const mid=Math.floor((low+high)/2);
   try{localStorage.setItem(filler,'x'.repeat(mid));low=mid}
   catch(e){exception=e.name;high=mid}
  }
  let profileGrowth=null;
  try{localStorage.setItem(profileKey,prior+' ');localStorage.setItem(profileKey,prior);}
  catch(e){profileGrowth=e.name;}
  return {chars:low,exception,profileGrowth};
 });
 assert(quota.chars>1048576);
 assert.equal(quota.exception,'QuotaExceededError');assert.equal(quota.profileGrowth,'QuotaExceededError');
 await tap();
 const failed=await state();
 assert.equal(failed.raw,before.raw);assert.deepEqual(failed.savedLogs,before.savedLogs);
 assert.deepEqual(failed.history,before.history);assert.deepEqual(failed.program,before.program);
 assert.deepEqual(failed.plan,before.plan);assert.equal(failed.base,before.base);
 if(mode==='base'){
  assert.equal(failed.memoryLogs.length,2);
 }else{
  assert.deepEqual(failed.memoryLogs,before.memoryLogs);assert.equal(failed.memRest,false);assert.equal(failed.work,true);
  assert.deepEqual([failed.kg,failed.reps],['27.5','9']);
  assert(dialogs.some(x=>x.startsWith('Série non enregistrée')));
 }
 await pg.evaluate(()=>localStorage.removeItem('qa-quota-padding'));
 if(mode==='candidate'){
  await tap('27.5','9',true);
  const retry=await state();
  assert.equal(retry.savedLogs.length,2);assert.equal(retry.savedLogs[1].kg,27.5);assert.equal(retry.savedLogs[1].reps,9);
  assert.equal(retry.savedLogs[1].k,before.plan[1]);assert.deepEqual(retry.savedLogs.slice(0,1),before.savedLogs);
  assert.deepEqual(retry.program,before.program);assert.deepEqual(retry.peer,before.peer);
  assert.deepEqual(retry.history,before.history);assert.deepEqual(retry.plan,before.plan);
  const raw=retry.raw;await nav();assert.equal((await state()).raw,raw);
  assert.equal((await state()).savedLogs.length,2);
 }else{
  await nav();const restore=await state();
  assert.deepEqual(restore.memoryLogs,before.memoryLogs);assert.equal(restore.raw,before.raw);
 }
 if(mode==='candidate')assert.deepEqual(errors,[]);
 else assert(errors.every(x=>x.includes('QuotaExceededError')),errors);
 console.log(JSON.stringify({mode,quota,extra:before.plan[1],calendar:before.program.strideWeekdays,baseSeriesBefore:1,
  onFailure:{memory:failed.memoryLogs.length,persisted:failed.savedLogs.length,rest:failed.memRest,work:failed.work},
  archiveCount:before.history.length, errors, failureNotice:dialogs.some(x=>x.startsWith('Série non enregistrée')),priorStateBytesPreserved:true,calendarAndExtraPreserved:true,
  durableSeriesAfterReload:mode==='candidate'?2:1},null,2));
 }finally{await browser.close();srv.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
