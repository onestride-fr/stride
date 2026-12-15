const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const {chromium}=require('playwright');const root=process.argv[2];
assert.equal(crypto.createHash('sha256').update(fs.readFileSync(path.join(root,'index.html'))).digest('hex'),'7fdcd67d16a8ad262456ff495445fa35fb74fd727c368fb7377f374b7ddfefb8');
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
 const fixture=await pg.evaluate(()=>{
 const gym='Salle fictive',start=Date.now()-3*3600000,dose={sets:2,reps:'8–12',rest:75,minutes:6},plan=['press','row'],prescription={press:dose,row:dose};
 const old={start,end:start+1200000,sessionName:'Exemple partiel fictif',programId:'test-program',sessionKind:'fullA',sessionNumber:1,partial:true,plan:[...plan],originalPlan:[...plan],gym,prescription,originalPrescription:prescription,i:0,s:1,rest:0,mins:45,targetMinutes:45,feedback:{stopReason:'time'},skips:[],deferred:[],logs:[{k:'press',sets:2,setNumber:1,reps:9,kg:27.5,feel:'normal',status:'complete',gym}]};
 const program={id:old.programId,name:'Cycle fictif',focus:'balanced',secondary:[],frequency:2,weeks:5,completed:0,total:10,started:start-86400000,sessions:[],changes:[],gym};
 d={name:'Profil fictif Journal',history:[old],programHistory:[],health:[],photos:[],settings:{},lastDuration:45,goal:95,program,level:'regular',birthDate:'1990-01-01',gym,strideGymConfirmed:true,strideGoalsConfirmed:true,coachScreen:'none',active:null};
 profiles={current:'test',items:{test:{name:d.name,data:d},peer:{name:'Témoin',data:{history:[],marker:'unchanged'}}}};
 gyms={[gym]:{present:[],absent:[]}};gymQueue=[];
 localStorage.setItem(profileKey,JSON.stringify(profiles));localStorage.setItem(gymKey,JSON.stringify(gyms));localStorage.setItem(queueKey,'[]');
 const ok=strideCanResume(old);show('history');return {ok,html:document.querySelector('#app')?.innerText.slice(0,350),disk:localStorage.getItem(profileKey)};
 });
 assert.equal(fixture.ok,true,fixture.html);
 const direct=pg.getByRole('button',{name:/Reprendre cette séance/});
 if(await direct.count()===0){await pg.locator('[onclick="sessionDetail(0)"]').first().click();}
 await pg.evaluate(()=>{const original=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(k===profileKey)throw new DOMException('QA quota','QuotaExceededError');return original.call(this,k,v)};});
 await direct.first().click();
 const fault=await pg.evaluate(()=>({active:!!d.active,logs:d.active?.logs.length,history:d.history.length,ui:document.body.dataset.page,disk:localStorage.getItem(profileKey)}));
 assert.equal(fault.active,true);assert.equal(fault.logs,1);assert.equal(fault.history,0);assert.equal(fault.ui,'train');assert.equal(fault.disk,fixture.disk);
 await nav();await pg.waitForFunction(()=>d.history?.length===1);
 const restored=await pg.evaluate(()=>({active:!!d.active,history:d.history.length,logs:d.history[0]?.logs.length,peer:JSON.parse(localStorage.getItem(profileKey)).items.peer.data.marker}));
 assert.deepEqual(restored,{active:false,history:1,logs:1,peer:'unchanged'});assert.deepEqual(errors,[]);
 console.log(JSON.stringify({fault:{...fault,diskUnchanged:fault.disk===fixture.disk,disk:undefined},restored,dialogs},null,2));
 }finally{await browser.close();srv.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});

