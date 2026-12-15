'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),http=require('node:http'),{spawn}=require('node:child_process'),net=require('node:net');
const source=path.resolve(process.argv[2]);
const file=fs.statSync(source).isDirectory()?path.join(source,'index.html'):source;
const root=path.dirname(file),offline=false;
const crypto=require('node:crypto'),html=fs.readFileSync(file,'utf8');
const digest=crypto.createHash('sha256').update(html).digest('hex');
if(!process.env.EXACT_RAW)assert.equal(digest,'b4a6427a48ab41a40e5a48864461c7470f4da6431c06eeea42caaf3adb623236');
if(process.env.EXACT_RAW)assert.equal(digest,process.env.EXACT_RAW);
const start=html.indexOf("function strideBackupData(x){");
const end=html.indexOf("async function strideRestoreAll",start);
const before=html.slice(start,end);
const insertion=before.includes(" if(Object.hasOwn(x,'strideResistanceExperience')")?" if(Object.hasOwn(x,'strideResistanceExperience')":" return x";
const after=before.replace(insertion,` const object=o=>!!o&&typeof o==='object'&&!Array.isArray(o);
 const key=k=>typeof k==='string'&&k.length>0;
 const keys=a=>Array.isArray(a)&&a.every(key);
 const records=a=>Array.isArray(a)&&a.every(row=>object(row)&&key(row.k));
 const entry=o=>object(o)&&records(o.logs)&&
   ['plan','originalPlan','skips','deferred'].every(field=>o[field]==null||keys(o[field]))&&
   (o.skipEvents==null||records(o.skipEvents));
 if(!x.history.every(entry)||x.active!=null&&(!entry(x.active)||!keys(x.active.plan)||!x.active.plan.length||
    !Number.isInteger(x.active.i)||x.active.i<0||x.active.i>x.active.plan.length||
    !Number.isInteger(x.active.s)||x.active.s<0))throw Error('Journal ou séance en cours incompatibles');
\n`+insertion);
assert.notEqual(before,after);
assert.equal((before.match(/return x/g)||[]).length,1);
const testHtml=(process.env.BASELINE==='1'||process.env.APPLIED==='1')?html:html.slice(0,start)+after+html.slice(end);
if(process.argv.includes('--emit-index')){process.stdout.write(testHtml);process.exit(0)}
const mime={'.html':'text/html','.js':'application/javascript','.mjs':'application/javascript','.css':'text/css','.json':'application/json','.webmanifest':'application/manifest+json','.svg':'image/svg+xml','.webp':'image/webp','.png':'image/png'};
const srv=http.createServer((q,s)=>{if(offline){q.socket.destroy();return;}s.setHeader('Cache-Control','no-store');let p=path.join(root,new URL(q.url,'http://127.0.0.1').pathname);if(p.endsWith('/'))p+='index.html';if(!p.startsWith(root+'/')||!fs.existsSync(p)||!fs.statSync(p).isFile()){s.writeHead(404).end();return} s.setHeader('content-type',mime[path.extname(p)]||'application/octet-stream');if(p===path.join(root,'index.html'))return s.end(testHtml);fs.createReadStream(p).pipe(s)});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 const testProfile=fs.mkdtempSync(path.resolve('.quality-r231-fixture-'));
 await new Promise(r=>srv.listen(0,'127.0.0.1',r));
 const port=await new Promise(r=>{const s=net.createServer();s.listen(0,'127.0.0.1',()=>{const p=s.address().port;s.close(()=>r(p));});});
 const child=spawn(process.env.CHROME_BIN||path.resolve('local-browser/chrome-headless-shell-linux64/chrome-headless-shell'),['--no-sandbox','--disable-dev-shm-usage','--remote-debugging-port='+port,'--user-data-dir='+testProfile,'about:blank'],{stdio:'ignore'});
 try{
 let tab;
 for(let i=0;i<60;i++){try{tab=(await(await fetch('http://127.0.0.1:'+port+'/json/list')).json()).find(x=>x.type==='page');if(tab)break;}catch{}await sleep(100)}assert(tab);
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
 const base='http://127.0.0.1:'+srv.address().port+'/';
 const wait=async q=>{for(let i=0;i<180;i++){if(await ev(q))return;await sleep(100)}throw Error('Délai : '+q);};
 const nav=async()=>{await ask('Page.navigate',{url:base});await wait("document.readyState==='complete' && typeof strideRouteProgramAt==='function' && typeof d==='object'")};
 await ask('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});
 await nav();

 const outputs=await ev(`(async()=>{
  const results=[];
  const now=Date.now(),venue='Maison',prior={gym:venue,start:now-86400000,end:now-85500000,plan:['strideSquat'],logs:[{k:'strideSquat',reps:9,kg:0,status:'complete'}]};
  const core={name:'Profil fictif isolé',history:[prior],health:[],photos:[],active:null,settings:{press:{seat:4}},focus:'muscle',level:'regular',birthDate:'1988-01-01',gym:venue,strideGymConfirmed:true,strideGoalsConfirmed:true};
  const active={plan:['strideSquat','strideCool'],originalPlan:['strideSquat','strideCool'],i:1,s:0,mins:15,targetMinutes:15,gym:venue,rest:0,logs:[{k:'strideSquat',setNumber:1,kg:0,reps:9}],pendingSets:{strideSquat:1},deferred:['strideSquat'],skipEvents:[{k:'strideSquat',reason:'occupied'}]};
  const bad=[
   ['journal:null record with unknown optional choice',{history:[null],strideResistanceExperience:{value:'new'}}],
   ['journal:null record',{history:[null]}],
   ['journal:non-array logs',{history:[{...prior,logs:{0:{k:'strideSquat'},length:1}}]}],
   ['journal:null set',{history:[{...prior,logs:[null]}]}],
   ['active:invalid position',{active:{...active,i:-1}}],
   ['active:invalid logs',{active:{...active,logs:{}}}]
  ];
  const valid=[
   ['valid:unknown optional choice sanitized',{history:[prior],settings:{press:{seat:7}},strideResistanceExperience:{value:'new'}}],
   ['valid:known optional choice retained',{history:[prior],strideResistanceExperience:'new'}],
   ['valid:legacy journal',{history:[{gym:venue,logs:[{k:'strideSquat',reps:7}]}]}],
   ['valid:active workbook',{active}],
   ['valid:last screen',{active:{...active,i:2}}]
  ];
  for(const [name,added] of [...bad,...valid,['bundle:all-or-nothing',{history:[null]}]]){
   const starter=structuredClone(core);const sentinel={id:'witness',name:'Second faux profil',data:{history:[],settings:{press:{seat:9}}}};
   profiles={current:'test',items:{test:{id:'test',name:starter.name,data:starter},witness:sentinel}};d=starter;persistProfiles();show('history');
   const previous=localStorage.getItem(profileKey),donor={...structuredClone(starter),...added};
   const payload=name.startsWith('bundle')?{kind:strideAllBackupKind,version:1,items:[{name:'Valid fake',data:starter},{name:'Malformed fake',data:donor}]}:{kind:strideStorageKey,data:donor};
   const input={files:[new File([JSON.stringify(payload)],'fictional.json',{type:'application/json'})],value:'fixture'};
   const alerts=[];window.alert=s=>alerts.push(s);window.confirm=()=>true;
   await restore(input);const final=localStorage.getItem(profileKey);
   let usable=true;try{show('history')}catch{usable=false}
   results.push({name,committed:final!==previous,usable,alerts,profileCount:Object.keys(profiles.items).length,witness:JSON.stringify(profiles.items.witness)===JSON.stringify(sentinel),activeVerified:JSON.stringify(d.active)===JSON.stringify(donor.active),reset:input.value==='',experience:Object.hasOwn(d,'strideResistanceExperience')?d.strideResistanceExperience:null});
  }
  return results;
 })()`);
 for(const o of outputs)assert(o.witness&&o.reset,o.name);
 if(process.env.BASELINE==='1'){
  assert(outputs.slice(0,6).every(o=>o.committed),'baseline accepts corrupted runtime structure');
  assert.equal(outputs.at(-1).profileCount,4,'baseline imports malformed sibling along with valid one');
 }else{
  assert(outputs.filter(o=>!o.name.startsWith('valid:')).every(o=>!o.committed&&o.usable&&o.alerts.length===1&&o.profileCount===2));
  assert(outputs.filter(o=>o.name.startsWith('valid:')).every(o=>o.committed&&o.usable&&o.alerts.length===0&&o.activeVerified));
 }
 if(process.env.BASELINE!=='1'){assert.equal(outputs.find(o=>o.name==='valid:unknown optional choice sanitized').experience,null);assert.equal(outputs.find(o=>o.name==='valid:known optional choice retained').experience,'new');}
 console.log(JSON.stringify({pinnedHtml:digest,baseline:process.env.BASELINE==='1',externalRequests:'blocked',outputs},null,2));
 }finally{child.kill();srv.close();fs.rmSync(testProfile,{recursive:true,force:true})}
})().catch(err=>{console.error(err);process.exitCode=1;});

