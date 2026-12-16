'use strict';
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict'),
 crypto=require('node:crypto'),{chromium}=require('playwright');
const [previous,release]=process.argv.slice(2).map(p=>path.resolve(p));
const workerCache=root=>{
 const src=fs.readFileSync(path.join(root,'sw.js'),'utf8');
 const match=src.match(/\bconst C\s*=\s*['"]([^'"]+)['"]/);
 if(!match)throw Error('Missing built service worker cache name');
 return match[1];
};
const oldCache=workerCache(previous),newCache=workerCache(release);
assert.notEqual(oldCache,newCache);
assert.match(oldCache,/1\.0\.194-r247/);assert.match(newCache,/1\.0\.195-r248/);
const types={'.html':'text/html','.js':'application/javascript','.css':'text/css','.json':'application/json','.webmanifest':'application/manifest+json','.png':'image/png','.webp':'image/webp','.svg':'image/svg+xml'};
let serving=previous,stall=false,stalledShell=0;const attempts=[],sockets=new Set();
const server=http.createServer((req,res)=>{
 let u=new URL(req.url,'http://127.0.0.1'),buf;
 if(stall){if(u.pathname==='/')stalledShell++;return;}
 if(req.method!=='GET')return res.writeHead(405).end();
 const file=path.resolve(serving,'.'+u.pathname+(u.pathname.endsWith('/')?'index.html':''));
 if(!file.startsWith(serving+path.sep))return res.writeHead(400).end();
 try{buf=fs.readFileSync(file);}catch{return res.writeHead(404).end();}
 if(u.pathname==='/sw.js')attempts.push(serving===release?'r248':'r247');
 res.setHeader('content-type',types[path.extname(file)]||'application/octet-stream');res.setHeader('cache-control','no-store');res.end(buf);
});
server.on('connection',socket=>{sockets.add(socket);socket.once('close',()=>sockets.delete(socket));});
(async()=>{let b;await new Promise(r=>server.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+server.address().port+'/';
try{
 b=await chromium.launch({executablePath:process.env.CHROME_BIN||'/usr/bin/chromium',args:['--no-sandbox','--disable-background-networking','--no-proxy-server','--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1']});
 const ctx=await b.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,locale:'fr-FR'});
 const p=await ctx.newPage();const cdp=await ctx.newCDPSession(p);await cdp.send('Network.enable');await cdp.send('Network.clearBrowserCache');await cdp.send('Network.setCacheDisabled',{cacheDisabled:true});await p.goto(base,{waitUntil:'domcontentloaded'});
 await p.evaluate(()=>navigator.serviceWorker.register('./sw.js'));
 await p.waitForFunction(async expected=>!!navigator.serviceWorker.controller&&(await caches.keys()).includes(expected),oldCache);
 assert.equal(await p.locator('meta[name=application-version]').getAttribute('content'),'1.0.194');
 const before=await p.evaluate(()=>{
  const gym='Salle fictive',start=Date.now()-400000;
  const keys=['hip','press','ham'],dose={sets:2,reps:'8–12',rest:75,minutes:6},rx=Object.fromEntries(keys.map(k=>[k,{...dose}]));
  d={name:'Profil fictif',history:[],health:[],photos:[],settings:{},lastDuration:15,goal:95,theme:'green',powerCharacter:'male',focus:'glutes',level:'regular',birthDate:'1990-01-01',gym,strideGymConfirmed:true,strideGoalsConfirmed:true,coachScreen:'none',
   program:{id:'fixture',focus:'glutes',secondary:[],frequency:3,weeks:5,completed:0,total:15,started:start-86400000,sessions:[],changes:[],gym},
   active:{programId:'fixture',plan:keys,originalPlan:[...keys],prescription:rx,originalPrescription:structuredClone(rx),i:0,s:1,rest:Date.now()+120000,start,mins:15,plannedMinutes:15,coachRevision:strideCoachRevision,gym,
    logs:[{k:'hip',setNumber:1,reps:9,kg:15,feel:'normal',status:'complete',date:start+5000,gym}],deferred:[],skips:[]}};
  profiles={current:'fixture',items:{fixture:{name:d.name,data:d}}};gyms={[gym]:{present:['hip','press','ham','abduct','kick'],absent:[]}};gymQueue=[];
  localStorage.setItem(profileKey,JSON.stringify(profiles));localStorage.setItem(gymKey,JSON.stringify(gyms));show('train');
  return JSON.stringify({active:d.active,program:d.program,history:d.history});
 });
 await p.evaluate(()=>{window.qaControllerChanged=false;navigator.serviceWorker.addEventListener('controllerchange',()=>{window.qaControllerChanged=true;},{once:true});});
 serving=release;
 await p.evaluate(async()=>{const r=await navigator.serviceWorker.getRegistration();await r.update();});
 await p.waitForFunction(async ({oldCache,newCache})=>{const keys=await caches.keys();return window.qaControllerChanged&&navigator.serviceWorker.controller?.state==='activated'&&keys.includes(newCache)&&!keys.includes(oldCache);},{oldCache,newCache});
 await p.reload({waitUntil:'domcontentloaded'});
 await p.waitForFunction(()=>document.querySelector('meta[name=application-version]')?.content==='1.0.195');
 const after=await p.evaluate(()=>{show('train');return JSON.stringify({active:d.active,program:d.program,history:d.history});});
 assert.equal(after,before);assert(await p.locator('.stride-rest-action-tiles').isVisible());
 const info=await p.evaluate(async newCache=>{
  const cssLink=[...document.querySelectorAll('link[rel="stylesheet"]')].map(e=>e.getAttribute('href')).find(h=>h&&new URL(h,location.href).pathname.endsWith('/stride-session-ui.css'));
  if(!cssLink)throw Error('Missing built session CSS reference');
  const css=new URL(cssLink,location.href);
  const cssName=css.pathname.split('/').pop()+css.search;
  const files=['index.html',cssName,'sw.js','VERSION','BUILD_REVISION'];
  const hash={};
  for(const name of files){
   const response=await fetch('./'+name);
   if(!response.ok)throw Error('Missing local runtime file '+name);
   const hex=new Uint8Array(await crypto.subtle.digest('SHA-256',await response.arrayBuffer()));
   hash[name]=Array.from(hex,b=>b.toString(16).padStart(2,'0')).join('');
  }
  if(!(await caches.has(newCache)))throw Error('Published cache not active '+newCache);
  const c=await caches.open(newCache);
  const cachedHtml={};for(const key of ['./','./index.html']){const res=await c.match(key);if(!res)throw Error('Missing cached HTML '+key);const digest=new Uint8Array(await crypto.subtle.digest('SHA-256',await res.arrayBuffer()));cachedHtml[key]=Array.from(digest,b=>b.toString(16).padStart(2,'0')).join('');}
  return {cachedHtml,controlled:!!navigator.serviceWorker.controller,keys:await caches.keys(),cacheHasNewCss:!!await c.match(css.href),servedCss:css.search==='?v=1.0.195-r248',cssName,hash};
 },newCache);
 assert(info.controlled&&info.cacheHasNewCss&&info.servedCss,JSON.stringify(info));assert(attempts.includes('r247')&&attempts.includes('r248'));
 const expectedHtml=crypto.createHash('sha256').update(fs.readFileSync(path.join(release,'index.html'))).digest('hex');for(const [k,sha] of Object.entries(info.cachedHtml))assert.equal(sha,expectedHtml,'precache '+k);
 const trace=[];let navigation;
 cdp.on('Network.requestWillBeSent',e=>{if(e.type==='Document')trace.push(['request',e.request.url]);});
 cdp.on('Network.loadingFailed',e=>trace.push(['failed',e.errorText]));
 cdp.on('Network.responseReceived',e=>{if(e.type==='Document'&&e.response.url===base){navigation=e;trace.push(['response',e.response.status,e.response.fromServiceWorker]);}});
 await cdp.send('Page.enable');
 async function reload(expected){
  const started=Date.now();navigation=undefined;
  await cdp.send('Page.reload',{ignoreCache:false});
  for(let i=0;i<100&&!navigation;i++)await new Promise(r=>setTimeout(r,100));
  if(!navigation)throw Error(expected+' reload without document: '+JSON.stringify({trace,info}));
  assert(navigation.response.fromServiceWorker,expected+' reload must come from registered worker');
  await p.waitForFunction(()=>document.querySelector('meta[name=application-version]')?.content==='1.0.195'&&typeof show==='function'&&typeof d==='object'&&!!d.active,undefined,{timeout:20000});
  const bytes=await cdp.send('Network.getResponseBody',{requestId:navigation.requestId});
  assert.equal(crypto.createHash('sha256').update(Buffer.from(bytes.body,bytes.base64Encoded?'base64':'utf8')).digest('hex'),expectedHtml,expected+' cached document HTML');
  const state=await p.evaluate(()=>{show('train');return JSON.stringify({active:d.active,program:d.program,history:d.history});});
  assert.equal(state,before);assert(await p.locator('.stride-rest-action-tiles').isVisible());return Date.now()-started;
 }
 stall=true;
 const stalledMs=await reload('Muted socket');
 assert(stalledShell>0,'The listener received a real navigation request and intentionally never replied');
 assert(stalledMs<12500,'Installed shell must recover from stalled network and scripts');
 await new Promise(resolve=>{server.close(resolve);for(const s of sockets)s.destroy();});
 const failure=await new Promise((resolve,reject)=>{const check=http.get(base,res=>{res.resume();reject(Error('Origin is still reachable'));});check.on('error',e=>resolve(e.code));});
 assert.equal(failure,'ECONNREFUSED','Loopback listener must be truly offline');
 await reload('Cut server');
 for(const [name,actual] of Object.entries(info.hash))assert.equal(actual,crypto.createHash('sha256').update(fs.readFileSync(path.join(release,name.split('?')[0]))).digest('hex'),name);
 console.log(JSON.stringify({upgrade:'1.0.194 r247 -> 1.0.195 r248',activeAndDeadlineUnchanged:true,offlineReload:true,loopbackProbe:failure,stalledShell,stalledMs,...info}));
}finally{await b?.close();server.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
