'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),http=require('node:http'),{spawn}=require('node:child_process');
const filenames=['pair-machine','session-adapter','pair-controller','pair-screen','live-fixture-bridge'];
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
  const results=await ev(`(()=>{
   const keep={...d},venue=gymName(),initialGym=structuredClone(gyms[venue]),out=[],now=Date.now();
   const anytime=['bike','walkmill','pal','dead','leg','ham','hip','dbshoulder','dblateral','hammercurl','triext'];
   const plans={
    mixed:[...anytime,'dbpress','dbrow','press','row','lat','cablepress','lowrow','pec','shoulder'],
    free:[...anytime,'dbpress','dbrow'],
    onlyPush:[...anytime,'dbpress','press','row','lat'],
    onlyPull:[...anytime,'dbrow','row','press','lat'],
    unknown:[...anytime]
   };
   d.active=null;
   for(const [inventory,present] of Object.entries(plans))
   for(const focus of ['muscle','upper','balanced'])
   for(const level of ['beginner','regular','advanced'])
   for(const frequency of [2,3,4])
   for(const duration of [35,60,90]){
    const absent=inventory==='free'?['press','row','lowrow','cablepress']:inventory==='onlyPush'?['dbrow']:inventory==='onlyPull'?['dbpress']:[];
    gyms[venue]={present,absent};d.level=level;d.focus=focus;d.secondary=[];
    const p=strideProgramDraft(8,frequency,null,now-21*86400000,'availability');
    const before=JSON.stringify(d),a=[];
    for(const slot of [0,frequency,2*frequency]){
     p.completed=slot;
     const spec=coachPrescription(duration,p,now);
     const i=spec.plan.indexOf('dbpress'),j=spec.plan.indexOf('dbrow');
     const dose=i>=0&&j>=0?['dbpress','dbrow'].map(k=>[spec.details[k].sets,spec.details[k].reps]):null;
     const adjacent=!!dose&&j===i+1, eligible=adjacent&&level==='advanced'&&
       present.includes('dbpress')&&present.includes('dbrow')&&dose[0][0]===dose[1][0]&&[2,3].includes(dose[0][0])&&String(dose[1][1]).endsWith(' par côté');
     a.push({valid:spec.valid,pair:!!dose,adjacent,eligible,kind:spec.kind,dose});
    }
    if(before!==JSON.stringify(d))throw Error('Profil modifié pendant la prescription');
    out.push({inventory,focus,level,frequency,duration,a});
   }
   Object.assign(d,keep);gyms[venue]=initialGym;
   return out;
  })()`);
  assert.equal(results.length,405);assert(results.flatMap(r=>r.a).every(z=>z.valid));
  assert(results.filter(r=>r.level!=='advanced').flatMap(r=>r.a).every(z=>!z.eligible));
  console.log(JSON.stringify({profiles:results.length,slots:results.flatMap(r=>r.a).length,paired:results.flatMap(r=>r.a).filter(z=>z.pair).length,adjacent:results.flatMap(r=>r.a).filter(z=>z.adjacent).length,eligible:results.flatMap(r=>r.a).filter(z=>z.eligible).length,affected:results.filter(r=>r.a.some(z=>z.eligible)),details:results.filter(r=>r.level==='advanced'&&r.a.some(z=>z.pair))}));
 }finally{child.kill();srv.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
