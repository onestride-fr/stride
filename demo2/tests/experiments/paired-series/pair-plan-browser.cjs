'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),http=require('node:http'),{spawn}=require('node:child_process');
const root=path.resolve(process.argv[2]);
const crypto=require('node:crypto');
for(const [file,sha] of Object.entries({'index.html':'f57c57fad117f54cbd6b2d935d08b5101206517976356bae446f90e33fc79650','sw.js':'45fed269c0acd657e27649b1692a5d1eb32c3dd7d93a91aabed884fa845fff1b'})){
 assert.equal(crypto.createHash('sha256').update(fs.readFileSync(path.join(root,file))).digest('hex'),sha,file+' baseline');
}

const mime={'.html':'text/html','.js':'application/javascript','.mjs':'application/javascript','.css':'text/css','.json':'application/json','.webmanifest':'application/manifest+json','.svg':'image/svg+xml','.webp':'image/webp','.png':'image/png'};
const srv=http.createServer((q,s)=>{let p=path.join(root,new URL(q.url,'http://127.0.0.1').pathname);if(p.endsWith('/'))p+='index.html';if(!p.startsWith(root+'/')||!fs.existsSync(p)||!fs.statSync(p).isFile()){s.writeHead(404).end();return} s.setHeader('content-type',mime[path.extname(p)]||'application/octet-stream');fs.createReadStream(p).pipe(s)});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 await new Promise(r=>srv.listen(0,'127.0.0.1',r));
 const testProfile=fs.mkdtempSync('/tmp/onestride-connected-isolated-');
 const child=spawn(path.resolve('local-browser/chrome-headless-shell-linux64/chrome-headless-shell'),['--no-sandbox','--disable-dev-shm-usage','--remote-debugging-port=9953','--user-data-dir='+testProfile,'about:blank'],{stdio:'ignore'});
 try{
 let tab;
 for(let i=0;i<60;i++){try{tab=(await(await fetch('http://127.0.0.1:9953/json/list')).json()).find(x=>x.type==='page');if(tab)break;}catch{}await sleep(100)}assert(tab);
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
 const modules=Object.fromEntries(['pair-machine','session-adapter','pair-admission','pair-plan'].map(name=>[name,fs.readFileSync(path.join(__dirname,name+'.cjs'),'utf8')]));
 const wrapped=Object.entries(modules).map(([k,v])=>JSON.stringify('./'+k+'.cjs')+':(require,module,exports)=>{'+v+'\n}').join(',');
 await ev(`globalThis.pairPlan=(()=>{const modules={${wrapped}}, cache={};const require=k=>{if(cache[k])return cache[k].exports;const m=cache[k]={exports:{}};modules[k](require,m,m.exports);return m.exports};return require('./pair-plan.cjs')})()`);
 const results=await ev(`(async()=>{
  const base=Date.UTC(2026,11,15,12),day=86400000, rows=[], clock=Date.now;
  const keys=Object.keys(E),kin=['bike','dbpress','dbrow','rdl','split-squat','lateral','stepup','plank','curl'];
  const schedules={2:[0,3],3:[0,2,4],4:[0,1,3,5],5:[0,1,2,4,5],6:[0,1,2,3,4,6]};
  let exemplar=null,slots=0,proposed=0,adjacent=0,invalid=0;
  try {
   for(const f of [2,3,4,5,6])for(const focus of ['muscle','upper','balanced'])for(const duration of [35,45,60,90])for(const mode of ['unrestricted','novice','limited','station-lost']){
    const gym='Salle fictive',weeks=4,p={id:[mode,focus,f,duration].join('-'),name:'Cycle fictif',focus,secondary:[],frequency:f,weeks,completed:0,total:weeks*f,started:base-28*day,sessions:[],changes:[]};
    d={name:'Profil fictif',history:[],programHistory:[],health:[],photos:[],settings:{},active:null,focus,secondary:[],level:'advanced',preferredFrequency:f,birthDate:'1990-01-01',gym,coachScreen:'none',lastDuration:duration,readiness:[],externalSports:[],strideGymConfirmed:true,strideGoalsConfirmed:true,program:p};
    gyms[gym]={present:kin.filter(k=>keys.includes(k)),absent:keys.filter(k=>!kin.includes(k))};profiles.items={fixture:{name:d.name,data:d}};profiles.current='fixture';
    let count=0,positions=0,starts=0;
    for(let i=0;i<weeks*f;i++){
     const now=p.started+(Math.floor(i/f)*7+schedules[f][i%f])*day+day;
     Date.now=()=>now;
     if(mode==='station-lost'&&i>=2*f){gyms[gym].present=gyms[gym].present.filter(k=>k!=='dbrow');if(!gyms[gym].absent.includes('dbrow'))gyms[gym].absent.push('dbrow');}
     const spec=strideRouteProgramAt(p,p.completed,duration);
     slots++;if(!spec.valid||spec.supplemental){invalid++;continue;}
     const a=spec.plan.indexOf('dbpress'); if(a>=0&&spec.plan[a+1]==='dbrow'){positions++;adjacent++;}
     const before=JSON.stringify(d),ctx={now,program:p,history:d.history,dayKey:localDay,healthEvidence:strideHistoryHealthSignal,
      stationListed:k=>exercisePresent(k)&&safeAvailable(k),level:d.level,age:strideAge(),safety:mode==='limited'?'pain':'clear',
      liftingExperience:mode==='novice'?'new':'familiar',energy:'ready',noUpcomingEvent:true,gym,minutes:duration,place:'gym',
      timeConstrained:true,sessionOpen:false};
     const offer=pairPlan.proposePair(spec,ctx);
     if(JSON.stringify(d)!==before)throw Error('preview mutation');
     if(offer){
      count++;proposed++;
      if(mode==='limited'||mode==='novice'||mode==='station-lost'&&i>=2*f)throw Error('unsafe offer');
      if(!exemplar&&mode==='unrestricted'){
       const panel=document.createElement('select');panel.id='duration';panel.innerHTML='<option value="'+duration+'">'+duration+'</option>';document.body.appendChild(panel);
       await start();panel.remove();const a=d.active;
       if(!a||!pairPlan.matchesPlan(offer,a)||a.coachPair||a.logs.length||JSON.stringify(a.plan)!==JSON.stringify(spec.plan))throw Error('native start mismatch');
       exemplar={p:p.id,i,kind:spec.kind,pair:offer.moves,rounds:offer.rounds,blockSeconds:offer.blockSeconds,plan:a.plan,classicNativeStart:true};
       d.active=null;starts++;
      }
     }
     const logs=spec.plan.filter(k=>!isTimed(k)).flatMap(k=>{const dose=spec.details[k],parts=String(dose.reps||'').match(/[0-9]+/g)?.map(Number)||[8,12];
      return Array.from({length:dose.sets},(_,j)=>({k,reps:parts[0],kg:14,feel:'normal',setNumber:j+1,gym,status:'complete'}));
     });
     const h={gym,programId:p.id,sessionNumber:p.completed+1,sessionKind:spec.kind,start:now-45*60000,end:now,
      originalPlan:[...spec.plan],originalPrescription:structuredClone(spec.details),logs,feedback:{fatigue:'normal',difficulty:'normal'}};
     d.history.push(h);p.completed++;p.sessions.push(h);
    }
    rows.push({f,focus,duration,mode,positions,count,starts});
   }
   return {slots,invalid,adjacent,proposed,exemplar,rows};
  }finally{Date.now=clock}
 })()`);
 assert.equal(results.rows.length,240);assert.equal(results.slots,3840);assert.deepEqual(failures,[]);
 assert(results.proposed>0);assert(results.exemplar?.classicNativeStart);
 console.log(JSON.stringify(results));
 }finally{child.kill();srv.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
