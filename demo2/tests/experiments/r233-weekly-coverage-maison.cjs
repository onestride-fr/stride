'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),http=require('node:http'),{spawn}=require('node:child_process');
const root=path.resolve(process.argv[2]);
const mime={'.html':'text/html','.js':'application/javascript','.mjs':'application/javascript','.css':'text/css','.json':'application/json','.webmanifest':'application/manifest+json','.svg':'image/svg+xml','.webp':'image/webp','.png':'image/png'};
const srv=http.createServer((q,s)=>{let p=path.join(root,new URL(q.url,'http://127.0.0.1').pathname);if(p.endsWith('/'))p+='index.html';if(!p.startsWith(root+'/')||!fs.existsSync(p)||!fs.statSync(p).isFile()){s.writeHead(404).end();return} s.setHeader('content-type',mime[path.extname(p)]||'application/octet-stream');fs.createReadStream(p).pipe(s)});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 await new Promise(r=>srv.listen(0,'127.0.0.1',r));
 const testProfile=fs.mkdtempSync('/tmp/onestride-connected-isolated-');
 const child=spawn(process.env.STRIDE_CHROMIUM||path.resolve('local-browser/chrome-headless-shell-linux64/chrome-headless-shell'),['--no-sandbox','--disable-dev-shm-usage','--remote-debugging-port=9895','--user-data-dir='+testProfile,'about:blank'],{stdio:'ignore'});
 try{
 let tab;
 for(let i=0;i<60;i++){try{tab=(await(await fetch('http://127.0.0.1:9895/json/list')).json()).find(x=>x.type==='page');if(tab)break;}catch{}await sleep(100)}assert(tab);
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
 let ready=false;
 for(let i=0;i<80;i++){if(await ev("typeof strideRouteProgramAt==='function' && typeof strideHomePreview==='function'")){ready=true;break;}await sleep(100);}
 assert(ready,'OneStride shell booted');

 const report=await ev("("+(function(){
  const BaseDate=globalThis.Date,t0=BaseDate.UTC(2026,1,2,18),day=86400000;
  let now=t0;
  globalThis.Date=class FixtureDate extends BaseDate{constructor(...a){super(...(a.length?a:[now]));}static now(){return now;}};
  const groups=['pushH','incline','pushV','pullH','pullV','squat','hinge','hipExt','core','antiRotate'];
  const levels=['beginner','regular','advanced'],modes=['classic','video','mixed'];
  const goals=[['balanced',[]],['chest',['back']],['glutes',['balanced']],['upper',['legs']],['legs',['upper']],['muscle',[]],['strength',[]],['endurance',[]]];
  const kits=[
   ['no-equipment',[]],['mat',['mat']],['dumbbells-bench',['dumbbells','bench','mat']],
   ['bands',['bands','mat']],['kettlebell',['kettlebell','mat']],['cardio',['bike','jump','mat']],
  ];
  const strengthKeys=['rdl','kbdead','strideHinge','strideWallPush','dbpress','reverse-lunge'];
  const scenarios=[],issues=[],spot=[],ppl=[];
  const bump=(o,k,n=1)=>o[k]=(o[k]||0)+n;
  const snapshot=()=>JSON.stringify([d.program,d.history,d.active]);
  function fixture({label,focus,secondary,level,mode,items,gym=strideHome}){
   const p={id:label,name:'Programme fictif',focus,secondary,total:12,weeks:4,frequency:3,completed:0,sessions:[],created:t0-day,started:t0-day,changes:[],gym};
   d={name:'Profil fictif',history:[],programHistory:[],health:[],photos:[],settings:{},active:null,focus,secondary,level,preferredFrequency:3,birthDate:'1988-01-01',gym,coachScreen:'none',lastDuration:45,readiness:[],strideGymConfirmed:true,strideGoalsConfirmed:true,
    homeMode:mode,strideHomeGear:{items,details:{},custom:[]},program:p};
   profiles={current:label,items:{[label]:{name:d.name,data:d}}};
   return p;
  }
  function studied(s,scenario,i){
   if(!s?.valid){bump(scenario.invalid,s.reason||'unavailable');return [];}
   const list=s.plan.filter(k=>!isTimed(k));
   if(new Set(s.plan).size!==s.plan.length||!s.plan.every(safeAvailable))issues.push([scenario.label,i,'availability/duplicate']);
   if(s.plan.reduce((n,k)=>n+s.details[k].minutes,0)>45+.01)issues.push([scenario.label,i,'time']);
   for(const k of list){
    bump(scenario.exercises,k);
    if(groups.includes(movementPatterns[k]))bump(scenario.patterns,movementPatterns[k]);
   }
   for(const k of s.plan.filter(isTimed)){
    const hasVideo=k.startsWith('strideVid_')||!!s.videoMeta?.[k];
    bump(scenario.timed,hasVideo?'local-video-pick':'non-video');
   }
   scenario.valid++;
   return list;
  }
  function log(p,s,i,list){
   const logs=list.flatMap(k=>{
    const dose=s.details[k],low=Number(String(dose.reps).match(/^\d+/)?.[0]);
    if(!low)return [];
    return Array.from({length:dose.sets},(_,j)=>({k,reps:low,kg:15,status:'complete',feel:'normal',setNumber:j+1,gym:d.gym,date:now-600000}));
   });
   if(s.supplemental)return;
   const h={gym:d.gym,originalGym:d.gym,programId:p.id,sessionNumber:i+1,sessionKind:s.kind,closureKind:'finished',
    start:now-2500000,end:now-180000,feedback:{fatigue:'normal',difficulty:'normal'},logs,originalPrescription:s.details};
   p.sessions.push(h);d.history.push(h);
  }
  function native(p,s,label){
   show('journey');
   const button=document.querySelector('button[onclick="strideUpcomingSession()"]'),before=snapshot();
   if(!button)return;
   button.click();const dlg=document.querySelector('#strideUpcomingSession');
   if(!dlg?.open)return;
   if(before!==snapshot())issues.push([label,p.completed,'native mutation']);
   if(!s.plan.some(k=>dlg.textContent.includes(strideRouteExerciseName(k))))issues.push([label,p.completed,'native does not show any selected exercise']);
   spot.push([label,p.completed,s.kind,s.plan.length]);dlg.remove();
  }
  try{
   for(const [kit,items] of kits)for(const mode of modes)for(const level of levels)for(const [focus,secondary] of goals){
    now=t0;const label=[kit,mode,level,focus].join('|'),p=fixture({label,focus,secondary,level,mode,items});
    const scenario={label,kit,mode,level,focus,valid:0,invalid:{},patterns:{},exercises:{},timed:{},repeated:0,changed:0,anchorStable:0};
    const slot={};
    for(let i=0;i<12;i++){
     p.completed=i;now=t0+(Math.floor(i/3)*7+[0,2,4][i%3])*day;
     const before=snapshot(),s=strideRouteProgramAt(p,i,45);
     if(before!==snapshot())issues.push([label,i,'model mutation']);
     const list=studied(s,scenario,i);
     if(!s.valid)continue;
     const j=i%3, old=slot[j];
     if(list.length&&old?.list.length&&old.kind===s.kind){
      const same=list.join(',')===old.list.join(',');
      bump(scenario,same?'repeated':'changed');
      const anchor=xs=>xs.find(k=>strideCompound(k))||xs[0];
      if(anchor(list)===anchor(old.list))scenario.anchorStable++;
     }
     slot[j]={list,kind:s.kind};
     if(i===9&&focus==='chest'&&level==='regular')native(p,s,label);
     log(p,s,i,list);
    }
    scenarios.push(scenario);
   }
   // Controlled differential: in confirmed PPL, the kettlebell is a documented first hinge candidate.
   for(const level of ['regular','advanced'])for(const hasKettle of [true,false])for(const barConfirmed of [true,false]){
    now=t0;
    const label='ppl|'+level+'|'+hasKettle+'|'+barConfirmed, p=fixture({label,focus:'balanced',secondary:[],level,mode:'classic',items:[],gym:label});
    const e=Object.keys(E).filter(k=>k!=='rdl'&&(k!=='kbdead'||hasKettle));
    const present=[...e,...equipmentCatalog.map(x=>x[0]).filter(k=>k!=='barbell'&&(k!=='kettlebell'||hasKettle)).map(k=>'eq_'+k)];
    if(barConfirmed)present.push('eq_barbell');
    gyms[label]={present,absent:hasKettle?[]:['kbdead','eq_kettlebell']};
    p.coachSplit='ppl';
    const visits=[];
    for(const duration of [45,75,105])for(const i of [2,5,8,11]){
     p.completed=i;now=t0+(Math.floor(i/3)*7+4)*day;
     if(i===2){d.history=[];p.sessions=[];}
     const template=sessionTemplate(p,i), spec=strideRouteProgramAt(p,i,duration);
     visits.push({i,duration,kind:spec.kind,templateHinges:template.filter(k=>['rdl','kbdead'].includes(k)),actualHinges:spec.plan.filter(k=>['rdl','kbdead'].includes(k)),
       rdlConfirmed:exercisePresent('rdl'),rdlEligible:safeAvailable('rdl')});
     if(spec.valid)log(p,spec,i,spec.plan.filter(k=>!isTimed(k)));
    }
    ppl.push({level,hasKettle,barConfirmed,visits});
    delete gyms[label];
   }
  }finally{globalThis.Date=BaseDate;}
  const rollup={};
  for(const s of scenarios){
   const x=rollup[s.mode]??={cycles:0,valid:0,invalid:{},exercises:{},patterns:{},timed:{},repeated:0,changed:0,anchorStable:0};
   x.cycles++;for(const a of ['valid','repeated','changed','anchorStable'])x[a]+=s[a];
   for(const field of ['invalid','exercises','patterns','timed'])for(const [k,n] of Object.entries(s[field]))bump(x[field],k,n);
  }
  const names=Object.keys(E).filter(k=>strengthKeys.includes(k)||/pompe|push.up|roumain/i.test(E[k]?.[0])).map(k=>({k,name:E[k][0],movement:movementPatterns[k]}));
  return {cycles:scenarios.length,visits:scenarios.length*12,scenarios,rollup,issues,native:spot,focusIds:names,ppl};
 }).toString()+")()");
 assert.deepEqual(failures,[]);
 assert.equal(report.cycles,432);assert.equal(report.visits,5184);
 report.sourceHash=require('node:crypto').createHash('sha256').update(fs.readFileSync(path.join(root,'index.html'))).digest('hex');
 report.exceptions=failures;
 console.log(JSON.stringify(report));
 if(report.issues.length)process.exitCode=2;
 }finally{child.kill();srv.close();fs.rmSync(testProfile,{recursive:true,force:true});}
})().catch(err=>{console.error(err);process.exitCode=1});
