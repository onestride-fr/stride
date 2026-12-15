'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),http=require('node:http'),{spawn}=require('node:child_process');
const root=path.resolve(process.argv[2]), debugPort=Number(process.env.INTRO_TEST_PORT)||9980;
const mime={'.html':'text/html','.js':'application/javascript','.mjs':'application/javascript','.css':'text/css','.json':'application/json','.webmanifest':'application/manifest+json','.svg':'image/svg+xml','.webp':'image/webp','.png':'image/png'};
const srv=http.createServer((q,s)=>{let p=path.join(root,new URL(q.url,'http://127.0.0.1').pathname);if(p.endsWith('/'))p+='index.html';if(!p.startsWith(root+'/')||!fs.existsSync(p)||!fs.statSync(p).isFile()){s.writeHead(404).end();return} s.setHeader('content-type',mime[path.extname(p)]||'application/octet-stream');fs.createReadStream(p).pipe(s)});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 await new Promise(r=>srv.listen(0,'127.0.0.1',r));
 const testProfile=fs.mkdtempSync('/tmp/onestride-connected-isolated-');
 const child=spawn(path.resolve('local-browser/chrome-headless-shell-linux64/chrome-headless-shell'),['--no-sandbox','--disable-dev-shm-usage','--remote-debugging-port='+debugPort,'--user-data-dir='+testProfile,'about:blank'],{stdio:'ignore'});
 try{
 let tab;
 for(let i=0;i<60;i++){try{tab=(await(await fetch('http://127.0.0.1:'+debugPort+'/json/list')).json()).find(x=>x.type==='page');if(tab)break;}catch{}await sleep(100)}assert(tab);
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
 const data=await ev(`(()=>{
  const t0=Date.UTC(2026,11,14,18),day=86400000, rows=[],clock=Date.now;
  const kits={normal:['bike','press','row','leg','ham','hip','lat','pec','curl','dead','pal'],large:Object.keys(E).filter(k=>!k.startsWith('strideVid_')&&!k.startsWith('strideWarm'))};
  const daySets={5:[1,2,3,5,6],6:[1,2,3,4,5,6]};
  try {
   for(const f of [5,6])for(const experience of ['new','returning','familiar'])for(const level of ['regular','advanced'])for(const duration of [20,45,90])for(const impact of ['steady','difficult','restriction','equipment','legacy'])for(const kit of ['normal','large']){
    const gym='Salle fictive',cycles=4,present=kits[kit],olderGym='Ancienne salle fictive';
    d={name:'Profil fictif',history:[],programHistory:[],health:[],photos:[],settings:{},active:null,focus:'muscle',secondary:[],level,
      strideResistanceExperience:experience,stridePreferredWeekdays:daySets[f],preferredFrequency:f,birthDate:'1988-01-01',gym,coachScreen:'none',lastDuration:duration,
      readiness:[],externalSports:[],strideGymConfirmed:true,strideGoalsConfirmed:true};
    gyms[gym]={present,absent:Object.keys(E).filter(k=>!present.includes(k))};profiles.items={fixture:{name:d.name,data:d}};profiles.current='fixture';
    Date.now=()=>t0;
    const p=strideProgramDraft(cycles,f,null,t0,'fixture');d.program=p;
    const candidate=p.strideWeekStrategy==='gym-lifting-intro';
    if(impact==='legacy'){
     // Previously saved in an older version; an older completed entry makes the cycle immutable.
     delete p.strideWeekStrategy;p.completed=1;
     const h={gym:olderGym,programId:p.id,sessionNumber:1,start:t0-day-3600000,end:t0-day,logs:[{k:'press',reps:8,kg:20,gym:olderGym,status:'complete'}],feedback:{difficulty:'normal',fatigue:'normal'}};
     d.history.push(h);p.sessions.push(h);
    }
    const start=p.completed,steps=[];
    for(let i=p.completed;i<cycles*f;i++){
     const now=t0+(Math.floor(i/f)*7+(p.strideWeekdays[i%f]||0))*day+day;
     Date.now=()=>now;p.completed=i;
     const special=i===f+2;
     if(impact==='equipment'&&i>=f){const off=['press','row','leg','ham','hip'];gyms[gym]={present:present.filter(x=>!off.includes(x)),absent:[...new Set([...Object.keys(E).filter(k=>!present.includes(k)),...off])]};}
     if(impact==='restriction'&&special)d.coachScreen='review';
     if(impact==='restriction'&&i===f+3)d.coachScreen='none';
     if(impact==='difficult'&&special)d.readiness=[{day:localDay(now),sleep:4,sleepQuality:'poor',stress:'high',energy:'low',soreness:'high',symptoms:'no',date:now}];
     const before=JSON.stringify(d),a=strideRouteProgramAt(p,p.completed,duration);
     if(JSON.stringify(d)!==before)throw Error('preview mutation');
     const work=a.plan.filter(k=>!isTimed(k)),factor=readinessState(now).factor;
     const slot={kind:a.kind,valid:a.valid,why:a.reason||'',sets:work.reduce((n,k)=>n+a.details[k].sets,0),
      work,unsafe:work.filter(k=>!safeAvailable(k)),history:d.history.length,factor,mode:weekKinds(p).join(',')};
     if(impact==='restriction'&&special&&a.valid)throw Error('safety guard broken');
     if(slot.unsafe.length)throw Error('unsafe station in result');
     if(a.valid&&a.plan.length&&a.kind!=='recovery'){
      const partial=impact==='difficult'&&i===f;
      const logs=work.flatMap(k=>{const dose=a.details[k],parts=String(dose.reps||'').match(/[0-9]+/g)?.map(Number)||[8,12];
       return Array.from({length:Math.max(1,dose.sets-(partial?1:0))},(_,j)=>({k,reps:parts[0],kg:20,feel:partial?'hard':'normal',setNumber:j+1,gym,date:now+5*60000+j*30000,status:partial?'partial':'complete'}));
      });
      const entry={gym,programId:p.id,sessionNumber:i+1,sessionKind:a.kind,start:now,end:now+45*60000,originalPlan:[...a.plan],
       originalPrescription:structuredClone(a.details),logs,partial,feedback:{fatigue:partial?'high':'normal',difficulty:partial?'extreme':'normal'}};
      d.history.push(entry);if(!partial)p.sessions.push(entry);
     }
     steps.push(slot);
    }
    rows.push({f,experience,level,duration,impact,kit,start,candidate:candidate&&impact!=='legacy',strategy:p.strideWeekStrategy||'',steps});
   }
   return rows;
  }finally{Date.now=clock}
 })()`);
 assert.equal(data.length,360);assert.deepEqual(failures,[]);console.log(JSON.stringify(data));
 }finally{child.kill();srv.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
