'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),http=require('node:http'),{spawn}=require('node:child_process');
const root=path.resolve(process.argv[2]);
const mime={'.html':'text/html','.js':'application/javascript','.mjs':'application/javascript','.css':'text/css','.json':'application/json','.webmanifest':'application/manifest+json','.svg':'image/svg+xml','.webp':'image/webp','.png':'image/png'};
const srv=http.createServer((q,s)=>{let p=path.join(root,new URL(q.url,'http://127.0.0.1').pathname);if(p.endsWith('/'))p+='index.html';if(!p.startsWith(root+'/')||!fs.existsSync(p)||!fs.statSync(p).isFile()){s.writeHead(404).end();return} s.setHeader('content-type',mime[path.extname(p)]||'application/octet-stream');fs.createReadStream(p).pipe(s)});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 await new Promise(r=>srv.listen(0,'127.0.0.1',r));
 const testProfile=fs.mkdtempSync('/tmp/onestride-connected-isolated-');
 const child=spawn(path.resolve('local-browser/chrome-headless-shell-linux64/chrome-headless-shell'),['--no-sandbox','--disable-dev-shm-usage','--remote-debugging-port=9963','--user-data-dir='+testProfile,'about:blank'],{stdio:'ignore'});
 try{
 let tab;
 for(let i=0;i<60;i++){try{tab=(await(await fetch('http://127.0.0.1:9963/json/list')).json()).find(x=>x.type==='page');if(tab)break;}catch{}await sleep(100)}assert(tab);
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
  const now=Date.now(),DAY=86400000,venue='Salle synthétique',out=[];
  const keys=['press','row','leg','lat','ham','hip','bike','shoulder','rear','calf','pec','legext','curl','tri','pal','abduct','facepull','dbrow','dbpress','incline','belt','hack','lowrow','lateral','pullover'];
  window.OneStrideAccount={queue(){}};window.confirm=()=>true;window.alert=s=>{ throw Error(s) };
  for(const level of ['beginner','regular','advanced'])
  for(const frequency of [2,3,4,5])
  for(const mins of [45,60,90])
  for(const layout of ['standard','ppl']){
   const p={id:'cycle',name:'Cycle fictif',focus:'strength',secondary:[],frequency,weeks:8,completed:0,total:frequency*8,started:now-25*DAY,sessions:[],changes:[],
    ...(layout==='ppl'&&frequency===3?{coachSplit:'ppl'}:{})};
   d={name:'Profil fictif',history:[],programHistory:[],health:[],photos:[],settings:{},active:null,focus:p.focus,secondary:p.secondary,level,preferredFrequency:frequency,birthDate:'1988-01-01',gym:venue,coachScreen:'none',lastDuration:mins,readiness:[],strideGymConfirmed:true,strideGoalsConfirmed:true,program:p};
   gyms[venue]={present:keys,absent:[]};profiles.items={fixture:{name:d.name,data:d}};profiles.current='fixture';
   const empty=coachPrescription(mins,p,now);
   const target=empty.plan.find(k=>empty.details[k]?.sets>=2&&empty.details[k]?.reps==='6–8');
   const groups=[];
   for(const experience of ['unspecified','new','returning','familiar'])for(const evidence of ['empty','valid','partial','venue','pain','unconfirmed']){
    d.strideResistanceExperience=experience;
    gyms[venue]={present:evidence==='unconfirmed'&&target?keys.filter(k=>k!==target):keys,absent:[]};
    d.history=!target||evidence==='empty'||evidence==='unconfirmed'?[]:[17,9].map((days,ix)=>{
     const at=now-days*DAY,k=target,sets=Math.min(3,empty.details[k].sets),previous={...empty.details[k],sets,reps:'8–10'};
     return {programId:p.id,sessionKind:empty.kind,gym:venue,partial:evidence==='partial'&&ix===1,start:at-1200000,end:at,
      feedback:{difficulty:'normal',fatigue:'medium',interpretation:{pain:evidence==='pain'&&ix===1}},
      originalPrescription:{[k]:previous},originalPlan:[k],
      logs:Array.from({length:sets},(_,i)=>({k,gym:evidence==='venue'&&ix===1?'Autre station':venue,kg:16,reps:9,feel:'normal',status:'complete',date:at,setNumber:i+1}))};
    });
    const text=JSON.stringify(d),x=coachPrescription(mins,p,now);
    groups.push({experience,evidence,x,intact:JSON.stringify(d)===text});
   }
   out.push({level,frequency,mins,layout,target,groups});
  }
  return out;
 })()`);
 assert.equal(results.length,72);assert.deepEqual(failures,[]);console.log(JSON.stringify(results));
 }finally{child.kill();srv.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
