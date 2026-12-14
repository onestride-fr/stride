const assert=require('node:assert/strict');
const fs=require('node:fs');const os=require('node:os');const path=require('node:path');
const crypto=require('node:crypto');const cp=require('node:child_process');const http=require('node:http');
const baseDir=path.resolve(__dirname,'../coach2/pair-prototype/r217');
const baseline=fs.readFileSync(path.join(baseDir,'index.html'),'utf8');
assert.equal(crypto.createHash('sha256').update(baseline).digest('hex'),'b8a3395db90a4e7bd654c38d1cf143f8557a60162a679957a98ded069711f180');
const patch=fs.readFileSync(path.join(__dirname,'single-profile-restore.patch'),'utf8').trimEnd().split('\n').slice(3);
const find=patch.filter(l=>l[0]!=='+' ).map(l=>l.slice(1)).join('\n');
const replace=patch.filter(l=>l[0]!=='-').map(l=>l.slice(1)).join('\n');
assert.ok(baseline.includes(find));const corrected=baseline.replace(find,replace);
const scripts=new Map(Object.entries({"stride-coach-force.js":"16d7c263f26ccd15ce8f17bb197c32c9ea8d1d85","release-history.js":"6c83e785eac5422d7f201162f9f890faa2c3feab","avatar-roster-v1.js":"81cc5e86fe9ff5ba3805081c7ef5dcb750429220","stride-muscle-zone-data.js":"e665dcbbad2ce1b0d8f41809a0b90970e82d900e","stride-muscle-zone-display.js":"c994d41d375149abffdd2d48e9649cd1eb036580","stride-session-ui.js":"f5a542c5a994558de9216d150883a6a7138137c3","stride-home-card-roster.js":"a5214eb92e8cce7133d25cb011f423eedeba634e","stride-home-card.js":"29b7e512269f729844a1b383822c495d4f99043a","onestride-journal-swipe.js":"7ad60b853bcfffeec698f99496446c0937d9d6f2","onestride-local-sharing.js":"f1737bc70e601138b4bd1a949e293f1616545b7f","stride-coach-safety.js":"02fb0952aa3fcdafdbfd82760bba9f18133a4e95","stride-coach-weekdays.js":"5a11032734505faece6a227de791b722fd6f1a09","stride-coach-aerobic.js":"f3c9b3d8f0143845485c1ab8a4658b08cf5c84d4","avatars-validated.js":"373f1b31fea9eaca5bd6995c57e407f0c3dbb458","avatar-amethyste-v1.js":"9bc35a9c841e7b6d2cc442d0793ac30883688c69","exercise-mannequins-v7.js":"fe1356ff5b11fc84a78e29e82258b0c567f34244","stride-offline-media.js":"caa29656643b5edea7994c664d6fcaac9cfba8a6","stride-gym-reports.js":"a0da2625f9884a0eb3088eb72ed83025ad035563"}).map(([name,expected])=>{
 const folder=name==='stride-coach-force.js'?baseDir:name==='stride-gym-reports.js'?__dirname:path.resolve(__dirname,'../coach2/salle-full-paired-two-proof-live');
 const data=fs.readFileSync(path.join(folder,name));const sha=crypto.createHash('sha1').update('blob '+data.length+'\0').update(data).digest('hex');
 assert.equal(sha,expected,name);return [name,data];
}));
const browserDir=fs.mkdtempSync(path.join(os.tmpdir(),'quality-browser-'));let chrome,server,ws;
(async()=>{
server=http.createServer((req,res)=>{
 if(req.url.startsWith('/demo2/fixture/')){res.setHeader('content-type','text/html');res.end(req.url.endsWith('after')?corrected:baseline);}
 else {res.statusCode=404;res.end();}
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
chrome=cp.spawn(path.resolve(__dirname,'../local-browser/chrome-headless-shell-linux64/chrome-headless-shell'),['--headless','--no-sandbox','--disable-dev-shm-usage','--disable-background-networking','--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE localhost','--disable-extensions','--remote-debugging-port=0','--user-data-dir='+browserDir,'about:blank'],{stdio:'ignore'});
for(let i=0;i<100&&!fs.existsSync(path.join(browserDir,'DevToolsActivePort'));i++)await new Promise(r=>setTimeout(r,80));
const cdpPort=fs.readFileSync(path.join(browserDir,'DevToolsActivePort'),'utf8').split('\n')[0];
const [tab]=await (await fetch('http://127.0.0.1:'+cdpPort+'/json/list')).json();
ws=new WebSocket(tab.webSocketDebuggerUrl);await new Promise((r,j)=>{ws.onopen=r;ws.onerror=j;});
let id=0;const exceptions=[];const pending=new Map();ws.onmessage=({data})=>{let m=JSON.parse(data);if(m.method==='Runtime.exceptionThrown')exceptions.push(m.params.exceptionDetails.exception?.description);if(m.method==='Fetch.requestPaused'){const {requestId,request}=m.params;if(['http://fixture.invalid/demo2/fixture/before','http://fixture.invalid/demo2/fixture/after'].includes(request.url))send('Fetch.fulfillRequest',{requestId,responseCode:200,responseHeaders:[{name:'Content-Type',value:'text/html; charset=utf-8'}],body:Buffer.from(request.url.endsWith('after')?corrected:baseline).toString('base64')});else if(new URL(request.url).origin==='http://fixture.invalid'&&scripts.has(path.basename(new URL(request.url).pathname)))send('Fetch.fulfillRequest',{requestId,responseCode:200,responseHeaders:[{name:'Content-Type',value:'text/javascript; charset=utf-8'}],body:scripts.get(path.basename(new URL(request.url).pathname)).toString('base64')});else send('Fetch.failRequest',{requestId,errorReason:'BlockedByClient'});}let p=pending.get(m.id);if(p){pending.delete(m.id);m.error?p[1](Error(JSON.stringify(m.error))):p[0](m.result);}};
const send=(method,params={})=>new Promise((r,j)=>{pending.set(++id,[r,j]);ws.send(JSON.stringify({id,method,params}));});
const run=async expression=>{const r=await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.exception?.description??r.exceptionDetails.text);return r.result.value;};
const base='http://fixture.invalid';
await send('Runtime.enable');await send('Page.enable');await send('Network.enable');
await send('Fetch.enable',{patterns:[{urlPattern:'*'}]});
await send('Page.addScriptToEvaluateOnNewDocument',{source:"window.fetch=()=>Promise.reject(new Error('offline synthetic fixture'));navigator.serviceWorker?.register?.bind;Object.defineProperty(navigator,'serviceWorker',{value:{register:()=>Promise.reject(new Error('offline fixture'))}});"});
async function nav(version){
 await send('Page.navigate',{url:base+'/demo2/fixture/'+version});
 for(let i=0;i<100;i++){if(await run('typeof routeBackup==="function" && document.readyState==="complete"').catch(()=>false))return;await new Promise(r=>setTimeout(r,100));}
 throw Error(JSON.stringify(await run('({url:location.href,title:document.title,state:document.readyState,route:typeof routeBackup,s:document.scripts.length})')));
}
async function trial(version,fail,legacy=false){
 await nav(version); await run('localStorage.clear()');await nav(version);
 const outcome=await run(`(async()=>{
  const make=(key,photo)=>({history:[{key}],health:[],active:null,settings:{},photos:[{date:'1',data:photo}]});
  const old=make('old','local-old'), next=make('new','local-restored');
  const activeId=${legacy}?'initial':'a';profiles={current:activeId,items:{[activeId]:{name:'A',data:old},b:{name:'B',data:make('other','local-other')}}}; d=old;
  localStorage.setItem(profileKey,JSON.stringify(profiles));localStorage.setItem(legacyStorageKey,'legacy-fixture');localStorage.setItem(gymKey,'{"fixture":{"present":[]}}');
  const native=Storage.prototype.setItem, writes=[], alerts=[]; let renders=0;
  render=()=>{renders++;};window.alert=x=>alerts.push(x);window.confirm=()=>true;
  Storage.prototype.setItem=function(k,v){writes.push(k);if(${fail} && k===profileKey)throw new DOMException('fixture','QuotaExceededError');return native.call(this,k,v);};
  routeBackup();const el=document.querySelector('#restorefile');
  const transfer=new DataTransfer();transfer.items.add(new File([JSON.stringify({kind:${legacy}?legacyStorageKey:strideStorageKey,data:next})],'fixture.json',{type:'application/json'}));
  el.files=transfer.files;el.dispatchEvent(new Event('change'));
  for(let i=0;i<100&&el.value;i++) await new Promise(r=>setTimeout(r,15));
  Storage.prototype.setItem=native;
  return {memory:d.history[0].key,photo:d.photos[0].data,memoryOther:profiles.items.b.data.history[0].key,renders,writes,alerts,
    profileWrites:writes.filter(x=>x===profileKey).length,extras:writes.filter(x=>x!==profileKey),gym:localStorage.getItem(gymKey),input:el.value};
 })()`);
 await nav(version);
 const disk=await run('({marker:d.history[0].key,photo:d.photos[0].data,other:profiles.items.b.data.history[0].key})');
 assert.equal(await run('localStorage.getItem(legacyStorageKey)'), 'legacy-fixture');return {outcome,disk};
}
const old=await trial('before',true), failure=await trial('after',true), success=await trial('after',false);
assert.equal(old.outcome.memory,'new');assert.equal(old.outcome.renders,1);assert.equal(old.disk.marker,'old');
assert.equal(failure.outcome.memory,'old');assert.equal(failure.outcome.photo,'local-old');assert.equal(failure.outcome.renders,0);
assert.deepEqual(failure.disk,{marker:'old',photo:'local-old',other:'other'});assert.match(failure.outcome.alerts[0],/Restauration impossible/);
assert.equal(success.outcome.memory,'new');assert.equal(success.outcome.renders,1);
assert.deepEqual(success.disk,{marker:'new',photo:'local-restored',other:'other'});
for(const t of [failure,success]){assert.equal(t.outcome.memoryOther,'other');assert.equal(t.outcome.profileWrites,1);assert.deepEqual(t.outcome.extras,[]);assert.equal(t.outcome.gym,'{"fixture":{"present":[]}}');assert.equal(t.outcome.input,'');}
const legacy=await trial('after',false,true);assert.equal(legacy.disk.marker,'new');assert.deepEqual(legacy.outcome.extras,[]);assert.deepEqual(exceptions,[]);console.log(JSON.stringify({scripts:scripts.size,old,failure,success,legacy},null,2));
})().catch(e=>{console.error(e);process.exitCode=1;}).finally(()=>{ws?.close();server?.close();chrome?.kill();});
