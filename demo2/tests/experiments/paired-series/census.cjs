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
 const rows=await ev(`(()=>{
  const t0=Date.UTC(2026,7,3,14),day=86400000,rows=[];
  // Profile names are scenario labels, not real user information.
  const cases=[
   {id:'perte-et-pectoraux',focus:'fat',secondary:['chest'],level:'beginner',f:2,target:['chest']},
   {id:'fessiers-et-rappel-haut',focus:'glutes',secondary:['upper'],level:'regular',f:3,target:['glutes']},
   {id:'handball-et-course',focus:'sport',secondary:['strength'],level:'advanced',f:3,target:[],sports:'handball et course à pied',sf:3},
   {id:'hypertrophie-avancee',focus:'muscle',secondary:[],level:'advanced',f:4,target:[]},
   {id:'force-et-muscle',focus:'strength',secondary:['muscle'],level:'advanced',f:4,target:[]},
   {id:'hypertrophie-cinq',focus:'muscle',secondary:['balanced'],level:'advanced',f:5,target:[],strategy:'balanced-five'},
   {id:'hypertrophie-six',focus:'muscle',secondary:['balanced'],level:'advanced',f:6,target:[]},
   {id:'plein-corps-court',focus:'balanced',secondary:[],level:'regular',f:2,target:[]},
   {id:'ppl-choisi',focus:'muscle',secondary:[],level:'advanced',f:3,target:[],split:'ppl'}
  ];
  const schedules={2:[0,3],3:[0,2,4],4:[0,1,3,5],5:[0,1,2,4,5],6:[0,1,2,3,4,6]};
  const allKeys=Object.keys(E).filter(k=>!k.startsWith('strideVid_')&&!k.startsWith('strideWarm'));
  for(const z of cases)for(const weeks of [4,8,12])for(const duration of [35,60,90])for(const scenario of ['suivi','fatigue','inventaire']){
   const venue='Salle fictive',p={id:z.id,focus:z.focus,secondary:z.secondary,frequency:z.f,weeks,completed:0,total:weeks*z.f,started:t0-day,sessions:[],changes:[],
    ...(z.strategy?{strideWeekStrategy:z.strategy}:{}),coachSplit:z.split||'',sports:z.sports||'',sportFrequency:z.sf||0};
   d={name:'Profil fictif',history:[],programHistory:[],health:[],photos:[],settings:{},active:null,focus:z.focus,secondary:z.secondary,level:z.level,preferredFrequency:z.f,birthDate:'1990-01-01',gym:venue,coachScreen:'none',lastDuration:duration,
    readiness:[],externalSports:[],strideGymConfirmed:true,strideGoalsConfirmed:true,program:p};
   gyms[venue]={present:allKeys,absent:[]};profiles.items={fixture:{name:d.name,data:d}};profiles.current='fixture';
   const row={id:z.id,level:z.level,weeks,duration,scenario,method:methodFor(p),schedule:weekKinds(p),steps:[],issues:[]};
   for(let i=0;i<weeks*z.f;i++){
    const w=Math.floor(i/z.f),dayIx=schedules[z.f][i%z.f];
    const now=t0+(w*7+dayIx)*day;
    const external=i%z.f===0&&z.sf>0;
    if(external)d.externalSports.push({type:w%2?'team':'running',date:now-8*3600000,minutes:60,effort:scenario==='fatigue'?'hard':'moderate'});
    const absent=scenario==='inventaire'&&w>=Math.floor(weeks/2)?['press','dbpress','barbench','hip','hipglute','leg','hack','lat','row']:[];
    gyms[venue]={present:allKeys.filter(k=>!absent.includes(k)),absent};
    const before=JSON.stringify(d),spec=coachPrescription(duration,p,now);
    if(before!==JSON.stringify(d))row.issues.push([i,'mutation']);
    const step={i,w,kind:spec.kind,reason:spec.reason||'',valid:spec.valid,recovery:spec.kind==='recovery',plan:spec.plan,
     elapsed:spec.plan.reduce((n,k)=>n+spec.details[k].minutes,0),strength:[],extra:external,unavailable:absent};
    const keys=spec.plan.filter(k=>!isTimed(k));
    if(spec.valid&&(step.elapsed>duration+.001||spec.plan.some(k=>!safeAvailable(k))||!spec.plan.length))row.issues.push([i,'contrainte']);
    if(!spec.valid&&!spec.warnings?.length)row.issues.push([i,'sans explication']);
    for(const k of keys){const a=spec.details[k];step.strength.push({k,muscle:muscleFor(k),pattern:movementPatterns[k],sets:a.sets,reps:a.reps,rest:a.rest,phase:a.strengthPhase||''});}
    if(spec.valid&&!spec.supplemental){
     const partial=scenario==='fatigue'&&w>0&&i%7===0;
     const logs=keys.flatMap(k=>{const dose=spec.details[k],parts=String(dose.reps||'').match(/[0-9]+/g)?.map(Number)||[8,12],hi=parts.at(-1),lo=parts[0],feel=partial?'hard':'normal';
      return Array.from({length:Math.max(1,dose.sets-(partial?1:0))},(_,j)=>({k,reps:partial?lo:Math.min(hi,lo+w),kg:30,feel,setNumber:j+1,gym:d.gym,date:now,status:partial?'partial':'complete'}));});
     const h={gym:d.gym,programId:p.id,sessionNumber:p.completed+1,sessionKind:spec.kind,start:now-40*60000,end:now,originalPlan:[...spec.plan],originalPrescription:structuredClone(spec.details),logs,partial,feedback:{fatigue:partial?'high':'normal',difficulty:partial?'hard':'normal'}};
     d.history.push(h);if(!partial){p.completed++;p.sessions.push(h);}
    }
    row.steps.push(step);
   }
   rows.push(row);
  }
  return rows.map(({id,weeks,duration,scenario,steps,issues})=>({id,weeks,duration,scenario,slots:steps.length,first:steps.find(s=>s.plan.includes('dbpress')&&s.plan.includes('dbrow'))??null,
      adjacent:steps.filter(s=>s.plan.indexOf('dbpress')>=0&&s.plan[s.plan.indexOf('dbpress')+1]==='dbrow').length,
      sameSession:steps.filter(s=>s.plan.includes('dbpress')&&s.plan.includes('dbrow')).length, issues}));
 })()`);
 assert.equal(rows.length,243);assert.deepEqual(failures,[]);console.log(JSON.stringify(rows));
 }finally{child.kill();srv.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
