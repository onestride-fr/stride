'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),http=require('node:http'),path=require('node:path'),{chromium}=require('playwright');
const root=path.resolve(process.argv[2]), stock=process.argv[3]==='stock';
const types={'.html':'text/html','.js':'application/javascript','.css':'text/css','.json':'application/json','.webp':'image/webp'};
const server=http.createServer((req,res)=>{const u=new URL(req.url,'http://127.0.0.1');const f=path.resolve(root,'.'+(u.pathname==='/'?'/index.html':u.pathname));if(!f.startsWith(root+path.sep))return res.writeHead(400).end();res.setHeader('content-type',types[path.extname(f)]||'application/octet-stream');res.setHeader('cache-control','no-store');try{res.end(fs.readFileSync(f))}catch{res.writeHead(404).end()}});
(async()=>{let b;await new Promise(r=>server.listen(0,'127.0.0.1',r));const origin='http://127.0.0.1:'+server.address().port+'/';
try{
 b=await chromium.launch({executablePath:process.env.CHROME_BIN,args:['--no-sandbox']});
 for(const [width,height] of stock?[[390,844]]:[[390,844],[844,390]]){
  const ctx=await b.newContext({viewport:{width,height},isMobile:true,hasTouch:true,serviceWorkers:'block'}),p=await ctx.newPage();
  await ctx.route('**/*',r=>r.request().url().startsWith(origin)?r.continue():r.abort());const dialogs=[];
  p.on('dialog',async dlg=>{dialogs.push(dlg.message());await dlg.accept()});
  await p.goto(origin,{waitUntil:'domcontentloaded'});
  await p.evaluate(()=>{
   document.querySelectorAll('dialog').forEach(q=>q.remove());document.querySelector('nav').style.visibility='';
   const gym='Salle A fictive',other='Salle B fictive',now=Date.now(),plan=['bike','press','ham'],rx={bike:{sets:1,rest:30,minutes:1},press:{sets:2,reps:'8–12',rest:65,minutes:6},ham:{sets:2,reps:'8–12',rest:65,minutes:6}},p={id:'settings-program',name:'Fictif',focus:'balanced',secondary:[],frequency:3,weeks:4,completed:1,total:12,started:now-604800000,gym,sessions:[],changes:[]};
   const active={programId:p.id,sessionNumber:2,start:now-200000,plan,originalPlan:[...plan],prescription:rx,originalPrescription:structuredClone(rx),i:0,s:0,logs:[],skips:[],deferred:[],rest:0,gym,mins:45,sets:2,coachRevision:strideCoachRevision};
   d={active,gym,program:p,settings:{press:'Ancienne note Pessac'},gymSettings:{[other]:{press:{note:'Autre lieu',values:{0:'9'}}}},birthDate:'1990-01-01',level:'regular',focus:'balanced',health:[],photos:[],history:[{programId:p.id,sessionNumber:1,start:now-7200000,end:now-7100000,plan:['press'],logs:[{k:'press',reps:10,kg:20,status:'complete'}]}],coachScreen:'none',strideGymConfirmed:true,strideGoalsConfirmed:true};
   profiles={current:'fixture',items:{fixture:{name:'Fictif',data:d},other:{name:'Autre profil',data:{active:null,settings:{press:'note autre profil'},history:[]}}}};
   gyms={[gym]:{present:Object.keys(E),absent:[]},[other]:{present:Object.keys(E),absent:[]}};gymQueue=[];persistProfiles();show('train');
  });
  await p.locator('#strideCardioAction').tap();
  await p.evaluate(()=>{const t=d.active.cardioTimer,duration=t.end-t.start;t.start=Date.now()-duration-1500;t.end=t.start+duration;updateCardio()});
  await p.locator('#strideCardioAction').tap();
  // Continuous cardio has no inter-set rest; the first strength screen opens directly.
  await p.locator('#strideWorkSetAction').waitFor();
  const read=await p.evaluate(()=>{const disk=JSON.parse(localStorage.getItem(profileKey)).items.fixture.data;return {active:d.active,readExact:JSON.stringify(d)===JSON.stringify(disk),isolated:d.gymSettings['Salle B fictive'].press.note==='Autre lieu',entries:Object.keys(d.gymSettings['Salle A fictive']||{}),diskEntries:Object.keys(disk.gymSettings['Salle A fictive']||{})}});
  assert.equal(read.active.i,1);assert.equal(read.active.s,0);assert.equal(read.active.logs.length,1);assert.equal(read.active.logs[0].k,'bike');assert(read.isolated);
  const menu=p.getByRole('button',{name:'Options de la séance'}),restart=p.getByRole('button',{name:'Recommencer la séance'});
  if(stock){
   assert(!read.readExact&&read.entries.includes('press')&&!read.diskEntries.includes('press'),JSON.stringify(read));
   await menu.tap();const blocked=p.waitForEvent('dialog',{predicate:d=>/non enregistré/i.test(d.message())});await restart.tap();await blocked;assert.equal(await p.evaluate(()=>d.active.i),1);
   console.log(JSON.stringify({stockReproduced:true,settingsBranchOnly:true,exercise:'bike→press'}));await ctx.close();continue;
  }
  assert(read.readExact,JSON.stringify(read));assert.deepEqual(read.entries,[]);
  await p.getByRole('button',{name:/Réglages/}).tap();await p.locator('#settingdialog .settingnote textarea').fill('Réglage salle A');
  await p.locator('#settingdialog #setval0').fill('6');
  await p.locator('#settingdialog').getByRole('button',{name:'Retour à la série'}).tap();
  const saved=await p.evaluate(()=>JSON.parse(localStorage.getItem(profileKey)).items.fixture.data);
  assert.equal(saved.gymSettings['Salle A fictive'].press.note,'Réglage salle A');assert.equal(saved.gymSettings['Salle A fictive'].press.values[0],'6');
  assert.deepEqual(saved.gymSettings['Salle B fictive'],{press:{note:'Autre lieu',values:{0:'9'}}});assert.equal(saved.settings.press,'Ancienne note Pessac');
  await p.reload({waitUntil:'domcontentloaded'});await p.getByRole('button',{name:/Reprendre/}).first().tap();await p.locator('#strideWorkSetAction').waitFor();
  await p.getByRole('button',{name:/Réglages/}).tap();assert.equal(await p.locator('#settingdialog .settingnote textarea').inputValue(),'Réglage salle A');
  assert.equal(await p.locator('#settingdialog #setval0').inputValue(),'6');await p.locator('#settingdialog').getByRole('button',{name:'Retour à la série'}).tap();
  await menu.tap();
  await p.evaluate(()=>{const raw=localStorage.getItem(profileKey);window.qaCanonical=raw;const other=JSON.parse(raw);other.current='other';localStorage.setItem(profileKey,JSON.stringify(other))});
  const stale=p.waitForEvent('dialog',{predicate:d=>/non enregistré/i.test(d.message())});await restart.tap();await stale;assert.equal(await p.evaluate(()=>d.active.start),read.active.start);
  await p.evaluate(()=>{localStorage.setItem(profileKey,qaCanonical);const old=Storage.prototype.setItem;window.qaSet=old;Storage.prototype.setItem=function(k,v){if(k===profileKey)throw new DOMException('fixture','QuotaExceededError');return old.call(this,k,v)}});const quota=p.waitForEvent('dialog',{predicate:d=>/non enregistré/i.test(d.message())});await restart.tap();await quota;
  assert.match(dialogs.at(-1),/non enregistré/);assert.equal(await p.evaluate(()=>d.active.start),read.active.start);
  await p.evaluate(()=>{Storage.prototype.setItem=qaSet});
  const go=Date.now();await restart.tap();await p.waitForFunction(start=>d.active.start!==start,read.active.start);
  const after=await p.evaluate(()=>({saved:JSON.parse(localStorage.getItem(profileKey)).items.fixture.data,other:profiles.items.other.data}));
  assert(after.saved.active.start>=go);assert.equal(after.saved.active.i,0);assert.equal(after.saved.active.logs.length,0);assert.equal(after.saved.active.sessionNumber,2);
  assert.deepEqual(after.saved.gymSettings,saved.gymSettings);assert.deepEqual(after.saved.settings,saved.settings);assert.deepEqual(after.saved.program,saved.program);assert.deepEqual(after.saved.history,saved.history);
  assert.deepEqual(after.other,{active:null,settings:{press:'note autre profil'},history:[]});
  console.log(JSON.stringify({width,height,bikeToFirstStrength:true,renderPure:true,refresh:true,venueNotesAndNumbers:true,previousSettingsAndHistory:true,otherProfileUnchanged:true,staleDiskOwnerRefused:true,injectedQuotaRefused:true,restartFresh:true}));
  await ctx.close();
 }
}finally{await b?.close();server.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
