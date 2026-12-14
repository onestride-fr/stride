'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),http=require('node:http'),{spawn}=require('node:child_process');
const filenames=['pair-machine','session-adapter','pair-controller','pair-screen','live-fixture-bridge','pair-admission'];
const model=Object.fromEntries(filenames.map(x=>['./'+x+'.cjs',fs.readFileSync(path.join(__dirname,x+'.cjs'),'utf8')]));
const root=path.resolve(process.argv[2]);
const own=fs.readFileSync(path.join(root,'index.html'),'utf8');
const script=require('./live-fixture-script.cjs');
const html=own.replace('</body>','<script>'+script.replace('SOURCES',JSON.stringify(model).replace(/</g,'\\u003c'))+'</script></body>');
const mime={'.html':'text/html','.js':'application/javascript','.mjs':'application/javascript','.css':'text/css','.json':'application/json','.webmanifest':'application/manifest+json','.svg':'image/svg+xml','.webp':'image/webp','.png':'image/png'};
const srv=http.createServer((q,s)=>{
 const pathname=new URL(q.url,'http://127.0.0.1').pathname;if(pathname==='/'){s.setHeader('content-type','text/html');s.end(html);return;}
 const file=path.resolve(root,'.'+pathname);
 if(!file.startsWith(root+'/')||!fs.existsSync(file)||!fs.statSync(file).isFile()){s.writeHead(404).end();return}
 s.setHeader('content-type',mime[path.extname(file)]||'application/octet-stream');fs.createReadStream(file).pipe(s);
});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 await new Promise(r=>srv.listen(0,'127.0.0.1',r));
 const port=19999,dir=fs.mkdtempSync('/tmp/onestride-pair-ui-fixture-');
 const child=spawn(process.env.CHROME||path.resolve('local-browser/chrome-headless-shell-linux64/chrome-headless-shell'),
  ['--no-sandbox','--disable-dev-shm-usage','--remote-debugging-port='+port,'--user-data-dir='+dir,'about:blank'],{stdio:'ignore'});
 try{
  let tab;
  for(let i=0;i<80;i++){try{tab=(await(await fetch('http://127.0.0.1:'+port+'/json/list')).json()).find(x=>x.type==='page');if(tab)break;}catch{}await sleep(100)}assert(tab);
  const ws=new WebSocket(tab.webSocketDebuggerUrl);require('node:events').setMaxListeners(0,ws);await new Promise(r=>ws.onopen=r);
  let idx=0;const ask=(method,params={})=>new Promise((resolve,reject)=>{const id=++idx,f=e=>{const m=JSON.parse(e.data);if(m.id!==id)return;ws.removeEventListener('message',f);m.error?reject(m.error):resolve(m.result)};ws.addEventListener('message',f);ws.send(JSON.stringify({id,method,params}));});
  const ev=async expression=>{const v=await ask('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(v.exceptionDetails)throw Error(JSON.stringify(v.exceptionDetails));return v.result.value;};
  await ask('Fetch.enable',{patterns:[{urlPattern:'*',requestStage:'Request'}]});
  ws.addEventListener('message',async evt=>{
   const m=JSON.parse(evt.data);if(m.method!=='Fetch.requestPaused')return;
   const {requestId,request}=m.params,allow=new URL(request.url).hostname==='127.0.0.1';
   await ask(allow?'Fetch.continueRequest':'Fetch.failRequest',allow?{requestId}:{requestId,errorReason:'BlockedByClient'}).catch(()=>{});
  });
  await ask('Page.addScriptToEvaluateOnNewDocument',{source:"if('serviceWorker' in navigator)navigator.serviceWorker.register=()=>Promise.resolve();"});
  await ask('Page.enable');await ask('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});
  const uri='http://127.0.0.1:'+srv.address().port;
  const wait=async q=>{for(let i=0;i<60;i++){if(await ev(q))return;await sleep(40);}throw Error('Délai : '+q);};
  const text=(cls,word)=>'document.querySelector('+JSON.stringify(cls)+')?.textContent.includes('+JSON.stringify(word)+')';
  const heading=word=>wait(text('#pair-fixture-panel h2',word));
  const press=x=>ev('document.querySelector(\'[data-pair-action="'+x+'"]\').click()');
  const log=(n,load,feel)=>ev(`(()=>{const form=document.querySelector('#pair-fixture-panel form');form.elements.reps.value=${n};form.elements.kg.value=${load};form.querySelector('select').value='${feel}';form.requestSubmit();})()`);
  const count=()=>ev('fixture.state().active.logs.length');
  await ask('Page.navigate',{url:uri});await heading('Développé');
  const actual=await ev(`(async()=>{
   fixture.ui.destroy();document.getElementById('pair-fixture-panel').remove();
   d.active=null;d.history=[];d.level='advanced';d.focus='muscle';d.secondary=[];
   const now=Date.now(),gym=gymName();
   gyms[gym]={present:['bike','walkmill','pal','dead','leg','ham','hip','dbshoulder','dblateral','hammercurl','triext','dbpress','dbrow'],
    absent:['press','row','lowrow','cablepress']};
   const p=strideProgramDraft(8,2,null,now-21*86400000,'admit-live');p.completed=4;d.program=p;
   const before=coachPrescription(60,p,now);
   const reps=k=>Number(before.details[k].reps.match(/[0-9]+/g).at(-1));
   for(const ago of [12,8]){
    const end=now-ago*86400000;
    d.history.push({programId:p.id,gym,start:end-3600000,end,originalPrescription:structuredClone(before.details),
     feedback:{fatigue:'normal',difficulty:'normal'},logs:['dbpress','dbrow'].flatMap(k=>Array.from({length:before.details[k].sets},(_,i)=>({k,gym,kg:k==='dbpress'?20:16,reps:reps(k),setNumber:i+1,status:'complete',feel:'normal',date:end})))});
   }
   show('home');document.querySelector('#duration').value='60';await start();
   const a=d.active;if(!a)throw Error('démarrage natif absent');
   const i=a.plan.indexOf('dbpress');if(i<0||a.plan[i+1]!=='dbrow')throw Error('bloc absent du plan généré '+a.plan.join(','));
   // Advance the completed warm-up in this fixture; series not present in the
   // generated plan are never inserted as prerequisites.
   a.i=i;a.s=0;a.rest=0;
   const clock=Date.now(),apply=use('./pair-admission.cjs').requestPair;
   const ctx={now:clock,program:p,history:d.history,dayKey:localDay,healthEvidence:strideHistoryHealthSignal,
    station:{confirmed:true,gym,sessionStart:a.start,confirmedAt:clock,sameBenchAndDumbbells:true},available:k=>exercisePresent(k)&&safeAvailable(k),
    optIn:true,level:d.level,age:strideAge(),safety:'clear',energy:'ready',noUpcomingEvent:eventContext(p).stage==='none',workoutId:'fixture-generated'};
   const old=JSON.stringify(a),noOpt=apply(a,{...ctx,optIn:false}),candidate=apply(a,ctx);
   const historySaved=JSON.stringify(d.history),structureSame=candidate&&JSON.stringify(candidate.plan)===JSON.stringify(a.plan)&&JSON.stringify(candidate.prescription)===JSON.stringify(a.prescription);
   return {oldUnchanged:old===JSON.stringify(d.active)&&historySaved===JSON.stringify(d.history),structureSame,noOpt:!noOpt,paired:!!candidate,roles:a.plan.slice(i,i+2),estimated:candidate?.coachPair.estimatedSeconds,confirmedAt:ctx.station.confirmedAt===ctx.now};
  })()`);
  assert(actual.oldUnchanged&&actual.structureSame&&actual.noOpt&&actual.paired&&actual.confirmedAt,JSON.stringify(actual));
  console.log(JSON.stringify(actual));
 }finally{child.kill();srv.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
