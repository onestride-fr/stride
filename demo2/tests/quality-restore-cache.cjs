'use strict';
// Local fixture only, no accounts or shared services. Args: staged directory,
// published prior HTML and service worker directory, executable Chromium path.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const http=require('node:http'),os=require('node:os'),{spawn}=require('node:child_process');
const root=path.resolve(process.argv[2]),before=path.resolve(process.argv[3]),browser=path.resolve(process.argv[4]);
const hash=x=>require('node:crypto').createHash('sha256').update(x).digest('hex');
const cacheOf=dir=>fs.readFileSync(path.join(dir,'sw.js'),'utf8').match(/const C='([^']+)'/)[1];
const oldCache=cacheOf(before),newCache=cacheOf(root);let version=before,offline=false,rejected=0;
const mime={'.html':'text/html','.js':'application/javascript','.css':'text/css','.json':'application/json','.webmanifest':'application/manifest+json','.svg':'image/svg+xml','.webp':'image/webp','.png':'image/png'};
const srv=http.createServer((q,s)=>{
 if(offline){rejected++;q.socket.destroy();return;}
 const rel=new URL(q.url,'http://127.0.0.1').pathname.slice(1)||'index.html';
 const file=path.join(['index.html','sw.js'].includes(rel)?version:root,rel);
 if(!(file.startsWith(root+'/')||file.startsWith(before+'/'))||!fs.existsSync(file)||!fs.statSync(file).isFile()){s.writeHead(404).end();return;}
 s.setHeader('content-type',mime[path.extname(file)]||'application/octet-stream');s.setHeader('cache-control','no-store');fs.createReadStream(file).pipe(s);
});
const wait=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 await new Promise(r=>srv.listen(0,'127.0.0.1',r));
 const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'stride-restore-'));
 const child=spawn(browser,['--headless','--no-sandbox','--disable-dev-shm-usage','--disable-background-networking','--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1, EXCLUDE localhost','--remote-debugging-port=0','--user-data-dir='+tmp,'about:blank'],{stdio:'ignore'});
 try{
  for(let i=0;i<100&&!fs.existsSync(path.join(tmp,'DevToolsActivePort'));i++)await wait(60);
  const cdp=fs.readFileSync(path.join(tmp,'DevToolsActivePort'),'utf8').split('\n')[0];
  const [tab]=await (await fetch('http://127.0.0.1:'+cdp+'/json/list')).json();
  const ws=new WebSocket(tab.webSocketDebuggerUrl);await new Promise(r=>ws.onopen=r);
  let id=0;const ask=(method,params={})=>new Promise((resolve,reject)=>{let n=++id;const f=e=>{const m=JSON.parse(e.data);if(m.id!==n)return;ws.removeEventListener('message',f);m.error?reject(m.error):resolve(m.result);};ws.addEventListener('message',f);ws.send(JSON.stringify({id:n,method,params}));});
  const ev=async expression=>{const e=await ask('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(e.exceptionDetails)throw Error(JSON.stringify(e.exceptionDetails));return e.result.value;};
  await ask('Page.enable');await ask('Runtime.enable');
  const url='http://127.0.0.1:'+srv.address().port+'/';
  async function until(expression){for(let i=0;i<150;i++){try{if(await ev(expression))return;}catch{}await wait(100);}throw Error('Timed out: '+expression);}
  const ready='typeof routeBackup==="function"&&document.readyState==="complete"';
  const visit=async()=>{await ask('Page.navigate',{url});await until(ready);};
  async function worker(name,previous){
   await ev('(async()=>{const r=await navigator.serviceWorker.register("./sw.js",{updateViaCache:"none"});await r.update()})().catch(()=>null)');
   await until(`(async()=>navigator.serviceWorker.controller?.state==='activated'&&(await navigator.serviceWorker.getRegistration())?.active?.state==='activated'&&(await caches.keys()).includes(${JSON.stringify(name)})&&(!${!!previous}||!(await caches.keys()).includes(${JSON.stringify(previous||'')})))()`);
  }
  await visit();await worker(oldCache);
  const initial=await ev(`(()=>{const data=(tag)=>({history:[],health:[],photos:[{date:'test',data:'local-'+tag}],settings:{},active:null,marker:tag});profiles={current:'a',items:{a:{name:'A',data:data('old')},b:{name:'B',data:data('other')}}};d=profiles.items.a.data;localStorage.setItem(profileKey,JSON.stringify(profiles));localStorage.setItem(gymKey,'{"fixture":{"present":[]}}');return localStorage.getItem(profileKey)})()`);
  version=root;
  await worker(newCache,oldCache);offline=true;await visit();assert.equal(await ev('localStorage.getItem(profileKey)'),initial);
  const cached=await ev(`(async()=>{const r=await (await caches.open(${JSON.stringify(newCache)})).match('./index.html');const arr=await crypto.subtle.digest('SHA-256',await r.arrayBuffer());return [...new Uint8Array(arr)].map(x=>x.toString(16).padStart(2,'0')).join('')})()`);
  assert.equal(cached,hash(fs.readFileSync(path.join(root,'index.html'))));
  async function importProfile(fail){
   return ev(`(async()=>{
    const reports=[],native=Storage.prototype.setItem;let writes=0,otherWrites=0;window.alert=s=>reports.push(s);window.confirm=()=>true;
    const nativeRender=render; let paints=0;render=(...a)=>{paints++;return nativeRender(...a)};
    Storage.prototype.setItem=function(k,v){if(k===profileKey){writes++;if(${fail})throw new DOMException('fixture','QuotaExceededError');}else otherWrites++;return native.call(this,k,v);};
    routeBackup();const el=document.querySelector('#restorefile');const transfer=new DataTransfer();
    transfer.items.add(new File([JSON.stringify({kind:strideStorageKey,data:{history:[{key:'imported',logs:[]}],health:[],settings:{},active:null,photos:[{date:'test',data:'local-new'}],marker:'new'}})],'fixture.json',{type:'application/json'}));
    el.files=transfer.files;el.dispatchEvent(new Event('change'));
    try{for(let i=0;i<100&&el.value;i++)await new Promise(r=>setTimeout(r,10));return {tag:d.marker,photo:d.photos[0].data,other:profiles.items.b.data.marker,paints,writes,otherWrites,reports};}
    finally{Storage.prototype.setItem=native;render=nativeRender;}
   })()`);
  }
  const failure=await importProfile(true);assert.deepEqual([failure.tag,failure.photo,failure.other,failure.paints,failure.writes,failure.otherWrites],['old','local-old','other',0,1,0]);
  assert.match(failure.reports[0],/Restauration impossible/);assert.equal(await ev('localStorage.getItem(profileKey)'),initial);await visit();
  const success=await importProfile(false);assert.deepEqual([success.tag,success.photo,success.other,success.writes,success.otherWrites],['new','local-new','other',1,0]);assert.equal(success.paints,1);assert.deepEqual(success.reports,[]);
  await visit();assert.equal(await ev('d.marker'), 'new');assert(rejected>0);
  offline=false;version=before;await worker(oldCache,newCache);await visit();
  assert.equal(await ev('d.marker'),'new');assert.equal(await ev('profiles.items.b.data.marker'),'other');
  assert.equal(await ev('localStorage.getItem(gymKey)'), '{"fixture":{"present":[]}}');
  console.log(JSON.stringify({oldCache,newCache,failedImportPreserved:true,successfulImportPreserved:true,offlineReload:true,rollbackPreserved:true,isolated:true,cached,rejected}));ws.close();
 }finally{child.kill();srv.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
