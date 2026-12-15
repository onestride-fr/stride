'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),http=require('node:http'),{spawn}=require('node:child_process');
const root=path.resolve(process.argv[2]);
const mime={'.html':'text/html','.js':'application/javascript','.mjs':'application/javascript','.css':'text/css','.json':'application/json','.webmanifest':'application/manifest+json','.svg':'image/svg+xml','.webp':'image/webp','.png':'image/png'};
const srv=http.createServer((q,s)=>{let p=path.join(root,new URL(q.url,'http://127.0.0.1').pathname);if(p.endsWith('/'))p+='index.html';if(!p.startsWith(root+'/')||!fs.existsSync(p)||!fs.statSync(p).isFile()){s.writeHead(404).end();return} s.setHeader('content-type',mime[path.extname(p)]||'application/octet-stream');fs.createReadStream(p).pipe(s)});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 await new Promise(r=>srv.listen(0,'127.0.0.1',r));
 const testProfile=fs.mkdtempSync('/tmp/onestride-connected-isolated-');
 const child=spawn(path.resolve('local-browser/chrome-headless-shell-linux64/chrome-headless-shell'),['--no-sandbox','--disable-dev-shm-usage','--remote-debugging-port=9973','--user-data-dir='+testProfile,'about:blank'],{stdio:'ignore'});
 try{
 let tab;
 for(let i=0;i<60;i++){try{tab=(await(await fetch('http://127.0.0.1:9973/json/list')).json()).find(x=>x.type==='page');if(tab)break;}catch{}await sleep(100)}assert(tab);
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
  const now=Date.UTC(2026,7,24,14),day=86400000,venue='Salle synthétique',out=[];
  Date.now=()=>now;
  for(const f of [3,4,5,6])for(const weeks of [4,8,12])for(const duration of [45,60,90])for(const slot of Array.from({length:f},(_,i)=>i)){
    const p={id:'cycle',focus:'muscle',secondary:[],frequency:f,weeks,completed:2*f+slot,total:weeks*f,started:now-50*day};
    d={name:'Profil fictif',history:[],programHistory:[],health:[],photos:[],settings:{},active:null,focus:p.focus,secondary:[],level:'advanced',preferredFrequency:f,birthDate:'1990-01-01',gym:venue,coachScreen:'none',lastDuration:duration,readiness:[],externalSports:[],strideGymConfirmed:true,strideGoalsConfirmed:true,program:p};
    gyms[venue]={present:Object.keys(E).filter(k=>!k.startsWith('strideVid_')&&!k.startsWith('strideWarm')),absent:[]};profiles.items={fixture:{name:d.name,data:d}};profiles.current='fixture';
    const original=coachPrescription(duration,p,now);
    const k=original.plan.find(k=>!isTimed(k)&&!strideCompound(k)&&exercisePresent(k)&&original.details[k]?.sets===3&&/^\\d+[–-]\\d+$/.test(original.details[k].reps)&&!['assistpull','assistdip'].includes(k));
    if(!k) continue;
    const dose=original.details[k],lo=Number(dose.reps.match(/^\\d+/)[0]);
    const captured=[];
    for(const mode of ['comparable','fatigue-seule','effort-seul','autre-salle','incomplet','douleur','futur','actif','vieilli','deja-allege']){
      d.active=null;d.painExcluded=[];
      d.history=[10,4].map((days,ix)=>{
         const at=now-(mode==='vieilli'&&ix===0?28:days)*day;
         return {gym:mode==='autre-salle'&&ix===0?'Autre lieu':venue,programId:p.id,sessionKind:original.kind,sessionNumber:p.completed+1-fixtureOffset(ix),start:at-40*60000,end:at,originalPlan:[k],originalPrescription:{[k]:{...dose,...(mode==='deja-allege'&&ix===1?{strideLocalConsolidation:true}:{})}},
          partial:mode==='incomplet'&&ix===0,
          feedback:{fatigue:mode==='effort-seul'&&ix===0?'normal':'high',difficulty:'hard'},
          logs:[lo,mode==='fatigue-seule'?lo:lo-1,mode==='fatigue-seule'?lo:lo-2].map((reps,j)=>({k,reps,kg:20,feel:mode==='douleur'&&ix===1&&j===0?'pain':'hard',setNumber:j+1,gym:venue,date:at,status:'complete'}))};
      });
      if(mode==='actif')d.active={programId:p.id,plan:[k],prescription:{[k]:dose},sessionNumber:p.completed+1};
      const before=JSON.stringify(d),x=coachPrescription(duration,p,now,{futurePreview:mode==='futur'});
      captured.push({mode,immutable:before===JSON.stringify(d),x});
    }
    out.push({f,weeks,duration,slot,k,captured});
  }
  function fixtureOffset(i){return i?1:2}
  return out;
 })()`);
 assert(rows.length>0);assert.deepEqual(failures,[]);console.log(JSON.stringify(rows));
 }finally{child.kill();srv.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
