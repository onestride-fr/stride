'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),http=require('node:http'),{spawn}=require('node:child_process');
const root=path.resolve(process.argv[2]);
const mime={'.html':'text/html','.js':'application/javascript','.mjs':'application/javascript','.css':'text/css','.json':'application/json','.webmanifest':'application/manifest+json','.svg':'image/svg+xml','.webp':'image/webp','.png':'image/png'};
const srv=http.createServer((q,s)=>{let p=path.join(root,new URL(q.url,'http://127.0.0.1').pathname);if(p.endsWith('/'))p+='index.html';if(!p.startsWith(root+'/')||!fs.existsSync(p)||!fs.statSync(p).isFile()){s.writeHead(404).end();return} s.setHeader('content-type',mime[path.extname(p)]||'application/octet-stream');fs.createReadStream(p).pipe(s)});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 await new Promise(r=>srv.listen(0,'127.0.0.1',r));
 const testProfile=fs.mkdtempSync('/tmp/onestride-connected-isolated-');
 const child=spawn(path.resolve('local-browser/chrome-headless-shell-linux64/chrome-headless-shell'),['--no-sandbox','--disable-dev-shm-usage','--remote-debugging-port=9957','--user-data-dir='+testProfile,'about:blank'],{stdio:'ignore'});
 try{
 let tab;
 for(let i=0;i<60;i++){try{tab=(await(await fetch('http://127.0.0.1:9957/json/list')).json()).find(x=>x.type==='page');if(tab)break;}catch{}await sleep(100)}assert(tab);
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
 const result=await ev(`(async()=>{
  const now=Date.now(),venue='Salle synthétique',keyList=['press','row','leg','lat','ham','hip','bike','shoulder','rear','calf','pec','legext','curl','tri','pal','abduct'];
  const p={id:'cycle',name:'Cycle fictif',focus:'balanced',secondary:[],frequency:2,weeks:8,completed:0,total:16,started:now-86400000,sessions:[],changes:[]};
  d={name:'Profil fictif',history:[],programHistory:[],health:[],photos:[],settings:{},active:null,focus:p.focus,secondary:p.secondary,level:'regular',preferredFrequency:2,birthDate:'1988-01-01',gym:venue,coachScreen:'none',lastDuration:45,readiness:[],strideGymConfirmed:true,strideGoalsConfirmed:true,program:p,strideSeriesPreference:'three'};
  gyms[venue]={present:keyList,absent:[]};profiles.items={fixture:{name:d.name,data:d}};profiles.current='fixture';
  window.OneStrideAccount={queue(){}};
  const spec=strideRouteProgramAt(d.program,0,45);show('home');document.querySelector('#duration').value='45';await start();
  const a=d.active,first=a.plan.findIndex(k=>strideStationVenueBound(k)&&exercisePresent(k));
  if(first<0)throw Error('poste introuvable');
  a.i=first;a.s=0;a.rest=0;
  const k=a.plan[first],dose=a.prescription[k],basis=strideDosePerSide(dose);
  const marker=()=>document.querySelector('[data-stride-familiarity-fixture]')?.textContent||'';
  const foreign=()=>document.querySelector('[data-stride-foreign-load]')?.textContent||'';
  const check=(c)=>{window.oneStrideFamiliarityFixture=c;show('train');return marker();};
  const freeze=JSON.stringify(a), old=check(null);
  const newAdult={strengthExperience:'new',aerobicFitness:'high',activities:[{kind:'sport',days:4}]};
  const experienced={strengthExperience:'experienced',aerobicFitness:'low'};
  const novice=check(newAdult), advanced=check(experienced);
  const noActivity=check({...newAdult,aerobicFitness:'low',activities:[]});
  const session=(days,gym)=>({programId:p.id,start:now-days*86400000-3600000,end:now-days*86400000,gym,
    originalPrescription:{[k]:dose},feedback:{fatigue:'normal',difficulty:'normal'},logs:[{k,gym,kg:21,reps:9,feel:'normal',setNumber:1,status:'complete'}]});
  d.history=[session(3,venue),session(7,venue)];const known=check(newAdult);
  d.history=[session(3,'Autre salle fictive')];const remote=check(newAdult),remoteNative=foreign();
  d.history=[];d.coachRestrictions=['Restriction synthétique'];const caution=check(newAdult);d.coachRestrictions=[];
  check(newAdult);
  const exact=JSON.stringify(a)===freeze,working=!!document.getElementById('strideWorkSetAction');
  return {old,novice,advanced,noActivity,known,remote,remoteNative,caution,exact,working,k,sets:dose.sets,basis,previewMatch:JSON.stringify(spec.details)===JSON.stringify(a.prescription)};
 })()`);
 assert.equal(result.old,'');assert.match(result.novice,/Pas de repère récent/);
 assert.equal(result.novice,result.noActivity);assert.equal(result.advanced,'');
 assert.equal(result.known,'');assert.equal(result.remote,'');
 assert.match(result.remoteNative,/Autre salle.*21 kg/);
 assert.equal(result.caution,'');assert(result.exact&&result.working&&result.previewMatch,JSON.stringify(result));
 const viewports=[];
 for(const [width,height] of [[390,844],[844,390],[320,568],[667,375]]){
  await ask('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:true});await sleep(210);
  const x=await ev(`(()=>{const cue=document.querySelector('[data-stride-familiarity-fixture]'),a=document.querySelector('#strideWorkSetAction'),r=a.getBoundingClientRect();
   const fitInner=(r)=>r.top>=0&&r.left>=0&&r.right<=innerWidth&&r.bottom<=innerHeight+1;
   return {fit:fitInner(r),cueFits:fitInner(cue.getBoundingClientRect()),scroll:document.documentElement.scrollWidth>innerWidth};})()`);
  const baselineFit=await ev(`(()=>{const c=window.oneStrideFamiliarityFixture;window.oneStrideFamiliarityFixture=null;show('train');
   const r=document.querySelector('#strideWorkSetAction').getBoundingClientRect();
   const fit=r.top>=0&&r.left>=0&&r.right<=innerWidth&&r.bottom<=innerHeight+1;
   window.oneStrideFamiliarityFixture=c;show('train');return fit;})()`);
  viewports.push({width,height,...x,baselineFit});
 }
 assert.deepEqual(failures,[]);
 console.log(JSON.stringify({...result,viewports}));
 }finally{child.kill();srv.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
