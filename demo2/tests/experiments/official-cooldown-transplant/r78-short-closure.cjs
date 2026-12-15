'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),http=require('node:http'),{spawn}=require('node:child_process');
const root=path.resolve(process.argv[2]),offline=false;
const crypto=require('node:crypto'),net=require('node:net'),testHtml=fs.readFileSync(path.join(root,'index.html'));
const sha=crypto.createHash('sha256').update(testHtml).digest('hex');
if(!process.env.EXPERIMENTAL)assert.equal(sha,'0bd3378b35345e8e86428cedf37133ab02cf17fbcbdb8760b4829a169e20f276');
const mime={'.html':'text/html','.js':'application/javascript','.mjs':'application/javascript','.css':'text/css','.json':'application/json','.webmanifest':'application/manifest+json','.svg':'image/svg+xml','.webp':'image/webp','.png':'image/png'};
const srv=http.createServer((q,s)=>{if(offline){q.socket.destroy();return;}s.setHeader('Cache-Control','no-store');let p=path.join(root,new URL(q.url,'http://127.0.0.1').pathname);if(p.endsWith('/'))p+='index.html';if(!p.startsWith(root+'/')||!fs.existsSync(p)||!fs.statSync(p).isFile()){s.writeHead(404).end();return} s.setHeader('content-type',mime[path.extname(p)]||'application/octet-stream');if(p===path.join(root,'index.html'))return s.end(testHtml);fs.createReadStream(p).pipe(s)});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 const testProfile=fs.mkdtempSync(path.resolve(process.env.QA_TMP_ROOT||process.cwd(),'.short-gate-'));
 await new Promise(r=>srv.listen(0,'127.0.0.1',r));
 const port=await new Promise(r=>{const s=net.createServer();s.listen(0,'127.0.0.1',()=>{const p=s.address().port;s.close(()=>r(p));});});
 const child=spawn(process.env.CHROME_BIN||path.resolve('local-browser/chrome-headless-shell-linux64/chrome-headless-shell'),['--no-sandbox','--disable-dev-shm-usage','--remote-debugging-port='+port,'--user-data-dir='+testProfile,'about:blank'],{stdio:'ignore'});
 try{
 let tab;
 for(let i=0;i<60;i++){try{tab=(await(await fetch('http://127.0.0.1:'+port+'/json/list')).json()).find(x=>x.type==='page');if(tab)break;}catch{}await sleep(100)}assert(tab);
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

 await ask('Emulation.setTimezoneOverride',{timezoneId:'Europe/Paris'});
 const seed=(frequency,scenario)=>ev(`((n,kind)=>{
  const now=Date.now(),venue='Maison';
  const program={id:'cycle',name:'Cycle fictif',focus:'muscle',secondary:['balanced'],frequency:n,weeks:8,completed:0,total:n*8,started:now-86400000,sessions:[],changes:[]};
  const prior={gym:venue,programId:'previous',start:now-86400000,end:now-85000000,logs:[{k:'press',setNumber:1,kg:35,reps:9,status:'complete',feel:'normal'}]};
  const plan=['strideWarm','strideSquat','strideWallPush','strideCool'];
  const rep=k=>({k,setNumber:1,reps:9,kg:30,feel:'normal',status:'complete',date:now-10000});
  const logs=[rep('strideSquat'),...(kind==='complete'?[rep('strideWallPush')]:[])];
  const prescription={strideWarm:{minutes:1,sets:1},strideSquat:{sets:1,reps:'8–12'},strideWallPush:{sets:1,reps:'8–12'},strideCool:{sets:1,minutes:1}};
  const i=kind==='exitMid'||kind==='explicitStop'?2:3;
  const active={programId:program.id,sessionNumber:1,sessionKind:'lowerA',start:now-420000,plan,originalPlan:[...plan],i,s:0,rest:0,mins:15,targetMinutes:15,plannedMinutes:12,gym:venue,logs,skips:[],deferred:[],skipEvents:[],prescription,originalPrescription:structuredClone(prescription)};
  const data={name:'Profil fictif isolé',program,history:[prior],active,lastDuration:15,health:[],photos:[],settings:{press:{seat:4,kg:30}},focus:program.focus,secondary:['balanced'],level:'regular',preferredFrequency:n,birthDate:'1988-01-01',gym:venue,coachScreen:'none',strideGymConfirmed:true,strideGoalsConfirmed:true};
  const second={id:'sentinel',name:'Autre profil',data:{history:[],settings:{row:{kg:70}}}};
  profiles={current:'test',items:{test:{id:'test',name:data.name,data},sentinel:second}};
  gyms[venue]={present:['press','row','leg','lat','ham','hip','bike'],absent:[]};localStorage.setItem(gymKey,JSON.stringify(gyms));
  d=data;persistProfiles();show('train');return {prior,second,active};
 })(${frequency},${JSON.stringify(scenario)})`);
 const fingerprint=()=>ev(`(()=>({old:d.history[0],other:profiles.items.sentinel,counter:d.program.completed,
   logs:d.history.map(h=>h.logs),length:d.history.length,last:d.history.at(-1),active:d.active,
   status:sessionStatus(d.history.at(-1)),eligible:strideLastPartial()?.sessionNumber||null}))()`);
 const optional=()=>ev(`(()=>{const b=[...document.querySelectorAll('button')].find(x=>x.textContent.trim()==='Passer cette phase');if(!b)throw Error('Missing cooldown CTA');b.click()})()`);
 const finish=()=>ev(`(()=>{const b=document.querySelector('[onclick="finish()"]');if(!b)throw Error('Missing finish CTA');b.click()})()`);
 const confirmFinish=()=>ev(`(()=>{const b=document.querySelector('#feedbackdialog [onclick="commitFeedback()"]');if(!b)throw Error('Missing submit CTA');b.click()})()`);
 const beforeClose=(x,y)=>{assert.deepEqual(y.old,x.prior);assert.deepEqual(y.other,x.second);assert.equal(y.counter,0);assert.equal(y.length,1);};
 const cases=[];
 for(const n of [2,3]){
  let s=await seed(n,'exitMid');await nav();let y=await fingerprint();beforeClose(s,y);assert.deepEqual(y.active,s.active);cases.push(n+'x short: app exit during main work does not close');
  s=await seed(n,'complete');await optional();await nav();y=await fingerprint();beforeClose(s,y);assert.equal(y.active.i,4);assert.equal(y.active.skipEvents.length,1);
  await ev("show('train')");await finish();await confirmFinish();await nav();y=await fingerprint();assert.equal(y.status,'complete');assert.equal(y.counter,1);assert.equal(y.length,2);assert.equal(y.active,null);assert.deepEqual(y.old,s.prior);assert.deepEqual(y.other,s.second);
  const immutable=JSON.stringify(y.last);await nav();assert.equal(JSON.stringify((await fingerprint()).last),immutable);cases.push(n+'x short: app exit after cooldown waits for feedback, one completed entry only');
  s=await seed(n,'partial');await optional();await finish();await confirmFinish();y=await fingerprint();assert.equal(y.status,'partial');assert.equal(y.counter,0);assert.equal(y.eligible,1);assert.deepEqual(y.old,s.prior);assert.deepEqual(y.other,s.second);
  const archived=JSON.stringify(y.last);await nav();assert.equal(JSON.stringify((await fingerprint()).last),archived);cases.push(n+'x short: genuine partial at final screen remains eligible for explicit next; no silent advancement');
  await ev('start()');await wait("!!document.querySelector('#stridePartialLaunch[open]')");
  await ev("[...document.querySelectorAll('#stridePartialLaunch button')].find(x=>x.textContent==='Lancer la séance 2').click()");await wait("!!d.active&&d.active.sessionNumber===2");
  y=await fingerprint();assert.equal(y.counter,1);assert.equal(y.length,2);assert.equal(y.status,'partial');assert.equal(y.last.progressionAdvanced,true);delete y.last.progressionAdvanced;
  assert.deepEqual(y.last,JSON.parse(archived));assert.deepEqual(y.old,s.prior);cases.push(n+'x short: explicit next only writes existing progression marker, leaves all recorded results intact');
  s=await seed(n,'explicitStop');await ev("window.confirm=()=>true;stopSession()");await confirmFinish();await nav();y=await fingerprint();assert.equal(y.status,'partial');assert.equal(y.counter,0);assert.equal(y.eligible,null);assert.deepEqual(y.old,s.prior);assert.deepEqual(y.other,s.second);cases.push(n+'x short: explicit stop is interrupted, not a reached-end partial');
 }
 const calendar=await ev(`(()=>{const p={...d.program,focus:'endurance',eventDate:'2026-12-15'};
  const now='2026-12-14T23:30:00Z',then='2026-12-14T22:30:00Z',tz=x=>localDay(Date.parse(x)),event=x=>eventContext(p,Date.parse(x));
  const gym={...d.program,focus:'muscle',eventDate:undefined};
  const venue='Salle QA courte';d.gym=venue;gyms[venue]={present:['press','row','leg','lat','ham','hip','bike'],absent:[]};
  const doses=[2,3].map(n=>[5,15].map(m=>{const x=coachPrescription(m,{...gym,frequency:n});return {valid:x.valid,plan:x.plan,details:x.details,duration:strideEstimateTarget(x,Math.max(15,m)).planned,remaining:x.remaining}}));
  return {days:[tz(then),tz(now)],stages:[event(then).stage,event(now).stage],doses,events:[5,15].map(m=>coachPrescription(m,p,Date.parse(now)).reason)};
 })()`);
 assert.deepEqual(calendar.days,['2026-12-14','2026-12-15']);assert.deepEqual(calendar.stages,['taper','event']);assert.deepEqual(calendar.events,['event_day','event_day']);
 for(const [a,b] of calendar.doses){assert.deepEqual(a,b);if(a.valid)assert(a.duration<=15&&a.duration>0,'15 min planning estimate');}
 assert.deepEqual(failures,[]);
 console.log(JSON.stringify({sha,chromiumOnly:true,externalRequests:'blocked',cases,calendar:{days:calendar.days,stages:calendar.stages,events:calendar.events,doseConformance:calendar.doses.map(([x])=>x)}},null,2));
 }finally{child.kill();srv.close();fs.rmSync(testProfile,{recursive:true,force:true})}
})().catch(err=>{console.error(err);process.exitCode=1;});
