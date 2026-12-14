'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),http=require('node:http'),{spawn}=require('node:child_process');
const root=path.resolve(process.argv[2]);
const mime={'.html':'text/html','.js':'application/javascript','.mjs':'application/javascript','.css':'text/css','.json':'application/json','.webmanifest':'application/manifest+json','.svg':'image/svg+xml','.webp':'image/webp','.png':'image/png'};
const srv=http.createServer((q,s)=>{let p=path.join(root,new URL(q.url,'http://127.0.0.1').pathname);if(p.endsWith('/'))p+='index.html';if(!p.startsWith(root+'/')||!fs.existsSync(p)||!fs.statSync(p).isFile()){s.writeHead(404).end();return} s.setHeader('content-type',mime[path.extname(p)]||'application/octet-stream');fs.createReadStream(p).pipe(s)});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 await new Promise(r=>srv.listen(0,'127.0.0.1',r));
 const testProfile=fs.mkdtempSync('/tmp/onestride-connected-isolated-');
 const child=spawn(path.resolve('local-browser/chrome-headless-shell-linux64/chrome-headless-shell'),['--no-sandbox','--disable-dev-shm-usage','--remote-debugging-port=9962','--user-data-dir='+testProfile,'about:blank'],{stdio:'ignore'});
 try{
 let tab;
 for(let i=0;i<60;i++){try{tab=(await(await fetch('http://127.0.0.1:9962/json/list')).json()).find(x=>x.type==='page');if(tab)break;}catch{}await sleep(100)}assert(tab);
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
 for(let i=0;i<80;i++){if(await ev("typeof strideRouteProgramAt==='function' "))break;await sleep(100)}
 const {fixture}=require('./fixture-data.cjs');
 const tests=await ev(`(async()=>{
  const rich=${JSON.stringify(fixture(420))},empty={name:'Récepteur fictif',data:{name:'Récepteur fictif',settings:{},active:null,history:[],programHistory:[],health:[],photos:[]}};
  const witness={name:'Témoin distinct',data:{...empty.data,name:'Témoin distinct'}};
  const eq=(x,y)=>JSON.stringify(x)===JSON.stringify(y);
  const local=(id)=>JSON.parse(localStorage.getItem(profileKey)).items[id];
  const loadedPilot=typeof window.StrideBackupCore!=='undefined'||typeof window.StrideBackupPilot!=='undefined';
  const networkPilot=performance.getEntriesByType('resource').some(({name})=>/backup-(?:core|ui|google)\.js/.test(name));
  const when=setup=>{profiles={current:setup,items:{source:rich,target:empty,witness}};d=profiles.items[setup].data;persistProfiles();};
  const messages=[];window.alert=s=>messages.push(s);window.confirm=()=>true;
  let blob=null;
  URL.createObjectURL=x=>{blob=x;return 'blob:http://127.0.0.1/local-fixture';};
  const click=HTMLAnchorElement.prototype.click;
  HTMLAnchorElement.prototype.click=function(){if(!this.href.includes('/local-fixture'))return click.call(this);};
  when('source');routeBackup();
  const take=async mode=>{
   blob=null;document.querySelector('#healthbackup button[onclick="'+mode+'"]').click();
   for(let i=0;i<30&&!blob;i++)await new Promise(r=>setTimeout(r,15));
   if(!blob)throw Error('Le fichier attendu n’a pas été préparé');
   const text=await blob.text();return {text,bytes:blob.size,body:JSON.parse(text)};
  };
  const single=await take('backup()'),all=await take('strideBackupAll()');
  if(!eq(single.body.data,rich.data)||!eq(all.body.items[0].data,rich.data))throw Error('Contrat export incomplet');
  if(all.body.items.some(x=>'credential'in x))throw Error('Verrou exporté');
  const restoreInput=async packet=>{
   routeBackup();const input=document.querySelector('#restorefile');
   const files=new DataTransfer();files.items.add(new File([packet.text],'fictif.json',{type:'application/json'}));input.files=files.files;
   input.dispatchEvent(new Event('change'));
   for(let i=0;i<30&&input.value;i++)await new Promise(r=>setTimeout(r,15));
  };
  // Match real protection: do not replace a profile while its session is open.
  await restoreInput(single);
  if(!messages.some(x=>x.includes('Termine la séance'))||!eq(d,rich.data))throw Error('garde séance ouverte');
  when('target');const otherBefore=JSON.stringify(local('source')),witnessBefore=JSON.stringify(local('witness'));
  await restoreInput(single);
  if(!eq(local('target').data,rich.data)||!eq(d,rich.data))throw Error('restauration individuelle différente');
  if(JSON.stringify(local('source'))!==otherBefore||JSON.stringify(local('witness'))!==witnessBefore)throw Error('autre profil modifié');
  const importedExact=eq(local('target').data.active,rich.data.active);
  // A fresh device with one existing unrelated profile; import all as copies.
  profiles={current:'witness',items:{witness}};d=witness.data;persistProfiles();const distinctBefore=JSON.stringify(local('witness'));
  await restoreInput(all);
  const stored=JSON.parse(localStorage.getItem(profileKey)),added=Object.entries(stored.items).find(([id,p])=>id!=='witness'&&p.name===rich.name);
  if(!added||added[0]==='source'||!eq(added[1].data,rich.data)||added[1].avatar!==rich.avatar||
     stored.current!=='witness'||JSON.stringify(stored.items.witness)!==distinctBefore)throw Error(JSON.stringify({msg:'restauration tous profils différente',messages,ids:Object.keys(stored.items),found:!!added,same:added&&eq(added[1].data,rich.data),avatar:added?.[1].avatar===rich.avatar,current:stored.current,witness:JSON.stringify(stored.items.witness)===distinctBefore,witnessKeys:Object.keys(stored.items.witness?.data||{})}));
  return {loadedPilot,networkPilot,sessions:rich.data.history.length,singleBytes:single.bytes,allBytes:all.bytes,
   importedActiveExact:importedExact,photosInLocalFile:single.body.data.photos.length===1&&added[1].avatar===rich.avatar,
   keptOtherProfile:true,allAsCopies:true,preservedLongJournal:true,guards:true,profileKey};
 })()`);
 assert(!tests.loadedPilot&&!tests.networkPilot,JSON.stringify(tests));assert(tests.importedActiveExact&&tests.preservedLongJournal);
 assert(tests.singleBytes>220000);assert.deepEqual(failures,[]);
 const {profileKey,...publicResult}=tests;
 await ask('Page.reload',{ignoreCache:true});await sleep(330);
 const counts=await ev(`Object.values(JSON.parse(localStorage.getItem(${JSON.stringify(profileKey)})).items).map(p=>p.data.history.length)`);
 assert.equal(counts.filter(n=>n===420).length,1);
 console.log(JSON.stringify({...publicResult,reloadedCopy:true}));
 }finally{child.kill();srv.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
