'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),http=require('node:http'),{spawn}=require('node:child_process');
const [dir,file]=process.argv.slice(2),root=path.resolve(dir);
const fixture=JSON.parse(fs.readFileSync(file,'utf8'));
const mime={'.html':'text/html','.js':'application/javascript','.mjs':'application/javascript','.css':'text/css','.json':'application/json','.webmanifest':'application/manifest+json','.svg':'image/svg+xml','.webp':'image/webp','.png':'image/png'};
const srv=http.createServer((q,s)=>{let p=path.join(root,new URL(q.url,'http://127.0.0.1').pathname);if(p.endsWith('/'))p+='index.html';if(!p.startsWith(root+'/')||!fs.existsSync(p)||!fs.statSync(p).isFile()){s.writeHead(404).end();return} s.setHeader('content-type',mime[path.extname(p)]||'application/octet-stream');fs.createReadStream(p).pipe(s)});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 await new Promise(r=>srv.listen(0,'127.0.0.1',r));
 const testProfile=fs.mkdtempSync('/tmp/onestride-connected-isolated-');
 const child=spawn((process.env.STRIDE_CHROMIUM || 'chromium'),['--no-sandbox','--disable-dev-shm-usage','--remote-debugging-port=19442','--user-data-dir='+testProfile,'about:blank'],{stdio:'ignore'});
 try{
 let tab;
 for(let i=0;i<60;i++){try{tab=(await(await fetch('http://127.0.0.1:19442/json/list')).json()).find(x=>x.type==='page');if(tab)break;}catch{}await sleep(100)}assert(tab);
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

 await ask('Page.addScriptToEvaluateOnNewDocument',{source:"try{const t=Number(sessionStorage.getItem('short-qa-clock'));if(t){const D=Date;window.Date=class extends D{constructor(...a){super(...(a.length?a:[t]));}static now(){return t;}}}}catch{}"});
 await ask('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});
 await ask('Page.navigate',{url:'http://127.0.0.1:'+srv.address().port});
 for(let i=0;i<80;i++){if(await ev("typeof strideRouteProgramAt==='function' && typeof strideHomePreview==='function'"))break;await sleep(100)}


 let verified;
 for(let i=0;i<120;i++){verified=await ev("navigator.serviceWorker?.controller && caches.keys()");if(verified?.length)break;await sleep(100);}
 assert(verified.some(v=>v.includes('1.0.184-r237')),'Pinned SW not controlling loopback Demo');
 const digest=await ev("(async()=>{const r=await caches.match('./index.html');const b=await crypto.subtle.digest('SHA-256',await r.arrayBuffer());return [...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('')})()");
 assert.equal(digest,require('node:crypto').createHash('sha256').update(fs.readFileSync(path.join(root,'index.html'))).digest('hex'));
 const rows=await ev('('+ (async function(fixtures){
 const RealDate=Date,day=864e5,t0=RealDate.UTC(2026,1,16,18);
 let now=t0;
 window.Date=class FixtureDate extends RealDate{
  constructor(...a){super(...(a.length?a:[now]));}static now(){return now;}
 };
 const venue='Salle fictive',results=[],alerts=[];
 window.OneStrideAccount={queue(){}};window.confirm=()=>true;window.alert=s=>alerts.push(String(s));
 const upper=['press','incline','dbpress','pec','cablepress','shoulder','dbshoulder'];
 const noRow=['row','dbrow','lowrow','lat','pulley','pullup','assistpull'];
 const present=['bike','press','row','leg','hip','lat','shoulder','ham','calf','pec','legext','curl','tri','pal','rear','abduct','incline','kick','dead','eq_bench','eq_mat','kbgoblet','eq_kettlebell','dbpress','dbrow','glutebridge'];
 const insist=(x,m)=>{if(!x)throw Error(m)};
 const wait=ms=>new Promise(r=>setTimeout(r,ms));
 const click=sel=>{const b=document.querySelector(sel);insist(b,'Missing '+sel+' for '+page+' '+d.active?.i);b.click();return b;};
 const rounds=(days)=>Array.from({length:8},(_,w)=>days.map(d=>w*7+(d+6)%7).sort((a,b)=>a-b).sort((a,b)=>a-b)).flat();
 const snapshot=()=>JSON.stringify([d.program,d.history,d.active]);
 const sideproof={};
 for(const f of fixtures){
  const p={id:'force-fictif-'+f.id,name:'Cycle priorité fictif',focus:f.focus,secondary:f.secondary,frequency:f.freq,strideWeekdays:[...f.days],
   weeks:8,completed:0,total:f.freq*8,created:t0-2*day,started:t0-2*day,sessions:[],changes:[]};
  d={name:'Profil fictif Force',history:[],programHistory:[],health:[],photos:[],settings:{},active:null,focus:p.focus,secondary:p.secondary,
   level:f.level,preferredFrequency:f.freq,birthDate:'1988-01-01',gym:venue,coachScreen:'none',lastDuration:f.mins,readiness:[],strideGymConfirmed:true,
   strideGoalsConfirmed:true,strideResistanceExperience:'familiar',program:p};
  profiles.items={force:{name:d.name,data:d}};profiles.current='force';
  const excluded=f.mat==='noMainPress'?['press']:f.mat==='noMainHip'?['hip']:f.mat==='basic'?['incline','pec','lyingham','legext','glutebridge']:[];
  const base=f.mat==='basic'?['bike','press','row','hip','leg','lat','kick','ham','pal','eq_bench','eq_mat']:present;
  gyms[venue]={present:base.filter(k=>!excluded.includes(k)),absent:excluded};
  const dates=rounds(f.days);
  function stagePosition(n){
   now=t0+(dates[n]+(n===16?(f.drift==='later'?1:f.drift==='compressed'?-1:0):0))*day;
   if(n===16&&f.drift==='compressed'&&d.history.at(-1)?.end>=now)now=d.history.at(-1).end+2*3600000;
   d.painExcluded=n===f.n&&Array.isArray(f.restriction)?f.restriction:[];
   if(n===16&&f.drift==='fatigue'&&d.history.length)d.history.at(-1).feedback={difficulty:'normal',fatigue:'high'};
  }
  for(let n=0;n<f.n;n++){
   stagePosition(n);
   const spec=coachPrescription(f.historyMins??f.mins,p,now,{forceCheck:true});
   if(!spec.valid||spec.supplemental)continue;
   const logs=[];for(const k of spec.plan){
    const dose=spec.details[k];
    if(isTimed(k)){logs.push({k,status:'complete',durationSeconds:Math.round(dose.minutes*60),date:now+60000,gym:venue,kg:0,reps:0});continue;}
    const h=String(dose.reps??'').match(/^\s*(\d+)/);
    for(let j=1;j<=dose.sets;j++)logs.push({k,gym:venue,date:now+20*60000,setNumber:j,status:'complete',feel:'normal',kg:k==='press'?30:k==='row'?25:20,reps:h?+h[1]:8});
   }
   const part=f.drift==='part'&&p.completed===15&&!d.history.some(h=>h.partial&&h.sessionNumber===p.completed+1);
   const end=now+Math.max(30,spec.plan.reduce((n,k)=>n+spec.details[k].minutes,0))*60000;
   const record={programId:p.id,sessionNumber:p.completed+1,start:now,end,gym:venue,originalGym:venue,
    sessionKind:spec.kind,originalPrescription:structuredClone(spec.details),originalPlan:spec.plan.slice(),feedback:{difficulty:'normal',fatigue:'normal'},
    closureKind:part?'interrupted':'finished',...(part?{partial:true}:{}),logs:part?logs.slice(0,3):logs};
   d.history.push(record);p.sessions.push(record);if(!part)p.completed++;
  }
  stagePosition(f.n);now+=(f.offsetDay||0)*day;
  if(Array.isArray(f.secondaryAtSet)){p.secondary=f.secondaryAtSet.slice();d.secondary=p.secondary;}
  if(f.historyVariant==='no-pec')for(const h of d.history)h.logs=h.logs.filter(z=>z.k!=='pec');
  if(f.historyVariant==='other-venue-pec')for(const h of d.history)h.logs=h.logs.map(z=>z.k==='pec'?{...z,gym:'Autre salle fictive'}:z);
 
  const muscle=f.focus==='chest'?'chest':'glutes';
  const direct=f.focus==='chest'?['press','dbpress','incline','pec','cablefly']:['hip','kick','glutebridge'];
  const w=strideGymTargetWeeklyCounts(p,now);
  const recentLedger=d.history.flatMap(h=>h.logs.filter(x=>x.date>=now-7*day&&muscleCredits(x.k)[muscle]).map(x=>[x.k,muscleCredits(x.k)[muscle],x.date]));
  const status={muscle,raw:weeklyCounts(now)[muscle]||0,effective:w[muscle]||0,cap:goalCap(p,muscle),
   directAvailable:direct.filter(k=>Object.hasOwn(E,k)&&safeAvailable(k)&&exercisePresent(k)),
   creditsByRole:recentLedger.reduce((by,[k,c])=>{by[k]=(by[k]||0)+c;return by;},{}),
   byKey:Object.fromEntries(direct.filter(k=>Object.hasOwn(E,k)).map(k=>[k,muscleCredits(k)]))};
  if(!sideproof.level){
   show('home');goalEditor(false);
   const gd=document.querySelector('#goaldialog[open]');
   insist(gd,'Goals editor not open');
   sideproof.level=[...gd.querySelector('#level').options].map(x=>[x.value,x.text]);
   sideproof.priorities=[...gd.querySelector('#focus').options].filter(x=>['chest','glutes'].includes(x.value)).map(x=>[x.value,x.text]);
   sideproof.freq=[...gd.querySelector('#preferredfreq').options].find(x=>x.value==='3')?.text;
   gd.close();
  }
  const old=snapshot(),i=p.completed;let expected=strideRouteProgramAt(p,i,f.mins);
  if(f.i!==undefined)insist(i===f.i,'Fixture differs from matrix; program count '+i+' vs '+f.i);
  const recent=d.history.length;
  show('journey');const menu=document.querySelector('#duration');if(menu)menu.value=String(f.mins);
  click('button[onclick="strideUpcomingSession()"]');
  const dialog=document.querySelector('#strideUpcomingSession[open]');
  insist(dialog&&old===snapshot(),'Opening preview changed synthetic programme/history');
  if(expected.valid)insist(expected.plan.every(k=>dialog.textContent.includes(strideRouteExerciseName(k))),'Preview not showing exact programme');
  const confirmed=expected.plan.filter(k=>exercisePresent(k)), shown=dialog.textContent, nativeRows=dialog.querySelectorAll('.stride-route-preview-row').length;
  dialog.close();
  sessionStorage.setItem('short-qa-clock',String(now));
  insist(expected.priorityAdvisory&&expected.plan.includes('pec'),'Expected option before reload');
  persistProfiles();
  return {stamp:stridePriorityAdvisoryStamp(expected),notice:expected.priorityAdvisory.notice,program:p.id,slot:p.completed,history:d.history.length,gym:venue,mins:f.mins};
  show('home');document.querySelector('#duration').value=String(f.mins);click('button[onclick="start()"]');
  for(let j=0;j<175&&!d.active&&!document.querySelector('#launchadvice[open]');j++)await wait(15);
  const advice=document.querySelector('#launchadvice[open]')?.textContent||'';
  if(f.choice){
   insist(expected.priorityAdvisory&&advice.includes('Pec Deck')&&!d.active,'Candidate not offered with matching preview and native dialog '+JSON.stringify(expected.plan));
   insist(advice.includes(expected.priorityAdvisory.notice)&&old===snapshot(),'Gate changed existing programme/history');
   const isIndependent=f.choice==='independent';
   click(isIndependent?'[data-stride-priority-independent]':'[data-stride-priority-original]');
   if(isIndependent)expected=expected.priorityAdvisory.alternative;
   for(let j=0;j<175&&!d.active;j++)await wait(15);
  } else insist(!expected.priorityAdvisory,'Unexpected candidate advisory in constrained control');
  const active=d.active;
  if(!active){
   insist(advice||alerts.length,'Invalid empty launch');
   results.push({f,i,expected,notice:advice||alerts.at(-1),stateHeld:old===snapshot()});continue;
  }
  insist(JSON.stringify(active.plan)===JSON.stringify(expected.plan),'Current preview and launch plan differed');
  if(f.activeControl){
   const image=JSON.stringify(d.active);
   show('home');await start();
   insist(d.active===active&&image===JSON.stringify(d.active),'Opening an active workout mutated or recomputed it');
  }
  for(const k of active.plan)insist(JSON.stringify(active.prescription[k])===JSON.stringify(expected.details[k]),'Dose differs for '+k);
  // Complete via real workout buttons with fictional payloads; the clock is simulated.
  for(let b=0;b<300&&d.active.i<d.active.plan.length;b++){
   const a=d.active,k=a.plan[a.i];
   if(a.rest){click('button[onclick="strideFinishExerciseRest(d.active)"]');continue;}
   if(document.getElementById('strideCardioAction')){
    if(!a.cardioTimer)click('#strideCardioAction');
    now=Math.max(now+1500,a.cardioTimer.end+1000);strideUpdateCardioAction();click('#strideCardioAction');continue;
   }
   const rep=document.querySelector('#reps'),kg=document.querySelector('#kg'),feel=document.querySelector('#feel');
   if(rep){rep.value=(String(a.prescription[k].reps||'9').match(/\d+/)?.[0]||'9');rep.dispatchEvent(new Event('input',{bubbles:true}));}
   if(kg){kg.value=k==='press'?'30':k==='row'?'25':'20';kg.dispatchEvent(new Event('input',{bubbles:true}));}
   if(feel)feel.value='normal';click('#strideWorkSetAction');now+=45000;
  }
  insist(d.active.i===d.active.plan.length,'Timed/session progression did not terminate');
  click('button[onclick="finish()"]');click('#feedbackdialog button[onclick="commitFeedback()"]');
  const h=d.history.at(-1);
  insist(d.history.length===recent+1&&!d.active,'Journal not advanced once');
  insist(p.completed===i+(expected.supplemental?0:1),'Workout advanced the programme incorrectly');
  let following=null;
  if(f.followup){
   stagePosition(f.n+1);
   const next=strideRouteProgramAt(p,p.completed,f.mins);
   const before=snapshot();show('journey');const menu2=document.querySelector('#duration');if(menu2)menu2.value=String(f.mins);
   click('button[onclick="strideUpcomingSession()"]');const upcoming=document.querySelector('#strideUpcomingSession[open]');
   insist(next.valid&&next.plan.some(k=>muscleFor(k)==='chest')&&next.plan.every(k=>upcoming.textContent.includes(strideRouteExerciseName(k)))&&snapshot()===before,'Next Upper A lost primary/preview');
   upcoming.close();following={kind:next.kind,keys:next.plan,direct:next.plan.filter(k=>muscleFor(k)==='chest').map(k=>[k,next.details[k].sets]),slot:p.completed};
  }
  results.push({f,i,expected,status,confirmed,following,shown:shown.slice(0,380),nativeRows,finished:{kind:h?.sessionKind,closure:h?.closureKind,sets:h?.logs.length,slot:p.completed}});
 }
 return {sideproof,results};
}).toString()+')('+JSON.stringify(fixture)+')');
 await ask('Page.reload',{ignoreCache:false});
 for(let k=0;k<200;k++){try{if(await ev("typeof strideRouteProgramAt==='function' && !!navigator.serviceWorker.controller"))break;}catch{}await sleep(50);}
 const proof=await ev('('+ (async function(w){
  window.OneStrideAccount={queue(){}};window.confirm=()=>true;window.alert=()=>{};
  const verify=(r,n)=>{if(!r)throw Error(n);}; const wait=ms=>new Promise(r=>setTimeout(r,ms));
  const click=s=>{const b=document.querySelector(s);verify(b,'Missing '+s);b.click();};
  const get=()=>document.querySelector('#launchadvice[open]');
  const check=async(test)=>{for(let i=0;i<200;i++){if(test())return;await wait(15);}throw Error('Expected native launch state not observed');};
  const snap=()=>JSON.stringify([d.program,d.history,d.active]);
  verify(d.program.id===w.program&&d.program.completed===w.slot&&d.history.length===w.history&&!d.active,'Reload lost synthetic programme or diary');
  const current=strideRouteProgramAt(d.program,w.slot,w.mins);
  verify(stridePriorityAdvisoryStamp(current)===w.stamp,'Candidate changed across reload without changing inputs');
  async function begin(){
   show('home');document.querySelector('#duration').value=String(w.mins);click('button[onclick="start()"]');
   await check(()=>get()?.querySelector('[data-stride-priority-original]'));
   verify(get().querySelector('[data-stride-priority-advice]').textContent===w.notice,'Launch advice differs from preview after reload');
  }
  async function stale(){
   const before=snap();click('[data-stride-priority-original]');
   await check(()=>get()&&!get().querySelector('[data-stride-priority-original]'));
   verify(!d.active&&snap()===before,'Stale consent launched or modified the programme or diary');
   verify(get().textContent.includes('a changé'),'Stale consent was not explained');
   [...get().querySelectorAll('button')].find(x=>x.textContent.trim()==='Fermer').click();
   return true;
  }
  await begin();
  d.painExcluded=['pec'];const restriction=await stale();
  d.painExcluded=[];await begin();
  gyms[w.gym].present=gyms[w.gym].present.filter(k=>k!=='pec');gyms[w.gym].absent=[...gyms[w.gym].absent,'pec'];
  const equipment=await stale();
  return {reloadPreservedExactChoice:true,restriction,equipment,slot:d.program.completed,history:d.history.length};
 }).toString()+')('+JSON.stringify(rows)+')');
 assert.deepEqual(failures,[]);
 console.log(JSON.stringify({version:digest,cache:verified,proof},null,2));
 }finally{child.kill();srv.close();fs.rmSync(testProfile,{recursive:true,force:true});}
})().catch(err=>{console.error(err);process.exitCode=1;});


