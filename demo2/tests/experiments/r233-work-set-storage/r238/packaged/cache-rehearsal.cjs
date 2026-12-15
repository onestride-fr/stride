const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),http=require('node:http'),assert=require('node:assert/strict');
const {chromium}=require('playwright');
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
 const names={stock:'stride-demo-current-v1.0.185-r238-catalogue-5',candidate:'stride-demo-current-local-only-quality-r238-v1.0.185-r238-catalogue-5'};
 const awaitEdition=async(e,prev)=>{const shell=names[e];for(let i=0;i<120;i++){if(await pg.evaluate(async ({shell,prev,base})=>{const a=await caches.keys();return !!navigator.serviceWorker.controller&&a.includes(shell)&&(!prev||!a.includes(prev))&&!!(await (await caches.open(shell)).match(new URL('index.html',base)))},{shell,prev,base}))break;if(i===119)throw Error('shell install/reset timed out '+e);await new Promise(r=>setTimeout(r,150));}const actual=await pg.evaluate(async ({shell,base})=>{const c=await caches.open(shell),r=await c.match(new URL('index.html',base));const h=await crypto.subtle.digest('SHA-256',await r.arrayBuffer());return [...new Uint8Array(h)].map(x=>x.toString(16).padStart(2,'0')).join('')},{shell,base});assert.equal(actual,pin(e,'index.html'));return actual;};
 const programState=()=>pg.evaluate(()=>{const p=JSON.parse(localStorage.getItem(profileKey));const z=p.items.test.data;return {active:z.active,program:z.program,history:z.history,peer:p.items.peer}});
 const inline=async(value)=>pg.waitForFunction(v=>(typeof strideCommitLoggedWorkSet==='function')===v,value);
 await nav();await awaitEdition('stock');await inline(false);
 await pg.evaluate(()=>{
 const venue='Salle QA fictive',sets={sets:2,reps:'8–12',rest:75,minutes:6},plan=['press','row'],at=Date.now()-3*60000;
 const program={id:'prog',name:'Cycle fictif',focus:'balanced',secondary:[],frequency:2,weeks:5,completed:0,total:10,started:at-864e5,sessions:[],changes:[],gym:venue};
 d={name:'Profil fictif',history:[],programHistory:[],health:[],photos:[],settings:{},lastDuration:45,goal:95,program,level:'regular',birthDate:'1990-01-01',gym:venue,strideGymConfirmed:true,strideGoalsConfirmed:true,coachScreen:'none',active:{programId:'prog',sessionKind:'fullA',plan,originalPlan:[...plan],i:0,s:0,mins:45,targetMinutes:45,plannedMinutes:12,start:at,rest:0,logs:[],skips:[],deferred:[],gym:venue,sessionNumber:1,prescription:{press:sets,row:sets},originalPrescription:{press:sets,row:sets}}};
 profiles={current:'test',items:{test:{name:d.name,data:d},peer:{name:'Témoin',data:{history:[],marker:'unchanged'}}}};gyms={[venue]:{present:[],absent:[]}};gymQueue=[];
 localStorage.setItem(profileKey,JSON.stringify(profiles));localStorage.setItem(gymKey,JSON.stringify(gyms));localStorage.setItem(queueKey,'[]');
 });
 const before=await programState();
 edition='candidate';await pg.evaluate(async()=>await (await navigator.serviceWorker.getRegistration()).update());const candidateCache=await awaitEdition('candidate',names.stock);
 await ctx.setOffline(true);await nav();await inline(true);assert.deepEqual(await programState(),before);
 await pg.evaluate(()=>{show('train');window.__alerts=[];window.alert=s=>window.__alerts.push(s);});
 const tap=()=>pg.evaluate(()=>{document.querySelector('#kg').value='27.5';document.querySelector('#reps').value='9';const b=document.querySelector('#strideWorkSetAction');b.click();b.click();});
 await pg.evaluate(()=>{const original=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(k===profileKey&&window.__fault)throw new DOMException('QA quota','QuotaExceededError');return original.call(this,k,v)};window.__fault=true});
 await tap();
 const first=await pg.evaluate(()=>({alerts:window.__alerts.length,rest:d.active.rest,s:d.active.s,work:!!document.querySelector('#strideWorkSetAction'),kg:document.querySelector('#kg').value,reps:document.querySelector('#reps').value}));
 assert.equal(first.rest,0);assert.equal(first.s,0);assert.equal(first.work,true);assert.equal(first.kg,'27.5');assert.equal(first.reps,'9');assert(first.alerts>=1);assert.deepEqual(await programState(),before);
 await pg.evaluate(()=>window.__fault=false);await tap();assert.equal((await programState()).active.logs.length,1);
 await nav();await inline(true);assert.equal((await programState()).active.logs.length,1);
 for(let i=1;i<=3;i++){await pg.evaluate(()=>{strideFinishExerciseRest(d.active,false);show('train')});await tap();assert.equal((await programState()).active.logs.length,i+1);}
 await pg.evaluate(()=>{strideFinishExerciseRest(d.active,false);show('train')});
 await pg.getByRole('button',{name:'Terminer la séance',exact:true}).click({timeout:6000});
 await pg.getByRole('button',{name:'Enregistrer mon bilan',exact:true}).click();
 const done=await programState();assert.equal(done.active,null);assert.equal(done.program.completed,1);assert.equal(done.history.length,1);assert.equal(done.history[0].logs.length,4);assert.equal(await pg.evaluate(()=>sessionStatus(d.history[0])),'complete');assert.deepEqual(done.peer,before.peer);
 await ctx.setOffline(false);edition='stock';await nav();await pg.evaluate(async()=>await (await navigator.serviceWorker.getRegistration()).update());const rollbackCache=await awaitEdition('stock',names.candidate);
 await ctx.setOffline(true);await nav();await inline(false);assert.deepEqual(await programState(),done);
 assert.deepEqual(errors,[]);
 console.log(JSON.stringify({candidateCache,rollbackCache,stockWorker:pin('stock','sw.js'),candidateWorker:pin('candidate','sw.js'),first,retry:1,final:{sets:4,sessions:1,prog:1},rollbackStateIdentical:true},null,2));
 }finally{await browser.close();srv.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});


