'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),http=require('node:http'),{spawn}=require('node:child_process');
const root=path.resolve(process.argv[2]),offline=false;
const crypto=require('node:crypto'),net=require('node:net'),html=fs.readFileSync(path.join(root,'index.html'),'utf8');
const sha=crypto.createHash('sha256').update(html).digest('hex');
if(!process.env.EXPERIMENTAL)assert.equal(sha,'64ece3a462dbc27b19d5561b80fe63d16c7920780745e65ff4bd871aeed85023');
const a=fs.readFileSync(path.join(__dirname,'journal-evidence.cjs'),'utf8'),u=fs.readFileSync(path.join(__dirname,'journal-ui.cjs'),'utf8');
const anchor="+'</div>'}function statPage()";
assert.equal(html.split(anchor).length,2);
const content=html.replace(anchor,"+'</div>';strideFixtureVariantMount(el,x,items)}function statPage()");
const helpers='const localEvidence=(()=>{const module={exports:{}};'+a+';return module.exports})();\n'+
 'const localUi=(()=>{const module={exports:{}};'+u+';return module.exports})();\n'+"\nfunction strideFixtureVariantMount(el,h,items){\n const rig=window.strideVariantTest;\n if(!rig||rig.enabled!==true)return;\n const c=()=>({...rig.context,currentOwner:profiles.current,active:!!d.active,\n  ageKnownAdult:Number.isFinite(strideAge())&&strideAge()>=18,\n  safetyClear:['none','cleared'].includes(d.coachScreen)&&!strideRecentDistress()&&readinessState().level!=='stop',\n  programId:d.program?.id,venue:gymName()});\n const input=(workout,row)=>({workout,row,now:Date.now(),context:c(),native:{\n  sessionCheck:sessionStatus(workout),healthCheck:strideComparableProgramSample(workout)?'clear':'unknown',localDay:localDay(workout.end),\n  timed:!!row?.timed||strideTimedSeries(row?.k),perSide:strideDosePerSide(workout.originalPrescription?.[row?.k]),unit:'reps'}});\n localUi.mountJournalExperiment(el,h,items,{readContext:c,input,isCurrent:w=>d.history.includes(w),\n  exerciseName:strideRouteExerciseName,observe:answer=>{rig.answer=answer;}},localEvidence);\n}\n";
const testHtml=content.replace('function sessionDetail(i){',helpers+'\nfunction sessionDetail(i){');
const mime={'.html':'text/html','.js':'application/javascript','.mjs':'application/javascript','.css':'text/css','.json':'application/json','.webmanifest':'application/manifest+json','.svg':'image/svg+xml','.webp':'image/webp','.png':'image/png'};
const srv=http.createServer((q,s)=>{if(offline){q.socket.destroy();return;}s.setHeader('Cache-Control','no-store');let p=path.join(root,new URL(q.url,'http://127.0.0.1').pathname);if(p.endsWith('/'))p+='index.html';if(!p.startsWith(root+'/')||!fs.existsSync(p)||!fs.statSync(p).isFile()){s.writeHead(404).end();return} s.setHeader('content-type',mime[path.extname(p)]||'application/octet-stream');if(p===path.join(root,'index.html'))return s.end(testHtml);fs.createReadStream(p).pipe(s)});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 const testProfile=fs.mkdtempSync(path.resolve('.onestride-variant-preview-'));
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


 const labels=await ev(`(()=>{
  const venue='Salle QA',id='qa-exercise',now=Date.now();
  const logs=[1,2].map(n=>({k:'press',reps:12,kg:35,setNumber:n,status:'complete',feel:'normal',gym:venue}));
  const session={programId:'cycle',sessionNumber:1,start:now-600000,end:now-180000,gym:venue,plan:['press'],originalPlan:['press'],
   originalPrescription:{press:{sets:2,reps:'8–12',rest:90}},logs,feedback:{fatigue:'normal',difficulty:'normal'},closureKind:'finished'};
  const data={name:'Profil fictif',gym:venue,birthDate:'1988-01-01',level:'regular',coachScreen:'none',history:[session],
   active:null,health:[],photos:[],settings:{},program:{id:'cycle',name:'Cycle fictif',frequency:2,completed:1,total:16}};
  const other={name:'Témoin intact',data:{history:[],settings:{press:99}}};
  profiles={current:id,items:{[id]:{name:'Profil fictif',data},other}};
  d=data;persistProfiles();show('history');
  const before=localStorage.getItem(profileKey),history=JSON.stringify(d.history),reports=[];
  const block=()=>document.querySelector('[data-variant-evidence-experiment]');
  sessionDetail(0);if(block())throw Error('Default UI changed');
  window.strideVariantTest={enabled:true,context:{owner:id,goalRevision:'muscle-v1',goalRevisionVerified:false}};
  sessionDetail(0);if(block())throw Error('Unverifiable historical goal offered a control');
  strideVariantTest.context.goalRevisionVerified=true;sessionDetail(0);
  let custom=block();if(!custom||custom.open||document.querySelector('dialog[open]'))throw Error('Expected collapsed non modal section');
  custom.querySelector('summary').click();if(!custom.open)custom.open=true;
  const form=custom.querySelector('form'),submit=()=>form.dispatchEvent(new Event('submit',{bubbles:true,cancelable:true}));
  submit();reports.push(strideVariantTest.answer?.reason);
  form.querySelector('input:not([type=checkbox])').value='Machine Position 3';
  form.querySelector('[type=checkbox]').checked=true;
  form.querySelectorAll('select')[1].value='3';submit();const draft=strideVariantTest.answer;
  if(!draft.ok||draft.draft.setting!=='machine-position-3'||draft.activateVariant||draft.persisted)throw Error('Unexpected outcome '+JSON.stringify(draft));
  profiles.current='other';submit();
  if(!form.textContent.includes('autre profil'))throw Error('Stale dialog not refused');
  profiles.current=id;strideVariantTest.enabled=false;sessionDetail(0);
  if(block()||JSON.stringify(d.history)!==history||localStorage.getItem(profileKey)!==before)throw Error('Journal or storage changed');
  return {defaultUnaffected:true,noGoalProvenanceNoForm:true,collapsed:true,missingDraftReason:reports[0],
   explicitDraft:draft.kind,wrongOwnerRefused:true,journalIdentical:true,storageIdentical:true};
 })()`);
 assert.equal(labels.missingDraftReason,'attestation-incomplete');
 assert.equal(labels.explicitDraft,'self-report-only');
 console.log(JSON.stringify({sha,labels,fictional:true,remote:'blocked',noActivation:true},null,2));
 }finally{if(child.exitCode===null)await new Promise(resolve=>{child.once('exit',resolve);child.kill();});srv.close();fs.rmSync(testProfile,{recursive:true,force:true,maxRetries:4,retryDelay:30})}
})().catch(err=>{console.error(err);process.exitCode=1;});
