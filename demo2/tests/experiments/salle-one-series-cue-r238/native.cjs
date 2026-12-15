'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),http=require('node:http'),{spawn}=require('node:child_process');
const root=path.resolve(process.argv[2]);
const mime={'.html':'text/html','.js':'application/javascript','.mjs':'application/javascript','.css':'text/css','.json':'application/json','.webmanifest':'application/manifest+json','.svg':'image/svg+xml','.webp':'image/webp','.png':'image/png'};
const srv=http.createServer((q,s)=>{let p=path.join(root,new URL(q.url,'http://127.0.0.1').pathname);if(p.endsWith('/'))p+='index.html';if(!p.startsWith(root+'/')||!fs.existsSync(p)||!fs.statSync(p).isFile()){s.writeHead(404).end();return} s.setHeader('content-type',mime[path.extname(p)]||'application/octet-stream');fs.createReadStream(p).pipe(s)});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 await new Promise(r=>srv.listen(0,'127.0.0.1',r));
 const testProfile=fs.mkdtempSync('/tmp/onestride-connected-isolated-');
 const child=spawn((process.env.STRIDE_CHROMIUM || 'chromium'),['--headless=new','--no-sandbox','--disable-dev-shm-usage','--remote-debugging-port=19607','--user-data-dir='+testProfile,'about:blank'],{stdio:'ignore'});
 try{
 let tab;
 for(let i=0;i<60;i++){try{tab=(await(await fetch('http://127.0.0.1:19607/json/list')).json()).find(x=>x.type==='page');if(tab)break;}catch{}await sleep(100)}assert(tab);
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

 const rows=await ev("(" + (async function(mode){
 const RealDate=Date,day=864e5,t0=RealDate.UTC(2026,1,16,18);
 let now=t0;
 window.Date=class FixtureDate extends RealDate{
  constructor(...a){super(...(a.length?a:[now]));}static now(){return now;}
 };
 const venue='Salle fictive',results=[];
 const pause=ms=>new Promise(r=>setTimeout(r,ms));
 window.OneStrideAccount={queue(){}};
 window.confirm=()=>true;window.alert=()=>{};
 function click(sel){const b=document.querySelector(sel);if(!b)throw Error('Missing '+sel+' for '+d.active?.plan?.[d.active?.i]);b.click();}
 function require(x,msg){if(!x)throw Error(msg);}
 const configs=[
  {name:'regular-2x-4w',slot:2,frequency:2,weeks:4,level:'regular',experience:'returning'},
  {name:'beginner-2x-8w',slot:2,frequency:2,weeks:8,level:'beginner',experience:'new'},
  {name:'regular-3x-12w',slot:3,frequency:3,weeks:12,level:'regular',experience:'returning'},
  {name:'missed-one-2x',slot:2,frequency:2,weeks:8,level:'regular',experience:'new',miss:true},
  {name:'early',slot:0,frequency:2,weeks:4,level:'regular',experience:'new',no:true},
  {name:'partial',slot:2,frequency:2,weeks:4,level:'regular',experience:'new',partial:true,no:true},
  {name:'hard',slot:2,frequency:2,weeks:4,level:'regular',experience:'returning',recentHard:true,no:true},
  {name:'gap',slot:2,frequency:2,weeks:8,level:'regular',experience:'returning',gap:true,no:true},
  {name:'different-venue',slot:2,frequency:2,weeks:8,level:'regular',experience:'new',move:true,no:true},
  {name:'ambiguous-series',slot:2,frequency:2,weeks:8,level:'regular',experience:'new',ambiguous:true,no:true},
  {name:'restarted-context',slot:2,frequency:2,weeks:8,level:'regular',experience:'new',restarted:true,no:true},
  {name:'unrelated-hard',slot:2,frequency:2,weeks:8,level:'regular',experience:'new',otherHard:true},
  {name:'active-hard',slot:2,frequency:2,weeks:8,level:'regular',experience:'new',hard:true},
  {name:'legacy-original-gym',slot:2,frequency:2,weeks:8,level:'regular',experience:'returning',oldGym:true,no:true},
  {name:'legacy-original-plan',slot:2,frequency:2,weeks:8,level:'regular',experience:'new',oldPlan:true,no:true},
  {name:'historical-replacement',slot:2,frequency:2,weeks:8,level:'regular',experience:'returning',oldSub:true,no:true},
  {name:'advanced-4x-strength',slot:2,frequency:4,weeks:8,level:'advanced',experience:'familiar',strategy:'strength',no:true},
  {name:'declared-familiar',slot:2,frequency:2,weeks:8,level:'regular',experience:'familiar',no:true},
  {name:'technique-pain-live',slot:0,frequency:2,weeks:4,level:'regular',experience:'new',techPain:true,no:true}
 ];
 for(const c of configs){
  for(const dlg of document.querySelectorAll('dialog[open]'))dlg.close();
  const level=c.level,n=level==='beginner'?2:3;
  const vals=n===2?[12,9]:[12,11,9];
  const p={id:'cycle-fictif',name:'Cycle fictif',focus:c.strategy||'balanced',secondary:[],frequency:c.frequency,
   strideWeekdays:c.frequency===2?[1,4]:[1,3,5],weeks:c.weeks,completed:c.slot,total:c.frequency*c.weeks,
   created:t0-40*day,started:t0-40*day,sessions:[],changes:[],sports:'Padel',sportFrequency:1};
  d={name:'Profil fictif',history:[],programHistory:[],health:[],photos:[],settings:{},active:null,focus:p.focus,secondary:p.secondary,
   level,preferredFrequency:c.frequency,birthDate:'1988-01-01',gym:venue,coachScreen:'none',lastDuration:45,readiness:[],strideGymConfirmed:true,
   strideGoalsConfirmed:true,strideResistanceExperience:c.experience,program:p};
  profiles.items={salle:{name:d.name,data:d}};profiles.current='salle';
  const availability={present:[...Object.keys(E),...equipmentCatalog.map(x=>'eq_'+x[0])],absent:[]};
  gyms[venue]=availability;gyms['Salle originale fictive']=structuredClone(availability);
  now=t0;
  const empty=strideRouteProgramAt(p,p.completed,45),first=empty.plan.find(k=>!isTimed(k)&&strideCompound(k));
  c.k=first;
  const normal=(offset,j)=>{
   const at=t0-offset*day,from=c.move?'Salle originale fictive':venue;
   return {gym:from,...(c.oldGym&&j===2?{}:{originalGym:from}),start:at-3000000,end:at,closureKind:c.partial&&j===2?'interrupted':'finished',sessionKind:'fullA',
    ...(c.oldPlan&&j===2?{}:{originalPlan:[first]}),...(c.oldSub&&j===2?{skipEvents:[{k:'pec',reason:'not_found',replacement:first}]}:{}),programId:p.id,sessionNumber:j,partial:!!(c.partial&&j===2),
    feedback:{difficulty:c.recentHard&&j===2?'hard':'normal',fatigue:c.recentHard&&j===2?'high':'normal'},
    logs:vals.slice(0,c.partial&&j===2?n-1:n).map((reps,i)=>({k:first,reps,kg:30,status:'complete',
      ...(c.ambiguous&&j===2&&i===n-1?{}:{setNumber:i+1}),feel:'normal',gym:from,date:at-300000,loadKind:'external'})),
    originalPrescription:{[first]:{sets:n,reps:'8–12',rest:90}}};
  };
  if(!c.early&&c.slot>0)d.history=[normal(c.gap?25:c.miss?10:7.2,1),normal(c.gap?21:c.miss?7.2:3.2,2)];
  if(c.restarted)p.strideVolumeGoalChangedAt=t0-day;
  p.sessions=[...d.history];
  const before=JSON.stringify(d.history),spec=strideRouteProgramAt(p,p.completed,45),dose=spec.details[c.k];
  require(spec.valid&&dose,'Fixture did not get expected anchor '+JSON.stringify({name:c.name,plan:spec.plan}));
  const targetState=()=>strideProgressionDecision(c.k,dose,now,venue,p,externalSportEvents(now));
  const preview=targetState(),cue=strideProgressionCue(p,c.k,dose);
  show('journey');const menu=document.querySelector('#duration');if(menu)menu.value='45';
  click('button[onclick="strideUpcomingSession()"]');
  const dialog=document.querySelector('#strideUpcomingSession[open]');
  require(dialog&&spec.plan.every(k=>dialog.textContent.includes(strideRouteExerciseName(k))),'Preview not exact same context');
  const nativePreview=dialog.querySelector('[data-stride-progression]')?.textContent||'';
  dialog.close();
  show('home');document.querySelector('#duration').value='45';click('button[onclick="start()"]');
  for(let i=0;i<200&&!d.active;i++)await pause(10);
  require(d.active&&JSON.stringify(d.active.plan)===JSON.stringify(spec.plan),'Launch mismatch');
  require(JSON.stringify(d.active.prescription[c.k])===JSON.stringify(dose),'Launched dose differs from preview');
  function work(){
   const a=d.active,k=a.plan[a.i];
   if(a.rest){click('button[onclick="strideFinishExerciseRest(d.active)"]');return;}
   if(document.getElementById('strideCardioAction')){
    if(!a.cardioTimer)click('#strideCardioAction');
    now=Math.max(now+1500,a.cardioTimer.end+1000);strideUpdateCardioAction();click('#strideCardioAction');return;
   }
   const rep=document.querySelector('#reps'),kg=document.querySelector('#kg'),feel=document.querySelector('#feel');
   if(rep){rep.value=k===c.k&&c.followup?c.history==='easyTop'?'12':'10':(a.prescription[k].reps||'9').match(/\d+/)?.[0]||'9';rep.dispatchEvent(new Event('input',{bubbles:true}));}
   if(kg){kg.value='30';kg.dispatchEvent(new Event('input',{bubbles:true}));}
   if(feel)feel.value='normal';click('#strideWorkSetAction');now+=45000;
  }
  for(let x=0;x<200&&(d.active.plan[d.active.i]!==c.k||d.active.rest);x++)work();
  require(d.active.plan[d.active.i]===c.k,'Anchor was not reached');
  const prefilled=document.getElementById('kg').value;
  if(c.otherHard){const other=d.active.plan.find(k=>k!==c.k&&!isTimed(k)&&strideCompound(k));require(other,'No separate exercise in synthetic active plan');d.active.logs.push({k:other,kg:25,reps:10,status:'complete',gym:venue,date:now,setNumber:1,feel:'hard'});}
  document.querySelector('.routehelp button[onclick="strideOpenMovementGuide()"]').click();
  const help=document.querySelector('#techdialog[open]');
  require(help,'Technique dialogue was not opened');
  const exerciseText=help.querySelector('.techcoach p').textContent;
  help.close();
  const active=targetState();
  let protection=null;
  if(c.name==='early'||c.techPain)require(exerciseText.includes('Technique d’abord'),'r238 technique guidance disappeared '+exerciseText);
  if(c.techPain){const preserved=JSON.stringify(d.active.prescription);d.painExcluded=[c.k];document.querySelector('.routehelp button[onclick="strideOpenMovementGuide()"]').click();const d2=document.querySelector('#techdialog[open]');protection={text:d2.querySelector('.techcoach p').textContent,doseSame:preserved===JSON.stringify(d.active.prescription)};require(protection.text.includes('Douleur ou restriction')&&protection.doseSame,'r238 safety guidance lost');d2.close();}
  if(c.hard){
   document.querySelector('#feel').value='hard';
   click('#strideWorkSetAction');click('button[onclick="strideFinishExerciseRest(d.active)"]');
   document.querySelector('.routehelp button[onclick="strideOpenMovementGuide()"]').click();
   const h=document.querySelector('#techdialog[open]');protection={state:targetState().state,text:h.querySelector('.techcoach p').textContent};h.close();
   if(mode.includes('B'))require(!protection.text.includes('celle qui te limite')&&protection.text.includes('Pas de hausse'),'Active hard series did not suppress the Guide suggestion');
  }
  if(c.pain){
   click('button[onclick="strideOpenExerciseOptions()"]');
   const b=[...document.querySelectorAll('#strideQuickModal button')].find(x=>x.textContent.startsWith('Douleur'));
   require(b,'Pain action missing');b.click();
   protection={state:targetState().state,partial:d.active.partial,k:c.k,skips:d.active.skipEvents.at(-1),dosesUnchanged:JSON.stringify(d.active.prescription[c.k])===JSON.stringify(dose)};
   require(protection.partial&&protection.state==='unavailable'&&protection.dosesUnchanged,'Reported limitation failed to retain priority');
  }
  require(before===JSON.stringify(d.history),'Preview or start altered the synthetic ledger');
  {const precise=mode.includes('A')&&!c.no;require(nativePreview.includes('celle qui te limite')===precise&&exerciseText.includes('celle qui te limite')===precise,'Expected tier precision for '+c.name+': '+nativePreview+' / '+exerciseText);if(c.hard&&mode.includes('B'))require(!protection.text.includes('celle qui te limite'),'hard effort revived optional cue');}
  let nextA=null;
  if(c.followup){
   function completeNative(){
    let i=0;while(i++<240&&d.active.i<d.active.plan.length)work();
    require(i<240,'following exercise loop');
    click('button[onclick="finish()"]');
    click('#feedbackdialog button[onclick="commitFeedback()"]');
    require(d.history.at(-1)?.closureKind==='finished','Native closure not fully recorded');
   }
   function nextPreview(){
    const m=75,s=strideRouteProgramAt(p,p.completed,m);
    show('journey');const menu=document.querySelector('#duration');if(menu)menu.value='45';
    click('button[onclick="strideUpcomingSession()"]');
    const dlg=document.querySelector('#strideUpcomingSession[open]');
    require(s.valid&&dlg&&s.plan.every(x=>dlg.textContent.includes(strideRouteExerciseName(x))),'B/Upper A/Lower A native preview failed');
    dlg.close();return s;
   }
   const bSlot=p.completed,beforeRoute=d.history.length;completeNative();
   require(p.completed===bSlot+1&&d.history.length===beforeRoute+1,'Lower B native closure did not advance once');
   const bRecord=d.history.at(-1);
   now=t0+3*day;const upper=nextPreview();
   show('home');document.querySelector('#duration').value='45';click('button[onclick="start()"]');
   for(let i=0;i<200&&!d.active;i++)await pause(10);
   require(d.active?.sessionKind===upper.kind&&JSON.stringify(d.active.plan)===JSON.stringify(upper.plan),'Chronology Upper A start failed');
   completeNative();now=t0+4*day;
   const lower=nextPreview(),caps={};
   const beforeA=strideGymTargetWeeklyCounts(p,now);
   for(const a of lower.plan)if(!isTimed(a))for(const [m,v] of Object.entries(muscleCredits(a))){
    const cell=caps[m]??={before:beforeA[m]||0,slot:0,cap:goalCap(p,m)};cell.slot+=v*lower.details[a].sets;
   }
   require(Object.values(caps).every(x=>x.before+x.slot<=x.cap+0.001),'Real B→next A exceeded effective native weekly caps: '+JSON.stringify(caps));
   nextA={actualB:{kind:bRecord.sessionKind,reps:bRecord.logs.filter(x=>x.k===c.k).map(x=>x.reps),dose:bRecord.originalPrescription[c.k]},upper:upper.kind,kind:lower.kind,plan:lower.plan,slot:p.completed,caps,dose:lower.details[c.k]??null};
  }
  results.push({nextA,config:c,kind:spec.kind,plan:spec.plan,sets:dose.sets,range:dose.reps,rest:dose.rest,marked:!!dose.doubleProgressionPriority,prefilled,cue,preview:preview.state,active:active.state,nativePreview,exerciseText,protection});
 }
 return results;
}).toString() + ")(" + JSON.stringify(process.env.STRIDE_CASE||'stock') + ")");
 assert.deepEqual(failures,[]);
 assert.equal(rows.length,19);
 console.log(JSON.stringify({version:require('node:crypto').createHash('sha256').update(fs.readFileSync(path.join(root,'index.html'))).digest('hex'),rows}));
 }finally{child.kill();srv.close();fs.rmSync(testProfile,{recursive:true,force:true});}
})().catch(err=>{console.error(err);process.exitCode=1;});

