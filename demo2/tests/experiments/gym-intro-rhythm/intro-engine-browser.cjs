'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),http=require('node:http'),{spawn}=require('node:child_process');
const root=path.resolve(process.argv[2]), debugPort=Number(process.env.INTRO_TEST_PORT)||9953, durations=process.env.INTRO_TEST_LIMITS==='1'?[15,20,25,120]:[30,45,60,90];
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
 const rows=await ev(`(()=>{
  const t0=Date.UTC(2026,11,14,18),day=86400000, rows=[],clock=Date.now;
  const equipment=Object.keys(E).filter(k=>!k.startsWith('strideVid_')&&!k.startsWith('strideWarm'));
  const venues={full:equipment,limited:['bike','leg','ham','hip','dead','pal'],ordinary:['bike','press','row','leg','ham','hip','lat','pec','curl','dead','pal','hack']};
  const daySets={4:[1,2,4,6],5:[1,2,3,5,6],6:[1,2,3,4,5,6]};
  try {
   for(const f of [4,5,6])for(const level of ['regular','advanced'])for(const experience of ['new','returning','familiar','unspecified'])for(const focus of ['balanced','muscle'])for(const duration of ${JSON.stringify(durations)})for(const context of ['full','ordinary','limited','explicit','active','existing']){
    const gym='Salle fictive',cycles=4;
    d={name:'Profil fictif',history:[],programHistory:[],health:[],photos:[],settings:{},active:null,focus,secondary:[],level,
      strideResistanceExperience:experience,stridePreferredWeekdays:daySets[f],preferredFrequency:f,birthDate:'1988-01-01',gym,coachScreen:'none',lastDuration:duration,
      readiness:[],externalSports:[],strideGymConfirmed:true,strideGoalsConfirmed:true};
    const present=venues[context]||venues.full;
    gyms[gym]={present,absent:equipment.filter(k=>!present.includes(k))};profiles.items={fixture:{name:d.name,data:d}};profiles.current='fixture';
    Date.now=()=>t0;
    const p=strideProgramDraft(cycles,f,null,t0,'fixture');d.program=p;
    if(context==='explicit'){delete p.strideWeekStrategy;p.coachSplit='anchors';}
    if(context==='active') {delete p.strideWeekStrategy;d.active={plan:['press'],programId:p.id,prescription:{press:{sets:3}},i:0,s:1,logs:[]};}
    if(context==='existing'){delete p.strideWeekStrategy;p.sessions=[{feedback:{difficulty:'normal',fatigue:'normal'}}];p.completed=1;}
    const control=context==='active'||context==='explicit'||context==='existing'||f===4||!['new','returning'].includes(experience)||context==='limited';
    const checks=control?f:cycles*f,steps=[];
    for(let i=0;i<checks;i++){
     const now=t0+(Math.floor(i/f)*7+(p.strideWeekdays[i%f]||0))*day+day;
     Date.now=()=>now;p.completed=context==='existing'?i+1:i;
     const before=JSON.stringify(d),spec=strideRouteProgramAt(p,p.completed,duration);
     if(JSON.stringify(d)!==before)throw Error('preview mutation');
     const resistance=spec.plan.filter(k=>!isTimed(k));const req=(spec.valid?spec.plan:[]).every(k=>safeAvailable(k));
     const groups=[...new Set(resistance.map(muscleFor))].sort();
     const estimated=(spec.plan||[]).reduce((a,k)=>a+(spec.details[k]?.minutes||0),0);
     steps.push({kind:spec.kind,valid:spec.valid,recovery:spec.kind==='recovery',why:spec.reason||'',resistance,groups,minutes:estimated,available:req,
      sets:resistance.reduce((a,k)=>a+(spec.details[k]?.sets||0),0)});
    }
    rows.push({f,level,experience,focus,duration,context,control,strategy:p.strideWeekStrategy||'',steps});
   }
   return rows;
  }finally{Date.now=clock}
 })()`);
 assert.equal(rows.length,1152);assert.deepEqual(failures,[]);console.log(JSON.stringify(rows));
 }finally{child.kill();srv.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
