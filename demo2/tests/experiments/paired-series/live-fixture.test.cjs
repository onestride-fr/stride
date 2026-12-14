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
  await log(10,22,'normal');await heading('Transition');assert.equal(await count(),2);
  assert(await ev("document.querySelector('[data-pair-action=continue]').disabled"));
  assert(await ev(text('[data-pair-next]','Tirage')));
  await ev('injectTime(7000)');await press('pause');await heading('pause');
  await ask('Page.reload');await heading('pause');
  assert(await ev(text('[data-pair-seconds]','23')));
  await press('resume');await heading('Transition');
  await ev('injectTime(23000)');await wait("!document.querySelector('[data-pair-action=continue]').disabled");
  await press('continue');await heading('Tirage');
  assert(await ev(text('#pair-fixture-panel form label','par côté')));assert(await ev(text('[data-pair-action=validate]','les deux côtés')));
  await log(9,18,'normal');await heading('Récupération');assert.equal(await ev('fixture.state().active.logs.at(-1).repetitionBasis'),'per_side');
  await ev('injectTime(90000)');await wait("!document.querySelector('[data-pair-action=continue]').disabled");
  await press('continue');await heading('Développé');
  await log(8,22,'hard');await heading('séries séparées');assert.equal(await count(),4);
  await ask('Page.reload');await heading('séries séparées');
  await ev("fixture.changeGym(true)");
  await press('separate');await wait(text('[data-pair-message]','vérifier'));
  assert.equal(await count(),4);
  await ev("fixture.changeGym(false)");await press('separate');await heading('Déroulé normal');
  assert.equal(await ev('fixture.state().active.i'),2);assert.equal(await ev('fixture.state().active.s'),1);
  assert.equal(await count(),4);
  const full=await ev('fixture.finishRemaining()');
  assert.equal(full.progress,9);assert.equal(full.active,null);assert.equal(full.history.length,2);
  assert.deepEqual(full.history[1].logs.filter(x=>x.k==='dbrow').map(x=>[x.setNumber,x.kg,x.reps]),[[1,18,9],[2,18,9]]);
  assert(full.ui.includes('18')&&full.history[0].programId==='ancien');
  await ev('fixture.reset()');await ask('Page.reload');await heading('Développé');
  const before=await ev('fixture.state()');
  await ev('window.pairFailWrite=true');await log(10,22,'normal');await wait(text('[data-pair-message]','pas pu être enregistrée'));
  const failed=await ev('fixture.state()');assert.deepEqual(failed,before);
  await ev('window.pairFailWrite=false');await ev('fixture.setRestriction(true)');
  await log(10,22,'normal');await wait(text('[data-pair-message]','n’est plus compatible'));assert.equal(await count(),1);
  await ev('fixture.setRestriction(false)');
  await press('pain');await heading('arrêtée');assert.equal(await count(),1);assert(await ev('fixture.state().active.partial'));
  assert(await ev("d.painExcluded.includes('dbpress') && d.active.skipEvents.at(-1).reason==='pain'"));
  await ask('Page.reload');await heading('arrêtée');assert.equal(await count(),1);
  assert(await ev("paper().items.witness.data.history.length===0 && fixture.state().history.length===1"));
  await ev('fixture.reset()');await ask('Page.reload');await heading('Développé');
  const cas=await ev(`(()=>{
   const seen=fixture.store.read(),before=d.active;
   const outside=paper();outside.items.witness.data.note='Écriture fictive d’un autre onglet';
   localStorage.setItem(profileKey,JSON.stringify(outside));
   const changed=fixture.store.compareAndSet(seen.version,before);
   return !changed&&paper().items.witness.data.note==='Écriture fictive d’un autre onglet'&&d.active===before;
  })()`);assert.equal(cas,true);
  await press('leave');await heading('séries séparées');assert.equal(await count(),1);
  await press('separate');await heading('Déroulé normal');assert.equal(await count(),1);
  await ev('fixture.reset(true)');await ask('Page.reload');await heading('Développé');
  for(let round=1;round<=2;round++){
   await log(10,22,'normal');await heading('Transition');
   await ev('injectTime(30000)');await wait("!document.querySelector('[data-pair-action=continue]').disabled");await press('continue');await heading('Tirage');
   await log(9,18,'normal');
   if(round===1){await heading('Récupération');await ev('injectTime(90000)');await wait("!document.querySelector('[data-pair-action=continue]').disabled");await press('continue');await heading('Développé');}
  }
  await heading('Déroulé normal');
  assert(await ev("fixture.state().active.plan[d.active.i]==='pal' && d.active.s===1 && d.active.rest===clock()+95000 && !d.active.coachPair"));
  assert.equal(await count(),5);
  await ask('Page.reload');await heading('Déroulé normal');
  assert(await ev("fixture.state().active.plan[d.active.i]==='pal' && d.active.s===1 && d.active.rest===clock()+95000"));
  assert.equal(await count(),5);
  console.log('Démo r217 isolée : 4 parcours (Journal, douleur/échec/refus de sécurité, sortie volontaire et conflit détecté, fin complète puis repos stock).');
 }finally{child.kill();srv.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
