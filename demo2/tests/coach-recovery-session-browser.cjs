'use strict';
// Run with Node 22+ and CHROME_BIN pointing to a local Chrome/Chromium executable.
// Only loopback and an empty disposable Chromium profile are used.
const fs=require('node:fs'),path=require('node:path'),os=require('node:os'),http=require('node:http'),assert=require('node:assert/strict');
const {spawn}=require('node:child_process');
const root=path.resolve(process.argv[2]||path.join(__dirname,'..'));
if(!process.env.CHROME_BIN)throw Error('Set CHROME_BIN to a locally installed Chromium executable.');
const mime={'.html':'text/html','.js':'application/javascript','.css':'text/css','.json':'application/json','.webmanifest':'application/manifest+json','.svg':'image/svg+xml','.webp':'image/webp','.png':'image/png'};
let artHits=0,artOriginDisabled=false,simulatedOriginOffline=false,servingRoot=root;
const server=http.createServer((req,res)=>{
 if(simulatedOriginOffline){req.socket.destroy();return;}
 let file=path.resolve(servingRoot,'.'+new URL(req.url,'http://127.0.0.1').pathname);
 if(file===servingRoot)file=path.join(servingRoot,'index.html');
 if(file.endsWith('.webp')||file.endsWith('/index.html'))res.setHeader('Cache-Control','no-store');
 if(file.endsWith('/viren-v1/emerald-leg-r2.webp')){artHits++;if(artOriginDisabled){res.writeHead(503).end('offline-fixture');return;}}
 if(!file.startsWith(servingRoot+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile()){res.writeHead(404).end();return;}
 res.setHeader('content-type',mime[path.extname(file)]||'application/octet-stream');fs.createReadStream(file).pipe(res);
});
const sleep=n=>new Promise(r=>setTimeout(r,n));
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 let chrome,ws;
 const dir=fs.mkdtempSync(path.join(os.tmpdir(),'onestride-rest-fixture-'));
 try{
  chrome=spawn(process.env.CHROME_BIN,['--headless','--no-sandbox','--disable-dev-shm-usage','--disable-gpu','--no-first-run','--no-default-browser-check','--remote-debugging-port=0','--user-data-dir='+dir,'about:blank'],{stdio:['ignore','ignore','pipe']});
  let port, spawnFailure, browserError='';
  chrome.on('error',error=>{spawnFailure=error.message;});
  chrome.stderr.on('data',data=>{browserError=(browserError+String(data)).slice(-3000);});
  for(let i=0;i<300&&!port&&!spawnFailure&&chrome.exitCode===null;i++){try{port=Number(fs.readFileSync(path.join(dir,'DevToolsActivePort'),'utf8').split('\n')[0]);}catch{}if(!port)await sleep(100);}
  assert(port,'Chrome did not start or expose its isolated debugger; exit '+chrome.exitCode+' '+(spawnFailure||'')+'\n'+browserError);
  const tab=(await(await fetch('http://127.0.0.1:'+port+'/json/list')).json()).find(x=>x.type==='page');
  ws=new WebSocket(tab.webSocketDebuggerUrl);
  await new Promise((ok,no)=>{ws.addEventListener('open',ok,{once:true});ws.addEventListener('error',no,{once:true});});
  let id=0;
  const pending=new Map(),failures=[];
  ws.addEventListener('message',e=>{
   const m=JSON.parse(e.data);
   if(m.id&&pending.has(m.id)){const [ok,no]=pending.get(m.id);pending.delete(m.id);m.error?no(Error(JSON.stringify(m.error))):ok(m.result);}
   if(m.method==='Runtime.exceptionThrown')failures.push(m.params.exceptionDetails.exception?.description||m.params.exceptionDetails.text);
  });
  const ask=(method,params={})=>new Promise((ok,no)=>{const ticket=++id;pending.set(ticket,[ok,no]);ws.send(JSON.stringify({id:ticket,method,params}));});
  const ev=async expression=>{const out=await ask('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(out.exceptionDetails)throw Error(out.exceptionDetails.exception?.description||out.exceptionDetails.text);return out.result.value;};
  await ask('Page.enable');await ask('Runtime.enable');await ask('Network.enable');
  await ask('Network.setBlockedURLs',{urls:['https://*','http://github*','http://localhost*']});
  await ask('Page.addScriptToEvaluateOnNewDocument',{source:"navigator.serviceWorker?.register&&(window.qaNativeRegister=navigator.serviceWorker.register.bind(navigator.serviceWorker),navigator.serviceWorker.register=()=>Promise.resolve());window.alert=(message)=>{throw Error('Unexpected alert: '+message)};"});
  await ask('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});
  await ask('Page.navigate',{url:'http://127.0.0.1:'+server.address().port});
  let ready=false;
  for(let i=0;i<80;i++){if(await ev("typeof strideOpenRestInsert==='function' && typeof strideWorkoutProgress==='function'")){ready=true;break;}await sleep(100);}
  assert(ready,'candidate did not initialize');
  const install=function(){
   window.qa=(name,setup)=>{
    const start=Date.now()-120000,gym=setup.home?'Maison':'Salle fictive',keys=setup.keys||['press','row','leg','tri'];
    const p={id:'fixture-program',name:'Programme fictif',focus:'balanced',secondary:[],total:24,weeks:8,frequency:3,completed:0,sessions:[],started:start-86400000,changes:[]};
    const doses=Object.fromEntries(keys.map(k=>[k,{sets:2,reps:'8–12',rest:90,minutes:6}]));
    const i=setup.i??0,completed=setup.completed??1,s=setup.s??(i===0?completed:0);
    const a={coachRevision:strideCoachRevision,gym,programId:p.id,sessionNumber:1,sessionKind:'fullA',sessionName:name,
     plan:[...keys],originalPlan:[...keys],prescription:doses,originalPrescription:structuredClone(doses),videoMeta:{},i,s,sets:2,rest:Date.now()+65000,
     start,plannedMinutes:45,logs:Array.from({length:completed},(_,n)=>({k:keys[0],setNumber:n+1,status:'complete',reps:9,kg:15,feel:'normal',date:start+n})),
     skips:['lat'],skipEvents:[{k:'lat',reason:'abandon',date:start}],pendingSets:{}};
    d={...d,name:'Profil fictif',active:a,history:[],programHistory:[],health:[],photos:[],settings:{},focus:'balanced',secondary:[],level:'regular',
      preferredFrequency:3,strideHomeGear:{items:[],custom:[],details:{}},birthDate:'1990-01-01',gym,coachScreen:'none',lastDuration:45,readiness:[],strideGymConfirmed:true,strideGoalsConfirmed:true,
      program:p};
    profiles={current:'fixture',items:{fixture:{name:d.name,data:d}}};
    gyms[gym]={present:[...keys,'hip','kick','lat'],absent:[]};
    show('train');
   };
   window.qaSnapshot=()=>({plan:[...d.active.plan],rest:d.active.rest,work:d.active.i,s:d.active.s,logs:d.active.logs.length,
     done:d.program.completed,history:d.history.length});
   window.qaButton=(root,name)=>[...document.querySelectorAll(root+' button')].find(x=>x.textContent.trim()===name);
  };
  await ev('('+install.toString()+')()');
  await ask('Input.dispatchKeyEvent',{type:'keyDown',key:'Tab',code:'Tab',windowsVirtualKeyCode:9});
  await ask('Input.dispatchKeyEvent',{type:'keyUp',key:'Tab',code:'Tab',windowsVirtualKeyCode:9});
  const checks=await ev('('+async function(){
   function check(x,msg){if(!x)throw Error(msg);}
   const pause='.stride-rest-session-layout';
   qa('Inter-série',{});
   check(document.querySelector(pause+' .stride-rest-upcoming'), 'original inter-series banner is absent');
   check(document.querySelector(pause+' .stride-rest-upcoming .stride-rest-photo'), 'photo no longer enlarges');
   check(document.querySelector(pause+' .stride-rest-series').textContent.includes('2 sur 2'),'wrong original series');
   check(document.querySelector(pause+' .routeprogress').firstElementChild.classList.contains('on'),'missing real progress strip');
   const original=qaSnapshot(),timeBefore=document.querySelector('#clock').textContent;
   qaButton(pause,'Voir la séance').click();
   const dlg=document.getElementById('strideActiveRestSession');
   check(dlg?.open,'missing organizer');
   check(dlg.querySelectorAll('.stride-rest-row').length===5,'unexpected number of exercise cards');
   function badge(row,state,expected,label){
    const el=row.querySelector('.journey-step .stride-rest-row-state');
    check(row.dataset.restState===state&&el&&el.textContent.includes(label),'missing state inside card '+state);
    const a=el.getBoundingClientRect(),b=el.closest('.journey-step').getBoundingClientRect(),style=getComputedStyle(el);
    check(a.width>0&&a.height>0&&a.left>=b.left&&a.right<=b.right+1&&a.top>=b.top&&a.bottom<=b.bottom+1,'badge outside card '+state);
    check(style.color===expected&&style.backgroundColor==='rgb(32, 37, 35)','lost Journal contrast '+state+' '+style.color+' '+style.backgroundColor);
   }
   badge(dlg.querySelector('[data-rest-state="current"]'),'current','rgb(255, 193, 109)','En cours · repos');
   badge(dlg.querySelector('[data-rest-state="passed"]'),'passed','rgb(121, 219, 161)','✓ Passé');
   badge(dlg.querySelector('[data-rest-state="future"]'),'future','rgb(255, 139, 145)','À venir');
   check(dlg.querySelector('[aria-current="step"]')?.dataset.restState==='current','missing accessible active state');
   check(!dlg.querySelector('[data-rest-state="current"] [data-route-handle]'),'in-progress row could be moved');
   const originalTheme=document.documentElement.getAttribute('data-stride-input');
   document.documentElement.setAttribute('data-stride-input','keyboard');
   // Force the rare native dialog focus path without losing the normal heading focus behavior.
   dlg.tabIndex=-1;
   dlg.focus();
   const dialogStyle=getComputedStyle(dlg);
   check(document.activeElement===dlg&&dlg.matches(':focus-visible')&&dialogStyle.outlineStyle==='solid'&&dialogStyle.outlineWidth==='2px'&&dialogStyle.outlineColor!=='rgb(0, 95, 204)','dialog focus mismatch '+JSON.stringify({focused:document.activeElement?.outerHTML?.slice(0,100),visible:dlg.matches(':focus-visible'),style:dialogStyle.outlineStyle,width:dialogStyle.outlineWidth,color:dialogStyle.outlineColor}));
   dlg.removeAttribute('tabindex');
   dlg.querySelector('h2').focus({preventScroll:true});
   if(originalTheme===null)document.documentElement.removeAttribute('data-stride-input');else document.documentElement.setAttribute('data-stride-input',originalTheme);

   check([...dlg.querySelectorAll('.stride-route-preview-row')].find(x=>x.textContent.includes('✓ Passé'))?.querySelector('[data-route-handle]')==null,'passed row has an edit handle');
   const handles=[...dlg.querySelectorAll('[data-route-handle]')];
   check(handles.length>=2,'future rows are not reorderable');
   await new Promise(r=>setTimeout(r,1100));
   check(document.querySelector('#clock').textContent!==timeBefore,'timer stopped while organizer is open');
   qaButton('#strideActiveRestSession','Fermer').click();
   await new Promise(r=>setTimeout(r,30));
   check(d.active.rest===original.rest,'closing organizer reset deadline');
   qaButton(pause,'Voir la séance').click();
   document.querySelector('#strideActiveRestSession [data-route-handle="0"]').dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowDown',bubbles:true}));
   qaButton('#strideActiveRestSession','Fermer').click();
   await new Promise(r=>setTimeout(r,30));
   check(d.active.plan[0]==='press'&&d.active.plan[1]===original.plan[2]&&d.active.rest===original.rest,'future reorder touched current state or timer');
   const current=qaSnapshot();
   document.querySelector(pause+' .stride-rest-extra-set').click();
   check(document.querySelector(pause+' .stride-rest-series')?.textContent.includes('2 sur 3'),'intra addition changed cursor or total incorrectly');
   check(qaButton(pause,'Reprendre maintenant'),'resume missing: '+app.textContent);qaButton(pause,'Reprendre maintenant').click();
   check(d.active.i===0&&d.active.s===1&&d.active.logs.length===current.logs&&d.active.prescription.press.sets===3,'intra addition double-logged or skipped work');
   qa('Inter-exercice',{i:1,s:0,completed:2});
   check(document.querySelector(pause+' .stride-rest-next')?.textContent.includes('REPÈRE LE PROCHAIN EXERCICE'),'inter-exercise next panel vanished');
   const scheduled=qaSnapshot();
   qaButton(pause,'Voir la séance').click();
   const interDialog=document.getElementById('strideActiveRestSession');
   badge(interDialog.querySelector('[data-rest-state="done"]'),'done','rgb(121, 219, 161)','✓ Terminé');
   badge(interDialog.querySelector('[data-rest-state="next"]'),'next','rgb(255, 139, 145)','À venir · prochain exercice');
   const firstFuture=document.querySelector('#strideActiveRestSession [data-route-handle="0"]');
   check(firstFuture,'unstarted next exercise cannot be moved');
   firstFuture.dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowDown',bubbles:true}));
   qaButton('#strideActiveRestSession','Fermer').click();await new Promise(r=>setTimeout(r,30));
   check(d.active.plan[1]===scheduled.plan[2]&&document.querySelector(pause+' .stride-rest-next')?.textContent.includes(strideExerciseTitle(scheduled.plan[2]))&&d.active.rest===scheduled.rest,'inter-exo future reorder did not refresh the announced next exercise');
   const reordered=qaSnapshot();
   // Only the planning seam is fixed here, so the exact UI/transaction can be tested independently of strategic exercise selection.
   const restorePlan=strideRestProgramCandidates;
   try{
    strideRestProgramCandidates=()=>[{k:'hip',sets:2,reps:'8–12',rest:75,minutes:6}];
    document.querySelector('.stride-rest-add-exercise').click();
    check(document.getElementById('strideRestInsert')?.open,'adding programme exercise did not open dialog');
    qaButton('#strideRestInsert','Fermer').click();await new Promise(r=>setTimeout(r,30));
    check(d.active.rest===scheduled.rest&&d.active.plan.join()===reordered.plan.join(),'cancel changed plan or timer');
    document.querySelector('.stride-rest-add-exercise').click();
    check(document.querySelector('#strideRestInsert [data-rest-choice="0"]'), 'no inserted candidate '+document.getElementById('strideRestInsert')?.textContent+' '+JSON.stringify(strideRestProgramCandidates(d.active)));document.querySelector('#strideRestInsert [data-rest-choice="0"]').click();await new Promise(r=>setTimeout(r,30));
    check(d.active.plan[1]==='hip'&&d.active.i===1&&d.active.rest===scheduled.rest&&d.program.completed===0,'inter-exo insertion not after completed current move');
   }finally{strideRestProgramCandidates=restorePlan;}
   qa('Repos avant retour au calme',{keys:['strideWallPush','strideCool'],home:true,i:1,s:0,completed:2});
   check(document.querySelector(pause+' .stride-rest-extra-set'),'cooldown predecessor rest missing: '+JSON.stringify({partial:d.active.partial,rest:d.active.rest,safe:safeAvailable('strideCool'),text:app.textContent,keys:Object.keys(E).includes('strideCool')}));
   check(!document.querySelector(pause+' .stride-rest-upcoming'),'retour au calme annoncé comme prochain mouvement en haut');
   document.querySelector(pause+' .stride-rest-extra-set').click();
   qaButton(pause,'Reprendre maintenant').click();
   check(d.active.i===0&&d.active.s===2&&d.active.plan.at(-1)==='strideCool','prolongation avant retour au calme a modifié la phase facultative');
   qa('Dernière série',{keys:['press'],i:1,s:0,completed:2});
   d.active.skips=[];d.active.skipEvents=[];render();
   check(qaButton('.routefinish','Ajouter une série au dernier exercice'),'last exercise action absent: '+JSON.stringify({title:app.textContent,partial:d.active.partial,rest:d.active.rest,context:!!strideFinalExtraContext(d.active)}));qaButton('.routefinish','Ajouter une série au dernier exercice').click();
   const recommendation=document.getElementById('strideQuickModal');
   if(recommendation){await new Promise(r=>setTimeout(r,350));qaButton('#strideQuickModal','Ajouter quand même').click();}
   check(d.active.i===0&&d.active.logs.length===2&&d.program.completed===0&&d.active.rest===0,'last exercise back-added or prematurely advanced history');
   document.getElementById('kg').value='15';document.getElementById('reps').value='9';log();
   check(d.active.i===1&&d.active.logs.length===3&&d.program.completed===0&&d.history.length===0,'new set was not logged exactly once before confirmation');
   qaButton('.routefinish','Terminer la séance').click();
   qaButton('#feedbackdialog','Enregistrer mon bilan').click();
   check(!d.active&&d.history.length===1&&d.history[0].logs.length===3&&d.program.completed===1,'last exercise completion did not advance exactly once');
   return 'inter-série, inter-exercices, annulation, ordre, chrono, série finale, bilan';
  }.toString()+')()');
  const assetFiles=[
   {theme:'green',sex:'male',file:'viren-v1/emerald-leg-r2.webp',blob:'3a05de41e0a4856c82a13d86eafe86fb125758f0'},
   {theme:'green',sex:'female',file:'lab-192287/emerald-f-leg-r1.webp',blob:'a9d726817103868e0ac0f04bedd5eb7c4a9e0cb6'},
   {theme:'blue',sex:'female',file:'lab-192295-azura/sapphire-f-leg-r1.webp',blob:'08b24fc359d9868c5b637a62a1ca8e965fce55f6'}
  ];
  for(const sample of assetFiles){
   const answer=await fetch('http://127.0.0.1:'+server.address().port+'/exercise-art/'+sample.file+'');
   assert.equal(answer.headers.get('content-type'),'image/webp');
   const bytes=Buffer.from(await answer.arrayBuffer());
   const blob=require('node:crypto').createHash('sha1').update('blob '+bytes.length+'\0').update(bytes).digest('hex');
   assert.equal(blob,sample.blob,'unexpected bytes for '+sample.file);
   await ev('('+function(sample){
    qa('Presse de contrôle',{keys:['press','leg','tri','row']});
    d.theme=sample.theme;d.powerCharacter=sample.sex;render();
    qaButton('.stride-rest-session-layout','Voir la séance').click();
   }.toString()+')('+JSON.stringify(sample)+')');
   let thumb,detail;
   for(let j=0;j<20&&!thumb;j++){
    thumb=await ev('('+function(){
     const button=[...document.querySelectorAll('#strideActiveRestSession button')].find(x=>x.getAttribute('onclick')==="strideExerciseInfo('leg')");
     return button?.querySelector('.stride-atlas-frame[data-pose-state=ready] img')?.src;
    }.toString()+')()');
    if(!thumb)await sleep(50);
   }
   assert(thumb?.includes('/'+sample.file+''),'incorrect Leg Press thumbnail: '+thumb);
   await ev('('+function(){
    [...document.querySelectorAll('#strideActiveRestSession button')].find(x=>x.getAttribute('onclick')==="strideExerciseInfo('leg')").click();
   }.toString()+')()');
   for(let j=0;j<20&&!detail;j++){
    detail=await ev("document.querySelector('#strideExerciseInfo .stride-atlas-frame[data-pose-state=ready] img')?.src");
    if(!detail)await sleep(50);
   }
   assert(detail?.includes('/'+sample.file+''),'incorrect Leg Press exercise details: '+detail);
   assert(await ev("Array.from(document.querySelectorAll('#strideExerciseInfo .stride-atlas-image')).every(i=>i.naturalWidth===1536&&i.naturalHeight===768)"));
   await ev("document.querySelector('#strideExerciseInfo').close();document.querySelector('#strideActiveRestSession').close()");
   await sleep(60);
  }
  await ev('('+function(){
   qa('Presse hors connexion',{keys:['press','leg','tri','row']});
   d.theme='green';d.powerCharacter='male';render();
   const entries=window.STRIDE_DEMO_APPROVED_CHARACTER_ART_LAB290['emerald-h'].entries;
   window.qaOriginalLegStrip=entries.leg;
   entries.leg=entries.leg.map(row=>['viren-v1/no-qa-fixture-leg-r99.webp',...row.slice(1)]);
   qaButton('.stride-rest-session-layout','Voir la séance').click();
  }.toString()+')()');
  let fallback=false;
  for(let j=0;j<20&&!fallback;j++){
   fallback=await ev('('+function(){
    const button=[...document.querySelectorAll('#strideActiveRestSession button')].find(x=>x.getAttribute('onclick')==="strideExerciseInfo('leg')");
    const frame=button?.querySelector('.stride-atlas-frame[data-pose-state="missing"]');
    if(!frame)return false;
    const icon=frame.querySelector('.stride-atlas-fallback'),box=icon.getBoundingClientRect(),outer=frame.getBoundingClientRect();
    return getComputedStyle(frame.querySelector('img')).opacity==='0'&&getComputedStyle(icon).visibility==='visible'&&
      box.width>0&&box.left>outer.left&&box.right<outer.right&&box.top>outer.top&&box.bottom<outer.bottom;
   }.toString()+')()');
   if(!fallback)await sleep(50);
  }
  assert(fallback,'the missing image exposes a visible, whole, neutral icon');
  await ev("window.STRIDE_DEMO_APPROVED_CHARACTER_ART_LAB290['emerald-h'].entries.leg=window.qaOriginalLegStrip;document.querySelector('#strideActiveRestSession').close()");
  await sleep(60);
  const sizes=[];
  for(const [w,h] of [[320,568],[390,844],[844,390],[640,360]]){
   await ask('Emulation.setDeviceMetricsOverride',{width:w,height:h,deviceScaleFactor:1,mobile:true});
   for(const inter of [false,true]){
    const box=await ev('('+function(inter){
     qa('Zone tactile',inter?{i:1,s:0,completed:2}:{});
     const p=document.querySelector('.stride-rest-session-layout'),app=document.getElementById('app');
     const start=qaButton('.stride-rest-session-layout','Reprendre maintenant');
     const end=qaButton('.stride-rest-session-layout','Terminer');
     const see=qaButton('.stride-rest-session-layout','Voir la séance');
     const timer=p.querySelector('.stride-pause-timer');
     const card=p.querySelector('.stride-rest-core>.stride-rest-next'),photo=card.querySelector('button');
     const rect=e=>e.getBoundingClientRect();
     const a=rect(start),b=rect(end),v=rect(see),t=rect(timer),c=rect(card);
     const tiles=[...p.querySelectorAll('.stride-rest-action-tiles>button')].map(rect);
     const landscape=innerWidth>innerHeight;
     start.focus();
     return {visible:b.bottom<=innerHeight+1&&b.width>0,overflow:app.scrollHeight-app.clientHeight,
       safe:b.top-a.bottom>=44,touch:[a,v,b].every(x=>x.width>=44&&x.height>=44),
       square:tiles.length===2&&Math.abs(tiles[0].top-tiles[1].top)<2&&tiles.every(x=>Math.abs(x.width-x.height)<2&&x.width>=74),
       t:[t.top,t.bottom],a:[a.top,a.bottom],c:[c.top,c.bottom],v:[v.top,v.bottom],b:[b.top,b.bottom],
       grouped:a.top>=t.bottom-.5&&a.top-t.bottom<=12&&(landscape?
         c.left>=a.right&&c.top>=a.top-.5&&c.top-a.top<=12:c.top>=a.bottom-.5&&c.top-a.bottom<=12),
       centered:Math.abs((v.top+v.bottom-Math.max(a.bottom,c.bottom)-b.top)/2)<=8,
       hasPhoto:!!photo&&rect(photo).width>=44&&rect(photo).height>=44,
       dom:[timer,start,card,see,end].every((node,i,x)=>!i||Boolean(x[i-1].compareDocumentPosition(node)&Node.DOCUMENT_POSITION_FOLLOWING))};
    }.toString()+')('+inter+')');
    assert(box.visible&&box.overflow<=1&&box.safe&&box.touch&&box.square&&box.grouped&&box.centered&&box.hasPhoto&&box.dom,JSON.stringify({w,h,inter,box}));
    for(const selector of ['.stride-rest-core>.stride-rest-next button','.stride-rest-view button','.stride-rest-stop button']){
      await ask('Input.dispatchKeyEvent',{type:'keyDown',key:'Tab',code:'Tab',windowsVirtualKeyCode:9});
      await ask('Input.dispatchKeyEvent',{type:'keyUp',key:'Tab',code:'Tab',windowsVirtualKeyCode:9});
      assert(await ev('document.activeElement.matches('+JSON.stringify(selector)+')'),JSON.stringify({w,h,inter,selector}));
    }
    sizes.push([w,h,inter?'inter-exercice':'inter-série']);
   }
  }
  const phaseCases=[
   {theme:'green',sex:'male',k:'bike',n:1,width:720,height:720},
   {theme:'green',sex:'female',k:'press',n:2,width:1536,height:768},
   {theme:'blue',sex:'female',k:'mobilityShoulder',n:3,width:2172,height:724},
   {theme:'purple',sex:'female',k:'dead',n:4,width:1536,height:768}
  ];
  for(const [sampleIndex,sample] of phaseCases.entries()){
   const [width,height]=sampleIndex%2?[844,390]:[390,844];
   await ask('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:true});
   await ev('('+function(sample){
    qa('Validation galerie '+sample.k,{keys:['row','leg','tri',sample.k]});
    d.theme=sample.theme;d.powerCharacter=sample.sex;render();
    qaButton('.stride-rest-session-layout','Voir la séance').click();
    const row=[...document.querySelectorAll('#strideActiveRestSession .stride-exercise-row')].find(x=>x.getAttribute('onclick')==="strideExerciseInfo('"+sample.k+"')");
    if(!row)throw Error('Missing workout thumbnail '+sample.k);
    row.click();
   }.toString()+')('+JSON.stringify(sample)+')');
   let dims=[];
   for(let j=0;j<20&&dims.length!==sample.n;j++){
    dims=await ev("[...document.querySelectorAll('#strideExerciseInfo .stride-atlas-frame[data-pose-state=ready] img')].map(i=>[i.naturalWidth,i.naturalHeight])");
    if(dims.length!==sample.n)await sleep(50);
   }
   assert.equal(dims.length,sample.n,'all native detail poses loaded for '+sample.k);
   assert.deepEqual(dims[0],[sample.width,sample.height],sample.k);
   await ev("document.querySelector('#strideExerciseInfo .stride-avatar-frame-button').click()");
   let zoom;
   for(let j=0;j<20&&!zoom;j++){
    zoom=await ev("document.querySelector('#strideLargeViewer .stride-atlas-frame[data-pose-state=ready] .stride-atlas-image')?.src");
    if(!zoom)await sleep(50);
   }
   assert(zoom,'image decoded inside the real enlarged viewer');
   if(sample.n>1){
    const step=await ev('('+function(){
     const dlg=document.getElementById('strideLargeViewer'),img=dlg.querySelector('.stride-atlas-image');
     const old=img.closest('.stride-atlas-pose').style.getPropertyValue('--stride-pose-left');
     dlg.querySelector('button[aria-label="Image suivante"]').click();
     const shifted=img.closest('.stride-atlas-pose').style.getPropertyValue('--stride-pose-left');
     return {sameImage:dlg.querySelector('.stride-atlas-image')===img,shifted:old!==shifted,text:dlg.querySelector('footer span').textContent};
    }.toString()+')()');
    assert(step.sameImage&&step.shifted&&step.text.includes('2 / '+sample.n),'gallery frame reused without placeholder flash: '+sample.k);
    for(let j=0;j<30;j++){
     let phase=await ev("document.querySelector('#strideLargeViewer footer span')?.textContent");
     if(phase!==step.text)break;
     if(j===29)throw Error('autoplay no longer advances for '+sample.k);
     await sleep(60);
    }
   }else assert(await ev("document.querySelector('#strideLargeViewer button[aria-label=\"Image suivante\"]').hidden"));
   await ev("document.querySelector('#strideLargeViewer button[aria-label=\"Fermer\"]').click();document.querySelector('#strideExerciseInfo').close();document.querySelector('#strideActiveRestSession').close()");
   await sleep(60);
  }
  let warmCache='not run';
  if(process.env.QA_CHECK_SW==='1'){
   const cached=await ev('('+async function(){
    await qaNativeRegister('./sw.js');
    const deadline=Date.now()+10000;
    while(!navigator.serviceWorker.controller&&Date.now()<deadline)await new Promise(r=>setTimeout(r,50));
    if(!navigator.serviceWorker.controller)throw Error('candidate service worker did not claim the page');
    const hex=async response=>response?Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',await response.arrayBuffer())),n=>n.toString(16).padStart(2,'0')).join(''):'';
    const img='./exercise-art/viren-v1/emerald-leg-r2.webp';
    const response=await fetch(img,{cache:'reload'});
    if(!response.ok)throw Error('could not warm Leg Press');
    return {image:await hex(response), cachedImage:await hex(await caches.match(img)),
     css:await hex(await caches.match(document.querySelector('link[href*="stride-session-ui.css"]').href)),
     js:await hex(await caches.match(document.querySelector('script[src*="stride-session-ui.js"]').src)),
     index:await hex(await caches.match('./index.html')),keys:await caches.keys()};
   }.toString()+')()');
   const h=file=>require('node:crypto').createHash('sha256').update(fs.readFileSync(path.join(root,file))).digest('hex');
   assert.equal(cached.image,h('exercise-art/viren-v1/emerald-leg-r2.webp'));
   assert.equal(cached.cachedImage,cached.image);
   assert.equal(cached.css,h('stride-session-ui.css'));
   assert.equal(cached.js,h('stride-session-ui.js'));
   assert.equal(cached.index,h('index.html'));
   const before=artHits;
   artOriginDisabled=true;
   const safe=await ev('('+async function(){
    const a=await fetch('./exercise-art/viren-v1/emerald-leg-r2.webp',{cache:'reload'});
    return [a.ok,a.headers.get('Content-Type'),(await a.arrayBuffer()).byteLength];
   }.toString()+')()');
   assert.deepEqual(safe,[true,'image/webp',fs.statSync(path.join(root,'exercise-art/viren-v1/emerald-leg-r2.webp')).size]);
   assert.equal(artHits,before,'hot service worker media should not hit the unavailable origin');
   warmCache={reused:true,cacheNames:cached.keys,index:cached.index,css:cached.css,js:cached.js};
  }
  let warmUpdate='not run';
  if(process.env.QA_PREVIOUS_ROOT){
   const oldRoot=path.resolve(process.env.QA_PREVIOUS_ROOT);
   assert.equal(fs.readFileSync(path.join(oldRoot,'VERSION'),'utf8').trim(),'1.0.190');
   assert.equal(fs.readFileSync(path.join(oldRoot,'BUILD_REVISION'),'utf8').trim(),'r243');
   await ev('(async()=>{for(const r of await navigator.serviceWorker.getRegistrations())await r.unregister();for(const id of await caches.keys())await caches.delete(id);localStorage.clear();})()');
   await ask('Page.navigate',{url:'about:blank'});
   artOriginDisabled=false;servingRoot=oldRoot;
   await ask('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});
   const live='http://127.0.0.1:'+server.address().port+'/';
   await ask('Page.navigate',{url:live+'?previous=1'});
   const ready=async version=>{
    for(let i=0;i<80;i++){
     if(await ev("document.querySelector('meta[name=application-version]')?.content==="+JSON.stringify(version)+"&&typeof strideFinishExerciseRest==='function'"))return;
     await sleep(100);
    }
    throw Error('version '+version+' not initialized');
   };
   await ready('1.0.190');
   await ev('('+install.toString()+')()');
   await ev("qa('Programme fictif r243 conservé',{keys:['press','row','pec','tri']});save()");
   const args=await ev('qaSnapshot()');
   await ev('qaNativeRegister("./sw.js")');
   const cacheKeys=async (rev,retired='')=>{
    let keys=[];
    for(let i=0;i<100;i++){
     keys=await ev('caches.keys()');
     if(keys.some(k=>k.includes(rev))&&(!retired||keys.every(k=>!k.includes(retired)))&&await ev('!!navigator.serviceWorker.controller'))return keys;
     await sleep(100);
    }
    throw Error('worker '+rev+' not activated: '+JSON.stringify(keys));
   };
   const before=await cacheKeys('1.0.190-r243');
   const artPath='./exercise-art/viren-v1/emerald-leg-r2.webp';
   await ev("(async()=>{const c=await caches.open('stride-demo-illustrations-v7-1');await c.put("+JSON.stringify(artPath)+",new Response('not a WebP',{headers:{'Content-Type':'image/webp'}}));})()");
   await ask('Network.clearBrowserCache');
   const originBeforeRepair=artHits;
   servingRoot=root;
   await ev("(async()=>{const r=await navigator.serviceWorker.getRegistration();await r.update()})()");
   const after=await cacheKeys('1.0.191-r244','1.0.190-r243');
   await ask('Page.reload',{ignoreCache:false});
   await ready('1.0.191');await cacheKeys('1.0.191-r244','1.0.190-r243');
   assert(await ev('!!navigator.serviceWorker.controller'),'candidate reload bypassed service worker');
   await ask('Network.setBypassServiceWorker',{bypass:false});
   const poison=await ev("(async()=>{const c=await caches.open('stride-demo-illustrations-v7-1');const r=await c.match(new URL("+JSON.stringify(artPath)+",location.href),{ignoreVary:true});return r?.text()})()");
   assert.equal(poison,'not a WebP','missing pre-existing corrupt MEDIA key before opening exercise');
   const resumed=await ev('('+function(){
    show('train');
    const p=localStorage.getItem(profileKey),a=JSON.parse(p).items.fixture.data.active;
    const rect=document.querySelector('.stride-rest-action-tiles>button').getBoundingClientRect();
    const before={plan:[...a.plan],rest:a.rest,work:a.i,s:a.s,logs:a.logs.length,done:d.program.completed,history:d.history.length};
    const control=[...document.querySelectorAll('.stride-rest-view button')].find(x=>x.textContent.trim()==='Voir la séance');
    control.click();return {before,square:Math.abs(rect.height-rect.width)<2,opened:document.getElementById('strideActiveRestSession').open};
   }.toString()+')()');
   assert.deepEqual(resumed.before,args,'warm update changed the in-progress programme, series or deadline');
   assert(resumed.square&&resumed.opened,'upgraded rest screen could not be opened');
   await ev('('+function(){
    d.theme='green';d.powerCharacter='male';strideExerciseInfo('leg');
   }.toString()+')()');
   let repaired=false,lastRepair=[];
   for(let j=0;j<50&&!repaired;j++){
    lastRepair=await ev("[...document.querySelectorAll('#strideExerciseInfo .stride-atlas-frame')].map(e=>{const i=e.querySelector('img');return [e.dataset.poseState,i?.naturalWidth,i?.naturalHeight,i?.src,i?.dataset.poseRetried]})");
    repaired=lastRepair.length===2&&lastRepair.every(([state,width,height])=>state==='ready'&&width===1536&&height===768);
    if(!repaired)await sleep(50);
   }
   assert(repaired,'could not repair the cached but undecodable r243 image: '+JSON.stringify({lastRepair,originHits:artHits-originBeforeRepair}));
   assert(lastRepair.some(([, , , src,retried])=>src?.startsWith('blob:')&&retried==='1'),'valid image was not produced by atlas repair');
   assert.equal(artHits-originBeforeRepair,1,'an invalid shared atlas needs exactly one origin repair');
   const healthyPath='./exercise-art/lab-192290/emerald-h-bike-fixed-r4.webp';
   const imageHash=path=>require('node:crypto').createHash('sha256').update(fs.readFileSync(path)).digest('hex');
   const canonical=await ev('('+async function(paths){
    await fetch(paths[1],{cache:'reload'});
    const media=await caches.open('stride-demo-illustrations-v7-1');
    return await Promise.all(paths.map(async path=>{
     const r=await media.match(new URL(path,location.href),{ignoreVary:true});
     return r?Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',await r.arrayBuffer())),b=>b.toString(16).padStart(2,'0')).join(''):'';
    }));
   }.toString()+')('+JSON.stringify([artPath,healthyPath])+')');
   assert.deepEqual(canonical,[imageHash(path.join(root,artPath)),imageHash(path.join(root,healthyPath))],'canonical MEDIA keys after repair');
   const expectedArtHits=artHits;
   simulatedOriginOffline=true;
   try{
    await ask('Page.reload',{ignoreCache:false});await ready('1.0.191');
    assert(await ev('!!navigator.serviceWorker.controller'),'offline reload lost its worker');
    const offline=await ev('('+async function(paths){
     return await Promise.all(paths.map(async path=>{
      const r=await fetch(path,{cache:'reload'});
      return r.ok?Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',await r.arrayBuffer())),b=>b.toString(16).padStart(2,'0')).join(''):'';
     }));
    }.toString()+')('+JSON.stringify([artPath,healthyPath])+')');
    assert.deepEqual(offline,canonical,'repaired and healthy media unavailable after offline restart');
    assert.equal(artHits,expectedArtHits,'offline restart reached origin for cached artwork');
   }finally{simulatedOriginOffline=false;}
   warmUpdate={from:before,to:after,profilePreserved:true,restDeadlinePreserved:true,corruptAssetRepaired:true,targetedFetches:1,offlineReload:true};
  }
  assert.deepEqual(failures,[]);
  console.log(JSON.stringify({checks,sizes,warmCache,warmUpdate,artwork:['Viren','Sylva','Azura','Vespera','1/2/3/4 phases','galerie/auto','fallback entier'],network:'loopback only',device:'Chromium emulation; not physical iPhone'}));
 }finally{
  if(ws?.readyState===WebSocket.OPEN)ws.send(JSON.stringify({id:-1,method:'Browser.close'}));
  if(chrome&&chrome.exitCode===null&&chrome.signalCode===null){
   const exited=new Promise(resolve=>chrome.once('exit',resolve));
   await Promise.race([exited,sleep(750)]);
   if(chrome.exitCode===null&&chrome.signalCode===null){chrome.kill();await Promise.race([exited,sleep(2000)]);}
   if(chrome.exitCode===null&&chrome.signalCode===null){chrome.kill('SIGKILL');await Promise.race([exited,sleep(1000)]);}
  }
  ws?.close();server.close();server.closeAllConnections?.();
  try{fs.rmSync(dir,{recursive:true,force:true,maxRetries:10,retryDelay:100});}
  catch(error){if(!['EBUSY','ENOTEMPTY'].includes(error?.code))throw error;console.warn('Disposable Chrome profile cleanup deferred to the isolated runner:',error.code);}
 }
})().catch(err=>{console.error(err);process.exitCode=1;});
