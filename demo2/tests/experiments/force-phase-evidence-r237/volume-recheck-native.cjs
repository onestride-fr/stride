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
 const child=spawn((process.env.STRIDE_CHROMIUM || 'chromium'),['--headless=new','--no-sandbox','--disable-dev-shm-usage','--remote-debugging-port=19537','--user-data-dir='+testProfile,'about:blank'],{stdio:'ignore'});
 try{
 let tab;
 for(let i=0;i<60;i++){try{tab=(await(await fetch('http://127.0.0.1:19537/json/list')).json()).find(x=>x.type==='page');if(tab)break;}catch{}await sleep(100)}assert(tab);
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
 const present=['bike','press','row','leg','hip','lat','shoulder','ham','calf','pec','legext','curl','tri','pal','rear','abduct','incline','kick','dead','eq_bench','eq_mat','kbgoblet','eq_kettlebell','dbpress','dbrow'];
 const insist=(x,m)=>{if(!x)throw Error(m)};
 const wait=ms=>new Promise(r=>setTimeout(r,ms));
 const click=sel=>{const b=document.querySelector(sel);insist(b,'Missing '+sel+' for '+page+' '+d.active?.i);b.click();return b;};
 const rounds=(days)=>Array.from({length:8},(_,w)=>days.map(d=>w*7+(d+6)%7).sort((a,b)=>a-b)).flat();
 const snapshot=()=>JSON.stringify([d.program,d.history,d.active]);
 const sideproof={};
 for(const f of fixtures){
  for(const dialog of document.querySelectorAll('dialog[open]'))dialog.close();
  alerts.length=0;
  const p={id:'force-fictif-'+f.id,name:'Cycle Force fictif',focus:'strength',secondary:f.secondary,frequency:4,strideWeekdays:[...f.days],
   weeks:4,completed:0,total:16,created:t0-2*day,started:t0-2*day,sessions:[],changes:[]};
  d={name:'Profil fictif Force',history:[],programHistory:[],health:[],photos:[],settings:{},active:null,focus:p.focus,secondary:p.secondary,
   level:f.level,preferredFrequency:4,birthDate:'1988-01-01',gym:venue,coachScreen:'none',lastDuration:f.mins,readiness:[],strideGymConfirmed:true,
   strideGoalsConfirmed:true,strideResistanceExperience:'familiar',program:p};
  profiles.items={force:{name:d.name,data:d}};profiles.current='force';
  const excluded=f.drift==='missing'?noRow:[];
  gyms[venue]={present:present.filter(k=>!excluded.includes(k)),absent:excluded};
  const dates=rounds(f.days);
  function stagePosition(n){
   now=t0+(dates[n]+(n===16?(f.drift==='later'?1:f.drift==='compressed'?-1:0):0))*day;
   if(n===16&&f.drift==='compressed'&&d.history.at(-1)?.end>=now)now=d.history.at(-1).end+2*3600000;
   if(n===f.n)now+=(f.offsetMinutes||0)*60000;
   if(n===f.n&&f.drift==='no-stations')gyms[venue]={present:['bike'],absent:present.filter(k=>k!=='bike')};
   d.painExcluded=n===f.n&&f.drift==='pain'?upper:[];
   d.coachScreen=n===f.n&&f.drift==='medical'?'review':'none';
   if(n===f.n&&f.drift==='fatigue'&&d.history.length)d.history.at(-1).feedback={difficulty:'normal',fatigue:'high'};
  }
  for(let n=0;n<f.n;n++){
   stagePosition(n);
   const spec=coachPrescription(f.mins,p,now);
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
    sessionKind:spec.kind,originalPrescription:structuredClone(spec.details),originalPlan:spec.plan.slice(),
    closureKind:part?'interrupted':'finished',...(part?{partial:true}:{}),logs:part?logs.slice(0,3):logs};
   d.history.push(record);p.sessions.push(record);if(!part)p.completed++;
  }
  stagePosition(f.n);
  if(!sideproof.level){
   show('home');goalEditor(false);
   const gd=document.querySelector('#goaldialog[open]');
   insist(gd,'Goals editor not open');
   sideproof.level=[...gd.querySelector('#level').options].map(x=>[x.value,x.text]);
   sideproof.force=[...gd.querySelector('#focus').options].find(x=>x.value==='strength')?.text;
   sideproof.freq=[...gd.querySelector('#preferredfreq').options].find(x=>x.value==='4')?.text;
   gd.close();
  }
  const old=snapshot(),i=p.completed,expected=strideRouteProgramAt(p,i,f.mins);
  if(f.i!==undefined)insist(i===f.i,'Fixture differs from matrix; program count '+i+' vs '+f.i);
  const recent=d.history.length;
  show('journey');const menu=document.querySelector('#duration');if(menu)menu.value=String(f.mins);
  click('button[onclick="strideUpcomingSession()"]');
  const dialog=document.querySelector('#strideUpcomingSession[open]');
  insist(dialog&&old===snapshot(),'Opening preview changed synthetic programme/history');
  if(expected.valid)insist(expected.plan.every(k=>dialog.textContent.includes(strideRouteExerciseName(k))),'Preview not showing exact programme');
  let recheck=null;
  const beforeRecheck=dialog.querySelector('[data-stride-recheck-volume]');
  if(f.recheck&&beforeRecheck){
   now+=21*60000;
   beforeRecheck.click();
   const updated=document.querySelector('#strideUpcomingSession[open]');
   insist(updated&&updated.textContent.includes('Chest Press')&&updated!==dialog,'Recheck did not recompute preview with later current time');
   insist(old===snapshot()&&!d.active,'Recheck mutated due date, history or active state');
   recheck={from:false,to:true};
   updated.close();now-=21*60000;
  }
  const shown=dialog.textContent.replace(/\s+/g,' ').trim(), nativeRows=dialog.querySelectorAll('.stride-route-preview-row').length;
  dialog.close();
  show('home');document.querySelector('#duration').value=String(f.mins);click('button[onclick="start()"]');
  for(let j=0;j<175&&!d.active&&!document.querySelector('#launchadvice[open]');j++)await wait(15);
  const active=d.active, advice=document.querySelector('#launchadvice[open]')?.textContent||'';
  if(!active){
   const launchRecheck=!!document.querySelector('#launchadvice [data-stride-recheck-volume]');
   if(f.recheck&&launchRecheck){now+=21*60000;click('#launchadvice [data-stride-recheck-volume]');const preview=document.querySelector('#strideUpcomingSession[open]');insist(preview?.textContent.includes('Chest Press')&&old===snapshot()&&!d.active,'Launch recheck did not open only fresh preview');recheck.launchReadOnly=true;preview.close();now-=21*60000;}
   insist(advice||alerts.length,'Invalid empty launch');
   results.push({f,i,expected,notice:advice||alerts.at(-1),recheck,shown,nativeRows,launchRecheck,stateHeld:old===snapshot()});continue;
  }
  insist(JSON.stringify(active.plan)===JSON.stringify(expected.plan),'Current preview and launch plan differed');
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
  results.push({f,i,expected,shown:shown.slice(0,380),nativeRows,finished:{kind:h?.sessionKind,closure:h?.closureKind,sets:h?.logs.length,slot:p.completed}});
 }
 return {sideproof,results};
}).toString()+')('+JSON.stringify(fixture)+')');
 assert.deepEqual(failures,[]);
 console.log(JSON.stringify({version:digest,cache:verified,...rows},null,2));
 }finally{child.kill();srv.close();fs.rmSync(testProfile,{recursive:true,force:true});}
})().catch(err=>{console.error(err);process.exitCode=1;});

