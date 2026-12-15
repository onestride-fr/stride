'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),http=require('node:http'),{spawn}=require('node:child_process');
const root=path.resolve(process.argv[2]);
const mime={'.html':'text/html','.js':'application/javascript','.mjs':'application/javascript','.css':'text/css','.json':'application/json','.webmanifest':'application/manifest+json','.svg':'image/svg+xml','.webp':'image/webp','.png':'image/png'};
const srv=http.createServer((q,s)=>{let p=path.join(root,new URL(q.url,'http://127.0.0.1').pathname);if(p.endsWith('/'))p+='index.html';if(!p.startsWith(root+'/')||!fs.existsSync(p)||!fs.statSync(p).isFile()){s.writeHead(404).end();return} s.setHeader('content-type',mime[path.extname(p)]||'application/octet-stream');fs.createReadStream(p).pipe(s)});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 await new Promise(r=>srv.listen(0,'127.0.0.1',r));
 const testProfile=fs.mkdtempSync('/tmp/onestride-connected-isolated-');
 const child=spawn(path.resolve(process.argv[3]||'local-browser/chrome-headless-shell-linux64/chrome-headless-shell'),['--no-sandbox','--disable-dev-shm-usage','--remote-debugging-port=9973','--user-data-dir='+testProfile,'about:blank'],{stdio:'ignore'});
 try{
 let tab;
 for(let i=0;i<60;i++){try{tab=(await(await fetch('http://127.0.0.1:9973/json/list')).json()).find(x=>x.type==='page');if(tab)break;}catch{}await sleep(100)}assert(tab);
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
 for(let i=0;i<80;i++){if(await ev("typeof goalEditor==='function'"))break;await sleep(100)}
 const proof=await ev(`(async()=>{
  const gym='Salle fictive',other='Autre salle fictive',id='manual-editor-fixture';
  d={name:'Profil fictif',history:[],programHistory:[],health:[],photos:[],settings:{},active:null,focus:'muscle',secondary:[],level:'regular',birthDate:'1990-01-01',gym,
    coachScreen:'none',lastDuration:45,strideGymConfirmed:true,strideGoalsConfirmed:true,
    strideHomeGear:{items:['mat'],details:{},custom:[]},program:{id:'untouched',completed:0,total:10}};
  profiles={current:id,items:{[id]:{name:d.name,data:d},witness:{name:'Témoin',data:{history:[]}}}};
  gyms[gym]={present:['press'],absent:['row']};gyms[other]={present:['row'],absent:['press']};
  persistProfiles();goalEditor(false);
  const original=JSON.stringify(d),storage=localStorage.getItem(profileKey), witness=JSON.stringify(profiles.items.witness);
  const open=document.querySelector('[data-manual-editor-fixture]');
  if(!open)throw Error('button not present on Goals');open.click();
  const dialog=document.getElementById('strideCustomEditorFixture');
  if(!dialog?.open)throw Error('draft editor closed');
  const get=id=>dialog.querySelector('#'+id),all=q=>[...dialog.querySelectorAll(q)];
  function field(el,v,type='change'){el.value=v;el.dispatchEvent(new Event(type));}
  function btn(t,node=dialog){const x=[...node.querySelectorAll('button')].find(x=>x.textContent===t);if(!x)throw Error(t);return x;}
  function add(){btn('Ajouter l’exercice').click();}
  function place(t){const x=[...get('custom-location').options].find(o=>o.textContent.includes(t));if(!x)throw Error(t);field(get('custom-location'),x.value);}
  field(get('custom-title'),'Routine fictive','input');
  // Explicit machine confirmed, another machine expressly absent and a third presumed.
  const opts=()=>[...get('custom-exercise').options];
  if(!opts().some(x=>x.value==='press'&&x.textContent.includes('Confirmé'))||opts().some(x=>x.value==='row'))throw Error('wrong gym inventory');
  if(!opts().some(x=>x.textContent.includes('Présumé')))throw Error('absence of presumed state');
  const n=opts().find(x=>x.value==='press').textContent.split(' · ')[0];
  field(get('custom-filter'),n.replace(/[éèêë]/g,'e'),'input');
  if(!opts().some(x=>x.value==='press'))throw Error('accent filter');
  field(get('custom-exercise'),'press');
  const visual=get('custom-illustration');if(!visual?.querySelector('[data-avatar-key]')||!visual.querySelector('[data-stride-zone-inline]'))throw Error('illustration native ou zones absentes');
  add();
  const row=()=>all('[data-custom-occurrence]');
  field(row()[0].querySelector('[data-custom-field=reps]'),'8');
  field(row()[0].querySelector('[data-custom-field=kg]'),'22.5');
  btn('Ajouter une série',row()[0]).click();
  field(row()[0].querySelector('[data-custom-series="1"] [data-custom-field=rest]'),'90');
  btn('Dupliquer',row()[0]).click();
  const first=row()[0].dataset.customOccurrence,second=row()[1].dataset.customOccurrence;
  if(first===second)throw Error('duplicate collapsed');
  btn('Monter',row()[1]).click();
  if(row()[0].dataset.customOccurrence!==second||row()[0].querySelector('[data-custom-field=kg]').value!=='22.5')throw Error('move lost dose');
  field(row()[0].querySelector('[data-custom-field=kg]'),'24');
  btn('Retirer',row()[1]).click();
  if(row().length!==1||row()[0].querySelector('[data-custom-field=kg]').value!=='24')throw Error('removal lost dose');
  field(get('custom-filter'),'','input');place('Autre salle');
  if(!row()[0].querySelector('[data-custom-unavailable]')||opts().some(x=>x.value==='press')||!opts().some(x=>x.value==='row'&&x.textContent.includes('Confirmé')))throw Error('wrong alternate inventory');
  place('Maison');
  if(!row()[0].querySelector('[data-custom-unavailable]')||opts().some(x=>x.value==='press'))throw Error('lost unavailable selection');
  const homeBody=opts().find(x=>x.value==='mobilityShoulder');
  if(!homeBody||!homeBody.textContent.includes('Poids du corps'))throw Error('no body exercise '+JSON.stringify(opts().map(x=>[x.value,x.textContent])));
  field(get('custom-exercise'),homeBody.value);add();field(row()[1].querySelector('[data-custom-field=seconds]'),'42');
  btn('Vérifier le brouillon').click();if(!get('custom-status').textContent.includes('non valide'))throw Error('incompatible draft accepted');
  btn('Retirer',row()[0]).click();
  btn('Vérifier le brouillon').click();if(!get('custom-status').textContent.includes('Brouillon vérifié'))throw Error('draft check failed');
  if(!get('custom-estimate').textContent.includes('42 s')||JSON.stringify(d)!==original||
    localStorage.getItem(profileKey)!==storage||JSON.stringify(profiles.items.witness)!==witness)throw Error('unexpected write or duration');
  const mode={nativeGoals:true,nativeArtAndZones:true,venueChanges:2,duplicatePreservesDose:true,timedSeconds:42,programUnchanged:true,storageUnchanged:true,filters:true,noLaunch:true};
  const templateKey=i=>'onestride.manual-editor-fixture.templates.v1:'+i;
  const wait=async f=>{for(let i=0;i<100;i++){if(f())return;await new Promise(r=>setTimeout(r,15));}throw Error(get('custom-status').textContent);};
  field(get('custom-exercise'),homeBody.value);btn('Dupliquer',row()[0]).click();
  field(row()[1].querySelector('[data-custom-field=seconds]'),'37');
  const ids=row().map(r=>r.dataset.customOccurrence);
  btn('Enregistrer comme modèle').click();await wait(()=>get('custom-status').textContent.includes('enregistré sur'));
  const k=templateKey(id),stored=localStorage.getItem(k),parsed=JSON.parse(stored);
  if(parsed.revision!==1||JSON.stringify(parsed.models[0].draft.exercises.map(x=>[x.occurrence,x.series[0].seconds]))!==JSON.stringify(ids.map((x,i)=>[x,i===0?42:37])))throw Error('lossy durable save');
  field(row()[1].querySelector('[data-custom-field=seconds]'),'39');
  const prior=Storage.prototype.setItem;
  Storage.prototype.setItem=function(key,value){if(key===k)throw new DOMException('quota','QuotaExceededError');return prior.call(this,key,value);};
  btn('Enregistrer comme modèle').click();await wait(()=>get('custom-status').textContent.includes('Stockage plein'));
  Storage.prototype.setItem=prior;
  if(localStorage.getItem(k)!==stored||row()[1].querySelector('[data-custom-field=seconds]').value!=='39')throw Error('quota erased draft');
  const lock=await new Promise(ready=>navigator.locks.request(k,()=>new Promise(release=>ready(release))));
  btn('Enregistrer comme modèle').click();
  const secondOwner='manual-editor-fixture-other';profiles.current=secondOwner;
  lock();await wait(()=>get('custom-status').textContent.includes('Profil changé'));
  if(localStorage.getItem(k)!==stored||localStorage.getItem(templateKey(secondOwner))!==null)throw Error('scope leak');
  profiles.current=id;btn('Fermer').click();await new Promise(r=>setTimeout(r,60));
  open.click();const reopened=document.getElementById('strideCustomEditorFixture');
  const pick=reopened.querySelector('#custom-models');pick.value=parsed.models[0].id;
  btn('Ouvrir le modèle',reopened).click();
  const reopenedRows=[...reopened.querySelectorAll('[data-custom-occurrence]')];
  if(JSON.stringify(reopenedRows.map(r=>[r.dataset.customOccurrence,r.querySelector('[data-custom-field=seconds]').value]))!==JSON.stringify(ids.map((x,i)=>[x,i===0?'42':'37'])))throw Error('reopen lost occurrences/doses');
  if(JSON.stringify(d)!==original||localStorage.getItem(profileKey)!==storage||JSON.stringify(profiles.items.witness)!==witness||d.active)throw Error('native profile changed');
  btn('Fermer',reopened).click();await new Promise(r=>setTimeout(r,60));
  profiles.current=secondOwner;open.click();const oth=document.getElementById('strideCustomEditorFixture');
  if(oth.querySelector('#custom-models').options.length!==1)throw Error('other sees templates');
  btn('Fermer',oth).click();profiles.current=id;
  return {...mode,atomicOneVersionedKey:true,otherProfileEmpty:true,quotaPreviousBytesAndDraft:true,switchDuringLockNoWrite:true,reopenPreservesOccurrencesAndDose:true};
 })()`);
 assert(proof.programUnchanged);assert.deepEqual(failures,[]);console.log(JSON.stringify(proof));
 }finally{child.kill();srv.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
