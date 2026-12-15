'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),http=require('node:http'),{spawn}=require('node:child_process');
const root=path.resolve(process.argv[2]);let offline=false;
const mime={'.html':'text/html','.js':'application/javascript','.mjs':'application/javascript','.css':'text/css','.json':'application/json','.webmanifest':'application/manifest+json','.svg':'image/svg+xml','.webp':'image/webp','.png':'image/png'};
const srv=http.createServer((q,s)=>{if(offline){q.socket.destroy();return;}s.setHeader('Cache-Control','no-store');let p=path.join(root,new URL(q.url,'http://127.0.0.1').pathname);if(p.endsWith('/'))p+='index.html';if(!p.startsWith(root+'/')||!fs.existsSync(p)||!fs.statSync(p).isFile()){s.writeHead(404).end();return} s.setHeader('content-type',mime[path.extname(p)]||'application/octet-stream');fs.createReadStream(p).pipe(s)});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function seed(skipWarmup=true,routeMode="off",levelTest=null){
 const now=Date.now(),gym='Salle fictive',settings={};
 gyms[gym]={present:['bike','walkmill','pal','dead','leg','ham','hip','dbshoulder','dblateral','hammercurl','triext','dbpress','dbrow'],absent:['press','row','lowrow','cablepress']};
 d={name:'Profil fictif',history:[],programHistory:[],health:[],photos:[],settings,gymSettings:{[gym]:{dbpress:{note:'',values:{}}}},active:null,focus:'muscle',secondary:[],level:'advanced',preferredFrequency:2,birthDate:'1988-01-01',gym,coachScreen:'none',lastDuration:60,readiness:[],strideGymConfirmed:true,strideGoalsConfirmed:true};
 profiles={current:'pair-fixture',items:{'pair-fixture':{id:'pair-fixture',name:d.name,data:d},witness:{name:'Témoin fictif',data:{history:[]}}}};
 const p=strideProgramDraft(8,2,null,now-21*86400000,'native-cycle');p.completed=4;d.program=p;
 if(routeMode!=='off')p.pairPreviewPilot=true;
 const before=coachPrescription(60,p,now);
 const reps=k=>Number(before.details[k].reps.match(/[0-9]+/g).at(-1));
 for(const ago of [12,8]){
  const end=now-ago*86400000;
  d.history.push({programId:p.id,gym,start:end-3600000,end,originalPrescription:structuredClone(before.details),
   feedback:{fatigue:'normal',difficulty:'normal'},logs:['dbpress','dbrow'].flatMap(k=>Array.from({length:before.details[k].sets},(_,i)=>({k,gym,kg:k==='dbpress'?20:16,reps:reps(k),setNumber:i+1,status:'complete',feel:'normal',date:end})))});
 }
 if(levelTest)d.level=levelTest;
 show('home');document.querySelector('#duration').value='60';
 let preview=false,previewReadOnly=false,requestState=null;
 if(['positive','stale','expired','future','not-requested','withdrawn','equipment-at-request'].includes(routeMode)){
  // Read the native Parcours preview, then start with the actual Home button.
  const nav=document.querySelector('nav button[data-route="journey"]');
  if(!nav)throw Error('onglet Parcours absent');
  nav.click();
  const snapshots=()=>[JSON.stringify(d),localStorage.getItem(profileKey)];
  const snapshot=snapshots();
  const action=routeMode==='future'?'strideUpcomingSession('+(p.completed+1)+')':'strideUpcomingSession()';
  const btn=[...document.querySelectorAll('button')].find(x=>x.getAttribute('onclick')===action);
  if(!btn)throw Error('aperçu de Parcours absent : '+action);
  btn.click();
  const dialog=document.getElementById('strideUpcomingSession');
  if(!dialog?.open)throw Error('aperçu natif absent');
  preview=!!dialog.querySelector('[data-stride-pair-preview]');
  const request=dialog.querySelector('[data-stride-pair-request]');
  if(request&&routeMode!=='not-requested'){
   if(routeMode==='equipment-at-request'){
    const original=structuredClone(gyms[gym]);
    gyms[gym].present=original.present.filter(k=>k!=='dbrow');gyms[gym].absent=[...original.absent,'dbrow'];
    request.click();gyms[gym]=original;
    if(!dialog.querySelector('[role=status]')?.textContent?.includes('plus disponible'))throw Error('Missing clear fallback when the station changes');
   }else{
    request.click();
    if(routeMode==='withdrawn')request.click();
   }
  }
  if(request)requestState=request.getAttribute('aria-pressed')==='true';
  previewReadOnly=snapshots().every((x,n)=>x===snapshot[n])&&!d.active;
  dialog.querySelector('button[aria-label="Retour au parcours"]').click();
  document.querySelector('nav button[data-route="home"]').click();
  document.querySelector('#duration').value='60';
  if(routeMode==='stale')document.querySelector('#duration').value='45';
  if(routeMode==='expired')sessionStorage.setItem('pair-test-clock',String(Number(sessionStorage.getItem('pair-test-clock')||0)+31*60000));
 }
 const startButton=[...document.querySelectorAll('button')].find(x=>x.getAttribute('onclick')==='start()');
 if(!startButton)throw Error('bouton de démarrage absent');
 startButton.click();
 for(let j=0;j<90&&!d.active;j++)await new Promise(r=>setTimeout(r,25));

 const a=d.active,i=a.plan.indexOf('dbpress');if(!levelTest&&(i<0||a.plan[i+1]!=='dbrow'))throw Error('bloc absent du plan généré');
 // Simulate arriving at the first movement of the pair after warm-up.
 if(skipWarmup){a.i=i>=0?i:a.plan.findIndex(k=>Number(a.prescription[k]?.reps?.match?.(/\d+/)?.[0])>0);a.s=0;a.rest=0;persistProfiles();show('train');}
 return {i,plan:a.plan,dose:a.prescription,history:d.history,progress:p.completed,preview,previewReadOnly,requestState};
}
async function lowerLayout(pilot,i,focus,secondary,minutes){
 const now=Date.now(),gym='Salle synthétique basse';
 document.querySelectorAll('dialog[open]').forEach(x=>x.remove());
 gyms[gym]={present:['bike','walkmill','hip','ham','leg','legext','calf','dead','stepup','abduct','press','row','lat','shoulder','dbpress','dbrow'],absent:[]};
 const p={id:'fixture-lower-'+i,focus,secondary,frequency:4,weeks:8,completed:i,total:32,started:now-7*86400000,sessions:[],changes:[]};
 if(pilot)p.pairPreviewPilot=true;
 d={name:'Profil fictif bas',history:[],programHistory:[],health:[],photos:[],settings:{},active:null,focus,secondary,level:'advanced',preferredFrequency:4,birthDate:'1988-01-01',gym,coachScreen:'none',lastDuration:minutes,readiness:[],strideGymConfirmed:true,strideGoalsConfirmed:true,program:p};
 profiles={current:'pair-fixture',items:{'pair-fixture':{id:'pair-fixture',name:d.name,data:d}}};
 show('home'); document.querySelector('#duration').value=String(minutes);
 const before=JSON.stringify(d),preview=strideRouteProgramAt(p,i,minutes);
 strideUpcomingSession(i);
 const dialog=document.querySelector('#strideUpcomingSession');
 const noPairOption=dialog?.open===true&&!dialog.querySelector('[data-stride-pair-request]');
 const readOnly=JSON.stringify(d)===before;
 if(!dialog?.open)throw Error('Missing native preview in lower split');
 dialog.querySelector('button[aria-label="Retour au parcours"]').click();
 document.querySelector('nav button[data-route="home"]').click(); document.querySelector('#duration').value=String(minutes);
 const startButton=[...document.querySelectorAll('button')].find(x=>x.getAttribute('onclick')==='start()');
 startButton.click();
 for(let j=0;j<90&&!d.active;j++)await new Promise(r=>setTimeout(r,25));
 const a=d.active;
 return {kind:preview.kind,valid:preview.valid,plan:preview.plan,details:preview.details,activePlan:a?.plan,
  original:a?.originalPrescription,noPairOption,readOnly,classic:!!a&&!a.coachPair&&!document.querySelector('[data-stride-pair-offer]'),
  untouched:d.history.length===0&&d.program.completed===i};
}
(async()=>{
 await new Promise(r=>srv.listen(0,'127.0.0.1',r));
 const port=19985,dir=fs.mkdtempSync('/tmp/onestride-pair-native-');
 const child=spawn(path.resolve('local-browser/chrome-headless-shell-linux64/chrome-headless-shell'),[
  '--no-sandbox','--disable-dev-shm-usage','--remote-debugging-port='+port,'--user-data-dir='+dir,
  '--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1, EXCLUDE localhost','about:blank'],{stdio:'ignore'});
 try{
 let tab;
 for(let i=0;i<80;i++){try{tab=(await(await fetch('http://127.0.0.1:'+port+'/json/list')).json()).find(x=>x.type==='page');if(tab)break;}catch{}await sleep(100)}assert(tab);
 const ws=new WebSocket(tab.webSocketDebuggerUrl);require('node:events').setMaxListeners(0,ws);await new Promise(r=>ws.onopen=r);
 let idx=0;const ask=(method,params={})=>new Promise((resolve,reject)=>{const id=++idx,f=e=>{const m=JSON.parse(e.data);if(m.id!==id)return;ws.removeEventListener('message',f);m.error?reject(m.error):resolve(m.result)};ws.addEventListener('message',f);ws.send(JSON.stringify({id,method,params}));});
 const ev=async expression=>{const v=await ask('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(v.exceptionDetails)throw Error(JSON.stringify(v.exceptionDetails));return v.result.value;};
 const errors=[];ws.onmessage=(e)=>{const n=JSON.parse(e.data);if(n.method==='Runtime.exceptionThrown')errors.push(n.params.exceptionDetails.exception?.description||n.params.exceptionDetails.text);};
 await ask('Page.enable');await ask('Runtime.enable');
 await ask('Fetch.enable',{patterns:[{urlPattern:'*',requestStage:'Request'}]});
 ws.addEventListener('message',async evt=>{
  const m=JSON.parse(evt.data);if(m.method!=='Fetch.requestPaused')return;
  const {requestId,request}=m.params,allow=new URL(request.url).hostname==='127.0.0.1';
  await ask(allow?'Fetch.continueRequest':'Fetch.failRequest',allow?{requestId}:{requestId,errorReason:'BlockedByClient'}).catch(()=>{});
 });
 await ask('Page.addScriptToEvaluateOnNewDocument',{source:"{const real=Date.now.bind(Date);Date.now=()=>real()+Number(sessionStorage.getItem('pair-test-clock')||0);}"});
 await ask('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});
 const uri='http://127.0.0.1:'+srv.address().port+'/';
 const wait=async q=>{for(let i=0;i<130;i++){if(await ev(q))return;await sleep(100);}throw Error('Délai : '+q);};
 const nav=async()=>{await ask('Page.navigate',{url:uri});await wait("document.readyState==='complete' && typeof pairNativeFixture==='object'")};
 const clk=async ms=>ev('sessionStorage.setItem("pair-test-clock",String(Number(sessionStorage.getItem("pair-test-clock")||0)+'+ms+'))');
 const press=x=>ev('document.querySelector('+JSON.stringify(x)+').click()');
 const head=x=>wait("document.querySelector('[data-pair-heading]')?.textContent.includes("+JSON.stringify(x)+")");
 const noteWidths=[[390,844],[844,390],[320,568],[667,375],[375,667]],workViewports=[];
 const checkWorkLayout=async move=>{
  for(const [width,height] of noteWidths){
   await ask('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:true});
   const fit=await ev(`(()=>{window.scrollTo(0,0);const v=document.querySelector('[data-pair-view]'),
    primary=v.querySelector('[data-pair-action=validate]'),last=v.querySelector('[data-pair-actions]'),
    controls=[primary,...last.querySelectorAll('button')],proof=controls.map(el=>{
     const r=el.getBoundingClientRect(),at=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);
     return {id:el.dataset.pairAction,bottom:Math.ceil(r.bottom),fits:r.top>=0&&r.left>=0&&r.right<=innerWidth+.5&&r.bottom<=innerHeight+.5,
      hit:at===el||el.contains(at),height:Math.round(r.height)}});
    const visual=v.querySelector('[data-pair-exact-visual]');
    return {width:innerWidth,height:innerHeight,horizontal:document.documentElement.scrollWidth<=innerWidth+1,
     valid:proof.length===6&&proof.every(p=>p.fits&&p.hit&&p.height>=44),
     lastBottom:Math.ceil(last.getBoundingClientRect().bottom),primaryBottom:Math.ceil(primary.getBoundingClientRect().bottom),
     art:!!visual?.querySelector('[data-avatar-key]')&&!!visual?.querySelector('[data-stride-zone-inline]'),
     dose:v.querySelector('[data-pair-reps-target]').textContent,fail:proof.filter(p=>!p.fits||!p.hit||p.height<44)};})()`);
   assert(fit.horizontal&&fit.valid&&fit.art&&!/par côté.*par côté/i.test(fit.dose),JSON.stringify({move,...fit}));
   workViewports.push({move,...fit});
  }
  await ask('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});
 };
 const record=()=>ev("JSON.stringify(d.active.logs)");
 const log=async(n,kg)=>ev("(()=>{const form=document.querySelector('[data-pair-view] form');form.elements.reps.value="+n+";form.elements.kg.value="+kg+";form.requestSubmit();form.requestSubmit();})()");
 await nav();
 await wait("navigator.serviceWorker && !!navigator.serviceWorker.controller");
 await wait("caches.match('./stride-pair-native-fixture.js?v=1').then(Boolean)");
 async function sameTabIntentScope(){
  // Choose the pair, launch, then end at warm-up with no set/seconds
  // validated. Restart the exact same program step without opening Parcours.
  const seeded=await ev('('+seed.toString()+')(false,"positive")');
  assert(seeded.preview&&seeded.requestState);
  const first=await ev("structuredClone(d.active)");
  assert.equal(first.i,0);
  assert.equal(first.logs.length,0);
  await ev("window.confirm=()=>true");
  await press('button[aria-label="Options de la séance"]');
  await press('#optionsdialog button[onclick*="stopSession()"]');
  await wait("!!document.querySelector('#feedbackdialog[open]')");
  await press('#feedbackdialog button[onclick="commitFeedback()"]');
  assert(await ev("!d.active"));
  assert.equal(await ev('d.program.completed'),seeded.progress);
  assert(await ev("d.history.at(-1)?.partial===true&&d.history.at(-1).logs.length===0"));
  await clk(1250);
  await ev("show('home');document.querySelector('#duration').value='60'");
  await press('button[onclick="start()"]');
  await wait("!!d.active&&!!document.querySelector('#strideCardioAction')");
  const retry=await ev("structuredClone(d.active)");
  assert.notEqual(retry.start,first.start);
  assert.equal(retry.sessionNumber,first.sessionNumber);
  assert.equal(retry.programId,first.programId);
  assert.deepEqual(retry.plan,first.plan);
  assert.deepEqual(retry.prescription,first.prescription);
  await press('#strideCardioAction');
  const due=await ev('d.active.cardioTimer.end-Date.now()');await clk(due+100);
  await wait("!!document.querySelector('#strideCardioAction:not(:disabled)')");
  await press('#strideCardioAction');
  if(await ev("!!document.querySelector('button[onclick=\"strideFinishExerciseRest(d.active)\"]')")){
   const rest=await ev('Math.max(0,d.active.rest-Date.now())');await clk(rest+200);
   await press('button[onclick="strideFinishExerciseRest(d.active)"]');
  }
  await wait("!!document.querySelector('#strideWorkSetAction,[data-stride-pair-offer]')");
  const actual=await ev("({classic:!!document.querySelector('#strideWorkSetAction'),offer:!!document.querySelector('[data-stride-pair-offer]'),pair:!!d.active.coachPair,key:d.active.plan[d.active.i]})");
  assert.deepEqual(actual,{classic:true,offer:false,pair:false,key:'dbpress'},'an aborted workout must consume its pending optional intent');

  // Positive control: a new explicit preview and confirmation still work,
  // and leaving the training view never changes the confirmed active ID.
  await clk(1000);
  const allowed=await ev('('+seed.toString()+')(true,"positive")');
  assert(allowed.preview&&allowed.requestState);
  await wait("!!document.querySelector('[data-stride-pair-offer]')");
  await press('[data-stride-pair-offer]');await head('Développé');
  const confirmed=await ev('({start:d.active.start,id:d.active.coachPair.workoutId,sessionNumber:d.active.sessionNumber})');
  await ev("show('home');show('train')");await head('Développé');
  assert.deepEqual(await ev('({start:d.active.start,id:d.active.coachPair.workoutId,sessionNumber:d.active.sessionNumber})'),confirmed);
  return {sameTab:true,stockStopAndClose:true,sameSessionNumber:true,samePlanAndPrescription:true,newStart:true,classicWithoutNewConsent:true,confirmedSessionIdPreserved:true};
 }
 async function guardedPauseAfterFirstMovement(){
  await ev('('+seed.toString()+')(true,"positive")');
  await wait("!!document.querySelector('[data-stride-pair-offer]')");
  await press('[data-stride-pair-offer]');await head('Développé');
  await log(10,22);await head('Transition');
  const first=await ev('structuredClone(d.active.logs)');
  assert.deepEqual(first.map(x=>[x.k,x.setNumber]),[['dbpress',1]]);
  await ev("d.movementRestrictions=['hinge'];persistProfiles()");
  await press('[data-pair-action=pause]');
  await wait("document.querySelector('[data-pair-heading]')?.textContent.includes('Bloc en pause')||!!document.querySelector('[data-pair-message]')?.textContent");
  assert(await ev("document.querySelector('[data-pair-heading]')?.textContent.includes('Bloc en pause')"),'a restriction on future work must still let the user freeze the pair');
  const hold=await ev('structuredClone(d.active.coachPair.state)');
  assert(hold.leftMs>0);await clk(46000);
  assert.deepEqual(await ev('d.active.coachPair.state'),hold);
  await press('[data-pair-action=resume]');
  await wait("document.querySelector('[data-pair-message]')?.textContent.includes('compatible')");
  assert.deepEqual(await ev('d.active.coachPair.state'),hold);
  assert.deepEqual(await ev('d.active.logs'),first);
  await ev('d.movementRestrictions=[];persistProfiles()');
  await press('[data-pair-action=resume]');await head('Transition');
  await clk(hold.leftMs+300);await head('Tirage');
  assert.deepEqual(await ev('d.active.logs'),first);
  await log(9,18);await head('Récupération');
  const after=await ev('d.active.logs');
  assert.deepEqual(after.slice(0,1),first);
  assert.deepEqual(after.map(x=>[x.k,x.setNumber]),[['dbpress',1],['dbrow',1]]);
  return {pausedWithRestriction:true,noAdvanceAfterOldDeadline:true,resumeBlockedUntilClear:true,journalPreserved:true,nextSetOnce:true};
 }
 async function accessProbe(){
  const viewports=[[320,568],[390,844],[667,375]], expanded=[];
  // Visibility when enlarged text needs vertical scrolling is different
  // from mere programmatic scrollIntoView into an overflow:hidden pane.
  const snapshot=(phase,width,height)=>ev(`((phase,width,height)=>{
   const root=document.querySelector('[data-pair-view]'),app=document.querySelector('#app');
   const visible=n=>!n.hidden&&getComputedStyle(n).display!=='none'&&n.getClientRects().length;
   const selectors=['[data-pair-heading]','[data-pair-round]','[data-pair-reps-target]','[data-pair-seconds]','[data-pair-next]','button[data-pair-action]'];
   const nodes=selectors.flatMap(q=>[...root.querySelectorAll(q)].filter(visible));
   const controls=nodes.map(n=>{
    n.scrollIntoView({block:'nearest',inline:'nearest'});
    const r=n.getBoundingClientRect(),ar=app.getBoundingClientRect(),left=Math.max(0,ar.left),right=Math.min(innerWidth,ar.right);
    const top=Math.max(0,ar.top),bottom=Math.min(innerHeight,ar.bottom);
    const at=document.elementFromPoint((r.left+r.right)/2,(r.top+r.bottom)/2);
    return {id:n.dataset.pairAction||Array.from(n.attributes).find(a=>a.name.startsWith('data-pair-'))?.name,
     reachable:r.width>0&&r.left>=left-1&&r.right<=right+1&&r.top>=top-1&&r.bottom<=bottom+1&&(n.tagName!=='BUTTON'||n===at||n.contains(at)),
     textFit:n.scrollWidth<=n.clientWidth+1&&n.scrollHeight<=n.clientHeight+1,
     text:n.textContent.trim(), dimensions:[n.clientWidth,n.scrollWidth,n.clientHeight,n.scrollHeight]};
   });
   const scroll=app.scrollHeight>app.clientHeight+1;
   return {phase,width,height,scroll,overflow:getComputedStyle(app).overflowY,
    horizontal:app.scrollWidth<=app.clientWidth+1,visibleNames:controls.map(x=>x.id),
    failures:controls.filter(x=>!x.reachable||!x.textFit)};
  })(${JSON.stringify(phase)},${width},${height})`);
  async function check(phase,expected){
   for(const [width,height] of viewports){
    await ask('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:true});
    const result=await snapshot(phase,width,height);
    for(const id of expected)assert(result.visibleNames.includes(id),JSON.stringify({result,missing:id}));
    assert(result.horizontal&&(!result.scroll||['auto','scroll'].includes(result.overflow))&&result.failures.length===0,
     'enlarged paired pane must leave every control reachable: '+JSON.stringify(result));
    if(result.scroll){
     const location=await ev(`(()=>{const a=document.querySelector('#app');a.scrollTop=0;const r=a.getBoundingClientRect();return {x:(r.left+r.right)/2,y:(r.top+r.bottom)/2};})()`);
     await ask('Input.dispatchMouseEvent',{type:'mouseWheel',...location,deltaX:0,deltaY:160});
     await wait("document.querySelector('#app').scrollTop>0");
    }
    expanded.push({...result,wheelConfirmed:result.scroll});
   }
   await ask('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});
  }
  await ev('('+seed.toString()+')(true,"not-requested")');
  for(const [width,height] of viewports){
   await ask('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:true});
   const classicBefore=await ev(`(()=>{const q=['#strideWorkSetAction','#kg','#reps','button[aria-label="Options de la séance"]'];
   const collect=()=>q.map(x=>{const el=document.querySelector(x);return el?[el.tagName,el.id,el.getAttribute('onclick'),el.textContent.trim(),el.getAttribute('aria-label')]:null;});
   const before=collect();pairNativeFixture.renderClassicControl();const control=collect();
   return {matches:JSON.stringify(before)===JSON.stringify(control),all:before.every(Boolean),noPair:!document.querySelector('[data-stride-pair-offer],[data-pair-view]')};})()`);
   assert.deepEqual(classicBefore,{matches:true,all:true,noPair:true});
  }
  await ask('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});
  await ev('('+seed.toString()+')(true,"positive")');
  await press('[data-stride-pair-offer]');await head('Développé');
  assert.equal(await ev("getComputedStyle(document.documentElement).fontSize"),'16px');
  await ev("document.documentElement.style.fontSize='32px'");
  assert.equal(await ev("getComputedStyle(document.documentElement).fontSize"),'32px');
  await check('A',['data-pair-heading','data-pair-round','data-pair-reps-target','validate','pause','leave','pain','symptom']);
  await log(10,22);await head('Transition');
  await check('transition',['data-pair-heading','data-pair-round','data-pair-next','data-pair-seconds','pause','leave','pain','symptom']);
  await press('[data-pair-action=pause]');await head('Bloc en pause');
  await check('paused',['data-pair-heading','data-pair-round','data-pair-seconds','resume','leave','pain','symptom']);
  await press('[data-pair-action=resume]');await head('Transition');
  const remaining=await ev('d.active.coachPair.state.dueAt-Date.now()');await clk(remaining+150);
  await head('Tirage');
  await check('B',['data-pair-heading','data-pair-round','data-pair-reps-target','validate','equipment','pause','leave','pain','symptom']);
  await ev("document.documentElement.style.removeProperty('font-size')");
  return {classicBeforeOptInMatchesStock:true,expanded,verifiedRootFontPx:32};
 }
 const enlargedAccessibility=await accessProbe();
 if(process.argv.includes('--accessibility-probe')){console.log(JSON.stringify({enlargedAccessibility}));ws.close();return;}
 const guardedTimerPause=await guardedPauseAfterFirstMovement();
 if(process.argv.includes('--pause-probe')){console.log(JSON.stringify({guardedTimerPause}));ws.close();return;}
 const sameTabAbortRelaunch=await sameTabIntentScope();
 if(process.argv.includes('--scope-probe')){console.log(JSON.stringify({sameTabAbortRelaunch}));ws.close();return;}
 let baseline=await ev('('+seed.toString()+')()');
 await wait("!!document.querySelector('[data-stride-pair-offer]')");
 const oldProtected=await ev("(()=>{d.active.coachRevision='0.3.112';persistProfiles();const before=localStorage.getItem(profileKey);show('train');const same=localStorage.getItem(profileKey)===before&&!document.querySelector('[data-stride-pair-offer]')&&!!document.getElementById('strideWorkSetAction');d.active.coachRevision='0.3.126';persistProfiles();show('train');return same;})()");
 const r218Protected=await ev("(()=>{d.active.coachRevision='0.3.114';persistProfiles();const before=localStorage.getItem(profileKey);show('train');const same=localStorage.getItem(profileKey)===before&&!document.querySelector('[data-stride-pair-offer]')&&!!document.getElementById('strideWorkSetAction');d.active.coachRevision='0.3.126';persistProfiles();show('train');return same;})()");
 assert(r218Protected);
 assert.equal(oldProtected,true);
 const admissionViewports=[];
 for(const [width,height] of [[390,844],[844,390],[320,568],[667,375],[375,667]]){
  await ask('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:true});
  await sleep(110);
  const x=await ev(`(()=>{const inView=q=>{const target=document.querySelector(q);if(!target)return false;const r=target.getBoundingClientRect();return r.top>=0&&r.left>=0&&r.bottom<=innerHeight+1&&r.right<=innerWidth+1;};
   return {accept:inView('[data-stride-pair-offer]'),decline:inView('[data-stride-pair-decline]'),ordinary:inView('#strideWorkSetAction')};})()`);
  assert(x.accept&&x.decline&&!x.ordinary,JSON.stringify({width,height,...x}));admissionViewports.push({width,height,...x});
 }
 await ask('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});
 const stock=await ev('JSON.stringify(pairNativeFixture.get())');
 assert(await ev("!!document.querySelector('[data-stride-pair-decline]')&&!d.active.coachPair"));
 // First make storage unavailable: refusal must still go to the
 // classic interface without rewriting any records.
 await ev('window.pairFailWrite=true');
 await press('[data-stride-pair-decline]');
 await wait("!!document.getElementById('strideWorkSetAction')&&!document.querySelector('[data-stride-pair-offer]')");
 assert.equal(await ev('JSON.stringify(pairNativeFixture.get())'),stock);
 await ev('window.pairFailWrite=false');
 await clk(1200);
 baseline=await ev('('+seed.toString()+')()');
 await wait("!!document.querySelector('[data-stride-pair-decline]')");
 const beforeDecline=JSON.parse(await ev('JSON.stringify(pairNativeFixture.get())'));
 const persistedBefore=await ev('pairNativeFixture.backupWitness().length');
 await ev("(()=>{const button=document.querySelector('[data-stride-pair-decline]');button.click();button.click()})()");
 await wait("!!document.getElementById('strideWorkSetAction')&&!document.querySelector('[data-stride-pair-offer]')");
 const afterDecline=JSON.parse(await ev('JSON.stringify(pairNativeFixture.get())'));
 assert.deepEqual(afterDecline,{...beforeDecline,active:{...beforeDecline.active,pairOfferDeclined:true}});
 assert.equal(await ev('pairNativeFixture.backupWitness().length'),persistedBefore+1);
 // Replay the declined choice offline after a real browser reload.
 offline=true;
 await ask('Page.reload');
 await wait("document.readyState==='complete'&&typeof pairNativeFixture==='object'&&d.active?.pairOfferDeclined===true");
 await ev("show('train')");
 await wait("!!document.getElementById('strideWorkSetAction')&&!document.querySelector('[data-stride-pair-offer]')");
 assert.deepEqual(JSON.parse(await ev('JSON.stringify(pairNativeFixture.get())')),afterDecline);
 offline=false;
 await clk(1200);
 baseline=await ev('('+seed.toString()+')()');
 await wait("!!document.querySelector('[data-stride-pair-offer]')");
 // Hold the real profile write lock. While the confirmation is queued, a
 // fictitious inventory change invalidates the consent without logging.
 const attempt=await ev(`(async()=>{
  let release,held=false;
  const original=structuredClone(gyms[gymName()]);
  window.__testHold=navigator.locks.request(profileKey+':pair-fixture',()=>new Promise(r=>{release=r;held=true;}));
  for(let i=0;i<60&&!held;i++)await new Promise(r=>setTimeout(r,10));
  if(!held)throw Error('verrou de test indisponible');
  const before=localStorage.getItem(profileKey);
  document.querySelector('[data-stride-pair-offer]').click();
  log(); // a stale stock action must not race the confirmation
  gyms[gymName()]={present:original.present.filter(k=>k!=='dbrow'),absent:[...original.absent,'dbrow']};
  release();await window.__testHold;
  return {before,original};
 })()`);
 await wait("document.querySelector('.stride-pair-offer [role=status]')?.textContent.includes('Impossible')");
 assert.equal(await ev('localStorage.getItem(profileKey)'),attempt.before);
 assert.equal(await record(),'[]');
 await ev('pairNativeFixture.inventory('+JSON.stringify(attempt.original.present)+','+JSON.stringify(attempt.original.absent)+')');
 await press('[data-stride-pair-offer]');
 await head('Développé');assert(await ev("!document.getElementById('strideWorkSetAction')"));
 await checkWorkLayout('A');
 // A synthetic quota failure cannot move the phase, write logs or queue
 // a backup receipt. The user can retry in the same page after recovery.
 const raceBefore=await ev('localStorage.getItem(profileKey)');
 const raceReceipts=await ev('pairNativeFixture.backupWitness().length');
 await ev(`(async()=>{
  let held=false;
  window.__pairSetHold=navigator.locks.request(profileKey+':pair-fixture',()=>new Promise(r=>{window.__pairSetRelease=r;held=true;}));
  while(!held)await new Promise(r=>setTimeout(r,5));
 })()`);
 await log(10,22);
 await wait(`navigator.locks.query().then(q=>q.pending.some(x=>x.name===profileKey+':pair-fixture'))`);
 await ev(`(()=>{const gym=gyms[gymName()];window.__restorePairRoom=structuredClone(gym);
   gyms[gymName()]={...gym,present:gym.present.filter(k=>k!=='dbrow'),absent:[...gym.absent,'dbrow']};
   window.__pairSetRelease();})()`);
 await wait("document.querySelector('[data-pair-message]')?.textContent.length>0");
 assert.equal(await ev('localStorage.getItem(profileKey)'),raceBefore);
 assert.equal(await ev('pairNativeFixture.backupWitness().length'),raceReceipts);
 assert.equal(await record(),'[]');await head('Développé');
 await ev(`gyms[gymName()]=window.__restorePairRoom;pairNativeFixture.refresh()`);
 const beforeFailure=await ev('localStorage.getItem(profileKey)');
 const receiptsBefore=await ev('pairNativeFixture.backupWitness().length');
 await ev('window.pairFailWrite=true');await log(10,22);
 await wait("document.querySelector('[data-pair-message]')?.textContent.length>0");
 assert.equal(await ev('localStorage.getItem(profileKey)'),beforeFailure);
 assert.equal(await ev('pairNativeFixture.backupWitness().length'),receiptsBefore);
 assert.equal(await record(),'[]');await head('Développé');
 await ev('window.pairFailWrite=false');
 // Two tabs view the same active revision and submit simultaneously.
 // One profile/exercise set must be stored, regardless of which wins.
 const target=await ask('Target.createTarget',{url:uri});
 const second=(await(await fetch('http://127.0.0.1:'+port+'/json/list')).json()).find(x=>x.id===target.targetId);
 assert(second);
 const ws2=new WebSocket(second.webSocketDebuggerUrl);
 await new Promise(r=>ws2.onopen=r);
 let id2=0;
 const ask2=(method,params={})=>new Promise((resolve,reject)=>{
  const id=++id2,f=e=>{const m=JSON.parse(e.data);if(m.id!==id)return;ws2.removeEventListener('message',f);m.error?reject(m.error):resolve(m.result)};
  ws2.addEventListener('message',f);ws2.send(JSON.stringify({id,method,params}));
 });
 const ev2=async expression=>{const v=await ask2('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(v.exceptionDetails)throw Error(JSON.stringify(v.exceptionDetails));return v.result.value};
 for(let i=0;i<80;i++){if(await ev2("document.readyState==='complete'&&typeof window.pairNativeFixture==='object'"))break;await sleep(100)}
 await ev2('show("train")');
 for(let i=0;i<80;i++){if(await ev2("!!document.querySelector('[data-pair-view] form')"))break;await sleep(100)}
 await Promise.all([log(10,22),ev2("(()=>{const form=document.querySelector('[data-pair-view] form');form.elements.reps.value=10;form.elements.kg.value=22;form.requestSubmit();})()")]);
 await wait("JSON.parse(localStorage.getItem(profileKey)).items['pair-fixture'].data.active.logs.length===1");
 await sleep(200);
 assert(await ev("JSON.parse(localStorage.getItem(profileKey)).items['pair-fixture'].data.active.logs.length===1"));

 // Exercise the real synchronous persistProfiles path from the losing
 // tab. No stale preference write may erase the winning workout or
 // enqueue a synthetic backup. Test both outcomes without assuming winner.
 const r1=await ev('d.active.logs.length'),r2=await ev2('d.active.logs.length');
 assert.deepEqual([r1,r2].sort(),[0,1]);
 const stale=r1===0?ev:ev2,winner=r1===1?ev:ev2;
 const witnessBefore=await stale('pairNativeFixture.backupWitness().length');
 const winnerBytes=await winner('localStorage.getItem(profileKey)');
 assert.equal(await winner('pairNativeFixture.backupWitness().at(-1)'),winnerBytes);
 assert.equal(await stale('pairNativeFixture.tryStaleStockWrite()'),'InvalidStateError');
 assert.equal(await stale('pairNativeFixture.backupWitness().length'),witnessBefore);
 assert.equal(await winner('localStorage.getItem(profileKey)'),winnerBytes);
 ws2.close();await ask('Target.closeTarget',{targetId:target.targetId});
 await nav();await ev('show("train")');await head('Transition');const previous=await record();
 assert.equal(JSON.parse(previous).length,1);await ev('log()');assert.equal(await record(),previous);
 // Genuine offline reload: the server closes incoming sockets; the shell
 // and prototype bundle must both be loaded from the local service worker.
 offline=true;await nav();await ev('show("train")');await head('Transition');
 assert.equal(await record(),previous);
 // Navigate away from training and back while offline through the
 // ordinary page router; the active phase and recorded set are durable.
 const away=await ev("(()=>{const raw=localStorage.getItem(profileKey);show('home');show('train');return raw===localStorage.getItem(profileKey);})()");
 assert.equal(away,true);await head('Transition');assert.equal(await record(),previous);
 assert(await ev("document.querySelector('[data-pair-action=continue]').hidden"));
 assert(await ev("!!document.querySelector('[data-pair-next]')&&getComputedStyle(document.querySelector('[data-pair-ring]')).borderRadius==='50%'"));
 const widths=[[390,844],[844,390],[320,568]],layout=[];
 for(const [width,height] of widths){
  await ask('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:true});
  layout.push(await ev("(()=>{const e=document.querySelector('[data-pair-ring]'),r=e.getBoundingClientRect();return {w:r.width,h:r.height,inner:innerWidth,screen:document.documentElement.scrollWidth}})()"));
 }
 for(const x of layout){assert(Math.abs(x.w-x.h)<1);assert(x.screen<=x.inner+1);}
 await ask('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});
 await clk(31000);await head('Tirage');assert.equal(await record(),previous);
 assert(await ev("!!document.querySelector('[data-pair-reps-target]')"));
 const visual=await ev(`(()=>{const slot=document.querySelector('[data-pair-exact-visual=dbrow]');
  return {same:!!slot&&slot.querySelector('[data-avatar-key=dbrow]')!=null,zone:!!slot?.querySelector('[data-stride-zone-inline]')};
 })()`);
 assert(visual.same&&visual.zone,JSON.stringify(visual));
 await checkWorkLayout('B');
 await log(9,18);await head('Récupération');
 assert.deepEqual(JSON.parse(await record()).map(l=>[l.k,l.reps,l.kg,l.repetitionBasis]),[['dbpress',10,22,'total'],['dbrow',9,18,'per_side']]);
 assert(await ev("document.querySelector('[data-pair-action=continue]').hidden"));
 await clk(91000);await head('Développé');assert.equal(JSON.parse(await record()).length,2);
 await press('[data-pair-action=leave]');
 await wait("document.querySelector('[data-pair-view] h2')?.textContent.includes('séries séparées')");
 const noStation=await record();
 const inRoom=await ev('structuredClone(gyms[gymName()])');
 await ev('pairNativeFixture.inventory('+JSON.stringify(inRoom.present.filter(k=>k!=='dbrow'))+','+JSON.stringify([...inRoom.absent,'dbrow'])+')');
 await press('[data-pair-action=separate]');
 await wait("document.querySelector('[data-pair-message]')?.textContent.includes('vérifier')");
 assert.equal(await record(),noStation);
 await ev('pairNativeFixture.inventory('+JSON.stringify(inRoom.present)+','+JSON.stringify(inRoom.absent)+')');
 await press('[data-pair-action=separate]');
 await wait("!!document.getElementById('strideWorkSetAction')");
 const after=await ev('pairNativeFixture.get()');
 assert(!after.active.coachPair&&!after.active.coachPairReview&&after.active.pairLeftAt);
 assert.equal(after.active.i,baseline.i);assert.equal(after.active.s,1);assert.equal(after.active.pendingSets.dbrow,1);
 assert.deepEqual(after.active.plan,baseline.plan);assert.deepEqual(after.active.prescription,baseline.dose);
 assert.deepEqual(after.history,baseline.history);assert.equal(after.program.completed,baseline.progress);
 assert(await ev("!document.querySelector('[data-stride-pair-offer]')&&JSON.parse(localStorage.getItem(profileKey)).items.witness.data.history.length===0"));
 const persistedAfter=await ev('localStorage.getItem(profileKey)');
 offline=false;await nav();
 assert.equal(await ev('localStorage.getItem(profileKey)'),persistedAfter);
 assert.deepEqual(await ev('pairNativeFixture.get().active'),after.active);
 assert.deepEqual(await ev('pairNativeFixture.get().history'),after.history);
 for(const [action,reason] of [['pain','pain'],['symptom','unusual_symptom']]){
  const prior=await ev('('+seed.toString()+')()');
  await press('[data-stride-pair-offer]');await head('Développé');
  await press('[data-pair-action='+action+']');
  await wait("!!document.querySelector('[data-stride-pair-finish]')");
  const stopped=await ev('pairNativeFixture.get()');
  assert.equal(stopped.active.logs.length,0);
  assert(stopped.active.partial&&stopped.active.rest===0&&stopped.active.pairStopReason===reason);
  assert(await ev("strideInterruptedForHealth(d.active)"));
  assert.equal(stopped.painExcluded?.includes('dbpress')||false,reason==='pain');
  if(reason==='unusual_symptom')assert.equal(await ev('readinessState().level'),'stop');
  await press('[data-stride-pair-finish]');
  assert(await ev("!document.querySelector('#feedbackdialog button[onclick=\"resumeStopped()\"]')"));
  const stoppedLog=await ev("commitFeedback();({count:d.history.length,last:d.history.at(-1),resume:strideCanResume(d.history.at(-1)),done:d.program.completed})");
  assert.equal(stoppedLog.count,prior.history.length+1);
  assert.equal(stoppedLog.done,prior.progress);
  assert.equal(stoppedLog.last.pairStopReason,reason);assert.equal(stoppedLog.last.logs.length,0);
  assert.equal(stoppedLog.resume,false);
 }
 // The station may become unavailable after A; never advance silently.
 await ev('('+seed.toString()+')()');
 await press('[data-stride-pair-offer]');await head('Développé');
 await log(10,22);await head('Transition');const beforeBlocked=await record();
 const stations=await ev('structuredClone(gyms[gymName()])');
 await ev('pairNativeFixture.inventory('+JSON.stringify(stations.present.filter(k=>k!=='dbrow'))+','+JSON.stringify([...stations.absent,'dbrow'])+')');
 await clk(31000);await wait("!document.querySelector('[data-pair-action=continue]').hidden");
 await head('Transition');assert.equal(await record(),beforeBlocked);
 await ev('pairNativeFixture.inventory('+JSON.stringify(stations.present)+','+JSON.stringify(stations.absent)+')');
 await press('[data-pair-action=continue]');await head('Tirage');assert.equal(await record(),beforeBlocked);
 // Walk a full paired block through the actual training view, including
 // the standard handoff rest and real closure path to the journal. The
 // parent workout remains partial because this fixture examines one block.
 const completeStart=await ev('('+seed.toString()+')()');
 await press('[data-stride-pair-offer]');await head('Développé');
 const rounds=await ev('d.active.coachPair.state.rounds');assert([2,3].includes(rounds));
 const startedBlock=await ev('d.active.coachPair.workoutId');
 const expectedLogs=[];
 for(let round=1;round<=rounds;round++){
  await log(10,21+round);expectedLogs.push(['dbpress',round,10,21+round,'total']);
  await head('Transition');
  if(round===1){
   await press('[data-pair-action=pause]');await head('Bloc en pause');
   const left=await ev("document.querySelector('[data-pair-seconds]').textContent");
   await clk(60000);await sleep(300);
   assert.equal(await ev("document.querySelector('[data-pair-seconds]').textContent"),left);
   assert.equal(JSON.parse(await record()).length,1);
   await press('[data-pair-action=resume]');await head('Transition');
  }
  await clk(31000);await head('Tirage');
  await log(8+round,15+round);expectedLogs.push(['dbrow',round,8+round,15+round,'per_side']);
  if(round<rounds){await head('Récupération');await clk(91000);await head('Développé');}
 }
 await wait('!d.active.coachPair&&d.active.i==='+String(completeStart.i+2)+'&&d.active.rest>Date.now()');
 const paired=await ev('structuredClone(d.active.logs)');
 function logs(logs){return logs.map(l=>[l.k,l.setNumber,l.reps,l.kg,l.repetitionBasis]);}
 assert.deepEqual(logs(paired),expectedLogs);
 assert(paired.every(l=>l.pairTicket===startedBlock&&l.pairRound===l.setNumber));
 assert.equal(await ev('d.program.completed'),completeStart.progress);
 const storedReports=await ev("(()=>{finish();commitFeedback();const h=d.history.at(-1),summary=muscleStats();return {h,raw:localStorage.getItem(profileKey),count:d.history.length,active:d.active,completed:d.program.completed,volume:volume(h),groupSets:Object.values(summary).reduce((a,v)=>a+v.sets,0),status:sessionStatus(h)};})()");
 assert.equal(storedReports.count,completeStart.history.length+1);
 assert.equal(storedReports.completed,completeStart.progress);
 assert.equal(storedReports.active,null);assert.equal(storedReports.status,'partial');
 assert.deepEqual(logs(storedReports.h.logs),expectedLogs);
 assert.deepEqual(logs(JSON.parse(storedReports.raw).items['pair-fixture'].data.history.at(-1).logs),expectedLogs);
 assert.equal(storedReports.groupSets,expectedLogs.length+completeStart.history.flatMap(h=>h.logs).length);
 // This records legacy kg×reps convention explicitly; it is not proof
 // that unilateral physical work is represented by that convention.
 assert.equal(storedReports.volume,expectedLogs.reduce((a,l)=>a+l[2]*l[3],0));
 await nav();await ev('show("history")');
 assert.deepEqual(logs(await ev('d.history.at(-1).logs')),expectedLogs);
 assert.equal(await ev('d.program.completed'),completeStart.progress);
 // Occupied-station action, reached from the actual paired exercise pane.
 await ev('('+seed.toString()+')()');
 await press('[data-stride-pair-offer]');await head('Développé');
 const rawPreOccupied=await ev('JSON.stringify(gyms[gymName()])');
 await press('[data-pair-action=equipment]');
 await wait("!!d.active.coachPairReview&&!!document.querySelector('[data-pair-action=separate]')");
 assert.equal(await record(),'[]');
 assert.equal(await ev('JSON.stringify(gyms[gymName()])'),rawPreOccupied);
 assert(await ev("d.active.coachPairReview.remaining.some(x=>x.key==='dbpress'&&x.unavailable===true)"));
 assert(await ev("!document.querySelector('[data-pair-action=replace]')"));
 const subSeed=await ev('('+seed.toString()+')()');
 await press('[data-stride-pair-offer]');await head('Développé');
 await log(10,22);await head('Transition');await clk(31000);await head('Tirage');
 await log(9,18);await head('Récupération');await clk(91000);await head('Développé');
 const twoDone=await record(),initialGym=await ev('structuredClone(gyms[gymName()])');
 const inventory=(present,absent)=>ev('pairNativeFixture.inventory('+JSON.stringify(present)+','+JSON.stringify(absent)+')');
 const withPress=[...initialGym.present,'press'],withoutAbsence=initialGym.absent.filter(k=>k!=='press');
 await inventory(withPress,withoutAbsence);
 await press('[data-pair-action=equipment]');
 await wait("!!document.querySelector('[data-pair-action=replace]')");
 await inventory(initialGym.present,initialGym.absent);
 await press('[data-pair-action=replace]');
 await wait("document.querySelector('[data-pair-message]')?.textContent.includes('vérifier')");
 assert.equal(await record(),twoDone);assert(await ev('!!d.active.coachPairReview'));
 await inventory(withPress,withoutAbsence);await ev('pairNativeFixture.refresh()');
 await wait("!!document.querySelector('[data-pair-action=replace]')");
 await ev('window.pairFailWrite=true');
 await press('[data-pair-action=replace]');
 await wait("document.querySelector('[data-pair-message]')?.textContent.includes('pas pu')");
 assert.equal(await record(),twoDone);assert(await ev('!!d.active.coachPairReview'));
 await ev('window.pairFailWrite=false');
 await press('[data-pair-action=replace]');
 await wait("!!document.getElementById('strideWorkSetAction')");
 const sub=await ev('pairNativeFixture.get()');const sa=sub.active;
 assert.equal(sa.plan[subSeed.i],'press');assert.equal(sa.plan[subSeed.i+1],'dbrow');
 assert.equal(sa.s,0);assert.equal(sa.pendingSets.dbrow,1);
 assert.equal(sa.prescription.press.sets,subSeed.dose.dbpress.sets-1);
 assert(!('onceKg' in sa.prescription.press));assert.equal(sa.skipEvents.at(-1).completed,1);
 assert.equal(JSON.stringify(sa.logs),twoDone);assert.deepEqual(sub.history,subSeed.history);
 assert.equal(sub.program.completed,subSeed.progress);
 const persistedSub=await ev('localStorage.getItem(profileKey)');
 await nav();await ev('show("train")');
 assert.equal(await ev('localStorage.getItem(profileKey)'),persistedSub);
 assert.deepEqual(await ev('pairNativeFixture.get().active'),sub.active);
 assert.deepEqual(await ev('pairNativeFixture.get().history'),sub.history);
 assert.notEqual(await ev("Number(document.getElementById('kg').value)"),22);
 await ev(`(()=>{document.getElementById('kg').value='14';document.getElementById('reps').value='9';document.getElementById('strideWorkSetAction').click()})()`);
 await wait("d.active.logs.length===3");
 const substitutionLog=JSON.parse(await record());
 assert.deepEqual(substitutionLog.slice(0,2),JSON.parse(twoDone));
 assert.deepEqual([substitutionLog[2].k,substitutionLog[2].setNumber,substitutionLog[2].kg,substitutionLog[2].reps],['press',1,14,9]);

 // Continue the confirmed substitution with real stock actions, including
 // the saved unilateral set counter, until the regular session report.
 let interExercise=false,returnToRow=false;
 for(let attempt=0;attempt<100;attempt++){
  const step=await ev(`(()=>{const a=d.active;return {done:a.i===a.plan.length,i:a.i,s:a.s,k:a.plan[a.i],rest:a.rest,partial:!!a.partial,timer:a.cardioTimer?.end||null,
   strength:!!document.querySelector('#strideWorkSetAction'),timed:!!document.querySelector('#strideCardioAction')};})()`);
  assert(!step.partial);
  if(step.done)break;
  if(step.rest){
   if(step.k==='dbrow')interExercise=true;
   const delay=await ev('Math.max(0,d.active.rest-Date.now())');await clk(delay+200);
   await press('button[onclick="strideFinishExerciseRest(d.active)"]');continue;
  }
  if(step.strength){
   if(step.k==='dbrow'&&!returnToRow){assert.equal(step.s,1);returnToRow=true;}
   await ev(`(()=>{document.getElementById('kg').value='14';document.getElementById('reps').value='9';document.getElementById('strideWorkSetAction').click()})()`);
   continue;
  }
  if(step.timed){
   if(!step.timer){await press('#strideCardioAction');const end=await ev('d.active.cardioTimer.end-Date.now()');await clk(end+100);}
   await wait("!!document.querySelector('#strideCardioAction:not(:disabled)')");await press('#strideCardioAction');continue;
  }
  throw Error('Aucun contrôle visible après remplacement '+JSON.stringify(step));
 }
 assert(interExercise&&returnToRow);
 assert(await ev("!d.active.partial && d.active.i === d.active.plan.length && !!document.querySelector('button[onclick=\"finish()\"]')"));
 await press('button[onclick="finish()"]');
 await press('#feedbackdialog button[onclick="commitFeedback()"]');
 await ev('commitFeedback()');
 const replacementFull=await ev(`(()=>{const x=d.history.at(-1),stats=muscleStats();return {
   status:sessionStatus(x),history:d.history.length,completed:d.program.completed,logs:x.logs,
   skips:x.skipEvents,sets:Object.values(stats).reduce((a,v)=>a+v.sets,0),
   active:d.active};})()`);
 assert.equal(replacementFull.status,'complete');assert.equal(replacementFull.history,subSeed.history.length+1);
 assert.equal(replacementFull.completed,subSeed.progress+1);assert.equal(replacementFull.active,null);
 assert.deepEqual(replacementFull.logs.slice(0,2),JSON.parse(twoDone));
 assert.equal(replacementFull.logs.filter(x=>x.k==='dbpress').length,1);
 assert.deepEqual(replacementFull.logs.filter(x=>x.k==='dbrow').map(z=>z.setNumber),[1,2,3]);
 assert.deepEqual(replacementFull.logs.filter(x=>x.k==='press').map(z=>z.setNumber),[1,2]);
 assert.equal(replacementFull.skips.filter(x=>x.reason==='still_occupied'&&x.k==='dbpress'&&x.replacement==='press').length,1);
 assert.equal(replacementFull.sets,replacementFull.logs.filter(x=>x.reps>0).length+subSeed.history.flatMap(x=>x.logs).length);
 await nav();await ev('show("history")');
 assert.deepEqual(await ev('d.history.at(-1).logs'),replacementFull.logs);
 assert.deepEqual(await ev('d.history.slice(0,-1)'),subSeed.history);assert.equal(await ev('d.program.completed'),subSeed.progress+1);
 const replacementFullProof={logs:replacementFull.logs.length,originalSets:1,replacementSets:2,pairedRowSets:3,reopenedJournal:true,statsSetCount:true,programAdvancedOnce:true};

 // Fully generated workout from its first exercise to the standard report.
 // No changes to the plan, pointer or counters after pressing Start.
 const fullSeed=await ev('('+seed.toString()+')(false,"positive")');
 assert(fullSeed.preview&&fullSeed.previewReadOnly&&fullSeed.requestState,'actual native preview must offer the option without saving');
 assert.equal(await ev('d.active.i'),0);
 assert.equal(await ev('d.active.logs.length'),0);
 let offered=false,restAfterPair=false;
 const distinctOrdinary=new Set();
 for(let attempt=0;attempt<180;attempt++){
  const work=await ev(`(()=>{const a=d.active;return {i:a.i,partial:!!a.partial,k:a.plan[a.i],pair:a.coachPair?.state?.phase||null,rest:a.rest,done:a.i>=a.plan.length,
   workForm:!!document.querySelector('[data-pair-view] form'),offer:!!document.querySelector('[data-stride-pair-offer]'),ordinary:!!document.getElementById('strideWorkSetAction'),timed:!!document.getElementById('strideCardioAction'),
   timer:a.cardioTimer?.end||null};})()`);
  assert(!work.partial,JSON.stringify(work));
  if(work.done)break;
  if(work.pair==='work'){
   if(!work.workForm){await sleep(250);continue;}
   const n=await ev('d.active.logs.length');
   await log(work.k==='dbrow'?9:10,work.k==='dbrow'?18:22);
   await wait('d.active.logs.length==='+String(n+1));
   continue;
  }
  if(work.pair){
   const delay=await ev("Math.max(0,(d.active.coachPair?.state?.dueAt||0)-Date.now())");
   await clk(delay+200);await sleep(360);
   continue;
  }
  if(work.rest){
   if(offered&&work.i===fullSeed.i+2)restAfterPair=true;
   const delay=await ev('Math.max(0,d.active.rest-Date.now())');await clk(delay+200);
   await press('button[onclick="strideFinishExerciseRest(d.active)"]');
   continue;
  }
  if(work.offer&&!offered){
   await press('[data-stride-pair-offer]');await head('Développé');
   offered=true;continue;
  }
  distinctOrdinary.add(work.k);
  if(work.ordinary){
   await ev(`(()=>{const kg=document.getElementById('kg'),rep=document.getElementById('reps');
    kg.value='12';if(!Number(rep.value))rep.value='10';document.getElementById('strideWorkSetAction').click();})()`);
   continue;
  }
  if(work.timed){
   if(!work.timer){
    await press('#strideCardioAction');
    const due=await ev('d.active.cardioTimer.end-Date.now()');await clk(due+100);
   }
   await wait("!!document.querySelector('#strideCardioAction:not(:disabled)')");
   await press('#strideCardioAction');
   continue;
  }
  throw Error('Aucun contrôle visible '+JSON.stringify(work));
 }
 assert(offered&&restAfterPair&&distinctOrdinary.size>=2,JSON.stringify({offered,restAfterPair,ordinary:[...distinctOrdinary]}));
 assert(await ev("!d.active.partial && d.active.i === d.active.plan.length && !!document.querySelector('button[onclick=\"finish()\"]')"));
 await press('button[onclick="finish()"]');
 await press('#feedbackdialog button[onclick="commitFeedback()"]');
 await ev('commitFeedback()'); // stale repeat after the genuine button must be a no-op
 const full=await ev(`(()=>{const x=d.history.at(-1), stats=muscleStats();return {history:d.history.length,completed:d.program.completed,
   logs:x.logs,status:sessionStatus(x),progressSessions:d.program.sessions.length,keys:Object.keys(stats),statsSets:Object.values(stats).reduce((a,v)=>a+v.sets,0),
   active:d.active,total:volume(x),sessionKind:x.sessionKind};})()`);
 assert.equal(full.history,fullSeed.history.length+1);assert.equal(full.completed,fullSeed.progress+1);assert.equal(full.active,null);assert.equal(full.status,'complete');
 assert(fullSeed.plan.every(k=>full.logs.some(row=>row.k===k)),JSON.stringify(fullSeed.plan));
 assert.deepEqual(await ev('d.history.slice(0,-1)'),fullSeed.history);
 for(const k of fullSeed.plan){const matched=full.logs.filter(x=>x.k===k);assert.equal(matched.length,fullSeed.dose[k]?.sets||1,'Séries prévues et inscrites : '+k);}
 const repeated=full.logs.filter(x=>x.pairTicket);
 assert.equal(repeated.length,2*fullSeed.dose.dbpress.sets);assert(repeated.every(x=>x.pairRound===x.setNumber));
 assert.equal(new Set(repeated.map(x=>x.k+':'+x.pairRound)).size,repeated.length);
 assert.equal(full.statsSets,full.logs.filter(x=>x.reps>0).length+fullSeed.history.flatMap(x=>x.logs).length,JSON.stringify({count:full.statsSets,logs:full.logs.map(l=>[l.k,l.reps,l.durationSeconds])}));
 await nav();await ev('show("history")');
 assert.equal(await ev('d.program.completed'),fullSeed.progress+1);assert.equal(await ev('d.history.length'),fullSeed.history.length+1);
 assert.deepEqual(await ev('d.history.at(-1).logs'),full.logs);
 const routeFallback=[];
 for(const mode of ['unseen','stale','expired','future','not-requested','withdrawn','equipment-at-request']){
  await clk(1200);
  const witness=await ev('('+seed.toString()+')(true,'+JSON.stringify(mode)+')');
  assert.equal(witness.preview,!['unseen','future'].includes(mode),mode);
  assert.equal(witness.requestState,['stale','expired'].includes(mode)?true:(!witness.preview?null:false),mode);
  if(mode!=='unseen')assert(witness.previewReadOnly,mode);
  const state=await ev("({classic:!!document.querySelector('#strideWorkSetAction'),offer:!!document.querySelector('[data-stride-pair-offer]'),pair:!!d.active.coachPair,logs:d.active.logs.length})");
  assert.deepEqual(state,{classic:true,offer:false,pair:false,logs:0},mode);
  routeFallback.push({mode,...state});
 }
 await clk(1200);
 const reopen=await ev('('+seed.toString()+')(true,"positive")');
 assert(reopen.preview&&reopen.previewReadOnly&&reopen.requestState);
 assert(await ev("!!document.querySelector('[data-stride-pair-offer]')&&!d.active.coachPair"));
 const beforeReopen=await ev("JSON.stringify(d.active)");
 await nav();await ev("show('train')");
 assert.equal(await ev("JSON.stringify(d.active)"),beforeReopen);
 assert(await ev("!!document.querySelector('#strideWorkSetAction')&&!document.querySelector('[data-stride-pair-offer]')"));
 routeFallback.push({mode:'reloaded-before-consenting',classic:true,offer:false,pair:false,logs:0});
 const fullMixedProof={moves:fullSeed.plan.length,ordinary:distinctOrdinary.size,logs:full.logs.length,pairLogs:repeated.length,programAdvancedOnce:true,journalReload:true,status:full.status,restAfterPair};
 const layoutParity=[];
 for(const [i,focus,secondary,minutes] of [[4,'glutes',[],60],[6,'glutes',['muscle'],75],[3,'muscle',[],30],[3,'muscle',[],60]]){
  const args=JSON.stringify([i,focus,secondary,minutes]).slice(1,-1);
  const control=await ev('('+lowerLayout.toString()+')(false,'+args+')');
  const withOptional=await ev('('+lowerLayout.toString()+')(true,'+args+')');
  assert.deepEqual(withOptional,control);
  assert(withOptional.valid&&withOptional.classic&&withOptional.readOnly&&withOptional.noPairOption&&withOptional.untouched,JSON.stringify(withOptional));
  assert.deepEqual(withOptional.activePlan,withOptional.plan);
  for(const key of withOptional.plan)assert.deepEqual(withOptional.original[key],withOptional.details[key]);
  if(focus==='glutes')assert(withOptional.plan.includes('hip'),JSON.stringify(withOptional));
  else assert(withOptional.kind==='lowerB'&&withOptional.plan.includes('leg')&&withOptional.plan.includes('legext'),JSON.stringify(withOptional));
  layoutParity.push({focus,duration:minutes,kind:withOptional.kind,plan:withOptional.plan});
 }
 // Preserve a paused timer through a real reload, then let all remaining
 // seconds elapse against the wall-clock (no additional clock jumps).
 await ev('('+seed.toString()+')()');
 await wait("!!document.querySelector('[data-stride-pair-offer]')");
 await press('[data-stride-pair-offer]');await head('Développé');
 const wallClockBefore=await ev("sessionStorage.getItem('pair-test-clock')");
 await log(10,22);await head('Transition');const timerLogs=await record();
 await press('[data-pair-action=pause]');await head('Bloc en pause');
 const paused=await ev('structuredClone(d.active.coachPair.state)');
 assert(paused.leftMs>20000&&paused.leftMs<=30000);
 await sleep(1200);await nav();await ev('show("train")');await head('Bloc en pause');
 assert.deepEqual(await ev('d.active.coachPair.state'),paused);
 assert.equal(await record(),timerLogs);
 await press('[data-pair-action=resume]');await head('Transition');
 const resumeDue=await ev('d.active.coachPair.state.dueAt-Date.now()');
 assert(resumeDue>paused.leftMs-1000&&resumeDue<=paused.leftMs);
 const wallStart=Date.now();
 for(let i=0;i<75;i++){
  if(await ev("document.querySelector('[data-pair-heading]')?.textContent.includes('Tirage')"))break;
  await sleep(500);
 }
 await head('Tirage');
 assert(Date.now()-wallStart>=resumeDue-500,'must not advance before timer deadline');
 assert.equal(await ev("sessionStorage.getItem('pair-test-clock')"),wallClockBefore);
 assert.equal(await record(),timerLogs);
 const guardedAdmission=[];
 for(const level of ['beginner','regular']){
  const probe=await ev('('+seed.toString()+')(true,"positive",'+JSON.stringify(level)+')');
  assert(!probe.preview&&probe.previewReadOnly&&probe.requestState===null,JSON.stringify(probe));
  assert(await ev("!!document.querySelector('#strideWorkSetAction')&&!document.querySelector('[data-stride-pair-offer]')&&!d.active.coachPair&&!d.active.logs.length"));
  guardedAdmission.push(level+':classic');
 }
 for(const change of ['readiness','fatigue','restriction','station']){
  const clean=await ev('('+seed.toString()+')(true,"positive")');
  assert(clean.preview&&clean.requestState);
  await wait("!!document.querySelector('[data-stride-pair-offer]')");
  const data=await ev(`(()=>{const gym=gyms[gymName()];
   if(${JSON.stringify(change)}==='readiness')d.readiness=[{day:localDay(Date.now()),sleep:null,sleepQuality:'unknown',stress:'unknown',energy:'low',soreness:'unknown',symptoms:'no'}];
   else if(${JSON.stringify(change)}==='fatigue')d.history.push({end:Date.now()-10000,feedback:{fatigue:'high',difficulty:'normal'},logs:[{k:'bike',durationSeconds:120}]});
   else if(${JSON.stringify(change)}==='restriction')d.movementRestrictions=['hinge'];
   else gyms[gymName()]={...gym,present:gym.present.filter(k=>k!=='dbrow'),absent:[...gym.absent,'dbrow']};
   persistProfiles();
   const active=JSON.stringify(d.active),raw=localStorage.getItem(profileKey);
   document.querySelector('[data-stride-pair-offer]').click();
   return {active,raw,factor:readinessState().factor,hard:!!hardFatigue(Date.now())};
  })()`);
  if(change==='readiness')assert(data.factor<1,'readiness fixture must be recognized');
  if(change==='fatigue')assert(data.hard,'fatigue fixture must be recognized');
  await wait("document.querySelector('.stride-pair-offer [role=status]')?.textContent?.includes('plus compatible')");
  assert.equal(await ev('localStorage.getItem(profileKey)'),data.raw);
  await ev('pairNativeFixture.refresh()');
  const before=JSON.parse(data.active),after=await ev('structuredClone(d.active)');
  assert.deepEqual(after.plan,before.plan);assert.deepEqual(after.prescription,before.prescription);
  assert.deepEqual(after.logs,before.logs);assert.equal(after.start,before.start);
  assert(await ev("!document.querySelector('[data-stride-pair-offer]')&&!d.active.coachPair"));
  if(after.partial){
   // The ordinary application may still invoke its pre-existing safety
   // pause. Declining an optional technique must not circumvent that.
   assert(after.skipEvents?.at(-1)?.reason==='restriction',JSON.stringify({change,after}));
   assert(['fatigue','restriction','station'].includes(change),JSON.stringify({change,after}));
   guardedAdmission.push(change+':stock-safety-pause');
  }else{
   assert.deepEqual(after,before);
   assert(await ev("!!document.querySelector('#strideWorkSetAction')"));
   guardedAdmission.push(change+':classic');
  }
 }
 async function freshAppTab(){
  const target=await ask('Target.createTarget',{url:uri});
  const tabInfo=(await(await fetch('http://127.0.0.1:'+port+'/json/list')).json()).find(x=>x.id===target.targetId);
  assert(tabInfo);
  const local=new WebSocket(tabInfo.webSocketDebuggerUrl);
  require('node:events').setMaxListeners(0,local);
  await new Promise(resolve=>local.onopen=resolve);
  let localId=0;
  const call=(method,params={})=>new Promise((resolve,reject)=>{
   const id=++localId,listen=evt=>{const message=JSON.parse(evt.data);if(message.id!==id)return;local.removeEventListener('message',listen);message.error?reject(message.error):resolve(message.result);};
   local.addEventListener('message',listen);local.send(JSON.stringify({id,method,params}));
  });
  const evaluate=async expression=>{const v=await call('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(v.exceptionDetails)throw Error(JSON.stringify(v.exceptionDetails));return v.result.value;};
  await call('Runtime.enable');
  await call('Fetch.enable',{patterns:[{urlPattern:'*',requestStage:'Request'}]});
  local.addEventListener('message',async event=>{
   const m=JSON.parse(event.data);if(m.method!=='Fetch.requestPaused')return;
   const {requestId,request}=m.params,allow=new URL(request.url).hostname==='127.0.0.1';
   await call(allow?'Fetch.continueRequest':'Fetch.failRequest',allow?{requestId}:{requestId,errorReason:'BlockedByClient'}).catch(()=>{});
  });
  const waiting=async query=>{for(let i=0;i<100;i++){if(await evaluate(query))return;await sleep(100);}throw Error('tab wait failed: '+query);};
  await waiting("document.readyState==='complete'&&typeof pairNativeFixture==='object'");
  return {e:evaluate,w:waiting,close:async()=>{local.close();await ask('Target.closeTarget',{targetId:target.targetId});}};
 }
 let fresh=await freshAppTab();
 const pending=await fresh.e('('+seed.toString()+')(true,"positive")');
 assert(pending.preview&&pending.requestState);
 await fresh.w("!!document.querySelector('[data-stride-pair-offer]')");
 const futurePlain=await fresh.e('JSON.stringify(d.active)');
 await fresh.close();
 fresh=await freshAppTab();
 await fresh.e("show('train')");
 await fresh.w("!!document.querySelector('#strideWorkSetAction')");
 assert.equal(await fresh.e('JSON.stringify(d.active)'),futurePlain);
 assert(await fresh.e("!d.active.coachPair&&!document.querySelector('[data-stride-pair-offer]')"));
 await fresh.e('('+seed.toString()+')(true,"positive")');
 await fresh.w("!!document.querySelector('[data-stride-pair-offer]')");
 await fresh.e("document.querySelector('[data-stride-pair-offer]').click()");
 await fresh.w("!!d.active.coachPair&&!!document.querySelector('[data-pair-view] form')");
 const confirmed=await fresh.e('({start:d.active.start,id:d.active.coachPair.workoutId,sessionNumber:d.active.sessionNumber})');
 await fresh.close();
 fresh=await freshAppTab();
 await fresh.e("show('train')");
 await fresh.w("!!document.querySelector('[data-pair-view] form')");
 assert.deepEqual(await fresh.e('({start:d.active.start,id:d.active.coachPair.workoutId,sessionNumber:d.active.sessionNumber})'),confirmed);
 await fresh.e('('+seed.toString()+')(true,"not-requested")');
 await fresh.w("!!document.querySelector('#strideWorkSetAction')");
 const another=await fresh.e("({start:d.active.start,paired:!!d.active.coachPair,offered:!!document.querySelector('[data-stride-pair-offer]'),logs:d.active.logs.length})");
 assert(another.start!==confirmed.start&&!another.paired&&!another.offered&&another.logs===0,JSON.stringify(another));
 await fresh.close();
 assert.deepEqual(errors,[]);
 console.log(JSON.stringify({nativeOffer:true,previewToFullWorkout:true,optionalExplicitSessionSelection:true,enlargedAccessibility,guardedTimerPause,sameTabAbortRelaunch,nativeWallClockAutomaticAdvanceAfterPausedReload:true,guardedAdmission,actualTabCloseReopen:{pendingChoiceDiscarded:true,confirmedSessionResumed:true,newSyntheticSessionRequiresOwnChoice:true},layoutParity,routeFallback,oneConfirmationAtStation:true,admissionViewports,unsafeAdmissionUnderLockRejected:true,legacyWorkoutUntouched:true,r218WorkoutUntouched:true,declinePreserved:true,declineOfflineReload:true,declineStorageFailureClassic:true,declineNextWorkoutEligible:true,oneClickOneSet:true,stationLostDuringPairedSetLockRejected:true,twoTabsOneSet:true,staleStockWriteRejected:true,backupWitnessAfterCommit:true,failedWritePreservesSessionAndQueue:true,offlineNavigation:true,offlineReload:true,automaticAToB:true,automaticAfterBlockRest:true,unavailableBStopsAdvance:true,roundTimer:true,nativeIllustrationAndZones:true,allWorkActionsFitFiveViewports:true,workViewports,threeViewportHorizontalFit:true,ordinaryReturn:true,missingStationPreserved:true,painAndSymptomSeparated:true,nonResumableHealthClosures:true,activeAndHistoryPreserved:true,completeBlockToOrdinaryRest:true,partialJournalReload:true,exactlyOneJournalRow:true,statsSetCountVerified:true,perSideVolumeUsesLegacyConvention:true,pauseRetainsTransitionDeadline:true,occupiedStationActionPreservesGymInventory:true,occupiedSubstitution:{completedOriginalSets:1,completedRowSets:1,confirmedAlternative:"press",staleInventoryRejected:true,failedWriteAtomic:true,ordinaryAfterReload:true,ordinarySubstituteSeriesLogged:true},fullMixedProof,replacementFullProof,synthetic:true}));
 }finally{child.kill();srv.close()}
})().catch(err=>{console.error(err);process.exitCode=1;});
