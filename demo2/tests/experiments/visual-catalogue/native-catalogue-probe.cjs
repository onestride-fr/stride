'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),http=require('node:http'),{spawn}=require('node:child_process');
const root=path.resolve(process.argv[2]);
const mime={'.html':'text/html','.js':'application/javascript','.mjs':'application/javascript','.css':'text/css','.json':'application/json','.webmanifest':'application/manifest+json','.svg':'image/svg+xml','.webp':'image/webp','.png':'image/png'};
const srv=http.createServer((q,s)=>{let p=path.join(root,new URL(q.url,'http://127.0.0.1').pathname);if(p.endsWith('/'))p+='index.html';if(!p.startsWith(root+'/')||!fs.existsSync(p)||!fs.statSync(p).isFile()){s.writeHead(404).end();return} s.setHeader('content-type',mime[path.extname(p)]||'application/octet-stream');fs.createReadStream(p).pipe(s)});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 await new Promise(r=>srv.listen(0,'127.0.0.1',r));
 const testProfile=fs.mkdtempSync('/tmp/onestride-connected-isolated-');
 const child=spawn(path.resolve('local-browser/chrome-headless-shell-linux64/chrome-headless-shell'),['--no-sandbox','--disable-dev-shm-usage','--remote-debugging-port=9956','--user-data-dir='+testProfile,'about:blank'],{stdio:'ignore'});
 try{
 let tab;
 for(let i=0;i<60;i++){try{tab=(await(await fetch('http://127.0.0.1:9956/json/list')).json()).find(x=>x.type==='page');if(tab)break;}catch{}await sleep(100)}assert(tab);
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
 const source=fs.readFileSync(path.join(__dirname,'visual-gate.cjs'),'utf8');
 await ev("(()=>{const module={exports:{}};"+source+";window.visualFixtureAPI=module.exports})()");
 const out=await ev(`(()=>{
  const {createGate,avatarFor,THEMES}=window.visualFixtureAPI,now=Date.now();
  const actual=Object.keys(E),synthetic=['bench-incline-pushup','rear-fly-db','spider-curl-db','parallel-bar-dips','db-pullover-bench'];
  if(synthetic.some(k=>actual.includes(k)))throw Error('real catalogue changed');
  const g=createGate({edition:'demo',build:'r901',legacy:actual,candidates:synthetic.map(exercise=>({exercise,enabled:true,revisions:{'emerald-h':2}})),
   manifest:null,inspect:()=>null});
  const stock=safeAvailable;
  const wrapped=function(k){return actual.includes(k)?stock(k):g.allow(k,{avatar:avatarFor(d.theme,d.powerCharacter),path:'preview',sportEligible:false})};
  const fixture=(theme,powerCharacter,level,focus,duration,freq,blocked)=>{
   const gym='Salle fictive',p={id:'fixture',name:'Cycle fictif',focus,secondary:[],frequency:freq,weeks:8,completed:0,total:8*freq,started:now-86400000,sessions:[],changes:[]};
   d={name:'Profil fictif isolé',history:[],programHistory:[],health:[],photos:[],settings:{},active:null,focus,secondary:[],theme,powerCharacter,level,preferredFrequency:freq,birthDate:'1988-01-01',gym,coachScreen:'none',lastDuration:duration,readiness:[],painExcluded:blocked?['press']:[],strideGymConfirmed:true,strideGoalsConfirmed:true,program:p};
   gyms[gym]={present:['press','row','leg','lat','ham','hip','bike','shoulder','rear','calf','pec','legext','curl','tri','pal','abduct'],absent:[]};profiles.items={fixture:{name:d.name,data:d}};profiles.current='fixture';
   return p;
  };
  let checked=0, denied=0;
  for(const [theme] of Object.entries(THEMES))for(const char of ['female','male'])
   for(const [level,focus,duration,count,blocked] of [['beginner','balanced',30,2,false],['regular','glutes',60,3,false],['advanced','force',75,4,false],['advanced','chest',45,3,true]]){
   const p=fixture(theme,char,level,focus,duration,count,blocked);
   const before=JSON.stringify(d),a=coachPrescription(duration,p,now);
   safeAvailable=wrapped;
   try{
    const b=coachPrescription(duration,p,now);
    if(JSON.stringify(a)!==JSON.stringify(b))throw Error('legacy prescription changed '+theme+'/'+char);
    for(const k of synthetic){if(safeAvailable(k)||a.plan.includes(k)||b.plan.includes(k))throw Error('new exercise selected');denied++}
    if(JSON.stringify(d)!==before)throw Error('fixture profile changed');checked++;
   }finally{safeAvailable=stock;}
  }
  return {legacyComparisons:checked,syntheticUnreleasedChecks:denied,rawApp:'public r217 copy',legacyMutation:false,publish:false};
 })()`);
 assert.equal(out.legacyComparisons,80);assert.equal(out.syntheticUnreleasedChecks,400);
 assert.deepEqual(failures,[]);console.log(JSON.stringify(out));
 }finally{child.kill();srv.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
