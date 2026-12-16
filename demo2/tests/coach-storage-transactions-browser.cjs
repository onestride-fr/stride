const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const {chromium}=require('playwright-core');const root=process.argv[2], fixed=process.argv[4]==='fixed', cross=process.argv[5]==='cross';
assert.equal(crypto.createHash('sha256').update(fs.readFileSync(path.join(root,'index.html'))).digest('hex'),process.argv[3]);
const srv=http.createServer((q,s)=>{let p=path.join(root,new URL(q.url,'http://127.0.0.1').pathname);if(p.endsWith(path.sep))p+='index.html';if(!fs.existsSync(p)||!fs.statSync(p).isFile()){s.writeHead(404).end();return}
s.setHeader('content-type',p.endsWith('.html')?'text/html':p.endsWith('.js')?'application/javascript':p.endsWith('.css')?'text/css':'application/octet-stream');fs.createReadStream(p).pipe(s)});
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
 await pg.evaluate(()=>show('train'));
 const add=pg.locator('.stride-rest-extra-set');
 await add.click();assert.equal(await add.getAttribute('aria-pressed'),'true');
 await add.click();assert.equal(await add.getAttribute('aria-pressed'),'false');
 await add.click();assert.equal(await add.getAttribute('aria-pressed'),'true');
 await pg.getByRole('button',{name:'Reprendre maintenant',exact:true}).click();
 assert(await pg.evaluate(()=>d.active.s===2&&d.active.plan[d.active.i]==='press'&&d.active.logs.length===2));
 await pg.evaluate(()=>{window.qaFault=true;const set=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(window.qaFault&&k===profileKey)throw new DOMException('QA quota','QuotaExceededError');return set.call(this,k,v);};});
 await pg.evaluate(()=>{document.querySelector('#kg').value='29';document.querySelector('#reps').value='10'});
 const validate=pg.locator('#strideWorkSetAction');
 await validate.click();assert(await pg.evaluate(()=>d.active.s===2&&d.active.logs.length===2&&d.active.rest===0&&document.querySelector('#kg').value==='29'));
 await pg.evaluate(()=>window.qaFault=false);
 await pg.evaluate(()=>{const b=document.querySelector('#strideWorkSetAction');b.click();b.click()});
 await nav();
 await pg.waitForFunction(()=>d.active?.logs.length===3);
 assert.deepEqual(await pg.evaluate(()=>d.active.logs.map(l=>[l.kg,l.setNumber])),[[27.5,1],[28,2],[29,3]]);
 assert.equal(await pg.evaluate(()=>d.active.logs[0].gym),'Salle fictive');
 assert.equal(await pg.evaluate(()=>d.active.logs.at(-1).gym), cross?'Autre salle fictive':'Salle fictive');
 // A resumed + extended attempt is not eligible for destructive restart.
 await pg.evaluate(()=>show('train'));
 const protectedAttempt=await pg.evaluate(async()=>{const b=localStorage.getItem(profileKey);await strideRestartSessionNow();return b===localStorage.getItem(profileKey)&&d.active.logs.length===3});
 assert(protectedAttempt);
 console.log('Witness: real quota Journal + 2 refused validations + retry and rest add; exactly A1/A2/A3; resumed restart protected');
 // Follow the genuine fresh-start action on a separate disposable fixture.
 const fresh=()=>pg.evaluate(()=>{
  const start=Date.now();
  const plan=['press','row'],dose={sets:2,reps:'8–12',rest:75,minutes:6},prescription={press:dose,row:{...dose}};
  d.active={start,programId:d.program.id,sessionNumber:1,sessionKind:'fullA',gym:d.gym,mins:45,targetMinutes:45,
   i:0,s:0,rest:0,logs:[],plan,originalPlan:[...plan],prescription,originalPrescription:structuredClone(prescription)};
  save();show('train');
 });
 await fresh();
 await pg.getByRole('button',{name:'Options de la séance',exact:true}).click();
 const cancel=pg.getByRole('button',{name:'Annuler le démarrage de la séance',exact:true});
 const beforeCancel=await pg.evaluate(()=>localStorage.getItem(profileKey));
 await pg.evaluate(()=>{window.qaFault=true;const original=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(window.qaFault&&k===profileKey)throw new DOMException('QA quota','QuotaExceededError');return original.call(this,k,v);};});await cancel.click();
 assert.equal(await pg.evaluate(()=>localStorage.getItem(profileKey)),beforeCancel);
 assert(await pg.evaluate(()=>!!d.active&&d.active.logs.length===0));
 await pg.evaluate(()=>{window.qaFault=false;if(!document.getElementById('optionsdialog').open)document.getElementById('optionsdialog').showModal()});
 await cancel.click();
 await nav();await pg.waitForFunction(()=>d.active===null);
 assert(await pg.evaluate(()=>d.history.length===0&&d.program.completed===0&&JSON.parse(localStorage.getItem(profileKey)).items.peer.data.marker==='unchanged'));
 await fresh();
 await pg.locator('#kg').fill('30');
 await pg.locator('#reps').fill('8');
 await pg.locator('#strideWorkSetAction').click();
 await pg.getByRole('button',{name:'Reprendre maintenant',exact:true}).click();
 const qBefore=await pg.evaluate(()=>{const set=Storage.prototype.setItem;
 Storage.prototype.setItem=function(k,v){if(window.qaFault&&k===profileKey)throw new DOMException('QA quota','QuotaExceededError');return set.call(this,k,v);};
 window.qaFault=true;return {raw:localStorage.getItem(profileKey),start:d.active.start};
 });
 await pg.getByRole('button',{name:'Options de la séance',exact:true}).click();
 const restart=pg.getByRole('button',{name:'Recommencer la séance',exact:true});
 await restart.click();
 for(let i=0;i<50&&!dialogs.some(x=>x.text.includes('Redémarrage non enregistré'));i++)await pg.waitForTimeout(50);
 assert(dialogs.some(x=>x.text.includes('Redémarrage non enregistré')));
 assert(await pg.evaluate(raw=>localStorage.getItem(profileKey)===raw&&d.active.logs.length===1,qBefore.raw));
 await pg.evaluate(()=>window.qaFault=false);
 if(!await restart.isVisible())await pg.getByRole('button',{name:'Options de la séance',exact:true}).click();
 await restart.click();
 await pg.waitForFunction(start=>d.active.start>start&&d.active.logs.length===0,qBefore.start);
 await nav();await pg.waitForFunction(()=>!!d.active);
 assert(await pg.evaluate(start=>d.active.start>start&&d.active.logs.length===0&&d.history.length===0&&d.program.completed===0&&d.strideRestartedAttempts.length===1&&JSON.parse(localStorage.getItem(profileKey)).items.peer.data.marker==='unchanged',qBefore.start));
 assert.deepEqual(errors,[]);
 console.log(JSON.stringify({after,cross,result,restExtra:'27.5/28/29 exactly once after retry',resumedRestartBlocked:protectedAttempt,freshCancellation:true,eligibleRestart:'quota protects one logged set, retry resets once'}));
 }
 console.log(JSON.stringify({quota,fault:{...fault,diskUnchanged:fault.disk===fixture.disk,disk:undefined},restored,dialogs},null,2));
 }finally{await browser.close();srv.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});


