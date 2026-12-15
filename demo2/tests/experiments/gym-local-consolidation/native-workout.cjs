'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),http=require('node:http'),{spawn}=require('node:child_process');
const root=path.resolve(process.argv[2]);
const mime={'.html':'text/html','.js':'application/javascript','.mjs':'application/javascript','.css':'text/css','.json':'application/json','.webmanifest':'application/manifest+json','.svg':'image/svg+xml','.webp':'image/webp','.png':'image/png'};
const srv=http.createServer((q,s)=>{let p=path.join(root,new URL(q.url,'http://127.0.0.1').pathname);if(p.endsWith('/'))p+='index.html';if(!p.startsWith(root+'/')||!fs.existsSync(p)||!fs.statSync(p).isFile()){s.writeHead(404).end();return} s.setHeader('content-type',mime[path.extname(p)]||'application/octet-stream');fs.createReadStream(p).pipe(s)});
const port=process.env.CDP_PORT||9980;
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 await new Promise(r=>srv.listen(0,'127.0.0.1',r));
 const testProfile=fs.mkdtempSync('/tmp/onestride-connected-isolated-');
 const child=spawn(path.resolve('local-browser/chrome-headless-shell-linux64/chrome-headless-shell'),['--no-sandbox','--disable-dev-shm-usage','--remote-debugging-port='+port,'--user-data-dir='+testProfile,'about:blank'],{stdio:'ignore'});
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
 await ask('Page.addScriptToEvaluateOnNewDocument',{source:"if('serviceWorker' in navigator)navigator.serviceWorker.register=()=>Promise.resolve();"});
 await ask('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});
 await ask('Page.navigate',{url:'http://127.0.0.1:'+srv.address().port});
 for(let i=0;i<80;i++){if(await ev("typeof strideRouteProgramAt==='function' && typeof strideHomePreview==='function'"))break;await sleep(100)}
 const result=await ev(`(async()=>{
  const DAY=86400000,base=Date.UTC(2026,7,5,14),venue='Salle synthétique';
  let clock=base;Date.now=()=>clock;
  window.OneStrideAccount={queue(){}};window.confirm=()=>true;window.alert=s=>{ throw Error('Alerte : '+s); };
  const make=(f,slot)=>({id:'cycle-test',name:'Cycle fictif',focus:'muscle',secondary:[],frequency:f,weeks:8,completed:2*f+slot,total:8*f,started:base-16*DAY,sessions:[],changes:[]});
  function reset(p,mins){
   document.querySelectorAll('dialog[open]').forEach(x=>x.remove());
   d={name:'Profil fictif',history:[],programHistory:[],health:[],photos:[],settings:{},active:null,focus:p.focus,secondary:[],level:'advanced',preferredFrequency:p.frequency,birthDate:'1990-01-01',gym:venue,coachScreen:'none',lastDuration:mins,readiness:[],externalSports:[],strideGymConfirmed:true,strideGoalsConfirmed:true,program:p};
   gyms[venue]={present:Object.keys(E).filter(k=>!k.startsWith('strideVid_')&&!k.startsWith('strideWarm')),absent:[]};profiles.items={fixture:{name:d.name,data:d}};profiles.current='fixture';
  }
  const findings=[];
  for(const [f,duration] of [[3,45],[4,60],[5,90],[6,60]]){
   clock=base;
   let key, slot;
   for(let j=0;j<f;j++){
    reset(make(f,j),duration);
    const x=coachPrescription(duration,d.program,clock);
    key=x.plan.find(k=>!isTimed(k)&&!strideTimedSeries(k)&&!strideCompound(k)&&exercisePresent(k)&&x.details[k]?.sets===3&&/^\\d+[–-]\\d+$/.test(x.details[k].reps)&&!['assistpull','assistdip'].includes(k));
    if(key){slot=j;break}
   }
   if(!key)throw Error('Aucun accessoire pour '+f);
   const p=d.program,historyResults=[];
   for(let turn=0;turn<4;turn++){
    clock=base+turn*8*DAY;
    p.completed=(turn+2)*f+slot; // Omit intervening workouts in the fixture, not in the app.
    show('journey');
    const before=JSON.stringify(d.history),expected=strideRouteProgramAt(p,p.completed,duration);
    strideUpcomingSession();
    const modal=document.getElementById('strideUpcomingSession');
    const previewText=modal?.textContent||'';
    modal?.remove();
    show('home');
    const picker=document.getElementById('duration');if(picker)picker.value=String(duration);
    await start();
    if(!d.active)throw Error('Pas de démarrage : '+JSON.stringify([...document.querySelectorAll('dialog[open]')].map(e=>e.textContent)));
    const samePlan=JSON.stringify(d.active.plan)===JSON.stringify(expected.plan);
    if(!samePlan||JSON.stringify(d.active.originalPrescription)!==JSON.stringify(expected.details))throw Error('Aperçu différent du lancement pour '+key);
    const pres=structuredClone(d.active.originalPrescription),steps=[];
    let guard=0;
    while(d.active.i<d.active.plan.length){
     if(++guard>120)throw Error('Boucle '+turn+' '+d.active.i+' '+d.active.s+' '+d.active.logs.length);
     const a=d.active,k=a.plan[a.i];
     if(a.rest){clock=Math.max(clock,a.rest+100);document.querySelector('[onclick="strideFinishExerciseRest(d.active)"]')?.click();show('train');}
     if(strideUsesEffortClock(k)){
      const button=document.querySelector('[onclick="strideCardioPrimary()"]');
      if(!button)throw Error('Pas de bouton chrono : '+k);
      button.click();
      if(!d.active.cardioTimer)throw Error('Chrono absent : '+k);
      clock=d.active.cardioTimer.end+1000;updateCardio();
      button.click();
     }else{
      const no=a.s+1, current=a.prescription[k],lo=Number(String(current.reps).match(/^\\d+/)?.[0]||10);
      document.getElementById('kg').value='20';
      document.getElementById('reps').value=String(k===key&&turn<2&&no>1?lo-no+1:lo);
      document.getElementById('feel').value=k===key&&turn<2?'hard':'normal';
      document.getElementById('strideWorkSetAction').click();
      if(k===key)steps.push(no);
      // Leave to Home and use the normal launch path to resume after a validated set.
      if(turn===2&&k===key&&no===1){
       const snapshot=JSON.stringify(d.active);
       show('home');await start();
       if(JSON.stringify(d.active)!==snapshot)throw Error('Reprise altérée');
      }
     }
     if(a.partial||a.logs.length>150)throw Error('Abandon inattendu '+k);
    }
    clock=Math.max(clock,d.active.rest+100);document.querySelector('[onclick="strideFinishExerciseRest(d.active)"]')?.click();show('train');
    if(!document.getElementById('feedbackdialog'))finish();
    document.getElementById('fd').value=turn<2?'hard':'normal';
    document.getElementById('ff').value=turn<2?'high':'medium';
    const button=document.querySelector('#feedbackdialog [onclick="commitFeedback()"]');
    if(!button)throw Error('Pas de bouton bilan');
    button.click();
    const h=d.history.at(-1),past=JSON.stringify(d.history.slice(0,-1));
    if(before!==past||sessionStatus(h)!=='complete'||h.originalPrescription[key].sets!==steps.length||
        h.feedback.fatigue!==(turn<2?'high':'medium')||JSON.stringify(h.originalPrescription)!==JSON.stringify(pres))
      throw Error('Journal incohérent '+JSON.stringify({turn,steps,k:key,status:sessionStatus(h),dose:h.originalPrescription[key]}));
    show('history');sessionDetail(d.history.length-1);
    const card=[...document.querySelectorAll('.exercisehistory')].find(e=>e.querySelector('h3')?.textContent===strideRouteExerciseName(key));
    if(!card?.querySelector('.journal-target')?.textContent.includes(steps.length+' / '+steps.length))
      throw Error('Journal non affiché '+key);
    historyResults.push({captured:steps,sets:pres[key].sets,marker:!!pres[key].strideLocalConsolidation,kind:h.sessionKind,
     linksToSession:h.sessionNumber,previewNote:previewText.includes('Une série de moins')});
   }
   findings.push({f,duration,key,historyResults});
  }
  return findings;
 })()`);
 assert.equal(result.length,4);assert.deepEqual(failures,[]);console.log(JSON.stringify(result));
 }finally{child.kill();srv.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
