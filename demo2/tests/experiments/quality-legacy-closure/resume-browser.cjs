'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),http=require('node:http'),{spawn}=require('node:child_process');
const root=path.resolve(process.argv[2]);
const mime={'.html':'text/html','.js':'application/javascript','.mjs':'application/javascript','.css':'text/css','.json':'application/json','.webmanifest':'application/manifest+json','.svg':'image/svg+xml','.webp':'image/webp','.png':'image/png'};
const srv=http.createServer((q,s)=>{let p=path.join(root,new URL(q.url,'http://127.0.0.1').pathname);if(p.endsWith('/'))p+='index.html';if(!p.startsWith(root+'/')||!fs.existsSync(p)||!fs.statSync(p).isFile()){s.writeHead(404).end();return} s.setHeader('content-type',mime[path.extname(p)]||'application/octet-stream');fs.createReadStream(p).pipe(s)});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 await new Promise(r=>srv.listen(0,'127.0.0.1',r));
 const testProfile=fs.mkdtempSync('/tmp/onestride-connected-isolated-');
 const child=spawn(path.resolve('local-browser/chrome-headless-shell-linux64/chrome-headless-shell'),['--no-sandbox','--disable-dev-shm-usage','--remote-debugging-port=9966','--user-data-dir='+testProfile,'about:blank'],{stdio:'ignore'});
 try{
 let tab;
 for(let i=0;i<60;i++){try{tab=(await(await fetch('http://127.0.0.1:9966/json/list')).json()).find(x=>x.type==='page');if(tab)break;}catch{}await sleep(100)}assert(tab);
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
 for(let i=0;i<80;i++){if(await ev("typeof strideRouteProgramAt==='function' "))break;await sleep(100)}
 const {fixture,NOW}=require('./fixture-data.cjs');
 const rich=fixture(420).data,venue=rich.gym;
 const dose={press:{sets:3,reps:'8–12',rest:90,minutes:9},row:{sets:2,reps:'8–12',rest:75,minutes:6}};
 const already=[
   {k:'press',gym:venue,reps:9,kg:22,setNumber:1,feel:'normal',status:'complete',date:NOW-720000},
   {k:'row',gym:venue,reps:10,kg:18,setNumber:1,feel:'normal',status:'complete',date:NOW-660000}];
 const partial={
   gym:venue,programId:rich.program.id,programName:'Cycle fictif',programNumber:2,programTotal:32,sessionNumber:rich.program.completed+1,
   sessionKind:'upperA',sessionName:'Réouverture fictive',coachRevision:'0.3.120',
   start:NOW-900000,end:NOW-600000,stoppedAt:NOW-600000,pausedMs:30000,closureKind:'interrupted',
   targetMinutes:45,mins:45,plannedMinutes:15,i:0,s:1,sets:3,partial:true,rest:0,skips:[],deferred:['row'],pendingSets:{row:1},
   plan:['press','row'],originalPlan:['press','row'],originalPrescription:dose,prescription:dose,
   resumeEvents:[{date:NOW-600001,fromGym:venue,toGym:venue,skips:[],skipEvents:[]}],logs:already,
   feedback:{difficulty:'normal',fatigue:'medium',stopReason:'time',interpretation:{pain:false}},
   skipEvents:[]};
 rich.active=null;rich.coachScreen='none';rich.strideGymConfirmed=true;rich.strideGoalsConfirmed=true;
 rich.settings.press={note:'Réglage fictif',values:{seat:3}};
rich.gymSettings={[venue]:{press:{note:'Réglage fictif',values:{0:3}},row:{note:'',values:{}}}};
 rich.program.changes=['Une première séance effectuée.'];
 rich.program.partialSessions=[{start:partial.start,end:partial.end,validated:2,feedback:partial.feedback}];
 rich.history.push(partial);
 const pain=structuredClone(rich);pain.history.at(-1).feedback.interpretation.pain=true;
 const result=await ev(`(async()=>{
  const rich=${JSON.stringify(rich)},blocked=${JSON.stringify(pain)},now=${NOW},venue=${JSON.stringify(venue)};
  const eq=(x,y)=>JSON.stringify(x)===JSON.stringify(y);
  let clock=now;Date.now=()=>clock;
  const messages=[];window.alert=s=>messages.push(s);window.confirm=()=>true;
  window.OneStrideAccount={queue(){}};
  const empty=n=>({name:n,data:{name:n,settings:{},active:null,history:[],programHistory:[],health:[],photos:[]}});
  const reset=()=>{
   document.querySelectorAll('dialog[open]').forEach(x=>x.remove());
   profiles={current:'target',items:{target:empty('Récepteur fictif'),witness:empty('Profil distinct')}};
   gyms[venue]={present:['press','row'],absent:[]};d=profiles.items.target.data;persistProfiles();show('home');
  };
  const upload=async(data)=>{
   routeBackup();const input=document.querySelector('#restorefile');
   const file=new DataTransfer();file.items.add(new File([JSON.stringify({kind:strideStorageKey,data:{...data,photos:[],active:null}})],'prototype-isole.json',{type:'application/json'}));input.files=file.files;
   input.dispatchEvent(new Event('change'));
   for(let i=0;i<60&&input.value;i++)await new Promise(r=>setTimeout(r,20));
   document.getElementById('healthbackup')?.remove();
  };
  const openButton=(i)=>{show('history');sessionDetail(i);return document.querySelector('[onclick="reopenSession('+i+')"]')};
  reset();await upload(blocked);
  const ib=d.history.length-1,refusedHistory=JSON.stringify(d.history),hidden=!openButton(ib);
  reopenSession(ib);
  if(!hidden||d.active||JSON.stringify(d.history)!==refusedHistory||!messages.some(x=>x.includes('douleur')))throw Error('reprise contre-indiquée');
  reset();await upload(rich);
  const current=d.history.length-1,h=structuredClone(d.history.at(-1)),
   before=JSON.stringify(d.history.slice(0,-1)),old=d.program.completed,
   witness=JSON.stringify(profiles.items.witness);
  const pick=openButton(current);
  if(!pick)throw Error('Reprise non visible dans le Journal');
  pick.click();
  const a=d.active;
  if(!a||a.s!==1||a.i!==0||a.pausedMs!==630000||!eq(a.pendingSets,h.pendingSets)||!eq(a.resumeEvents.slice(0,-1),h.resumeEvents)||a.resumeEvents.at(-1)?.date!==now||a.resumeEvents.at(-1)?.fromGym!==venue||
        !eq(a.logs,h.logs)||!eq(a.originalPrescription,h.originalPrescription)||d.history.length!==current)
    throw Error('Reprise différente de l’original '+JSON.stringify({a,want:h.pausedMs,current}));
  show('train');const fresh=[];
  while(d.active.i<d.active.plan.length&&fresh.length<8){
   if(a.rest){clock=Math.max(clock,a.rest+100);document.querySelector('[onclick="strideFinishExerciseRest(d.active)"]')?.click();show('train');}
   const k=a.plan[a.i];
   const button=document.getElementById('strideWorkSetAction');
   if(!button)throw Error('Pas de validation de série pour '+k+' '+page+' '+a.rest+' '+app.textContent.slice(0,600));
   document.getElementById('kg').value=k==='press'?'22':'18';
   document.getElementById('reps').value='10';
   document.getElementById('feel').value='normal';
   fresh.push([k,a.s+1]);button.click();
  }
  clock=Math.max(clock,a.rest+100);document.querySelector('[onclick="strideFinishExerciseRest(d.active)"]')?.click();show('train');
  if(!document.getElementById('feedbackdialog'))finish();
  const confirmButton=document.querySelector('#feedbackdialog [onclick="commitFeedback()"]');
  confirmButton.click();confirmButton.click();
  const last=d.history.at(-1);
  if(d.active||sessionStatus(last)!=='complete'||d.history.length!==current+1||
   JSON.stringify(d.history.slice(0,-1))!==before||JSON.stringify(profiles.items.witness)!==witness||
   d.program.completed!==old+1||last.logs.length!==5||last.pausedMs!==630000)
    throw Error('Journal final différent '+JSON.stringify({history:d.history.length,status:sessionStatus(last),logs:last.logs,prog:d.program.completed}));
  show('history');sessionDetail(d.history.length-1);
  const totals=[...document.querySelectorAll('.journal-target')].map(e=>e.textContent);
  return {fresh,totals,priorHistory:current,sets:last.logs.length,guard:hidden,pausedMs:last.pausedMs,
    workoutCompleted:true,isolatedWitness:true,coachRemoteActivated:typeof StrideBackupPilot!=='undefined'};
 })()`);
 assert.deepEqual(result.fresh,[['press',2],['press',3],['row',2]]);
 assert.equal(result.priorHistory,420);assert.equal(result.sets,5);
 assert(result.totals.includes('3 / 3 séries validées')&&result.totals.includes('2 / 2 séries validées'));
 assert(result.guard&&!result.coachRemoteActivated);assert.deepEqual(failures,[]);
 const beforeReload=await ev(`(()=>{const q=JSON.parse(localStorage.getItem(profileKey));return {
  current:q.current, history:q.items.target.data.history.length, completed:q.items.target.data.program.completed,
  last:q.items.target.data.history.at(-1), active:q.items.target.data.active, witness:q.items.witness
 }})()`);
 assert.equal(beforeReload.history,421);assert.equal(beforeReload.active,null);assert.equal(beforeReload.last.logs.length,5);
 await ask('Page.reload',{ignoreCache:true});
 for(let i=0;i<80;i++){if(await ev("document.readyState==='complete' && typeof strideRouteProgramAt==='function'"))break;await sleep(100)}
 const afterReload=await ev(`(()=>{const q=JSON.parse(localStorage.getItem(profileKey));return {
  current:q.current, history:q.items.target.data.history.length, completed:q.items.target.data.program.completed,
  last:q.items.target.data.history.at(-1), active:q.items.target.data.active, witness:q.items.witness
 }})()`);
 assert.deepEqual(afterReload,beforeReload);assert.deepEqual(failures,[]);
 console.log(JSON.stringify({...result,nativeJSON:true,reloadVerified:true}));
 }finally{child.kill();srv.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
