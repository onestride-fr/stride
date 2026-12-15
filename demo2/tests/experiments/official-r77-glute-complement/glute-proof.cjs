function adapt(s){
const once=(a,b)=>{if(s.split(a).length!==2)throw Error(a);s=s.replace(a,()=>b)};
once('function strideRuntimeGymStrategy(p){', `function strideGluteComplementContext(p,now=Date.now()){
 return ['beginner','regular','advanced'].includes(d.level)&&p?.focus==='glutes'&&p.frequency===2&&
  (p.secondary||[]).every(k=>['balanced','muscle','maintenance','upper'].includes(k))&&
  strideAge()>=18&&d.strideGymConfirmed===true&&!strideAtHome()&&!strideProgramLayout(p)&&
  !gyms[gymName()]?.archived&&(!p.gym||p.gym===gymName())&&
  (!p.sportPriority||p.sportPriority==='auto')&&!p.eventName&&!p.eventDate&&
  ((!String(p.sports||'').trim()&&!(p.sportFrequency>0))||strideFoundationSportContext(p))&&
  !d.eventName&&!d.eventDate&&(!d.sportPriority||d.sportPriority==='auto')&&
  coachScreenAllows(d.coachScreen)&&!((d.coachRestrictions||[]).length||(d.movementRestrictions||[]).length||(d.painExcluded||[]).length)&&
  readinessState(now).factor===1&&!hardFatigue(now)&&!externalExposure(now).muscles.size&&
  ['hip','leg','abduct'].every(k=>exercisePresent(k)&&safeAvailable(k));
}
function strideRuntimeGymStrategy(p){`);
once("if(strideRecommendBalancedFive(p))return 'balanced-five';","if(strideGluteComplementContext(p))return 'glute-two-complement';\n if(strideRecommendBalancedFive(p))return 'balanced-five';");
once("['balanced-five','full-paired','full-paired-foundation','full-paired-foundation-outside'].includes(strategyAtLaunch)", "['balanced-five','full-paired','full-paired-foundation','full-paired-foundation-outside','glute-two-complement'].includes(strategyAtLaunch)");
once("if(remaining>=8)warnings.push('Séance plus courte", `// Keep the first weekly Hip Thrust as anchor; complement the second lower-body dose with hip abduction.
if(kind==='fullB'&&mins>=45&&mins<=60&&strideRuntimeGymStrategy(p)==='glute-two-complement'&&
   strideGluteComplementContext(p,now)&&!chooseTraining&&details.hip&&['leg','hack','belt'].some(k=>details[k]&&exercisePresent(k)&&safeAvailable(k))&&!details.abduct&&
   !seriesPreferences.some(row=>row.k==='hip'&&row.preferenceN>row.sets)&&
   (opts.futurePreview||recordedSessions().some(h=>h.programId===p.id&&h.sessionNumber===p.completed&&
     h.gym===gymName()&&!h.partial&&!h.shortened&&!h.once&&!h.supplemental&&!h.isSharedWorkout&&
     Number.isInteger(h.originalPrescription?.hip?.sets)&&h.originalPrescription.hip.sets>0&&
     h.logs.filter(z=>z.k==='hip'&&strideSeriesLogged(z)&&z.feel!=='pain').length>=h.originalPrescription.hip.sets&&
     !h.logs.some(z=>z.k==='hip'&&z.feel==='pain')))){
 const {sets,rest,minutes,intensity}=details.hip;
 details.abduct={sets,rest,reps:'10–15',minutes,intensity};
 plan[plan.indexOf('hip')]='abduct';
 delete details.hip;
}
if(remaining>=8)warnings.push('Séance plus courte`);
return s;
}
if(process.argv.includes('--browser')) {
const fs=require('fs'); let s="'use strict';\nconst fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),http=require('node:http'),{spawn}=require('node:child_process');\nconst root=path.resolve(process.argv[2]);\nconst mime={'.html':'text/html','.js':'application/javascript','.mjs':'application/javascript','.css':'text/css','.json':'application/json','.webmanifest':'application/manifest+json','.svg':'image/svg+xml','.webp':'image/webp','.png':'image/png'};\nconst srv=http.createServer((q,s)=>{let p=path.join(root,new URL(q.url,'http://127.0.0.1').pathname);if(p.endsWith('/'))p+='index.html';if(!p.startsWith(root+'/')||!fs.existsSync(p)||!fs.statSync(p).isFile()){s.writeHead(404).end();return} s.setHeader('content-type',mime[path.extname(p)]||'application/octet-stream');fs.createReadStream(p).pipe(s)});\nconst sleep=ms=>new Promise(r=>setTimeout(r,ms));\n(async()=>{\n await new Promise(r=>srv.listen(0,'127.0.0.1',r));\n const testProfile=fs.mkdtempSync('/tmp/onestride-connected-isolated-');\n const child=spawn(path.resolve('local-browser/chrome-headless-shell-linux64/chrome-headless-shell'),['--no-sandbox','--disable-dev-shm-usage','--remote-debugging-port=9933','--user-data-dir='+testProfile,'about:blank'],{stdio:'ignore'});\n try{\n let tab;\n for(let i=0;i<60;i++){try{tab=(await(await fetch('http://127.0.0.1:9933/json/list')).json()).find(x=>x.type==='page');if(tab)break;}catch{}await sleep(100)}assert(tab);\n const ws=new WebSocket(tab.webSocketDebuggerUrl);require('node:events').setMaxListeners(0,ws);await new Promise(r=>ws.onopen=r);\n let idx=0;const ask=(method,params={})=>new Promise((resolve,reject)=>{const id=++idx;const f=e=>{const m=JSON.parse(e.data);if(m.id!==id)return;ws.removeEventListener('message',f);m.error?reject(m.error):resolve(m.result)};ws.addEventListener('message',f);ws.send(JSON.stringify({id,method,params}));});\n const ev=async expression=>{let e=await ask('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(e.exceptionDetails)throw new Error(JSON.stringify(e.exceptionDetails));return e.result.value};\n await ask('Page.enable');await ask('Runtime.enable');\n const failures=[];ws.onmessage=(e)=>{const m=JSON.parse(e.data);if(m.method==='Runtime.exceptionThrown')failures.push(m.params.exceptionDetails.exception?.description||m.params.exceptionDetails.text);};\n\n\n await ask('Fetch.enable',{patterns:[{urlPattern:'*',requestStage:'Request'}]});\n ws.addEventListener('message',async evt=>{\n  const m=JSON.parse(evt.data);if(m.method!=='Fetch.requestPaused')return;\n  const {requestId,request}=m.params,u=new URL(request.url);\n  await ask(u.hostname==='127.0.0.1'?'Fetch.continueRequest':'Fetch.failRequest',u.hostname==='127.0.0.1'?{requestId}:{requestId,errorReason:'BlockedByClient'}).catch(()=>{});\n });\n await ask('Page.addScriptToEvaluateOnNewDocument',{source:\"if('serviceWorker' in navigator)navigator.serviceWorker.register=()=>Promise.resolve();\"});\n await ask('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});\n await ask('Page.navigate',{url:'http://127.0.0.1:'+srv.address().port});\n for(let i=0;i<80;i++){if(await ev(\"typeof strideRouteProgramAt==='function'\"))break;await sleep(100)}\n const rows=await ev(".replaceAll('9933','9928');
s=s.slice(0,s.indexOf(' const rows=await ev(')).replace("path.resolve('local-browser/chrome-headless-shell-linux64/chrome-headless-shell')","process.env.CHROMIUM || path.resolve('local-browser/chrome-headless-shell-linux64/chrome-headless-shell')").replace('fs.createReadStream(p).pipe(s)',"p.endsWith('/index.html')?s.end(adapt(fs.readFileSync(p,'utf8'))):fs.createReadStream(p).pipe(s)");
s+=`const cases=await ev(\`(async()=>{
 const gym='Fake Studio',all=Object.keys(E).filter(x=>!isTimed(x)).concat(['bike']);
 const t=Date.UTC(2026,11,15,12);let now=t; Date.now=()=>now;const cases=[];
 for(const level of ['beginner','regular','advanced'])for(const mins of [45,60])for(const aStatus of ['complete','short','pain']){
  now=t;const p={id:'fixture',name:'fake',focus:'glutes',secondary:['balanced'],frequency:2,weeks:8,completed:0,total:16,started:t-86400000,sessions:[],changes:[],gym,sports:'padel',sportFrequency:1};
  d={name:'Profil fictif',history:[],programHistory:[],health:[],photos:[],settings:{hip:{seat:4}},active:null,focus:p.focus,secondary:p.secondary,level,
   birthDate:'1990-01-01',gym,coachScreen:'none',lastDuration:mins,readiness:[],externalSports:[],strideGymConfirmed:true,strideGoalsConfirmed:true,
   program:p,currentLoads:{hip:19}};
  gyms[gym]={present:all,absent:[]};profiles={current:'fixture',items:{fixture:{name:d.name,data:d}}};window.OneStrideAccount={queue(){}};
  const specA=strideRouteProgramAt(p,0,mins),predB=strideRouteProgramAt(p,1,mins);
  if(!predB.plan.includes('abduct'))throw Error('preview missing complement '+JSON.stringify([level,mins,aStatus,strideRuntimeGymStrategy(p),strideGluteComplementContext(p),predB.plan]));
  show('home');document.querySelector('#duration').value=String(mins);document.querySelector('button[onclick="start()"]').click();
  for(let n=0;n<80&&!d.active;n++)await new Promise(r=>setTimeout(r,25));
  if(!d.active?.plan.includes('hip')||JSON.stringify(specA.details)!==JSON.stringify(d.active.prescription)||p.strideWeekStrategy!=='glute-two-complement')throw Error('first day drift');
  const hip=d.active.prescription.hip, end=t+46*60000;
  const h={programId:p.id,sessionNumber:1,gym,start:t,end,originalPrescription:structuredClone(d.active.originalPrescription),partial:aStatus!=='complete',
   logs:Array.from({length:aStatus==='complete'?hip.sets:1},(_,n)=>({k:'hip',reps:8,kg:19,setNumber:n+1,status:'complete',gym,feel:aStatus==='pain'?'pain':'normal',date:end})),feedback:{fatigue:'normal',difficulty:'normal'}};
  d.history=[h];p.sessions=[h];p.completed=1;d.active=null;now=t+3*86400000;
  const old=JSON.stringify(d.history),prefs=JSON.stringify(d.settings),prevB=strideRouteProgramAt(p,1,mins);
  if(prevB.plan.includes('abduct')!==(aStatus==='complete'))throw Error('unsafe missed anchor');
  show('home');document.querySelector('#duration').value=String(mins);document.querySelector('button[onclick="start()"]').click();
  for(let n=0;n<80&&!d.active;n++)await new Promise(r=>setTimeout(r,25));
  if(!d.active||JSON.stringify(prevB.details)!==JSON.stringify(d.active.prescription)||JSON.stringify(prevB.plan)!==JSON.stringify(d.active.plan)||JSON.stringify(d.history)!==old||JSON.stringify(d.settings)!==prefs||p.completed!==1||p.id!=='fixture')throw Error('second day drift/history');
  cases.push({level,mins,aStatus,hip:prevB.details.hip?.sets||0,abduct:prevB.details.abduct?.sets||0});
 }
 return cases;
})()\`);
assert.equal(cases.length,18); assert.deepEqual(failures,[]); console.log(JSON.stringify({scenarios:cases.length, starts:2*cases.length, changes:cases.filter(c=>c.abduct).length,cases}));
}finally{child.kill();srv.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
`;
eval(s);
} else {
const fs=require('fs'),vm=require('vm'),crypto=require('crypto'),A=require('assert/strict');
function run(html){
 const s=[...html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/g)].map(m=>m[1]).find(s=>s.includes('const strideStorageKey')).split('strideInstallStockCoach();strideInstallExerciseGallery();')[0];
 let doc={getElementById:()=>null, addEventListener(){},querySelector:()=>null};
 let c=vm.createContext({console,window:{addEventListener(){}},document:doc,navigator:{},localStorage:{getItem:()=>null,setItem(){}},location:{hostname:'localhost',search:''},structuredClone,URLSearchParams,setTimeout,clearTimeout,setInterval:()=>0,clearInterval(){}});
 vm.runInContext(s,c);return c;
}

