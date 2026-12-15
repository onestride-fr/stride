'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),http=require('node:http'),{spawn}=require('node:child_process');
const root=path.resolve(process.argv[2]);
const mime={'.html':'text/html','.js':'application/javascript','.mjs':'application/javascript','.css':'text/css','.json':'application/json','.webmanifest':'application/manifest+json','.svg':'image/svg+xml','.webp':'image/webp','.png':'image/png'};
const srv=http.createServer((q,s)=>{let p=path.join(root,new URL(q.url,'http://127.0.0.1').pathname);if(p.endsWith('/'))p+='index.html';if(!p.startsWith(root+'/')||!fs.existsSync(p)||!fs.statSync(p).isFile()){s.writeHead(404).end();return} s.setHeader('content-type',mime[path.extname(p)]||'application/octet-stream');fs.createReadStream(p).pipe(s)});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 await new Promise(r=>srv.listen(0,'127.0.0.1',r));
 const testProfile=fs.mkdtempSync('/tmp/onestride-connected-isolated-');
 const child=spawn((process.env.STRIDE_CHROMIUM || 'chromium'),['--no-sandbox','--disable-dev-shm-usage','--remote-debugging-port=19284','--user-data-dir='+testProfile,'about:blank'],{stdio:'ignore'});
 try{
 let tab;
 for(let i=0;i<60;i++){try{tab=(await(await fetch('http://127.0.0.1:19284/json/list')).json()).find(x=>x.type==='page');if(tab)break;}catch{}await sleep(100)}assert(tab);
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

 const p=(async function(cfg){
 const RealDate=Date,day=864e5,t0=RealDate.UTC(2026,11,14,18);
 let now=t0;
 window.Date=class FixtureDate extends RealDate{
  constructor(...a){super(...(a.length?a:[now]));}static now(){return now;}
 };
 const confirmations=[],alerts=[],trace=[],venue="Salle fictive origine",destination="Salle fictive reprise";
 window.OneStrideAccount={queue(){}};
 window.confirm=x=>{confirmations.push(String(x));return true;};
 window.alert=x=>{alerts.push(String(x));};
 const pause=ms=>new Promise(r=>setTimeout(r,ms));
 const click=(sel)=>{const e=document.querySelector(sel);if(!e)throw Error('Missing '+sel+' at '+page+' '+(d.active?.plan[d.active?.i]??'none'));e.click();return e;};
 const insist=(x,m)=>{if(!x)throw Error(m)};
 const chooseButton=(dlg,predicate)=>{const b=[...document.querySelectorAll(dlg+' button')].find(x=>predicate(x.textContent.trim()));if(b)b.click();return b;};
 const fixedDays=cfg.schedule||[1,2,4,5];
 const offset=dow=>(dow+6)%7;
 const days=[...fixedDays.map(offset),...fixedDays.map(x=>7+offset(x))];
 const m=cfg.minutes;
 let p={id:'cycle-fictif',name:'Cycle fictif',focus:'muscle',secondary:['balanced'],frequency:4,strideWeekdays:fixedDays,weeks:8,completed:0,total:32,created:t0-864e5,started:t0-864e5,sessions:[],changes:[]};
 const standard=['press','row','leg','hip','bike','lat','shoulder','ham','calf','pec','legext','curl','tri','pal','rear','abduct','incline','kick','dead','eq_bench','eq_mat','kbgoblet','eq_kettlebell','lyingham'];
 const extra=cfg.extra||[], exclude=cfg.exclude||[];
 const explicit=[...new Set([...standard,...extra])].filter(x=>!exclude.includes(x));
 d={name:'Profil fictif',history:[],programHistory:[],health:[],photos:[],settings:{},active:null,focus:p.focus,secondary:p.secondary,level:'regular',preferredFrequency:4,birthDate:'1988-01-01',gym:venue,coachScreen:'none',lastDuration:m,readiness:[],strideGymConfirmed:true,strideGoalsConfirmed:true,program:p};
 profiles.items={salle:{name:d.name,data:d}};profiles.current='salle';
 gyms[venue]={present:explicit,absent:cfg.absent?exclude:[]};gyms[destination]={present:explicit.filter(k=>cfg.move==='confirmed'||k!=='lyingham'&&(cfg.move!=='none'||!['ham','standingham'].includes(k))),absent:cfg.move==='absent'?['lyingham']:[]};
 let handled=false,restSeen=false,firstLyingLoad=null,resumeInfo=null;
 function point() {
  const a=d.active,k=a?.plan?.[a.i];return {k,sets:a?.s,date:now};
 }
 function work(){
  const a=d.active,{k}=point();if(!a||!k)return false;
  if(a.rest){click('button[onclick="strideFinishExerciseRest(d.active)"]');return true;}
  if(document.getElementById('strideCardioAction')){
   if(!a.cardioTimer)click('#strideCardioAction');insist(a.cardioTimer,'Timer not started for '+k);
   now=Math.max(now+1500,a.cardioTimer.end+1000);strideUpdateCardioAction();click('#strideCardioAction');return true;
  }
  const dose=a.prescription[k],rep=document.querySelector('#reps'),kg=document.querySelector('#kg'),feel=document.querySelector('#feel');
  if(k==='lyingham'&&a.sessionNumber===4&&a.s===0&&firstLyingLoad===null)firstLyingLoad=kg?.value??null;
  if(rep){rep.value=(dose.reps||'9').match(/\d+/)?.[0]||'9';rep.dispatchEvent(new Event('input',{bubbles:true}));}
  if(kg){kg.value=k==='lyingham'?'17':'30';kg.dispatchEvent(new Event('input',{bubbles:true}));}
  if(feel)feel.value='normal';
  click('#strideWorkSetAction');now+=45000;return true;
 }
 function closeGym(){
  click('button[onclick="finish()"]');
  click('#feedbackdialog button[onclick="commitFeedback()"]');
  return d.history.at(-1);
 }
 async function resumeAt(moving){
  const before=JSON.stringify(d.history.slice(0,-1)),old=d.history.at(-1), setCount=old.logs.filter(z=>z.k==='lyingham'&&z.reps>0).length;
  insist(old.closureKind==='interrupted'&&setCount===1&&p.completed===3,'One interrupted set did not preserve the current slot');
  if(moving){d.gym=destination;d.strideGymConfirmed=true;}
  let exportedState=null, fileRestored=null, syncProof=null;
  if(cfg.backup){
   const url=URL.createObjectURL, link=HTMLAnchorElement.prototype.click;
   let blob;
   URL.createObjectURL=object=>{blob=object;return 'blob:loopback-fixture';};
   HTMLAnchorElement.prototype.click=function(){};
   try{
    if(cfg.backup==='all')await strideBackupAll();else backup();
   }finally{URL.createObjectURL=url;HTMLAnchorElement.prototype.click=link;}
   insist(blob instanceof Blob,'No export Blob produced');
   const file=new File([await blob.text()],'fictif-stride.json',{type:'application/json'});
   const parsed=JSON.parse(await file.text());
   exportedState=cfg.backup==='all'?parsed.items.find(x=>x.id===profiles.current).data:parsed.data;
   const oldId=profiles.current;
   // Replace one fixture profile or add separate profiles per actual pathways.
   const beforeProfiles=Object.keys(profiles.items).length;
   await restore({files:[file],value:'synthetic'});
   if(cfg.backup==='all'){
    insist(Object.keys(profiles.items).length===beforeProfiles+1&&profiles.current===oldId,'Multi-profile restore overwrote or switched active profile');
    const restoredId=Object.keys(profiles.items).find(k=>k!==oldId);
    await switchProfile(restoredId);
   }
   p=d.program;
   const end=d.history.at(-1);
   fileRestored={exported:exportedState.history.at(-1).originalPrescription?.lyingham?.strideConfirmedVenueVariant,restored:end.originalPrescription?.lyingham?.strideConfirmedVenueVariant,kg:end.logs.find(z=>z.k==='lyingham').kg,origin:end.gym,profiles:Object.keys(profiles.items).length};
   insist(fileRestored.exported==='lying-curl-v1'&&fileRestored.restored==='lying-curl-v1'&&fileRestored.kg===17,'Local export/restore lost variant/first-set identity');
  }
  if(cfg.mockSync){
   const fetchBefore=window.fetch, readPaths=[];
   const fixtures=[
    {name:venue,display_name:venue,archived:false},
    {name:destination,display_name:destination,archived:false}
   ];
   const equipment=fixtures.flatMap(({name})=>(gyms[name].present||[]).map(exercise=>({gym:name,exercise,status:'present'})));
   const was=JSON.stringify(d.history);
   window.fetch=async input=>{
    const route=new URL(input).pathname;
    readPaths.push(route);
    const out=route.endsWith('/demo_gyms')?fixtures:route.endsWith('/demo_equipment')?equipment:[];
    return {ok:true,json:async()=>out};
   };
   try{await syncGyms();}finally{window.fetch=fetchBefore;}
   const persisted=JSON.parse(localStorage.getItem(profileKey)).items[profiles.current].data;
   syncProof={catalogueOnly:readPaths,historyUnchanged:was===JSON.stringify(d.history),persisted:persisted.history.at(-1).originalPrescription.lyingham.strideConfirmedVenueVariant,variantConfirmed:exercisePresent('lyingham'),fallbackConfirmed:exercisePresent('ham')};
   insist(syncProof.historyUnchanged&&syncProof.persisted==='lying-curl-v1'&&!syncProof.variantConfirmed&&syncProof.fallbackConfirmed,'Mock gym sync changed personal records or response overlay crossed confirmed status');
  }
  if(cfg.stripMarker){delete old.originalPrescription.lyingham.strideConfirmedVenueVariant;delete old.prescription.lyingham.strideConfirmedVenueVariant;}
  const heldSnapshot=JSON.stringify(d.history);
  show('journey');
  click('button[onclick^="reopenSession("]');
  if(cfg.move==='none'){
    insist(!d.active&&p.completed===3&&heldSnapshot===JSON.stringify(d.history),'No-equipment fallback lost data or resumed');
    resumeInfo={move:cfg.move,blocked:true,unchanged:true,notice:alerts.at(-1),history:old.logs.filter(z=>z.k==='lyingham').map(z=>[z.setNumber,z.kg,z.gym])};
    return false;
  }
  insist(d.active&&p.completed===3,'Partial session not resumed');
  let activeCopy=null;
  if(cfg.activeBackup){
   const url=URL.createObjectURL, link=HTMLAnchorElement.prototype.click;
   let blob;
   URL.createObjectURL=obj=>{blob=obj;return 'blob:loopback-active-fixture';};
   HTMLAnchorElement.prototype.click=function(){};
   try{backup();}finally{URL.createObjectURL=url;HTMLAnchorElement.prototype.click=link;}
   insist(blob instanceof Blob,'No active export');
   const file=new File([await blob.text()],'fictif-reprise.json',{type:'application/json'});
   const exported=JSON.parse(await file.text()).data.active;
   const sourceId=profiles.current;
   // Synthetic receiver has no active workout, as on a different device.
   const receive={name:'Profil fictif récepteur',data:{...structuredClone(d),active:null,history:[]}};
   profiles.items.receiver=receive;profiles.current='receiver';d=receive.data;
   await restore({files:[file],value:'synthetic'});
   p=d.program;
   const received=d.active;
   insist(received&&exported.prescription.lyingham.strideVariantVenueReset===true&&
     received.prescription.lyingham.strideVariantVenueReset===true&&received.originalPrescription.lyingham.strideConfirmedVenueVariant==='lying-curl-v1'&&
     received.logs.find(z=>z.k==='lyingham').kg===17&&profiles.items[sourceId].data.active.logs.find(z=>z.k==='lyingham').kg===17,
     'Active draft import or provenance dropped, or source was mutated');
   show('train');
   activeCopy={reset:received.prescription.lyingham.strideVariantVenueReset,original:received.originalPrescription.lyingham.strideConfirmedVenueVariant,retainedKg:received.logs.find(z=>z.k==='lyingham').kg,prefilled:document.querySelector('#kg')?.value??null,sourceUnchanged:profiles.items[sourceId].data.active.gym===destination};
   insist(activeCopy.prefilled==='0'&&activeCopy.sourceUnchanged,'Restored resume incorrectly prefills the origin load or mutates source');
  }
  const retained=d.active.logs.filter(z=>z.k==='lyingham'&&z.reps>0);
  insist(retained.length===1&&retained[0].kg===17&&before===JSON.stringify(d.history),'Resume modified earlier workouts or known completed lying set');
  const next=point();
  resumeInfo={fileRestored,syncProof,activeCopy,move:cfg.move,location:d.gym,from:old.gym,plan:[...d.active.plan],next,nextPrefilled:document.querySelector('#kg')?.value??null,lyingDeclared:exercisePresent('lyingham'),lyingSafe:safeAvailable('lyingham'),notice:confirmations.at(-1),priorLogs:retained.map(z=>({k:z.k,kg:z.kg,reps:z.reps})),replacements:d.active.skipEvents.filter(z=>z.reason==='venue_adaptation').map(z=>({from:z.k,to:z.replacement}))};
  return true;
 }
 async function start(m,vs){
  show('home');document.getElementById('duration').value=String(m);
  click('button[onclick="start()"]');
  for(let i=0;i<200;i++){
   if(d.active){insist(vs,'Unexpected active');return;}
   if(document.querySelector('#launchadvice[open]')){insist(!vs,'Unexpected advice');return;}
   await pause(10);
  }
  throw Error('No start/advice');
 }
 try{
 for(let i=0;i<8;i++){
  now=t0+days[i]*day+(cfg.startDrift||0)*i*60000;
  if(i>=4&&cfg.compressed){now=t0+(days[i]-1)*day+(cfg.startDrift||0)*i*60000;if(i===4)p.strideWeekdays=[0,1,3,4];}
  if(i===3&&cfg.moveBefore){d.gym=destination;d.strideGymConfirmed=true;}
  if(i===3&&cfg.priorLongLog){
    const h=d.history.find(x=>x.sessionNumber===2);
    // Stress import only. Atypical record provenance was staged explicitly;
    // regular and lifecycle trajectories never enter this branch.
    if(h)h.originalGym=destination;
  }
  show('journey');
  const before=JSON.stringify([d.program,d.history]);
  click('button[onclick="strideUpcomingSession()"]');
  const modal=document.getElementById('strideUpcomingSession'), spec=strideRouteProgramAt(p,p.completed,m);
  const explained=modal.textContent.includes('Après le leg curl assis');
  insist((!spec.valid||spec.plan.every(k=>modal.textContent.includes(strideRouteExerciseName(k))))&&before===JSON.stringify([d.program,d.history]),'Aperçu divergence or mutation');
  chooseButton('#strideUpcomingSession',x=>x.startsWith('Fermer'));
  await start(m,spec.valid);
  if(!spec.valid){trace.push({slot:i+1,valid:false,reason:spec.reason});break;}
  let cursor=0;
  insist(JSON.stringify(d.active.plan)===JSON.stringify(spec.plan),'Launch diverges from exact same-context current preview');
  const plan=[...d.active.plan],doses=Object.fromEntries(Object.entries(d.active.prescription).map(([k,v])=>[k,{sets:v.sets,reps:v.reps,rest:v.rest,minutes:v.minutes}]));
  while(cursor++<200&&point().k){
   const {k}=point();const current=d.active;
   if(!handled&&i===3&&k==='lyingham'&&!current.rest&&current.s===1&&cfg.move){
    show('home');click('button[onclick="stopSession()"]');
    click('#feedbackdialog button[onclick="commitFeedback()"]');
    handled=true;
    if(!await resumeAt(cfg.move!=='same')){trace.push({slot:i+1,valid:true,pre:plan,explained,heldByResume:true,completed:p.completed});return {cfg,trace,restSeen,resumeInfo,firstLyingLoad,alerts};}continue;
   }
   if(!handled&&i===3&&k==='lyingham'&&!current.rest&&current.s===1&&cfg.busy){
    click('button[onclick="strideQuickOccupied()"]');await pause(360);
    const chosen=chooseButton('#strideQuickModal',x=>x.includes('fin de groupe')||x.includes('fin de la séance'));
    if(chosen){
      handled=true;resumeInfo={busy:true,label:chosen.textContent,after:[...current.plan],pending:current.pendingSets?.lyingham,event:current.skipEvents?.at(-1)};
      insist(current.pendingSets?.lyingham===1,'Deferred lying movement lost first set: '+JSON.stringify({button:chosen.textContent,plan:current.plan,i:current.i,s:current.s,pending:current.pendingSets,skip:current.skipEvents}));
      continue;
    }
    const waiting=chooseButton('#strideQuickModal',x=>x.includes('Attendre'));
    insist(waiting,'Neither defer nor wait offered');
    handled=true;resumeInfo={busy:true,label:waiting.textContent,after:[...current.plan],sets:current.s};
   }
   restSeen=restSeen||!!current.rest;work();
  }
  insist(cursor<201,'synthetic workout loop');
  const h=closeGym();
  const actualLogs=h.logs.filter(z=>['lyingham','ham','standingham'].includes(z.k)).map(z=>[z.k,z.setNumber,z.kg,z.gym]);
  trace.push({slot:i+1,day:(now-t0)/day,pre:plan,doses,explained,completed:p.completed,journal:h.closureKind,actualLogs});
 }
 if(firstLyingLoad!==null&&cfg.expectChange)insist(!!trace[3]?.explained,'Lying exercise selected without explanation');
 if(cfg.expectMove&&resumeInfo)insist(resumeInfo.next.k===cfg.expectMove,'Wrong continuation '+JSON.stringify(resumeInfo));
 if(Number.isFinite(cfg.expectLoad)&&resumeInfo)insist(resumeInfo.nextPrefilled===String(cfg.expectLoad),'Wrong prefill '+JSON.stringify(resumeInfo));
 if(cfg.expectChange)insist(trace[3]?.pre.includes('lyingham')&&firstLyingLoad!==null,'Fixture missed optional variation: '+JSON.stringify({cfg,pre:trace[3]?.pre,following:trace[5]?.pre}));
 return {cfg,trace,restSeen,resumeInfo,firstLyingLoad,alerts};
 }finally{window.Date=RealDate;}
});
 const configs=JSON.parse(process.env.STRIDE_CASES);
 const rows=[];
 for(const cfg of configs)rows.push(await ev("("+p.toString()+")("+JSON.stringify(cfg)+")"));
 assert.deepEqual(failures,[]);
 const sha256=require('node:crypto').createHash('sha256').update(fs.readFileSync(path.join(root,'index.html'))).digest('hex');
 console.log(JSON.stringify({sha256,rows}));
}finally{child.kill();srv.close();fs.rmSync(testProfile,{recursive:true,force:true});}
})().catch(err=>{console.error(err);process.exitCode=1;});

