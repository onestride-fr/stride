'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),http=require('node:http'),{spawn}=require('node:child_process');
const root=path.resolve(process.argv[2]);
const mime={'.html':'text/html','.js':'application/javascript','.mjs':'application/javascript','.css':'text/css','.json':'application/json','.webmanifest':'application/manifest+json','.svg':'image/svg+xml','.webp':'image/webp','.png':'image/png'};
const srv=http.createServer((q,s)=>{let p=path.join(root,new URL(q.url,'http://127.0.0.1').pathname);if(p.endsWith('/'))p+='index.html';if(!p.startsWith(root+'/')||!fs.existsSync(p)||!fs.statSync(p).isFile()){s.writeHead(404).end();return} s.setHeader('content-type',mime[path.extname(p)]||'application/octet-stream');fs.createReadStream(p).pipe(s)});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 await new Promise(r=>srv.listen(0,'127.0.0.1',r));
 const testProfile=fs.mkdtempSync('/tmp/onestride-connected-isolated-');
 const child=spawn(process.env.STRIDE_CHROMIUM||path.resolve('local-browser/chrome-headless-shell-linux64/chrome-headless-shell'),['--no-sandbox','--disable-dev-shm-usage','--remote-debugging-port=9892','--user-data-dir='+testProfile,'about:blank'],{stdio:'ignore'});
 try{
 let tab;
 for(let i=0;i<60;i++){try{tab=(await(await fetch('http://127.0.0.1:9892/json/list')).json()).find(x=>x.type==='page');if(tab)break;}catch{}await sleep(100)}assert(tab);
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
  const BaseDate=globalThis.Date,day=86400000,t0=BaseDate.UTC(2026,1,2,18);
  let current=t0;
  globalThis.Date=class FixtureDate extends BaseDate{constructor(...a){super(...(a.length?a:[current]));}static now(){return current;}};
  const realBudget=strideSeriesBudget,realResolve=resolveGymTemplate;
  let probe=null;
  strideSeriesBudget=function(p,pool,now,opts){
   const out=realBudget(p,pool,now,opts);
   if(probe)probe.budgets.push({pool:pool.slice(),opts,out});
   return out;
  };
  resolveGymTemplate=function(template){const out=realResolve(template);if(probe)probe.templates.push({in:template.slice(),out});return out;};
  const goals=Object.keys(goalNames),levels=['beginner','regular','advanced'],venues=['fully-confirmed','limited-confirmed','presumed-open'];
  const catalogue=Object.keys(E);
  const observed={},matrix=[],issues=[],spots=[],native=[];
  const bump=(o,k,n=1)=>o[k]=(o[k]||0)+n;
  const order=x=>x.map(z=>z.k).join(',');
  const score=x=>[x.sets,x.reps,x.rest].join('/');
  const seconds=x=>x.minutes*60;
  const rowsOf=(a,b)=>a.filter(x=>!b.some(y=>y.k===x.k));
  function run(weekCount,focus,level,frequency,venue,duration,layout='auto'){
   const name=venue+'-'+focus+'-'+level+'-'+frequency+'-'+weekCount+'-'+duration+'-'+layout;
   const supplied=['press','row','leg','curl','bike','lat','ham','hip','incline','shoulder','calf','pec'];
   const gear=equipmentCatalog.map(x=>x[0]);
   gyms[name]=venue==='fully-confirmed'?{present:[...catalogue,...gear.map(k=>'eq_'+k)],absent:[]}:
    venue==='limited-confirmed'?{present:supplied,absent:catalogue.filter(k=>equipmentDeps[k]?.length&&!supplied.includes(k))}:{present:[],absent:[]};
   const p={id:name,name:'Programme fictif',focus,secondary:[],total:weekCount*frequency,weeks:weekCount,frequency,completed:0,sessions:[],created:t0-day,started:t0-day,changes:[],gym:name};
   if(layout!=='auto')p.coachSplit=layout;
   if(focus==='glutes')p.secondary=['balanced'];
   else if(focus==='sport'){p.sports='Padel';p.sportFrequency=1;}
   else if(focus==='fat')p.secondary=['chest'];
   else if(focus==='muscle'&&frequency===3)p.secondary=['chest'];
   d={name:'Profil fictif',history:[],programHistory:[],health:[],photos:[],settings:{},active:null,focus,secondary:p.secondary,level,preferredFrequency:frequency,birthDate:'1988-01-01',gym:name,coachScreen:'none',lastDuration:duration,readiness:[],strideGymConfirmed:true,strideGoalsConfirmed:true,
    strideResistanceExperience:level==='beginner'?'new':level==='regular'?'some':'experienced',program:p};
   profiles={current:name,items:{[name]:{name:d.name,data:d}}};
   current=t0;
   // If launch would lock a specific strategy, use precisely the decision helper.
   const strategy=typeof strideRuntimeGymStrategy==='function'?strideRuntimeGymStrategy(p,current):null;
   if(strategy)p.strideWeekStrategy=strategy;
   const week={}, slotLast={},acc={name,focus,level,frequency,venue,duration,weekCount,layout,visits:0,planned:0,invalid:0,invalidReasons:{},
    sameSlot:0,anchorSame:0,anchorChanged:0,repeatedList:0,differentList:0,equalSetsChanges:0,comparableComplementChanges:0,
    matchedSameDoseSwaps:0,staticWithCounterfactual:0,touched:{},knownPlans:[]};
   for(let i=0;i<p.total;i++){
    p.completed=i;current=t0+((Math.floor(i/frequency)*7)+Math.floor(i%frequency*7/frequency))*day;
    const historyCheck=JSON.stringify(d.history),programCheck=JSON.stringify(p);
    probe={templates:[],budgets:[]};let spec;
    try{spec=strideRouteProgramAt(p,i,duration);}finally{var calls=probe;probe=null;}
    if(historyCheck!==JSON.stringify(d.history)||programCheck!==JSON.stringify(p))issues.push([name,i,'mutation']);
    acc.visits++;
    if(!spec?.valid){acc.invalid++;bump(acc.invalidReasons,spec?.reason||'unspecified');continue;}
    const exercises=spec.plan;
    if(venue==='fully-confirmed'&&frequency===3&&weekCount===4&&
       ['chest','glutes','muscle','balanced'].includes(focus)&&[0,frequency*(weekCount-1)].includes(i)){
     show('journey');
     const button=document.querySelector('button[onclick="strideUpcomingSession()"]');
     if(button){button.click();const dlg=document.querySelector('#strideUpcomingSession');
      if(dlg?.open){const text=dlg.textContent,names=exercises.map(k=>strideRouteExerciseName(k));
       if(names.every(n=>text.includes(n)))native.push([name,i,spec.kind,exercises.length]);else issues.push([name,i,'native modal plan mismatch']);
       dlg.remove();
      }
     }
    }
    if(new Set(exercises).size!==exercises.length||!exercises.every(safeAvailable))issues.push([name,i,'unsafe or duplicate plan']);
    if(exercises.reduce((n,k)=>n+spec.details[k].minutes,0)>duration+.01)issues.push([name,i,'time']);
    const list=exercises.filter(k=>!isTimed(k)).map(k=>({k,...spec.details[k]})),selected=new Set(list.map(x=>x.k));
    const raw=new Set(calls.templates.flatMap(q=>q.in)),resolved=new Set(calls.templates.flatMap(q=>q.out));
    const allocated=new Set(calls.budgets.flatMap(q=>q.pool));
    for(const k of catalogue){
     const key=level+'|'+venue+'|'+k, o=observed[key]??={k,level,venue,name:E[k][0],group:muscleFor(k)||'other',pattern:movementPatterns[k]||null,counts:{}};
     const unavailableReason=k==='rdl'&&d.level!=='advanced'?'advanced-only-gate':k==='reverse-lunge'||k.startsWith('stride')?'home-or-junior-only-gate':k==='rdl'&&!exercisePresent(k)?'confirmed-station-required':!available(k)&&((gyms[name]?.absent||[]).includes(k)||(equipmentDeps[k]||[]).some(e=>!equipmentAvailable(e)))?'equipment-absent':'availability-other';
     const bucket=isTimed(k)?'timed-not-strength':selected.has(k)?'selected':!available(k)?unavailableReason:!safeAvailable(k)?'safety':allocated.has(k)?'seen-by-budget-but-not-chosen':resolved.has(k)?'resolved-other-path':raw.has(k)?'replaced-deduped-or-filtered':exercisePresent(k)?'confirmed-no-observed-template-route':'presumed-no-observed-template-route';
     bump(o.counts,bucket);
    }
    const here={kind:spec.kind,list,anchor:list.find(x=>strideCompound(x.k))?.k||list[0]?.k||null,
     total:list.reduce((n,x)=>n+x.sets,0),mins:list.reduce((n,x)=>n+seconds(x),0)};
    const j=i%frequency,prior=slotLast[j];
    if(list.length){
     acc.planned++;
     for(const x of list)bump(acc.touched,muscleFor(x.k)||'other',x.sets);
     if(!acc.knownPlans.includes(order(list)))acc.knownPlans.push(order(list));
    }
    if(prior?.list.length&&list.length&&prior.kind===here.kind){
     acc.sameSlot++;
     bump(acc,prior.anchor===here.anchor?'anchorSame':'anchorChanged');
     const same=order(list)===order(prior.list);
     bump(acc,same?'repeatedList':'differentList');
     if(!same){
      const inNow=rowsOf(list,prior.list),gone=rowsOf(prior.list,list),retained=list.filter(x=>prior.list.some(z=>z.k===x.k));
      if(prior.total===here.total)acc.equalSetsChanges++;
      if(here.anchor===prior.anchor&&inNow.length&&gone.length&&prior.total===here.total&&
         retained.every(x=>score(x)===score(prior.list.find(y=>y.k===x.k))))acc.comparableComplementChanges++;
      if(inNow.length===1&&gone.length===1&&here.anchor===prior.anchor&&score(inNow[0])===score(gone[0]))acc.matchedSameDoseSwaps++;
     }else if(list.length>=3&&!week[j]&&venue==='fully-confirmed'&&i>=frequency&&i%frequency===0){
      // One conservative counterfactual per profile: not an assertion that variety is needed.
      // Only a proved equal-dose replacement in the same direct muscle and movement family.
      const currentCalls=calls.budgets.filter(y=>y.out.length===list.length&&y.out.every(x=>list.some(z=>x.k===z.k&&score(x)===score(z))));
      one:for(const call of currentCalls)
       for(const old of list.filter(x=>x.k!==here.anchor).slice(-2))
        for(const candidate of call.pool.filter(k=>!selected.has(k)&&exercisePresent(k)&&safeAvailable(k)&&
           muscleFor(k)===muscleFor(old.k)&&movementPatterns[k]===movementPatterns[old.k])){
         const alternatePool=call.pool.filter(k=>k!==candidate).map(k=>k===old.k?candidate:k);
         const next=realBudget(p,alternatePool,current,call.opts);
         const entry=next.find(z=>z.k===candidate),others=list.filter(x=>x.k!==old.k);
         if(!entry||score(entry)!==score(old)||next.length!==list.length||
            !others.every(r=>next.some(q=>q.k===r.k&&score(q)===score(r)))||
            next.reduce((v,r)=>v+r.minutes,0)>list.reduce((v,r)=>v+r.minutes,0))continue;
         acc.staticWithCounterfactual++;week[j]=true;
         if(spots.length<24)spots.push({name,kind:here.kind,anchor:here.anchor,week:Math.floor(i/frequency)+1,old:old.k,candidate,dose:score(entry)});
         break one;
        }
     }
    }
    slotLast[j]=here;
    const logs=list.flatMap(({k,sets,reps})=>{
     const low=Number(String(reps).match(/^\d+/)?.[0]);
     if(!low)return [];
     return Array.from({length:sets},(_,idx)=>({k,reps:low,kg:35,feel:'normal',setNumber:idx+1,status:'complete',date:current-15*60000,gym:name}));
    });
    if(!spec.supplemental){
     const h={gym:name,originalGym:name,programId:p.id,sessionNumber:i+1,sessionKind:spec.kind,closureKind:'finished',
       start:current-60*60000,end:current-10*60000,feedback:{fatigue:'normal',difficulty:'normal'},logs,originalPrescription:spec.details};
     d.history.push(h);p.sessions.push(h);
    }
   }
   delete gyms[name];
   matrix.push(acc);
  }
  try{
   for(const g of goals)for(const level of levels)for(const f of [2,3,5])for(const v of venues)run(4,g,level,f,v,60);
   for(const w of [8,12])for(const g of ['balanced','glutes','chest','muscle'])for(const level of levels)for(const v of ['fully-confirmed','limited-confirmed'])run(w,g,level,3,v,75);
   for(const w of [4,8,12])for(const g of ['balanced','muscle'])for(const level of ['regular','advanced'])for(const v of venues)run(w,g,level,3,v,75,'ppl');
  }finally{strideSeriesBudget=realBudget;resolveGymTemplate=realResolve;globalThis.Date=BaseDate;}
  const summary={goals,levels,venues,catalogueCount:catalogue.length,nativeModals:native.length,cycles:matrix.length,issues:issues.length};
  for(const key of ['visits','planned','invalid','sameSlot','anchorSame','anchorChanged','repeatedList','differentList','equalSetsChanges','comparableComplementChanges','matchedSameDoseSwaps','staticWithCounterfactual'])
   summary[key]=matrix.reduce((n,x)=>n+x[key],0);
  const groups={};for(const row of matrix)for(const [g,n] of Object.entries(row.touched))bump(groups,g,n);
  const records=Object.values(observed);
  const alwaysUnselected=catalogue.filter(k=>!records.some(r=>r.k===k&&r.counts.selected));
  const staging=Object.keys(globalThis.StrideGymExpansion?.entries||{}).map(k=>{
   const atlas=typeof strideAvatarAtlasEntry==='function'?strideAvatarAtlasEntry(k):null;
   return {id:k,inRuntime:catalogue.includes(k),atlasFrames:atlas?.images?.length||0};
  });
  const selectedIds=catalogue.filter(k=>records.some(r=>r.k===k&&r.counts.selected));
  const strengthIds=catalogue.filter(k=>!isTimed(k));
  return {summary,groups,staging,selectedIds,strengthIds,diagnosticSpots:spots,native,alwaysUnselected,matrix,records,issues};
 }).toString()+")()");
 assert.deepEqual(failures,[]);
 assert.equal(report.summary.goals.length,16);
 assert.equal(report.summary.cycles,516);
 assert.equal(report.summary.visits,8064);
 assert.equal(report.summary.sameSlot,report.summary.anchorSame+report.summary.anchorChanged);
 assert.equal(report.summary.sameSlot,report.summary.repeatedList+report.summary.differentList);
 report.sourceHash=require('node:crypto').createHash('sha256').update(fs.readFileSync(path.join(root,'index.html'))).digest('hex');
 report.exceptions=failures;
 console.log(JSON.stringify(report));
 if(report.summary.issues)process.exitCode=2;
 }finally{child.kill();srv.close();fs.rmSync(testProfile,{recursive:true,force:true});}
})().catch(err=>{console.error(err);process.exitCode=1});