const old=fs.readFileSync(process.argv[2],'utf8');
A.equal(crypto.createHash('sha256').update(old).digest('hex'),'956732835a847c6314f739ca53d29cd82413252e5f935f550b5ade4654e4b6dc');
const next=adapt(old);
A.equal(crypto.createHash('sha256').update(next).digest('hex'),'d683bad4dd7ed38a4fc6b079809e60ea7059e08701716f0289cf533264b0fd64');
const f="(()=>{\nconst now=Date.UTC(2026,11,15,12);Date.now=()=>now;\nconst a=[];for(const f of [2,3])for(const mins of [45,60])for(const level of ['beginner','regular','advanced'])for(const kind of ['fresh','outside-none','outside-many','existing','absent','hard','restriction','prefthree']){\n const gym='Fake Studio',all=Object.keys(E).filter(x=>!isTimed(x)).concat(['bike']);\n const p={id:'fixture',focus:'glutes',secondary:['balanced'],frequency:f,weeks:8,completed:0,total:8*f,started:now-86400000,sessions:[],changes:[],gym,sports:'padel',sportFrequency:1};\n d={name:'Profil fictif',history:[],programHistory:[],health:[],photos:[],settings:{},active:null,focus:p.focus,secondary:p.secondary,level,birthDate:'1990-01-01',gym,coachScreen:'none',lastDuration:mins,readiness:[],externalSports:[],strideGymConfirmed:true,strideGoalsConfirmed:true,program:p};\n gyms[gym]={present:all,absent:[]};profiles={current:'fixture',items:{fixture:{name:d.name,data:d}}};\n if(kind==='outside-none'){p.sports='';p.sportFrequency=0;}if(kind==='outside-many')p.sportFrequency=3;if(kind==='existing'){p.completed=1;p.sessions=[{id:'one'}];}if(kind==='absent'){gyms[gym].present=all.filter(k=>k!=='abduct');gyms[gym].absent=['abduct'];}if(kind==='hard')d.externalSports=[{date:now-3600000,minutes:60,effort:'hard',type:'racket'}];if(kind==='restriction')d.movementRestrictions=['hinge'];if(kind==='prefthree')d.strideSeriesPreference='three';const before=JSON.stringify(d);const row=[f,mins,level,kind,strideRuntimeGymStrategy(p),Array.from({length:f},(_,i)=>{const s=strideRouteProgramAt(p,i,mins);return [s.kind,s.plan.map(k=>[k,s.details[k].sets]),mins-s.remaining,s.details]})];if(JSON.stringify(d)!==before)throw Error('preview mutation');a.push(row);}\nreturn {a,extra:Object.keys(E).filter(k=>['glutes','hamstrings','quads'].includes(muscleFor(k))).map(k=>[k,movementPatterns[k],muscleFor(k),!!strideMannequinEntry(k)])};\n})()";
const a=JSON.parse(JSON.stringify(vm.runInContext(f,run(old)).a)),b=JSON.parse(JSON.stringify(vm.runInContext(f,run(next)).a));
let all=0,changes=0, controls=0, guardThird=0;
for(let i=0;i<a.length;i++){const x=a[i],y=b[i],[n,mins,level,k]=x;all++;let resultDiff=JSON.stringify(x[5])!==JSON.stringify(y[5]);if(!resultDiff){controls++;if(k==='prefthree'&&n===2)guardThird++;continue;}
if(n!==2||!['fresh','outside-none','prefthree'].includes(k))throw Error('guard: '+[n,mins,level,k]);
A.deepEqual(x[5][0],y[5][0]);const a2=x[5][1],b2=y[5][1];A.equal(a2[2],b2[2]);A.deepEqual(a2[1].map(([key,n])=>[key==='hip'?'abduct':key,n]).sort(),b2[1].sort());A.equal(a2[3].hip.sets,b2[3].abduct.sets);A.equal(a2[3].hip.rest,b2[3].abduct.rest);A.equal(a2[3].hip.minutes,b2[3].abduct.minutes);changes++;console.log([n,mins,level,k,y[4],a2[3].hip.sets]);
}
console.log({all,changes,controls,guardThird});
}
/*
USAGE (Node 22+):
  node glute-proof.cjs /path/to/rehearsal-r77/index.html
  CHROMIUM=/path/to/chrome-headless-shell node glute-proof.cjs /path/to/rehearsal-r77 --browser
The base branch's foundation-stage.py -> outside-stage.py -> stage.py, followed by
official cooldown transplant stage.cjs @ 9f3027920b9668b9608850fa2f39cb51520eab9e
and rehearsal-pack.py reproduce the archive. This is a read-only experiment,
not an Official or Demo publishing workflow. Chromium rejects external page
requests and uses only fictional local profiles. No exercises, UI assets,
history, or cloud schema are added. Verified base HTML SHA: 956732835a847c6314f739ca53d29cd82413252e5f935f550b5ade4654e4b6dc.
VM outcome: 96 profiles, 18 changed, 78 identical, including all 3× cases.
Chromium outcome: 18 profiles, 36 starts, 6 changed B, 12 short/pain controls.
The prescribed weekly set count, rests, elapsed estimate and first-day
Hip Thrust anchor are stable; Hip Abduction is distinct, not an equivalent.
If the prior A anchor is not fully completed, do not introduce Abduction on B.
No estimation about physiological benefit or medical outcome is made.
*/
