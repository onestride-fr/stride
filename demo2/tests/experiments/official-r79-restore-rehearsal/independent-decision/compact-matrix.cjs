
'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),http=require('node:http'),{spawn}=require('node:child_process');
const root=path.resolve(process.argv[2]);assert.equal(require('crypto').createHash('sha256').update(fs.readFileSync(path.join(root,'index.html'))).digest('hex'),process.argv[3]);
const mime={'.html':'text/html','.js':'application/javascript','.mjs':'application/javascript','.css':'text/css','.json':'application/json','.webmanifest':'application/manifest+json','.svg':'image/svg+xml','.webp':'image/webp','.png':'image/png'};
const srv=http.createServer((q,s)=>{let p=path.join(root,new URL(q.url,'http://127.0.0.1').pathname);if(p.endsWith('/'))p+='index.html';if(!p.startsWith(root+'/')||!fs.existsSync(p)||!fs.statSync(p).isFile()){s.writeHead(404).end();return} s.setHeader('content-type',mime[path.extname(p)]||'application/octet-stream');fs.createReadStream(p).pipe(s)});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 await new Promise(r=>srv.listen(0,'127.0.0.1',r));
 const testProfile=fs.mkdtempSync('/tmp/onestride-connected-isolated-');
 const child=spawn(process.env.STRIDE_CHROMIUM || path.resolve('local-browser/chrome-headless-shell-linux64/chrome-headless-shell'),['--no-sandbox','--disable-dev-shm-usage','--remote-debugging-port=9927','--user-data-dir='+testProfile,'about:blank'],{stdio:'ignore'});
 try{
 let tab;
 for(let i=0;i<60;i++){try{tab=(await(await fetch('http://127.0.0.1:9927/json/list')).json()).find(x=>x.type==='page');if(tab)break;}catch{}await sleep(100)}assert(tab);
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
 for(let i=0;i<80;i++){if(await ev("typeof strideRouteProgramAt==='function'"))break;await sleep(100)}

 const rows=await ev(`(async()=>{
 const out=[]; const t=Date.UTC(2026,11,15,12); Date.now=()=>t;const gym='Salle fictive',all=Object.keys(E).filter(x=>!isTimed(x)).concat(['bike']);
 function reset(f,n,mins,place,status,pref,experience,level='regular'){
  const prog={id:'isolated-program',name:'Cycle fictif',focus:f,secondary:f==='upper'?['fat','muscle']:['balanced'],frequency:n,weeks:8,completed:status==='started'?1:0,total:8*n,started:t-8*86400000,sessions:[],changes:[],gym,sports:'padel',sportFrequency:1};
  d={name:'Profil fictif',history:[],programHistory:[],health:[],photos:[],settings:{press:{seat:4}},active:null,focus:f,secondary:prog.secondary,level,birthDate:'1990-01-01',gym,coachScreen:'none',lastDuration:mins,readiness:[],externalSports:[],strideGymConfirmed:place!=='unknown',strideGoalsConfirmed:true,
   program:prog,strideSeriesPreference:pref,strideResistanceExperience:experience};
  if(place==='missing')gyms[gym]={present:all.filter(k=>!['hip','abduct','leg','incline','hack','belt'].includes(k)),absent:['hip','abduct','leg','incline','hack','belt']};else if(place==='unknown')delete gyms[gym];else gyms[gym]={present:all.filter(k=>f!=='chest'||!['barbench','dbpress'].includes(k)),absent:[]};
  profiles={current:'fixture',items:{fixture:{name:d.name,data:d}}};window.OneStrideAccount={queue(){}};
  if(status==='started'){
   const h={programId:prog.id,gym,start:t-4*86400000,end:t-4*86400000+3500000,sessionNumber:1,originalPrescription:{hip:{sets:2}},logs:[{k:f==='upper'?'press':'hip',reps:9,kg:18,feel:'normal',gym,status:'complete',setNumber:1}],feedback:{fatigue:'normal',difficulty:'normal'}};
   d.history.push(h);prog.sessions.push(h);
  }
  if(status==='active')d.active={i:0,s:1,plan:['row'],prescription:{row:{sets:2}},logs:[{k:'row',kg:18,reps:9}]};
  return prog;
 }
 let ui={field:false};
 reset('upper',3,60,'known','fresh','auto','unknown');
 profilePicker();editLocalProfile();
 const el=document.querySelector('#strideResistanceExperience');
 if(el){
   ui={field:true,before:el.value,help:document.querySelector('#strideResistanceExperienceHelp').textContent};
   el.value='new';el.dispatchEvent(new Event('change'));
   ui.after=d.strideResistanceExperience;ui.persisted=JSON.parse(localStorage.getItem(profileKey)).items.fixture.data.strideResistanceExperience;
 }
 document.querySelectorAll('dialog[open]').forEach(x=>x.remove());
 for(const level of ['beginner','regular'])for(const f of ['balanced','muscle','chest'])for(const n of [2,3])for(const mins of [25,35,45,60])for(const place of ['known','missing','unknown'])for(const status of ['fresh','started','active'])for(const pref of ['auto'])for(const experience of ['unknown','new']){
  const p=reset(f,n,mins,place,status,pref,experience,level),before=JSON.stringify(d), key=typeof strideRuntimeGymStrategy==='function'?strideRuntimeGymStrategy(p):'';
  const specs=Array.from({length:n},(_,idx)=>{const s=strideRouteProgramAt(p,p.completed+idx,mins);
   if(s.valid&&s.plan.some(k=>!safeAvailable(k)))throw Error('unsafe target');
   return {kind:s.kind,plan:s.plan,sets:s.plan.map(k=>[k,s.details[k].sets]),minutes:s.plan.reduce((n,k)=>n+s.details[k].minutes,0)};
  });
  if(JSON.stringify(d)!==before)throw Error('preview mutation');
  out.push({level,f,n,mins,place,status,pref,experience,key,specs});
 }
 return {ui,out};
})()`);
 assert.equal(rows.out.length,864);
 assert.deepEqual(failures,[]);
 console.log(JSON.stringify(rows));
}finally{child.kill();srv.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});

