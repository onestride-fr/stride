'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),http=require('node:http'),{spawn}=require('node:child_process');
const root=path.resolve(process.argv[2]);
const mime={'.html':'text/html','.js':'application/javascript','.mjs':'application/javascript','.css':'text/css','.json':'application/json','.webmanifest':'application/manifest+json','.svg':'image/svg+xml','.webp':'image/webp','.png':'image/png'};
const srv=http.createServer((q,s)=>{let p=path.join(root,new URL(q.url,'http://127.0.0.1').pathname);if(p.endsWith('/'))p+='index.html';if(!p.startsWith(root+'/')||!fs.existsSync(p)||!fs.statSync(p).isFile()){s.writeHead(404).end();return} s.setHeader('content-type',mime[path.extname(p)]||'application/octet-stream');fs.createReadStream(p).pipe(s)});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 await new Promise(r=>srv.listen(0,'127.0.0.1',r));
 const testProfile=fs.mkdtempSync('/tmp/onestride-connected-isolated-');
 const child=spawn(path.resolve('local-browser/chrome-headless-shell-linux64/chrome-headless-shell'),['--no-sandbox','--disable-dev-shm-usage','--remote-debugging-port=9976','--user-data-dir='+testProfile,'about:blank'],{stdio:'ignore'});
 try{
 let tab;
 for(let i=0;i<60;i++){try{tab=(await(await fetch('http://127.0.0.1:9976/json/list')).json()).find(x=>x.type==='page');if(tab)break;}catch{}await sleep(100)}assert(tab);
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
 await ask('Page.addScriptToEvaluateOnNewDocument',{source:"if('serviceWorker' in navigator)navigator.serviceWorker.register=()=>Promise.resolve();"});
 await ask('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});
 await ask('Page.navigate',{url:'http://127.0.0.1:'+srv.address().port});
 for(let i=0;i<80;i++){if(await ev("typeof strideRouteProgramAt==='function' && typeof strideHomePreview==='function'"))break;await sleep(100)}

 const result=await ev(`(async()=>{
  const now=Date.now(),gym='Salle fictive',levels=['beginner','regular'],focuses=['balanced','muscle'];
  const all=Object.keys(E).filter(k=>!isTimed(k)).concat(['bike']);
  const day=86400000;Date.now=()=>now;
  const eq=(x,y)=>JSON.stringify(x)===JSON.stringify(y);
  const witness={name:'Profil distinct',data:{active:null,history:[]}};
  const setup=(frequency,level,focus)=>{d={name:'Profil fictif',history:[],programHistory:[],health:[],photos:[],settings:{press:{seat:4}},active:null,focus,secondary:[],level,
    birthDate:'1990-01-01',gym,coachScreen:'none',lastDuration:60,readiness:[],strideGymConfirmed:true,strideGoalsConfirmed:true,
    program:{id:'unique',name:'Programme fictif',focus,secondary:[],frequency,weeks:5,completed:0,total:5*frequency,started:now-day,sessions:[],changes:[],gym}};
   gyms[gym]={present:all,absent:[]};profiles={current:'fixture',items:{fixture:{name:d.name,data:d},witness:structuredClone(witness)}};window.OneStrideAccount={queue(){}};
   return d.program;
  };
  const walk=(p,duration)=>{
   const before=JSON.stringify(d),spec=strideRouteProgramAt(p,p.completed,duration);
   if(JSON.stringify(d)!==before)throw Error('preview mutation');
   return spec;
  };
  const results=[];
  for(const f of [2,3])for(const level of levels)for(const focus of focuses){
   const p=setup(f,level,focus);p.sports='padel';p.sportFrequency=1;d.sportFrequency=1;const hist=JSON.stringify(d.history),prefs=JSON.stringify(d.settings);
   if(strideRuntimeGymStrategy(p)!=='full-paired-foundation-outside')throw Error('unexpected plan '+f+level+focus);
   const preview=walk(p,60);
   if(!preview.valid)throw Error('invalid preview '+f+level+focus);
   persistProfiles();show('journey');strideUpcomingSession(0);
   if(!document.querySelector('dialog[open] [data-stride-route-list]'))throw Error('missing route detail');
   document.querySelectorAll('dialog[open]').forEach(x=>x.remove());show('home');document.querySelector('#duration').value='60';
   document.querySelector('button[onclick="start()"]').click();
   for(let n=0;n<80&&!d.active;n++)await new Promise(r=>setTimeout(r,25));
   if(!d.active||!eq(d.active.plan,preview.plan)||!eq(d.active.prescription,preview.details))throw Error('preview and start diverge');
   if(!eq(profiles.items.witness,witness)||d.program.id!=='unique'||d.program.gym!==gym||d.program.completed!==0||
      d.program.strideWeekStrategy!=='full-paired-foundation-outside'||JSON.stringify(d.settings)!==prefs||JSON.stringify(d.history)!==hist)
    throw Error('settings or prior logs changed');
   const a=d.active;await start();
   if(a!==d.active)throw Error('active replaced');
   results.push({f,level,focus,plan:a.plan,sets:a.plan.map(k=>[k,a.prescription[k].sets])});
  }
  let guards=[];
  for(const name of ['existing','active','minor','sports','absent','elsewhere','medical','historical','legacy-started','event','actual-hard']){
   const p=setup(3,'regular','balanced');p.sports='padel';p.sportFrequency=1;d.sportFrequency=1;
   if(name==='existing') {p.completed=1;p.sessions=[{id:'one'}];}
   if(name==='active')d.active={i:0,s:1,plan:['press'],prescription:{press:{sets:2}}};
   if(name==='minor')d.birthDate='2012-01-01';
   if(name==='sports') {p.sports='padel';p.sportFrequency=3;}
   if(name==='event')p.eventName='Tournoi synthétique';
   if(name==='actual-hard')d.externalSports=[{date:now-3600000,minutes:60,type:'running',effort:'hard'}];
   if(name==='absent') {gyms[gym].present=all.filter(k=>k!=='leg');gyms[gym].absent=['leg'];}
   if(name==='elsewhere')p.gym='Autre salle';
   if(name==='medical')d.coachScreen='medical';
   if(name==='historical')d.history=[{programId:p.id,id:'legacy',end:now-day,logs:[]}];
   if(name==='legacy-started'){p.strideWeekStrategy='full-paired';p.completed=1;}
   if(strideHasPairedStrategy(p))throw Error('unexpected recalc '+name);
   guards.push(name);
  }
  return {results,guards};
 })()`);
 assert.equal(result.results.length,8);assert.equal(result.guards.length,11);assert.deepEqual(failures,[]);
 console.log(JSON.stringify(result,null,2));
 }finally{child.kill();srv.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
