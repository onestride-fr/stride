'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),http=require('node:http'),{spawn}=require('node:child_process');
const root=path.resolve(process.argv[2]);
const mime={'.html':'text/html','.js':'application/javascript','.mjs':'application/javascript','.css':'text/css','.json':'application/json','.webmanifest':'application/manifest+json','.svg':'image/svg+xml','.webp':'image/webp','.png':'image/png'};
const srv=http.createServer((q,s)=>{let p=path.join(root,new URL(q.url,'http://127.0.0.1').pathname);if(p.endsWith('/'))p+='index.html';if(!p.startsWith(root+'/')||!fs.existsSync(p)||!fs.statSync(p).isFile()){s.writeHead(404).end();return} s.setHeader('content-type',mime[path.extname(p)]||'application/octet-stream');fs.createReadStream(p).pipe(s)});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 await new Promise(r=>srv.listen(0,'127.0.0.1',r));
 const testProfile=fs.mkdtempSync('/tmp/onestride-connected-isolated-');
 const child=spawn(path.resolve('local-browser/chrome-headless-shell-linux64/chrome-headless-shell'),['--no-sandbox','--disable-dev-shm-usage','--remote-debugging-port=9974','--user-data-dir='+testProfile,'about:blank'],{stdio:'ignore'});
 try{
 let tab;
 for(let i=0;i<60;i++){try{tab=(await(await fetch('http://127.0.0.1:9974/json/list')).json()).find(x=>x.type==='page');if(tab)break;}catch{}await sleep(100)}assert(tab);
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
  const now=Date.now(),gym='Salle fictive',levels=['beginner','regular','advanced'],focuses=['balanced','glutes','chest','strength'];
  const all=Object.keys(E).filter(k=>!isTimed(k)).concat(['bike']);
  const day=86400000;Date.now=()=>now;
  let cases=0,three=0,two=0,beginner=0,regular=0,strongUntouched=0,guards=0;
  let uiExample=null;
  const eq=(x,y)=>JSON.stringify(x)===JSON.stringify(y);
  const witness={name:'Profil distinct',data:{active:null,history:[]}};
  const reset=(f,level,duration,focus)=>{d={name:'Profil fictif',history:[],programHistory:[],health:[],photos:[],settings:{},active:null,focus,secondary:[],level,
    birthDate:'1990-01-01',gym,coachScreen:'none',lastDuration:duration,readiness:[],strideGymConfirmed:true,strideGoalsConfirmed:true,
    program:{id:'unique',name:'Programme fictif',focus,secondary:[],frequency:f,weeks:5,completed:0,total:5*f,started:now-day,sessions:[],changes:[]}};
   gyms[gym]={present:all,absent:[]};profiles={current:'fixture',items:{fixture:{name:d.name,data:d},witness:structuredClone(witness)}};window.OneStrideAccount={queue(){}};
   return d.program;
  };
  const walk=(p,duration)=>{
   const before=JSON.stringify(d),spec=strideRouteProgramAt(p,p.completed,duration);
   if(JSON.stringify(d)!==before)throw Error('preview mutation');
   return spec;
  };
  for(const f of [2,3,4])for(const duration of [15,30,45,60,90])for(const level of levels)for(const focus of focuses){
    const p=reset(f,level,duration,focus);
    const auto=walk(p,duration);cases++;
    const only=(spec)=>spec.plan.filter(k=>!isTimed(k)).map(k=>[k,spec.details[k].sets]);
    for(const choice of ['two','three']){
     d.strideSeriesPreference=choice;
     const a=walk(p,duration);
     if(a.valid!==auto.valid||!eq(a.plan,auto.plan))throw Error('plan was rebuilt '+f+level+focus+duration);
     if(!a.valid)continue;
     const delta=only(a).map(([k,n])=>n-auto.details[k].sets);
     if(a.plan.some(k=>a.details[k].rest!==auto.details[k].rest||a.details[k].reps!==auto.details[k].reps)||
         a.plan.reduce((n,k)=>n+a.details[k].minutes,0)>duration+.01)throw Error('duration or dose changed');
     if(focus==='strength'){if(delta.some(Boolean))throw Error('strength changed');strongUntouched++;}
     if(choice==='three'){
      if(delta.some(n=>n<0||n>1)||delta.filter(Boolean).length>1)throw Error('too much added');
      if(delta.some(Boolean)){three++;if(level==='beginner')beginner++;if(level==='regular')regular++;
       if(level==='beginner'&&duration===60&&!uiExample)uiExample={f,duration,focus};}
     }else{
      if(delta.some(n=>n>0)||only(a).some(([k,n])=>n>Math.max(2,auto.details[k].sets)&&!auto.details[k].optional))throw Error('wrong cap');
      if(delta.some(Boolean))two++;
     }
    }
  }
  for(const forbidden of ['active','age','medical','pain','unconfirmed','external','existing']){
   const p=reset(3,'beginner',60,'glutes');
   if(forbidden==='active')d.active={plan:['hip'],prescription:{hip:{sets:2,rest:90,reps:'8–12',minutes:6}},i:0,s:1};
   if(forbidden==='age')d.birthDate='2012-01-01';
   if(forbidden==='medical')d.coachScreen='medical';
   if(forbidden==='pain')d.painExcluded=['glutes'];
   if(forbidden==='unconfirmed')d.strideGymConfirmed=false;
   if(forbidden==='external')d.externalSports=[{date:now-3600000,minutes:60,type:'running',effort:'hard'}];
   if(forbidden==='existing'){p.completed=1;p.sessions=[{id:'one'}];}
   const x=walk(p,60);d.strideSeriesPreference='three';const y=walk(p,60);
   if(!eq(x,y))throw Error('guard '+forbidden);guards++;
  }
  if(!uiExample)throw Error('no real Beginner scenario');
  const p=reset(uiExample.f,'beginner',uiExample.duration,uiExample.focus);
  window.strideSaveIdentifier=async()=>true;
  show('home');profilePicker();editLocalProfile();
  const field=document.querySelector('#strideSeriesPreference');if(!field||field.value!=='auto')throw Error('field missing');
  field.value='three';await saveLocalProfile();
  if(d.strideSeriesPreference!=='three'||d.level!=='beginner')throw Error('preference changes level');
  const s=walk(p,uiExample.duration);
  show('journey');strideUpcomingSession(0);
  if(!document.querySelector('dialog[open] [data-stride-route-list]'))throw Error('route preview absent');
  document.querySelectorAll('dialog[open]').forEach(x=>x.remove());show('home');
  document.querySelector('#duration').value=String(uiExample.duration);document.querySelector('button[onclick="start()"]').click();
  for(let n=0;n<80&&!d.active;n++)await new Promise(r=>setTimeout(r,25));
  if(!d.active||!eq(d.active.plan,s.plan)||!eq(d.active.prescription,s.details))throw Error('native start equation');
  if(!eq(witness,profiles.items.witness)||d.program.id!=='unique'||d.program.completed!==0||d.history.length)throw Error('data changed');
  return {cases,three,two,beginner,regular,strongUntouched,guards,example:uiExample,uiSaved:true,previewMatchesStart:true,witnessUnchanged:true};
 })()`);
 assert.equal(result.cases,180);assert.equal(result.guards,7);assert(result.beginner>0&&result.two>0);
 assert.deepEqual(failures,[]);console.log(JSON.stringify(result,null,2));
 }finally{child.kill();srv.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
