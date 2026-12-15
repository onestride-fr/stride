'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),http=require('node:http'),{spawn}=require('node:child_process');
const root=path.resolve(process.argv[2]),experiment=path.resolve(process.argv[3]),crypto=require('node:crypto');
const sourceHash=crypto.createHash('sha256').update(fs.readFileSync(path.join(root,'index.html'))).digest('hex');
const patched=require('node:child_process').execFileSync(process.execPath,[experiment,path.join(root,'index.html'),'--emit-index'],{maxBuffer:3*1024*1024});
const mime={'.html':'text/html','.js':'application/javascript','.mjs':'application/javascript','.css':'text/css','.json':'application/json','.webmanifest':'application/manifest+json','.svg':'image/svg+xml','.webp':'image/webp','.png':'image/png'};
const srv=http.createServer((q,s)=>{const u=new URL(q.url,'http://127.0.0.1'); if(u.pathname==='/'&&u.searchParams.get('candidate')==='1'){s.setHeader('content-type','text/html');s.end(patched);return;} let p=path.join(root,u.pathname);if(p.endsWith('/'))p+='index.html';if(!p.startsWith(root+'/')||!fs.existsSync(p)||!fs.statSync(p).isFile()){s.writeHead(404).end();return} s.setHeader('content-type',mime[path.extname(p)]||'application/octet-stream');fs.createReadStream(p).pipe(s)});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 await new Promise(r=>srv.listen(0,'127.0.0.1',r));
 const testProfile=fs.mkdtempSync('/tmp/onestride-connected-isolated-');
 const child=spawn(process.env.CHROME_BIN||path.resolve('local-browser/chrome-headless-shell-linux64/chrome-headless-shell'),['--no-sandbox','--disable-dev-shm-usage','--remote-debugging-port=9909','--user-data-dir='+testProfile,'about:blank'],{stdio:'ignore'});
 try{
 let tab;
 for(let i=0;i<60;i++){try{tab=(await(await fetch('http://127.0.0.1:9909/json/list')).json()).find(x=>x.type==='page');if(tab)break;}catch{}await sleep(100)}assert(tab);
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


 const results={};
 for(const edition of ['baseline','candidate']){
  await ask('Page.navigate',{url:'http://127.0.0.1:'+srv.address().port+'/?candidate='+(edition==='candidate'?1:0)});
  let ready=false;
  for(let i=0;i<80;i++){if(await ev("typeof strideRouteProgramAt==='function' && typeof strideHomePreview==='function'")){ready=true;break;}await sleep(100);}
  assert(ready,'OneStride shell booted');
  results[edition]=await ev("("+(async function(){
   const day=86400000,now=Date.now(),out=[],native=[];
   for(const focus of ['back','upper','arms'])for(const level of ['beginner','regular','advanced'])for(const frequency of [3,4,5])for(const minutes of [60,75,90,105])for(const gate of ['clear','no-prior','partial','venue-mismatch','unconfirmed','duplicate','pain','unavailable','shared-prior','manual-order']){
    const label=[focus,level,frequency,minutes,gate].join('|'),gym='Salle fictive';
    const p={id:'cycle',name:'Programme fictif',focus,secondary:focus==='upper'?['back']:[],total:frequency*5,weeks:5,frequency,completed:0,sessions:[],created:now-28*day,started:now-28*day,changes:[],gym};
    d={name:'Profil fictif',history:[],programHistory:[],health:[],photos:[],settings:{},active:null,focus,secondary:p.secondary,level,preferredFrequency:frequency,birthDate:'1988-01-01',gym,coachScreen:'none',lastDuration:minutes,readiness:[],strideGymConfirmed:true,strideGoalsConfirmed:true,
     strideResistanceExperience:level==='beginner'?'new':'',program:p};
    gyms[gym]={present:['press','row','leg','ham','hip','bike','lat','shoulder','calf','pec','legext','curl','tri','pal','rear','abduct','incline','kick','facepull','lateral',...(gate==='unconfirmed'||gate==='unavailable'?[]:['eq_highpulley','eq_straightbar'])],absent:gate==='unavailable'?['straightpull']:[]};
    profiles={current:'fixture',items:{fixture:{name:d.name,data:d}}};
    const kinds=weekKinds(p), first=kinds.indexOf('upperA'),second=kinds.indexOf('upperB');
    if(first<0||second<=first){out.push({label,eligibleStructure:false,kinds});continue;}
    p.completed=frequency+first;
    const a=strideRouteProgramAt(p,p.completed,minutes), when=now-3*day;
    const logs=a.plan.filter(k=>!isTimed(k)).flatMap(k=>Array.from({length:a.details[k].sets},(_,i)=>({k,reps:Number(String(a.details[k].reps).match(/^\d+/)?.[0])||10,kg:35,setNumber:i+1,status:'complete',feel:'normal',gym,date:when-1200000})));
    const ref={programId:p.id,sessionNumber:p.completed+1,sessionKind:'upperA',gym:gate==='venue-mismatch'?'Salle différente':gym,originalGym:gym,closureKind:'finished',
     partial:gate==='partial',isSharedWorkout:gate==='shared-prior',start:when-3600000,end:when,originalPrescription:a.details,logs,feedback:{difficulty:'normal',fatigue:'normal'}};
    if(gate!=='no-prior')d.history=[ref];
    if(gate==='duplicate')d.history.push({...ref});
    if(gate==='pain')d.painExcluded=['straightpull'];
    p.completed=frequency+second;
    if(gate!=='no-prior')p.sessions=[ref];
    if(gate==='manual-order'){
     const retained=d.history;d.history=[];
     const orig=strideRouteProgramAt(p,p.completed,minutes);d.history=retained;
     d.strideSessionOrders={[strideRouteProgramKey(p,minutes)]:orig.plan.filter(k=>!strideRouteFixed(k)).slice().reverse()};
    }
    const snapshot=JSON.stringify(d), b=strideRouteProgramAt(p,p.completed,minutes);
    const valid=b.valid===true, replacement=!!b.strideBackComplement;
    if(JSON.stringify(d)!==snapshot)throw Error('preview mutation '+label);
    if(valid&&(b.plan.reduce((n,k)=>n+b.details[k].minutes,0)>minutes||!b.plan.every(safeAvailable)))throw Error('safety/duration '+label);
    const check={label,eligibleStructure:true,gate,focus,level,minutes,frequency,aCurl:a.plan.includes('curl'),aPullover:a.plan.some(k=>movementPatterns[k]==='pullover'),
     bCurl:b.plan.includes('curl'),bPullover:b.plan.some(k=>movementPatterns[k]==='pullover'),bKinds:kinds,valid,replacement,plan:b.plan,
     dose:b.details,remaining:b.remaining};
    if(replacement&&native.length<6){
     show('journey');
     document.querySelector('button[onclick="strideUpcomingSession()"]')?.click();
     const dlg=document.querySelector('#strideUpcomingSession'), note=dlg?.querySelector('[data-stride-back-week-complement]')?.textContent;
     if(!dlg?.open||!note||!dlg.textContent.includes(strideRouteExerciseName('straightpull')))throw Error('native preview missing complement '+label);
     dlg.remove();
     const after=JSON.stringify(d);if(after!==snapshot)throw Error('native preview mutation '+label);
     let launched=false;
     if(!native.length){
      // In native inventory, verify that both required items can be confirmed.
      gyms[gym].present=gyms[gym].present.filter(k=>!['eq_highpulley','eq_straightbar'].includes(k));
      if(exercisePresent('straightpull'))throw Error('unconfirmed inventory unexpectedly enabled');
      gymInventory();
      const inventory=document.getElementById('inventorydialog');
      const available=[...inventory.querySelectorAll('select')];
      const inventoryProof=[];
      for(const key of ['eq_highpulley','eq_straightbar']){
       const select=available.find(x=>x.getAttribute('onchange')?.includes(key));
       if(!select)throw Error('Missing native inventory control: '+key);
       inventoryProof.push(select.parentElement.querySelector('b')?.textContent||key);
       select.value='present';select.dispatchEvent(new Event('change'));
      }
      inventory.remove();
      if(!exercisePresent('straightpull'))throw Error('inventory confirmation not used by eligibility');
      native.inventoryProof=inventoryProof;
      show('home');document.querySelector('#duration').value=String(minutes);
      document.querySelector('button[onclick="start()"]').click();
      for(let j=0;j<90&&!d.active;j++)await new Promise(r=>setTimeout(r,25));
      if(!d.active||JSON.stringify(b.plan)!==JSON.stringify(d.active.plan)||JSON.stringify(b.details)!==JSON.stringify(d.active.prescription))
       throw Error('native start changed plan/dose '+label);
      const active=JSON.stringify(d.active);
      show('home');show('workout');
      if(active!==JSON.stringify(d.active)||JSON.stringify(d.history)!==JSON.stringify(JSON.parse(snapshot).history))
       throw Error('active/history changed while viewing workout '+label);
      launched=true;
     }
     native.push({...check,note,launched,...(launched?{inventoryProof:native.inventoryProof}:{})});
    }
    out.push(check);
   }
   return {out,native};
  }).toString()+")()");
 }
 const changed=[];
 for(let i=0;i<results.baseline.out.length;i++){
  const a=results.baseline.out[i],b=results.candidate.out[i];
  assert.equal(a.label,b.label);
  if(!b.eligibleStructure){assert.deepEqual(a,b);continue;}
  if(!b.replacement){assert.deepEqual(a,b,a.label);continue;}
  assert.equal(a.gate,'clear');assert(a.aCurl&&!a.aPullover&&a.bCurl&&!a.bPullover,a.label);
  assert(!b.bCurl&&b.bPullover,b.label);
  assert.equal(a.remaining,b.remaining,a.label);
  assert.deepEqual(a.plan.filter(k=>k!=='curl'),b.plan.filter(k=>k!=='straightpull'),a.label);
  const fields=(row)=>[row.sets,row.reps,row.rest,row.minutes];
  assert.deepEqual(fields(a.dose.curl),fields(b.dose.straightpull),a.label);
  for(const key of a.plan.filter(k=>k!=='curl'))assert.deepEqual(a.dose[key],b.dose[key],a.label);
  changed.push({label:a.label,old:a.plan,now:b.plan,dose:fields(b.dose.straightpull)});
 }
 const maybes=results.baseline.out.filter(x=>x.gate==='clear'&&['back','upper'].includes(x.focus)&&x.aCurl&&!x.aPullover&&x.bCurl&&!x.bPullover).map(x=>[x.label,x.plan]);
 assert.deepEqual(failures,[]);
 console.log(JSON.stringify({sourceHash,mobile:'Chromium emulation 390×844, HTTP loopback only',comparisons:results.baseline.out.length,
  structured:results.baseline.out.filter(x=>x.eligibleStructure).length,observedOverlap:maybes,changed,native:results.candidate.native,failures},null,2));
 if(!changed.length||!results.candidate.native.length)process.exitCode=2;
 }finally{child.kill();srv.close();fs.rmSync(testProfile,{recursive:true,force:true});}
})().catch(err=>{console.error(err);process.exitCode=1});
