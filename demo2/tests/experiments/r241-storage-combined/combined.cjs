const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const {chromium}=require('playwright');const root=process.argv[2], fixed=process.argv[4]==='fixed', cross=process.argv[5]==='cross';
assert.equal(crypto.createHash('sha256').update(fs.readFileSync(path.join(root,'index.html'))).digest('hex'),process.argv[3]);
const srv=http.createServer((q,s)=>{let p=path.join(root,new URL(q.url,'http://127.0.0.1').pathname);if(p.endsWith('/'))p+='index.html';if(!fs.existsSync(p)||!fs.statSync(p).isFile()){s.writeHead(404).end();return}
s.setHeader('content-type',p.endsWith('.html')?'text/html':p.endsWith('.js')?'application/javascript':'application/octet-stream');fs.createReadStream(p).pipe(s)});
(async()=>{
 await new Promise(r=>srv.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+srv.address().port+'/';
 const browser=await chromium.launch({executablePath:process.env.CHROME_BIN,headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
 try{
 const ctx=await browser.newContext({serviceWorkers:'block',viewport:{width:390,height:844},isMobile:true,hasTouch:true,locale:'fr-FR'});
 await ctx.route('**/*',r=>new URL(r.request().url()).origin===new URL(base).origin?r.continue():r.abort());
 const pg=await ctx.newPage();const errors=[];const dialogs=[];pg.on('pageerror',e=>errors.push(String(e)));pg.on('dialog',async e=>{dialogs.push({type:e.type(),text:e.message()});await e.accept()});
 const nav=()=>pg.goto(base,{waitUntil:'domcontentloaded'});
 await nav();await pg.waitForFunction(()=>typeof strideCanResume==='function');
 const fixture=await pg.evaluate(cross=>{
 const gym='Salle fictive',start=Date.now()-3*3600000,dose={sets:2,reps:'8–12',rest:75,minutes:6},plan=['press','row'],prescription={press:dose,row:dose};
 const old={start,end:start+1200000,sessionName:'Exemple partiel fictif',programId:'test-program',sessionKind:'fullA',sessionNumber:1,partial:true,plan:[...plan],originalPlan:[...plan],gym,prescription,originalPrescription:prescription,i:0,s:1,rest:0,mins:45,targetMinutes:45,feedback:{stopReason:'time'},skips:[],deferred:[],logs:[{k:'press',sets:2,setNumber:1,reps:9,kg:27.5,feel:'normal',status:'complete',gym}]};
 const program={id:old.programId,name:'Cycle fictif',focus:'balanced',secondary:[],frequency:2,weeks:5,completed:0,total:10,started:start-86400000,sessions:[],changes:[],gym};
 d={name:'Profil fictif Journal',history:[old],programHistory:[],health:[],photos:[],settings:{},lastDuration:45,goal:95,program,level:'regular',birthDate:'1990-01-01',gym:cross?'Autre salle fictive':gym,strideGymConfirmed:true,strideGoalsConfirmed:true,coachScreen:'none',active:null};
 profiles={current:'test',items:{test:{name:d.name,data:d},peer:{name:'Témoin',data:{history:[],marker:'unchanged'}}}};
 gyms={[gym]:{present:[],absent:[]},'Autre salle fictive':{present:['press','row'],absent:[]}};gymQueue=[];
 localStorage.setItem(profileKey,JSON.stringify(profiles));localStorage.setItem(gymKey,JSON.stringify(gyms));localStorage.setItem(queueKey,'[]');
 const ok=strideCanResume(old);show('history');return {ok,html:document.querySelector('#app')?.innerText.slice(0,350),disk:localStorage.getItem(profileKey)};
 },cross);
 assert.equal(fixture.ok,true,fixture.html);
 const direct=pg.getByRole('button',{name:/Reprendre cette séance/});
 if(await direct.count()===0){await pg.locator('[onclick="sessionDetail(0)"]').first().click();}
 await pg.evaluate(()=>{const original=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(window.qaFault&&k===profileKey)throw new DOMException('QA quota','QuotaExceededError');return original.call(this,k,v)};});
 const quota=process.argv[6]==='real'?await pg.evaluate(()=>{
 const raw=localStorage.getItem(profileKey),k='qa-pad';let lo=0,hi=8<<20;
 while(lo+1<hi){const m=(lo+hi)>>1;try{localStorage.setItem(k,'x'.repeat(m));lo=m;}catch(e){if(e.name!=='QuotaExceededError')throw e;hi=m;}}
 try{localStorage.setItem(profileKey,raw+' ');localStorage.setItem(profileKey,raw);return null;}catch(e){return {name:e.name,chars:lo};}
 }):null;
 if(process.argv[6]==='real'){assert.equal(quota?.name,'QuotaExceededError');assert(quota.chars>(1<<20));}
 else await pg.evaluate(()=>window.qaFault=true);
 await direct.first().click();
 const fault=await pg.evaluate(()=>({active:!!d.active,logs:d.active?.logs.length,history:d.history.length,ui:document.body.dataset.page,disk:localStorage.getItem(profileKey)}));
 assert.equal(fault.active,!fixed);assert.equal(fault.history,fixed?1:0);assert.equal(fault.ui,fixed?'history':'train');assert.equal(fault.disk,fixture.disk);
 if(fixed)assert(dialogs.some(x=>x.type==='alert'&&x.text.includes('non reprise')));
 await pg.evaluate(()=>localStorage.removeItem('qa-pad'));
 await nav();await pg.waitForFunction(()=>d.history?.length===1);
 const restored=await pg.evaluate(()=>({active:!!d.active,history:d.history.length,logs:d.history[0]?.logs.length,peer:JSON.parse(localStorage.getItem(profileKey)).items.peer.data.marker}));
 assert.deepEqual(restored,{active:false,history:1,logs:1,peer:'unchanged'});assert.deepEqual(errors,[]);
 if(fixed){
 await pg.evaluate(()=>show('history'));if(await direct.count()===0)await pg.locator('[onclick="sessionDetail(0)"]').first().click();await direct.first().click();
 const after=await pg.evaluate(()=>{const raw=localStorage.getItem(profileKey);reopenSession(0);const b=JSON.parse(raw),x=b.items.test.data;return {coherent:raw===localStorage.getItem(profileKey),history:x.history.length,logs:x.active.logs,rest:x.active.rest,s:x.active.s,programId:x.active.programId,gym:x.active.gym,peer:b.items.peer.data.marker}});
 assert(after.coherent);assert.equal(after.history,0);assert.equal(after.logs.length,1);assert.equal(after.logs[0].kg,27.5);assert.equal(after.rest,0);assert.equal(after.s,1);assert.equal(after.programId,'test-program');assert.equal(after.peer,'unchanged');assert.equal(after.gym,cross?'Autre salle fictive':'Salle fictive');
 await nav();await pg.waitForFunction(()=>d.active?.logs.length===1&&d.history.length===0);await pg.evaluate(()=>{show('train');window.qaFault=true;
 const set=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(window.qaFault&&k===profileKey)throw new DOMException('QA quota','QuotaExceededError');return set.call(this,k,v);};});
 const attempt=()=>pg.evaluate(()=>{document.querySelector('#kg').value='28';document.querySelector('#reps').value='9';const b=document.querySelector('#strideWorkSetAction');b.click();b.click();});
 await attempt();assert(await pg.evaluate(()=>d.history.length===0&&d.active.logs.length===1&&d.active.rest===0&&document.querySelector('#kg').value==='28'));
 await pg.evaluate(()=>window.qaFault=false);await attempt();await nav();
 const result=await pg.evaluate(()=>({history:d.history.length,logs:d.active.logs.map(l=>[l.kg,l.setNumber]),program:d.active.programId}));
 assert.deepEqual(result,{history:0,logs:[[27.5,1],[28,2]],program:'test-program'});
 console.log(JSON.stringify({after,cross,result}));}
 console.log(JSON.stringify({quota,fault:{...fault,diskUnchanged:fault.disk===fixture.disk,disk:undefined},restored,dialogs},null,2));
 }finally{await browser.close();srv.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});


