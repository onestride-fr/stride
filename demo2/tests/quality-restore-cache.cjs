'use strict';
// Local fixture only, no accounts or shared services. Args: staged directory,
// published prior HTML and service worker directory, executable Chromium path.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const http=require('node:http'),{chromium}=require('playwright');
const root=path.resolve(process.argv[2]),before=path.resolve(process.argv[3]),browser=path.resolve(process.argv[4]);
const hash=x=>require('node:crypto').createHash('sha256').update(x).digest('hex');
const cacheOf=dir=>fs.readFileSync(path.join(dir,'sw.js'),'utf8').match(/const C='([^']+)'/)[1];
const oldCache=cacheOf(before),newCache=cacheOf(root);let version=before,offline=false,rejected=0;
const mime={'.html':'text/html','.js':'application/javascript','.css':'text/css','.json':'application/json','.webmanifest':'application/manifest+json','.svg':'image/svg+xml','.webp':'image/webp','.png':'image/png'};
const srv=http.createServer((q,s)=>{
 if(offline){rejected++;q.socket.destroy();return;}
 const rel=new URL(q.url,'http://127.0.0.1').pathname.slice(1)||'index.html';
 const file=path.join(['index.html','sw.js'].includes(rel)?version:root,rel);
 if(!(file.startsWith(root+path.sep)||file.startsWith(before+path.sep))||!fs.existsSync(file)||!fs.statSync(file).isFile()){s.writeHead(404).end();return;}
 s.setHeader('content-type',mime[path.extname(file)]||'application/octet-stream');s.setHeader('cache-control','no-store');fs.createReadStream(file).pipe(s);
});

(async()=>{
 await new Promise(r=>srv.listen(0,'127.0.0.1',r));
 const browserInstance=await chromium.launch({executablePath:browser,headless:true});
 try{
  const url='http://127.0.0.1:'+srv.address().port+'/';
  const page=await browserInstance.newPage();
  await page.route('**/*',r=>r.request().url().startsWith(url)?r.continue():r.abort());
  const ev=expr=>page.evaluate(expr);
  const until=async expr=>{for(let i=0;i<300;i++){if(await ev(expr))return;await page.waitForTimeout(100)}throw Error(expr)};
  const visit=async()=>{await page.goto(url,{waitUntil:'domcontentloaded'});await until('typeof routeBackup==="function"&&document.readyState==="complete"')};
  async function worker(name,previous){
   if(previous)await ev('(async()=>{const r=await navigator.serviceWorker.ready;await r.update()})()');
   await until(`(async()=>!!navigator.serviceWorker.controller&&(await caches.keys()).includes(${JSON.stringify(name)})&&(!${!!previous}||!(await caches.keys()).includes(${JSON.stringify(previous||'')})))()`);
  }
  await visit();await worker(oldCache);
  const initial=await ev(`(()=>{const data=(tag)=>({history:[],health:[],photos:[{date:'test',data:'local-'+tag}],settings:{},active:null,marker:tag});profiles={current:'a',items:{a:{name:'A',data:data('old')},b:{name:'B',data:data('other')}}};d=profiles.items.a.data;localStorage.setItem(profileKey,JSON.stringify(profiles));localStorage.setItem(gymKey,'{"fixture":{"present":[]}}');return localStorage.getItem(profileKey)})()`);
  version=root;
  await worker(newCache,oldCache);offline=true;await visit();assert.equal(await ev('localStorage.getItem(profileKey)'),initial);
  console.log(await ev(`(async()=>[location.href,await caches.keys(),(await(await caches.open(${JSON.stringify(newCache)})).keys()).slice(0,4).map(q=>q.url)])()`));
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
  console.log(JSON.stringify({oldCache,newCache,failedImportPreserved:true,successfulImportPreserved:true,offlineReload:true,rollbackPreserved:true,isolated:true,cached,rejected}));
 }finally{await browserInstance.close();srv.close();srv.closeAllConnections();}
})().catch(e=>{console.error(e);process.exitCode=1;});
