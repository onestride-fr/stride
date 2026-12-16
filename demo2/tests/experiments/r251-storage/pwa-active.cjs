const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),http=require('node:http'),assert=require('node:assert/strict');
const {chromium}=require('playwright-core');
const root=process.argv[2];let edition='stock';
const mime={'.html':'text/html','.js':'application/javascript','.css':'text/css','.json':'application/json','.webmanifest':'application/manifest+json','.webp':'image/webp','.png':'image/png'};
const srv=http.createServer((q,s)=>{let p=path.join(root,'pack-'+edition,new URL(q.url,'http://127.0.0.1').pathname);if(p.endsWith('/'))p+='index.html';if(!fs.existsSync(p)||!fs.statSync(p).isFile()){s.writeHead(404).end();return}
 s.setHeader('content-type',mime[path.extname(p)]||'application/octet-stream');s.setHeader('cache-control','no-store');fs.createReadStream(p).pipe(s)});
(async()=>{
 await new Promise(r=>srv.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+srv.address().port+'/';
 const browser=await chromium.launch({executablePath:process.env.CHROME_BIN,headless:true,args:['--no-sandbox','--disable-dev-shm-usage','--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE localhost, EXCLUDE 127.0.0.1','--disable-background-networking','--no-proxy-server']});
 try{
 const ctx=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,locale:'fr-FR'});
 const pg=await ctx.newPage();const errors=[];pg.on('pageerror',e=>errors.push(String(e)));
 const nav=()=>pg.goto(base,{waitUntil:'domcontentloaded'});
 const pin=(e,f)=>crypto.createHash('sha256').update(fs.readFileSync(path.join(root,'pack-'+e,f))).digest('hex');
 const names={stock:'stride-demo-current-v1.0.198-r251-catalogue-5',candidate:'stride-demo-current-v1.0.198-atomic-r251-local-only'};
 const awaitEdition=async(e,prev)=>{const shell=names[e];for(let i=0;i<120;i++){if(await pg.evaluate(async ({shell,prev,base})=>{const a=await caches.keys();return !!navigator.serviceWorker.controller&&a.includes(shell)&&(!prev||!a.includes(prev))&&!!(await (await caches.open(shell)).match(new URL('index.html',base)))},{shell,prev,base}))break;if(i===119)throw Error('shell install/reset timed out '+e);await new Promise(r=>setTimeout(r,150));}const actual=await pg.evaluate(async ({shell,base})=>{const c=await caches.open(shell),r=await c.match(new URL('index.html',base));const h=await crypto.subtle.digest('SHA-256',await r.arrayBuffer());return [...new Uint8Array(h)].map(x=>x.toString(16).padStart(2,'0')).join('')},{shell,base});assert.equal(actual,pin(e,'index.html'));return actual;};
 const programState=()=>pg.evaluate(()=>{const p=JSON.parse(localStorage.getItem(profileKey));const z=p.items.test.data;return {active:z.active,program:z.program,history:z.history,peer:p.items.peer}});
 const inline=async(value)=>pg.waitForFunction(v=>(typeof strideCommitLoggedWorkSet==='function')===v,value);

 const cdp=await ctx.newCDPSession(pg);await cdp.send('Network.enable');
 const activated=new Set();
 cdp.on('ServiceWorker.workerVersionUpdated',e=>{for(const v of e.versions)if(v.status==='activated'&&v.scriptURL===base+'sw.js')activated.add(v.versionId);});
 await cdp.send('ServiceWorker.enable');
 async function observed(n){for(let i=0;i<80&&activated.size<n;i++)await new Promise(r=>setTimeout(r,50));assert(activated.size>=n);}
 assert.equal(pin('stock','index.html'),'6b9a899f9b7ed7594158261112af73e97d9675c98a39fa70ccb7088594ead0bc');
 assert.equal(pin('candidate','index.html'),'6083e5138acbd72353a8aa8d9f767c62c3007e0d039cc4cb04989b4ac5460b50');
 assert.equal(pin('stock','sw.js'),'33667fed4e7efa081d0db50680b13dfacaa926b409b8939a652427d64cfcb61e');
 assert.equal(pin('candidate','sw.js'),'2c082a65ac4691f466feff11a182ba48e7e2677425862755278b6f8a32420aa6');
 const navigations=[];cdp.on('Network.responseReceived',ev=>{if(ev.type==='Document')navigations.push(ev.response);});
 const transitions=[];
 async function swap(next,previous){
  const before=await programState();
  await pg.evaluate(()=>{window.qaChanges=0;navigator.serviceWorker.addEventListener('controllerchange',()=>window.qaChanges++);});
  edition=next; await pg.evaluate(async()=>await (await navigator.serviceWorker.getRegistration()).update());
  await pg.waitForFunction(()=>window.qaChanges===1&&navigator.serviceWorker.controller?.state==='activated');await observed(transitions.length+2);
  const hash=await awaitEdition(next,names[previous]);
  const seen=navigations.length;
  await ctx.setOffline(true); const response=await nav();assert(response.fromServiceWorker());
  assert(navigations.slice(seen).some(x=>x.url===base&&x.fromServiceWorker===true));
  await inline(next==='candidate');assert.deepEqual(await programState(),before);
  transitions.push({next,cacheHash:hash,oneControllerChange:true,documentFromSW:true,active:!!before.active,history:before.history.length,series:before.active?.logs.length??null});
  await ctx.setOffline(false);
 }
 await nav();await awaitEdition('stock');await inline(false);await observed(1);
 pg.on('dialog',d=>d.accept());
 const fixture=await pg.evaluate(cross=>{
 const gym='Salle fictive',start=Date.now()-3*3600000,dose={sets:2,reps:'8–12',rest:75,minutes:6},plan=['press','row'],prescription={press:dose,row:dose};
 const old={start,end:start+1200000,sessionName:'Exemple partiel fictif',programId:'test-program',sessionKind:'fullA',sessionNumber:1,partial:true,plan:[...plan],originalPlan:[...plan],gym,prescription,originalPrescription:prescription,i:0,s:1,rest:0,mins:45,targetMinutes:45,feedback:{stopReason:'time'},skips:[],deferred:[],logs:[{k:'press',sets:2,setNumber:1,reps:9,kg:27.5,feel:'normal',status:'complete',gym}]};
 const program={id:old.programId,name:'Cycle fictif',focus:'balanced',secondary:[],frequency:2,weeks:5,completed:0,total:10,started:start-86400000,sessions:[],changes:[],gym};
 d={name:'Profil fictif Journal',history:[old],programHistory:[],health:[],photos:[],settings:{},lastDuration:45,goal:95,program,level:'regular',birthDate:'1990-01-01',gym:cross?'Autre salle fictive':gym,strideGymConfirmed:true,strideGoalsConfirmed:true,coachScreen:'none',active:null};
 profiles={current:'test',items:{test:{name:d.name,data:d},peer:{name:'Témoin',data:{history:[],marker:'unchanged'}}}};
 gyms={[gym]:{present:[],absent:[]},'Autre salle fictive':{present:['press','row'],absent:[]}};gymQueue=[];
 localStorage.setItem(profileKey,JSON.stringify(profiles));localStorage.setItem(gymKey,JSON.stringify(gyms));localStorage.setItem(queueKey,'[]');
 const ok=strideCanResume(old);show('history');return {ok,html:document.querySelector('#app')?.innerText.slice(0,350),disk:localStorage.getItem(profileKey)};
 },true);
 assert(fixture.ok);
 await swap('candidate','stock');
 await pg.evaluate(()=>show('history'));
 if(!(await pg.getByRole('button',{name:/Reprendre cette séance/}).count()))await pg.locator('[onclick="sessionDetail(0)"]').first().click();
 await pg.getByRole('button',{name:/Reprendre cette séance/}).first().click();
 const resumed=await programState();assert.equal(resumed.history.length,0);assert.equal(resumed.active.logs.length,1);
 assert.equal(resumed.active.gym,'Autre salle fictive');assert.equal(resumed.active.logs[0].gym,'Salle fictive');assert.equal(resumed.program.completed,0);
 // While the candidate shell is actively controlling, validate a series offline,
 // including a duplicate callback, then switch back with the recovery still active.
 await ctx.setOffline(true);await pg.evaluate(()=>show('train'));
 await pg.evaluate(()=>{document.querySelector('#kg').value='28';document.querySelector('#reps').value='9';const b=document.querySelector('#strideWorkSetAction');b.click();b.click()});
 const active=await programState();
 assert.deepEqual(active.active.logs.map(x=>[x.kg,x.setNumber,x.gym]),[[27.5,1,'Salle fictive'],[28,2,'Autre salle fictive']]);
 assert.equal(active.history.length,0);assert.equal(active.program.completed,0);assert.deepEqual(active.peer,resumed.peer);
 assert(active.active.rest>0);
 await ctx.setOffline(false);
 await swap('stock','candidate');assert.deepEqual(await programState(),active);
 await ctx.setOffline(true);await pg.evaluate(()=>show('train'));
 await pg.evaluate(()=>{strideFinishExerciseRest(d.active,false);show('train')});
 for(let i=0;i<2;i++){
  await pg.evaluate(()=>{document.querySelector('#kg').value='28';document.querySelector('#reps').value='9';document.querySelector('#strideWorkSetAction').click();});
  await pg.evaluate(()=>{strideFinishExerciseRest(d.active,false);show('train')});
 }
 await pg.getByRole('button',{name:'Terminer la séance',exact:true}).click();
 await pg.getByRole('button',{name:'Enregistrer mon bilan',exact:true}).click();
 const done=await programState();assert.equal(done.active,null);assert.equal(done.history.length,1);assert.equal(done.history[0].logs.length,4);
 assert.deepEqual(done.peer,resumed.peer);assert.equal(done.program.completed,1);
 const last=await nav();assert(last.fromServiceWorker());assert.deepEqual(await programState(),done);
 await ctx.setOffline(false);await swap('candidate','stock');assert.deepEqual(await programState(),done);
 assert.deepEqual(errors,[]);
 console.log(JSON.stringify({cdpActivations:activated.size,transitions,final:{archives:1,sets:4,credit:1,offlineReload:true}},null,2));
 }finally{await browser.close();srv.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});

