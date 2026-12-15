'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),http=require('node:http'),{spawn}=require('node:child_process');
const root=path.resolve(process.argv[2]);
const mime={'.html':'text/html','.js':'application/javascript','.mjs':'application/javascript','.css':'text/css','.json':'application/json','.webmanifest':'application/manifest+json','.svg':'image/svg+xml','.webp':'image/webp','.png':'image/png'};
const srv=http.createServer((q,s)=>{let p=path.join(root,new URL(q.url,'http://127.0.0.1').pathname);if(p.endsWith('/'))p+='index.html';if(!p.startsWith(root+'/')||!fs.existsSync(p)||!fs.statSync(p).isFile()){s.writeHead(404).end();return} s.setHeader('content-type',mime[path.extname(p)]||'application/octet-stream');fs.createReadStream(p).pipe(s)});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 await new Promise(r=>srv.listen(0,'127.0.0.1',r));
 const testProfile=fs.mkdtempSync('/tmp/onestride-connected-isolated-');
 const child=spawn(path.resolve('local-browser/chrome-headless-shell-linux64/chrome-headless-shell'),['--no-sandbox','--disable-dev-shm-usage','--remote-debugging-port=9967','--user-data-dir='+testProfile,'about:blank'],{stdio:'ignore'});
 try{
 let tab;
 for(let i=0;i<60;i++){try{tab=(await(await fetch('http://127.0.0.1:9967/json/list')).json()).find(x=>x.type==='page');if(tab)break;}catch{}await sleep(100)}assert(tab);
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
 for(let i=0;i<80;i++){if(await ev("typeof strideRouteProgramAt==='function' "))break;await sleep(100)}
 const results=await ev(`(async()=>{
  const now=Date.now(),venue='Salle synthétique',keyList=['press','row','leg','lat','ham','hip','bike','shoulder','rear','calf','pec','legext','curl','tri','pal','abduct'];
  const p={id:'cycle',name:'Cycle fictif',focus:'strength',secondary:[],frequency:2,weeks:8,completed:0,total:16,started:now-86400000,sessions:[],changes:[]};
  d={name:'Profil fictif',history:[],programHistory:[],health:[],photos:[],settings:{},active:null,focus:p.focus,secondary:p.secondary,level:'regular',preferredFrequency:2,birthDate:'1988-01-01',gym:venue,coachScreen:'none',sports:'padel',sportFrequency:1,lastDuration:45,readiness:[],strideGymConfirmed:true,strideGoalsConfirmed:true,program:p};
  gyms[venue]={present:keyList,absent:[]};profiles.items={fixture:{name:d.name,data:d}};profiles.current='fixture';window.OneStrideAccount={queue(){}};window.confirm=()=>true;window.alert=s=>{throw Error(s)};
  const edit=pref=>{
   profilePicker(); editLocalProfile();
   const field=document.querySelector('#strideResistanceExperience'),shown=field?.value;
   if(!field)throw Error('préférence absente');
   field.value=pref;saveLocalProfile();
   const storage=JSON.parse(localStorage.getItem(profileKey)).items.fixture.data;
   return {shown,pref:d.strideResistanceExperience||'unspecified',stored:storage.strideResistanceExperience||'unspecified'};
  };
  const without=strideRouteProgramAt(d.program,0,45);
  const old=edit('new'),spec=strideRouteProgramAt(d.program,0,45);
  let exported=null;
  const realURL=URL.createObjectURL,realClick=HTMLAnchorElement.prototype.click;
  URL.createObjectURL=b=>{exported=b;return 'blob:http://127.0.0.1/technical-fixture';};
  HTMLAnchorElement.prototype.click=function(){if(!this.href.includes('/technical-fixture'))return realClick.call(this)};
  backup();
  URL.createObjectURL=realURL;HTMLAnchorElement.prototype.click=realClick;
  const localExport=exported&&JSON.parse(await exported.text());
  if(localExport?.data?.strideResistanceExperience!=='new')throw Error('préférence absente de l’export réel');
  show('journey');strideUpcomingSession();
  const flag=!!document.querySelector('[data-stride-technique-intro]');document.querySelector('#strideUpcomingSession').remove();
  show('home');document.querySelector('#duration').value='45';await start();
  const active=d.active,freeze=JSON.stringify(active),history=JSON.stringify(d.history);
  const next=edit('returning');await start();
  const unchanged=active===d.active&&freeze===JSON.stringify(d.active)&&history===JSON.stringify(d.history);
  const equal=JSON.stringify(spec.plan)===JSON.stringify(active?.plan)&&JSON.stringify(spec.details)===JSON.stringify(active?.prescription);
  const doses=Object.keys(spec.details).map(k=>[k,without.details[k].reps,spec.details[k].reps,without.details[k].sets,spec.details[k].sets]);
  const back=edit('unspecified');
  d.active=null;edit('new');p.completed=2;
  const k=spec.plan.find(k=>spec.details[k]?.techniqueIntro),prior=spec.details[k];
  d.history=[17,9].map(delta=>{
    const at=now-delta*86400000;
    return {gym:venue,programId:p.id,sessionKind:spec.kind,start:at-1500000,end:at,originalPlan:[k],
      originalPrescription:{[k]:prior},feedback:{difficulty:'normal',fatigue:'medium'},
      logs:Array.from({length:prior.sets},(_,i)=>({k,gym:venue,kg:15,reps:9,feel:'normal',status:'complete',setNumber:i+1,date:at}))};
  });
  const priorHistory=JSON.stringify(d.history);
  show('journey');strideUpcomingSession();
  const handoff=document.querySelector('[data-stride-technique-handoff]')?.textContent||'';
  document.querySelector('#strideUpcomingSession').remove();
  const nextSpec=strideRouteProgramAt(d.program,p.completed,45);
  show('home');document.querySelector('#duration').value='45';await start();
  return {old,next,back,unchanged,equal,flag,doses,level:d.level,
   handoff:handoff.includes('deux passages comparables')&&handoff.includes('sans changer automatiquement'),
   postReps:nextSpec.details[k]?.reps,postEqual:JSON.stringify(nextSpec.details)===JSON.stringify(d.active?.prescription),
   pastUnchanged:priorHistory===JSON.stringify(d.history),exported:localExport.data.strideResistanceExperience};

 })()`);
 assert.deepEqual(results.old,{shown:'unspecified',pref:'new',stored:'new'});
 assert.deepEqual(results.next,{shown:'new',pref:'returning',stored:'returning'});
 assert.deepEqual(results.back,{shown:'returning',pref:'unspecified',stored:'unspecified'});
 assert(results.unchanged&&results.equal&&results.flag&&results.doses.some(x=>x[1]==='6–8'&&x[2]==='8–10')&&results.doses.every(x=>x[3]===x[4]));
 assert.equal(results.level,'regular');assert(results.handoff&&results.postEqual&&results.pastUnchanged);assert.equal(results.postReps,'6–8');assert.equal(results.exported,'new');assert.deepEqual(failures,[]);console.log(JSON.stringify(results));
 }finally{child.kill();srv.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
