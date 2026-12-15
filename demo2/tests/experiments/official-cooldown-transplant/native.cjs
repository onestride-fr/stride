'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),http=require('node:http'),{spawn}=require('node:child_process');
const root=path.resolve(process.argv[2]),offline=false;
const {patch}=require('./stage.cjs'),html=fs.readFileSync(path.join(root,'index.html'),'utf8'),testHtml=process.env.EXPECT_BASELINE==='1'?html:patch(html);
const mime={'.html':'text/html','.js':'application/javascript','.mjs':'application/javascript','.css':'text/css','.json':'application/json','.webmanifest':'application/manifest+json','.svg':'image/svg+xml','.webp':'image/webp','.png':'image/png'};
const srv=http.createServer((q,s)=>{if(offline){q.socket.destroy();return;}s.setHeader('Cache-Control','no-store');let p=path.join(root,new URL(q.url,'http://127.0.0.1').pathname);if(p.endsWith('/'))p+='index.html';if(!p.startsWith(root+'/')||!fs.existsSync(p)||!fs.statSync(p).isFile()){s.writeHead(404).end();return} s.setHeader('content-type',mime[path.extname(p)]||'application/octet-stream');if(p===path.join(root,'index.html'))return s.end(testHtml);fs.createReadStream(p).pipe(s)});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 await new Promise(r=>srv.listen(0,'127.0.0.1',r));
 const testProfile=fs.mkdtempSync('/tmp/onestride-connected-isolated-');
 const child=spawn(path.resolve('local-browser/chrome-headless-shell-linux64/chrome-headless-shell'),['--no-sandbox','--disable-dev-shm-usage','--remote-debugging-port=9936','--user-data-dir='+testProfile,'about:blank'],{stdio:'ignore'});
 try{
 let tab;
 for(let i=0;i<60;i++){try{tab=(await(await fetch('http://127.0.0.1:9936/json/list')).json()).find(x=>x.type==='page');if(tab)break;}catch{}await sleep(100)}assert(tab);
 const ws=new WebSocket(tab.webSocketDebuggerUrl);require('node:events').setMaxListeners(0,ws);await new Promise(r=>ws.onopen=r);
 let idx=0;const ask=(method,params={})=>new Promise((resolve,reject)=>{const id=++idx;const f=e=>{const m=JSON.parse(e.data);if(m.id!==id)return;ws.removeEventListener('message',f);m.error?reject(m.error):resolve(m.result)};ws.addEventListener('message',f);ws.send(JSON.stringify({id,method,params}));});
 const ev=async expression=>{let e=await ask('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(e.exceptionDetails)throw new Error(JSON.stringify(e.exceptionDetails));return e.result.value};
 await ask('Page.enable');await ask('Runtime.enable');
 const failures=[];ws.onmessage=(e)=>{const m=JSON.parse(e.data);if(m.method==='Runtime.exceptionThrown')failures.push(m.params.exceptionDetails.exception?.description||m.params.exceptionDetails.text);};


 await ask('Fetch.enable',{patterns:[{urlPattern:'*',requestStage:'Request'}]});
 ws.addEventListener('message',async evt=>{
  const m=JSON.parse(evt.data);if(m.method!=='Fetch.requestPaused')return;
  const {requestId,request}=m.params,u=new URL(request.url);
  await ask(u.hostname==='127.0.0.1'?'Fetch.continueRequest':'Fetch.failRequest',u.hostname==='127.0.0.1'?{requestId}:{requestId,errorReason:'BlockedByClient'}).catch(()=>{});
 });
 const base='http://127.0.0.1:'+srv.address().port+'/';
 const wait=async q=>{for(let i=0;i<180;i++){if(await ev(q))return;await sleep(100)}throw Error('Délai : '+q);};
 const nav=async()=>{await ask('Page.navigate',{url:base});await wait("document.readyState==='complete' && typeof strideRouteProgramAt==='function' && typeof d==='object'")};
 await ask('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});
 await nav();
 const baseline=process.env.EXPECT_BASELINE==='1';
 const outcomes=await ev(`(()=>{
  const now=Date.now(),venue='Maison',history=[{gym:venue,programId:'previous',start:now-86400000,end:now-86000000,logs:[{k:'strideSquat',setNumber:1,kg:0,reps:9,status:'complete',feel:'normal'}]}];
  const program={id:'cycle',name:'Cycle fictif',focus:'muscle',secondary:['balanced'],frequency:3,weeks:8,completed:2,total:24,started:now-30*86400000,sessions:[],changes:[]};
  const sentinel={id:'other',name:'Autre profil fictif',data:{name:'Autre profil fictif',settings:{},active:null,history:[]}};
  const setup=(kind)=>{
   document.querySelectorAll('dialog[open]').forEach(x=>x.remove());
   const plan=['strideWarm','strideSquat','strideCool'],p=structuredClone(program);
   const one={k:'strideSquat',setNumber:1,reps:9,kg:0,feel:'normal',status:'complete',date:now-10000};
   const logs=kind==='cancelled'?[]:[one,...(kind==='complete'?[{...one,setNumber:2}]:[])];
   const active={programId:p.id,sessionNumber:3,sessionKind:'lowerA',start:now-600000,plan,originalPlan:[...plan],
       i:2,s:0,rest:0,mins:45,targetMinutes:45,plannedMinutes:15,gym:venue,logs,skips:[],deferred:[],skipEvents:[],
       settings:{},prescription:{strideWarm:{minutes:3,sets:1},strideSquat:{sets:2,reps:'8–12'},strideCool:{sets:1,minutes:3}}};
   active.originalPrescription=structuredClone(active.prescription);
   if(kind==='complete')active.cardioTimer={index:2,k:'strideCool',start:now-46000,end:now+134000};
   const data={name:'Profil fictif isolé',program:p,history:structuredClone(history),active,health:[],photos:[],settings:{},focus:p.focus,secondary:['balanced'],level:'regular',preferredFrequency:3,birthDate:'1988-01-01',gym:venue,coachScreen:'none',strideGymConfirmed:true,strideGoalsConfirmed:true};
   profiles={current:'test',items:{test:{id:'test',name:data.name,data},other:structuredClone(sentinel)}};
   d=profiles.items.test.data;persistProfiles();show('train');
  };
  const expectedBaseline=${baseline},results=[];
  window.prompt=()=>'';window.OneStrideAccount={queue(){}};
  for(const kind of (expectedBaseline?['complete']:['complete','partial','cancelled'])){
   setup(kind);
   if(expectedBaseline)skip('abandon');
   else{
    const b=[...document.querySelectorAll('button')].find(x=>x.textContent.trim()==='Passer cette phase');
    if(!b)throw Error('Missing native cooldown button');
    b.click();
   }
   const end=document.querySelector('[onclick="finish()"]');
   if(!end)throw Error('Missing native finish button: '+app.textContent.slice(0,200));
   end.click();const submit=document.querySelector('#feedbackdialog [onclick="commitFeedback()"]');
   if(!submit)throw Error('Missing native feedback button');
   submit.click();submit.click();
   const h=d.history.at(-1),rows=journalExercises(h),c=rows.find(x=>x.k==='strideCool');
   show('history');sessionDetail(d.history.length-1);
   const text=document.querySelector('#sessionpage').textContent;
   results.push({kind,status:sessionStatus(h),completed:d.program.completed,total:d.history.length,active:!!d.active,
     other:JSON.stringify(profiles.items.other)===JSON.stringify(sentinel),prior:JSON.stringify(d.history[0])===JSON.stringify(history[0]),
     cooldown:c?{status:c.status,actual:c.actual,target:c.target,reasons:c.reasons}:null,
     journalLabel:text.includes(kind==='complete'&&!expectedBaseline?'Terminée':kind==='cancelled'?'Annulée':'partiellement'),
     optionalLabel:text.includes('Retour au calme passé (facultatif)'),
     oldSkip:h.skips.includes('strideCool')});
  }
  return results;
 })()`);
 for(const o of outcomes){assert.equal(o.active,false);assert.equal(o.total,2);assert(o.other&&o.prior);}
 if(baseline){assert.equal(outcomes[0].status,'partial');assert.equal(outcomes[0].completed,2);assert(outcomes[0].oldSkip);}
 else{
  const [yes,part,none]=outcomes;
  assert.equal(yes.status,'complete');assert.equal(yes.completed,3);assert(yes.journalLabel&&yes.optionalLabel);assert.equal(yes.cooldown.status,'partial');assert(yes.cooldown.actual>=45&&yes.cooldown.actual<=54);
  assert.equal(part.status,'partial');assert.equal(part.completed,2);assert(part.optionalLabel);
  assert.equal(none.status,'cancelled');assert.equal(none.completed,2);
  assert(outcomes.every(o=>!o.oldSkip&&o.cooldown.target===180));
 }
 assert.deepEqual(failures,[]);
 console.log(JSON.stringify({scenarios:outcomes,nativeButtons:!baseline,baseline,chromiumOnly:true,externalRequests:'blocked'},null,2));
 }finally{child.kill();srv.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
