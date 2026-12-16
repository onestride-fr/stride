'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),http=require('node:http'),assert=require('node:assert/strict'),{chromium}=require('playwright-core');
const root=path.resolve(process.argv[2]);let edition='stock';
const MIME={'.html':'text/html','.js':'application/javascript','.css':'text/css','.json':'application/json','.webmanifest':'application/manifest+json','.webp':'image/webp','.svg':'image/svg+xml'};
const srv=http.createServer((q,s)=>{const dir=path.join(root,edition,'demo2');let p=path.join(dir,new URL(q.url,'http://127.0.0.1').pathname);if(p.endsWith('/'))p+='index.html';if(!p.startsWith(dir+path.sep)||!fs.existsSync(p)||!fs.statSync(p).isFile())return s.writeHead(404).end();s.setHeader('Content-Type',MIME[path.extname(p)]||'application/octet-stream');s.setHeader('Cache-Control','no-store');fs.createReadStream(p).pipe(s)});
const hashes=(e,f)=>crypto.createHash('sha256').update(fs.readFileSync(path.join(root,e,'demo2',f))).digest('hex');
(async()=>{
 await new Promise(r=>srv.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+srv.address().port+'/';
 const chrome=await chromium.launch({executablePath:process.env.CHROME_BIN,headless:true,args:['--no-sandbox','--disable-dev-shm-usage','--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1, EXCLUDE localhost','--disable-background-networking','--no-proxy-server']});
 const ctx=await chrome.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,locale:'fr-FR'});
 const pg=await ctx.newPage();const errors=[],alerts=[];pg.on('pageerror',e=>errors.push(String(e)));pg.on('dialog',async e=>{alerts.push(e.message());await e.accept();});
 try{
  const cdp=await ctx.newCDPSession(pg);await cdp.send('Network.enable');
  const docs=[];cdp.on('Network.responseReceived',m=>{if(m.type==='Document')docs.push(m.response)});
  const caches={stock:'stride-demo-current-v1.0.200-r253-catalogue-5',candidate:'stride-demo-current-r253-stop-receipt-reader-local-only'};
  async function ready(e){
   await pg.waitForFunction(name=>navigator.serviceWorker.controller?.state==='activated'&&window.caches.keys().then(a=>a.includes(name)),caches[e]);
   const actual=await pg.evaluate(async ({name,base})=>{
    const res=await(await window.caches.open(name)).match(new URL('index.html',base));
    return [...new Uint8Array(await crypto.subtle.digest('SHA-256',await res.arrayBuffer()))].map(x=>x.toString(16).padStart(2,'0')).join('');
   },{name:caches[e],base});
   assert.equal(actual,hashes(e,'index.html'));return actual;
  }
  const nav=()=>pg.goto(base,{waitUntil:'domcontentloaded'});
  await nav();await ready('stock');
  const seed=await pg.evaluate(()=>{
   const gym='Salle fictive',start=Date.now()-600000,plan=['dbpress','dbrow'],programId='pair-test',sessionNumber=1;
   const dose={sets:3,reps:'8–12',rest:75,minutes:6};
   const a={start,programId,sessionNumber,gym,coachRevision:strideCoachRevision,sessionKind:'fullA',mins:55,
    plan,originalPlan:[...plan],prescription:{dbpress:dose,dbrow:dose},originalPrescription:{dbpress:dose,dbrow:dose},
    i:0,s:1,rest:0,logs:[{k:'dbpress',setNumber:1,kg:22,reps:10,feel:'normal',status:'complete',gym,date:start+300000}],
    coachPair:{stockProjection:1,state:{workoutId:'fake-A-B-5678',phase:'transition',next:1}},skips:[],deferred:[]};
   const blank={name:'Fictif',gym,history:[],health:[],photos:[],settings:{},birthDate:'1990-01-01',level:'regular',strideGymConfirmed:true,strideGoalsConfirmed:true,coachScreen:'none',
    program:{id:programId,name:'Fictif',completed:0,total:8,weeks:4,frequency:2,sessions:[],changes:[]},active:a};
   d=blank;profiles={current:'pair-fixture',items:{'pair-fixture':{name:'Fictif',data:d},peer:{name:'Témoin fictif',data:{...structuredClone(d),name:'Témoin fictif'}}}};
   gyms={[gym]:{present:plan,absent:[]}};gymQueue=[];save();show('home');
   const key=':biset-stop-receipt:v1:pair-fixture:'+JSON.stringify([start,programId,sessionNumber,a.coachPair.state.workoutId]);
   const raw=localStorage.getItem(profileKey);
   localStorage.setItem(key,JSON.stringify({type:'pain'}));return {key,raw,start};
  });
  // Public r253 rolls into the classic A2 view with this receipt alone.
  await pg.getByRole('button',{name:/Reprendre/}).first().tap();
  await pg.locator('#strideWorkSetAction').waitFor();
  assert(await pg.evaluate(()=>d.active.s===1&&d.active.logs.length===1));
  await pg.evaluate(()=>{window.controlChanges=0;navigator.serviceWorker.addEventListener('controllerchange',()=>window.controlChanges++)});
  edition='candidate';await pg.evaluate(async()=>{await(await navigator.serviceWorker.getRegistration()).update()});
  await pg.waitForFunction(()=>window.controlChanges===1);
  await ready('candidate');
  await ctx.setOffline(true);let events=docs.length;
  const response=await nav();assert(response.fromServiceWorker()&&docs.slice(events).some(x=>x.fromServiceWorker&&x.url===base));
  assert.equal(await pg.evaluate(()=>localStorage.getItem(profileKey)),seed.raw);
  const read=()=>pg.getByRole('button',{name:'Voir l’arrêt de sécurité',exact:true}).first();
  await read().tap();await pg.locator('[data-classic-pending-stop]').waitFor();
  assert(await pg.locator('#strideWorkSetAction,[onclick="resumeStopped()"],[onclick="stopSession()"]').count()===0);
  const oldAlerts=alerts.length;
  await pg.evaluate(()=>{log();resumeStopped();stopSession();});assert(alerts.slice(oldAlerts).every(m=>m.includes('Ne reprends pas'))&&alerts.length===oldAlerts+3);
  assert.equal(await pg.evaluate(()=>localStorage.getItem(profileKey)),seed.raw);
  const journal=pg.getByRole('button',{name:'Ouvrir le Journal',exact:true});
  await journal.tap();assert.equal(await pg.evaluate(()=>d.history.length),0);
  assert.equal(await pg.evaluate(()=>localStorage.getItem(profileKey)),seed.raw);
  // Keys bound to profile and exact session; ordinary Classic A2 remains usable.
  async function normal(label){
   await pg.getByRole('button',{name:/Reprendre/}).first().tap();
   await pg.locator('#strideWorkSetAction').waitFor();
   assert(await pg.evaluate(()=>d.active.s===1&&d.active.logs.length===1));
   console.log(JSON.stringify({normal:label}));
  }
  await pg.evaluate(async()=>await switchProfile('peer'));await normal('other profile, numerically identical attempt');
  await pg.evaluate(async()=>await switchProfile('pair-fixture'));
  await read().tap();await pg.locator('[data-classic-pending-stop]').waitFor();
  await pg.evaluate(()=>{d.active.coachPair.state.workoutId='different-workout';save();show('home')});
  await normal('same profile, different workout identifier');
  await pg.evaluate(({key,start})=>{d.active.coachPair.state.workoutId='fake-A-B-5678';d.active.start=start+1;save();show('home')},seed);
  await normal('same profile and block, different session start');
  await pg.evaluate(({key,start})=>{d.active.start=start;localStorage.setItem(key,'{"type":"pain","extra":1}');save();show('home')},seed);
  await normal('malformed exact-key receipt');
  await pg.evaluate(({key})=>{localStorage.removeItem(key);show('home')},seed);
  await normal('absent receipt');
  // Real successful ordinary write on this unmarked attempt (not a blind visual pass).
  await pg.locator('#kg').fill('24');await pg.locator('#reps').fill('8');await pg.locator('#strideWorkSetAction').tap();
  await pg.waitForFunction(()=>d.active.logs.length===2);
  const earned=await pg.evaluate(()=>d.active.logs.map(z=>[z.setNumber,z.kg,z.reps]));
  assert.deepEqual(earned,[[1,22,10],[2,24,8]]);
  assert.deepEqual(errors,[]);
  console.log(JSON.stringify({reader:hashes('candidate','index.html'),worker:hashes('candidate','sw.js'),offline:true,verifiedNoWritesBeforeScopeChecks:true,earned,isolatedProfilesAndAttempts:true}));
 }finally{await chrome.close();srv.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
