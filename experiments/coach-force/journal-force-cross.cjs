'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),http=require('node:http'),{spawn}=require('node:child_process');
const root=path.resolve(process.argv[2]);
const mime={'.html':'text/html','.js':'application/javascript','.mjs':'application/javascript','.css':'text/css','.json':'application/json','.webmanifest':'application/manifest+json','.svg':'image/svg+xml','.webp':'image/webp','.png':'image/png'};
const srv=http.createServer((q,s)=>{let p=path.join(root,new URL(q.url,'http://127.0.0.1').pathname);if(p.endsWith('/'))p+='index.html';if(!p.startsWith(root+'/')||!fs.existsSync(p)||!fs.statSync(p).isFile()){s.writeHead(404).end();return} s.setHeader('content-type',mime[path.extname(p)]||'application/octet-stream');fs.createReadStream(p).pipe(s)});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 await new Promise(r=>srv.listen(0,'127.0.0.1',r));
 const testProfile=fs.mkdtempSync('/tmp/onestride-connected-isolated-');
 const child=spawn(path.resolve('local-browser/chrome-headless-shell-linux64/chrome-headless-shell'),['--no-sandbox','--disable-dev-shm-usage','--remote-debugging-port=9921','--user-data-dir='+testProfile,'about:blank'],{stdio:'ignore'});
 try{
 let tab;
 for(let i=0;i<60;i++){try{tab=(await(await fetch('http://127.0.0.1:9921/json/list')).json()).find(x=>x.type==='page');if(tab)break;}catch{}await sleep(100)}assert(tab);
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
 const core=fs.readFileSync(path.join(__dirname,'phase.cjs'),'utf8'),adapter=fs.readFileSync(path.join(__dirname,'history-adapter.cjs'),'utf8');
 await ev(`globalThis.forcePilot = (()=>{const pure=(()=>{const module={exports:{}};${core};return module.exports})();const module={exports:{}};const require=()=>pure;${adapter};return module.exports})()`);
 const observations=await ev(`(async()=>{
  const now=Date.now(),gym='Salle expérimentale',all=Object.keys(E).filter(k=>!k.startsWith('strideVid_'));
  let p={id:'test-force',name:'Force',focus:'strength',secondary:['muscle'],frequency:4,weeks:8,total:32,completed:16,started:now-29*86400000,sessions:[],changes:[]};
  d={name:'Profil fictif',history:[],programHistory:[],health:[],photos:[],settings:{},active:null,focus:p.focus,secondary:p.secondary,level:'advanced',preferredFrequency:4,birthDate:'1988-01-01',gym,coachScreen:'none',lastDuration:90,readiness:[],strideGymConfirmed:true,strideGoalsConfirmed:true,program:p};
  gyms[gym]={present:all,absent:[]};profiles.items={fixture:{name:d.name,data:d}};profiles.current='fixture';
  const base=p.completed,weeks=weekKinds(p),safety=[];
  function prescribe(index,at=now,options={}){p.completed=index;return coachPrescription(90,p,at,options);}
  const ai=base+weeks.indexOf('upperA'),bi=base+weeks.indexOf('upperB'),a=prescribe(ai),b=prescribe(bi);
  if(!a.valid||!b.valid)throw Error('rehearsal has no upper days');
  const same=a.plan.find(k=>['press','row','lat'].includes(k)&&b.plan.includes(k)&&a.details[k].sets===3&&b.details[k].sets===3&&a.details[k].reps==='6–8'&&b.details[k].reps==='6–8');
  if(!same)return {weeks,a:a.plan.map(k=>[k,a.details[k].sets,a.details[k].reps]),b:b.plan.map(k=>[k,b.details[k].sets,b.details[k].reps])};
  function h(end,n,k,dose,partial=false){
   const reps=Number(String(dose.reps).split('–').at(-1));
   return {programId:p.id,sessionNumber:n,sessionKind:weeks[(n-1)%4],gym,start:end-5400000,end,partial,originalPlan:[k],originalPrescription:{[k]:dose},logs:[1,2,3].map(setNumber=>({k,setNumber,gym,reps,kg:35,date:end,setSeconds:30,feel:'normal',status:'complete'})),feedback:{difficulty:'normal',fatigue:'normal'}};
  }
  d.history=[h(now-10*86400000,13,same,a.details[same]),h(now-7*86400000,15,same,b.details[same])];
  globalThis.__strideForcePilot=true;
  const entry=prescribe(ai);
  if(entry.details[same].strideForceRole!=='force')return {weeks,k:same,entry:entry.details[same],phaseEntry:entry.details,a:a.details[same],b:b.details[same]};
  d.history.push(h(now-3*86400000,ai+1,same,entry.details[same]));
  const bridge=prescribe(bi);
  function checked(name,set,reset,opts){set();try{safety.push([name,!!prescribe(bi,now,opts).details[same]?.strideForceRole])}finally{reset()}}
  checked('historique interrompu',()=>d.history.at(-1).partial=true,()=>d.history.at(-1).partial=false);
  checked('restriction',()=>d.movementRestrictions=['fixture'],()=>d.movementRestrictions=[]);
  checked('séance ouverte',()=>d.active={programId:p.id},()=>d.active=null);
  checked('aperçu de semaine future',()=>{},()=>{},{futurePreview:true});
  checked('poste non confirmé',()=>gyms[gym].present=all.filter(k=>k!==same),()=>gyms[gym].present=all);
  const makeActive=prescription=>({programId:p.id,prescription,gym,s:0,logs:[]});
  const firstTechniqueLoad=stridePrefillWorkSet(makeActive(bridge.details),same);
  const advice=strideProgressionDecision(same,bridge.details[same],now,gym,p);
  d.history.push(h(now-86400000,bi+1,same,bridge.details[same]));
  const knownTechniqueLoad=stridePrefillWorkSet(makeActive(bridge.details),same)?.kg;
  d.history.pop();
  p.completed=bi;
  const snapshot=JSON.stringify(d.history),preview=strideRouteProgramAt(d.program,bi,90);
  window.OneStrideAccount={queue(){}};window.confirm=()=>true;window.alert=()=>{};
  show('home');document.querySelector('#duration').value='90';await start();
  const active=d.active,freeze=JSON.stringify(active);
  const agrees=JSON.stringify(preview.details)===JSON.stringify(active?.prescription)&&JSON.stringify(preview.plan)===JSON.stringify(active?.plan);
  show('home');await start();
  const resume=freeze===JSON.stringify(d.active)&&snapshot===JSON.stringify(d.history);
  const replacement=equivalents(same,active.plan).map(key=>({key,dose:strideReplacementDose(same,key,active.prescription[same],1)})).find(x=>x.dose);
  if(!replacement||replacement.dose.strideForceRole||replacement.dose.sets!==2||!replacement.dose.replacementBaseline)throw Error('Transfert non sûr du repère : '+JSON.stringify(replacement));
  const hBefore=JSON.stringify(d.history),pBefore=p.completed;
  // Select only the tested movement for this fixture, then use the real series UI.
  active.i=active.plan.indexOf(same);active.s=0;show('train');
  document.querySelector('#kg').value='35';
  document.querySelector('#reps').value='9';
  document.querySelector('#feel').value='normal';
  document.querySelector('#strideWorkSetAction').click();
  const firstFromUI=active.logs.some(x=>x.k===same&&x.setNumber===1&&x.kg===35&&x.reps===9&&x.gym===gym);
  active.partial=true;active.stoppedAt=Date.now();
  finish();commitFeedback();
  const record=d.history.at(-1),i=d.history.length-1,old=JSON.stringify(record),row=journalExercises(record).find(x=>x.k===same);
  const closed=firstFromUI&&d.active===null&&p.completed===pBefore&&JSON.stringify(d.history.slice(0,-1))===hBefore&&
   record.originalPrescription[same]?.strideForceRole==='technique'&&record.logs.some(x=>x.k===same&&x.kg===35&&x.reps===9);
  sessionDetail(i);
  const journalVisible=Boolean(row&&document.getElementById('sessionpage').textContent.includes('35'));
  const offered=strideCanResume(record);
  const cross=${String(process.argv[3]==='cross')};
  const venue2=cross?'Autre salle fictive':gym;
  gyms[venue2]={present:all,absent:[]};d.gym=venue2;
  reopenSession(i);
  const resumedPartial=offered&&d.active?.originalPrescription[same]?.strideForceRole==='technique'&&
   JSON.stringify(d.history)===hBefore&&d.active.logs.some(x=>x.k===same&&x.kg===35&&x.reps===9)&&
   d.active.resumeEvents?.at(-1)?.fromGym===gym;
  const resumed=d.active;
  const roomCheck=!cross||resumed.gym===venue2&&resumed.prescription[same].sets===3&&
   resumed.prescription[same].reps==='6–8'&&!resumed.prescription[same].strideForceRole&&resumed.prescription[same].strideForceReset===true&&
   stridePrefillWorkSet({...resumed,s:1},same)===null&&resumed.originalPrescription[same].reps==='8–10'&&
   resumed.resumeEvents.at(-1).toGym===venue2;

  for(const k of resumed.plan){
   const dose=resumed.prescription[k];if(isTimed(k))continue;
   const reps=Number((String(dose.reps).match(/[0-9]+/g)||['8']).at(-1));
   for(let n=1;n<=dose.sets;n++)if(!resumed.logs.some(x=>x.k===k&&x.setNumber===n))
    resumed.logs.push({k,gym:venue2,kg:35,reps,feel:'normal',setNumber:n,date:Date.now(),status:'complete'});
  }
  resumed.i=resumed.plan.length;
  finish();commitFeedback();
  const full=d.history.at(-1),finished=d.active===null&&p.completed===pBefore+1&&sessionStatus(full)==='complete'&&
   full.originalPrescription[same]?.strideForceRole==='technique'&&full.logs.filter(x=>x.k===same).length===3&&
   JSON.stringify(d.history.slice(0,-1))===hBefore;
  return {cross,roomCheck,closed,journalVisible,offered,resumedPartial,finished,replacement,weeks,same,entry:entry.details[same],bridge:bridge.details[same],safety,firstTechniqueLoad,knownTechniqueLoad,advice,
   agrees,resume,previewRole:preview.details[same]?.strideForceRole,activeRole:active.prescription[same]?.strideForceRole};
 })()`);
 assert.deepEqual(failures,[]);
 assert.equal(observations.entry?.strideForceRole,'force');
 assert.equal(observations.bridge?.strideForceRole,'technique');
 assert.equal(observations.firstTechniqueLoad,null);
 assert.equal(observations.knownTechniqueLoad,35);
 assert.equal(observations.advice?.state,'reference');
 assert(observations.safety.every(([,active])=>!active));
 assert(observations.agrees&&observations.resume,JSON.stringify(observations));
 assert.equal(observations.activeRole,'technique');
 assert(observations.closed&&observations.journalVisible&&observations.resumedPartial&&observations.finished&&observations.roomCheck,JSON.stringify(observations));
 console.log(JSON.stringify(observations));
 }finally{child.kill();srv.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
