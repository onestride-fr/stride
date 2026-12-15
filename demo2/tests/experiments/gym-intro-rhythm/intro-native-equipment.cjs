'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),http=require('node:http'),{spawn}=require('node:child_process');
const root=path.resolve(process.argv[2]);
const mime={'.html':'text/html','.js':'application/javascript','.mjs':'application/javascript','.css':'text/css','.json':'application/json','.webmanifest':'application/manifest+json','.svg':'image/svg+xml','.webp':'image/webp','.png':'image/png'};
const srv=http.createServer((q,s)=>{let p=path.join(root,new URL(q.url,'http://127.0.0.1').pathname);if(p.endsWith('/'))p+='index.html';if(!p.startsWith(root+'/')||!fs.existsSync(p)||!fs.statSync(p).isFile()){s.writeHead(404).end();return} s.setHeader('content-type',mime[path.extname(p)]||'application/octet-stream');fs.createReadStream(p).pipe(s)});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 await new Promise(r=>srv.listen(0,'127.0.0.1',r));
 const testProfile=fs.mkdtempSync('/tmp/onestride-connected-isolated-');
 const child=spawn(path.resolve('local-browser/chrome-headless-shell-linux64/chrome-headless-shell'),['--no-sandbox','--disable-dev-shm-usage','--remote-debugging-port=9988','--user-data-dir='+testProfile,'about:blank'],{stdio:'ignore'});
 try{
 let tab;
 for(let i=0;i<60;i++){try{tab=(await(await fetch('http://127.0.0.1:9988/json/list')).json()).find(x=>x.type==='page');if(tab)break;}catch{}await sleep(100)}assert(tab);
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
 const proof=await ev(`(async()=>{
  const t0=Date.UTC(2026,11,14,18),fixed=Date.now,gym='Salle fictive',tag='intro-native-fixture';
  Date.now=()=>t0;
  try {
   const defaults={name:'Profil fictif',history:[],programHistory:[],health:[],photos:[],settings:{},active:null,focus:'muscle',secondary:[],level:'advanced',
    strideResistanceExperience:'new',stridePreferredWeekdays:[1,2,3,4,5,6],preferredFrequency:6,birthDate:'1988-01-01',gym,coachScreen:'none',lastDuration:45,
    readiness:[],externalSports:[],strideGymConfirmed:true,strideGoalsConfirmed:true};
   gyms[gym]={present:['bike','press','row','leg','ham','hip','lat','pec','curl','dead','pal'],absent:[]};
   d={...defaults};profiles={current:tag,items:{[tag]:{name:defaults.name,data:d}}};
   const p=strideProgramDraft(4,6,null,t0-1000,tag);d.program=p;
   const noteDraft=p.strideWeekStrategy;
   delete p.strideWeekStrategy; // the existing program was created before this isolated build
   persistProfiles();
   const before=JSON.stringify(d),preview=strideRouteProgramAt(p,p.completed,45);
   if(JSON.stringify(d)!==before)throw Error('preview mutation');
   document.querySelector('nav button[data-route=journey]').click();
   document.querySelector('button[onclick="strideUpcomingSession()"]').click();
   const dialog=document.getElementById('strideUpcomingSession');
   if(!dialog?.open||!dialog.querySelector('[data-stride-gym-intro]')||dialog.querySelector('[data-stride-pass-recovery]'))throw Error('missing launchable preview');
   dialog.querySelector('button[aria-label="Retour au parcours"]').click();
   document.querySelector('nav button[data-route=home]').click();document.querySelector('#duration').value='45';
   document.querySelector('button[onclick="start()"]').click();
   for(let i=0;i<90&&!d.active;i++)await new Promise(r=>setTimeout(r,25));
   if(!d.active||JSON.stringify(preview.plan)!==JSON.stringify(d.active.plan)||JSON.stringify(preview.details)!==JSON.stringify(d.active.prescription))throw Error('preview mismatch vs native start');
   if(p.strideWeekStrategy!=='gym-lifting-intro'||noteDraft!==p.strideWeekStrategy||p.completed!==0)throw Error('unexpected write at start');
   const activeBefore=JSON.stringify(d.active),weekly=weekKinds(p);
   d.strideResistanceExperience='familiar';
   if(JSON.stringify(d.active)!==activeBefore||JSON.stringify(weekKinds(p))!==JSON.stringify(weekly))throw Error('a changed experience must not recast an active workout');
   // Separate fictional leg of the proof: the first workout was completed.
   d.active=null;d.history=[{programId:p.id,start:t0-3600000,end:t0-1000,logs:[{k:'press',reps:9,kg:25}],feedback:{difficulty:'normal',fatigue:'normal'}}];
   p.sessions=structuredClone(d.history);p.completed=1;
   if(weekly[1]!=='recovery')throw Error('second slot not recovery '+JSON.stringify(weekly));
   persistProfiles();show('journey');document.querySelector('button[onclick="strideUpcomingSession()"]').click();
   const move=document.querySelector('[data-stride-pass-recovery]');
   if(!move)throw Error('optional recovery not visible');
   const journal=JSON.stringify(d.history),progress=p.completed;
   move.click();
   if(p.completed!==progress+1||JSON.stringify(d.history)!==journal||d.active||p.stridePassedRecovery?.length!==1)throw Error('optional skip changed history');
   // Separate fictional leg of the proof: use the same gym after the lower
   // body stations become unavailable, at the third planned strength slot.
   p.completed=4;
   const lower=['leg','hack','belt','ham','lyingham','standingham','hip','hipglute','glutebridge'];
   gyms[gym].present=gyms[gym].present.filter(k=>!lower.includes(k));
   gyms[gym].absent=lower;
   show('journey');document.querySelector('button[onclick="strideUpcomingSession()"]').click();
   const wall=document.getElementById('strideUpcomingSession');
   if(!wall?.textContent.includes('Aucun poste confirmé')||wall.querySelector('[data-stride-pass-recovery]'))throw Error('Missing-equipment explanation absent');
   wall.querySelector('button[aria-label="Retour au parcours"]').click();
   show('home');document.querySelector('#duration').value='45';
   await start();
   const notice=document.getElementById('launchadvice');
   if(d.active||!notice?.textContent.includes('Aucun poste confirmé'))throw Error('unconfirmed substitution');
   const option=[...notice.querySelectorAll('button')].find(x=>x.textContent.startsWith('Suivre le conseil'));
   if(!option)throw Error('no optional recovery');
   option.click();
   for(let i=0;i<90&&!d.active;i++)await new Promise(r=>setTimeout(r,25));
   if(!d.active?.supplemental||d.active.sessionKind!=='recovery'||p.completed!==4||JSON.stringify(d.history)!==journal)
     throw Error('recovery affected programme');
   return {noteDraft,weekly,previewMatchesStart:true,activeWasIntact:true,recoverySkipDoesNotCreateHistory:true,lossExplainedAndOptionalRecovery:true};
  }finally{Date.now=fixed}
 })()`);
 assert(proof.previewMatchesStart);assert.deepEqual(failures,[]);console.log(JSON.stringify(proof));
 }finally{child.kill();srv.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
