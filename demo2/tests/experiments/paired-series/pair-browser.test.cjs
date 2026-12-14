'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),http=require('node:http'),{spawn}=require('node:child_process');
const filenames=['pair-machine','session-adapter','pair-controller','pair-screen'];
const model=Object.fromEntries(filenames.map(x=>['./'+x+'.cjs',fs.readFileSync(path.join(__dirname,x+'.cjs'),'utf8')]));
const html='<!doctype html><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1"><main></main><script>'+String.raw`
const sources=SOURCES,mods={};
function use(key){
 if(mods[key])return mods[key].exports;
 const module=mods[key]={exports:{}};new Function('require','module','exports',sources[key])(use,module,module.exports);return module.exports;
}
const slot='isolated-fake-session';
const paper=()=>JSON.parse(sessionStorage.getItem(slot));
const store={read:async()=>paper(),compareAndSet:async(rev,active)=>{
 if(paper().version!==rev)return false;
 sessionStorage.setItem(slot,JSON.stringify({version:rev+1,active}));return true;
}};
const {attach}=use('./session-adapter.cjs'),{mount}=use('./pair-screen.cjs');
function reset(){
 sessionStorage.setItem('test-now','1000');sessionStorage.setItem('test-eligible','1');
 const active=attach({plan:['bike','dbpress','dbrow','dead'],gym:'Salle synthétique',i:1,s:0,prescription:{dbpress:{sets:2,reps:'8–12',minutes:8},dbrow:{sets:2,reps:'8–12 par côté',minutes:10}},
  logs:[{k:'bike',durationSeconds:240}],pendingSets:{}},{
   optIn:true,level:'advanced',age:30,goal:'muscle',safety:'clear',energy:'ready',noUpcomingEvent:true,
   singleStationConfirmed:true,availableSeconds:1200,familiar:['dbpress','dbrow'],rounds:2,workoutId:'fixture'
  });
 sessionStorage.setItem(slot,JSON.stringify({version:1,active}));
}
if(!paper())reset();
const ui=mount(document.querySelector('main'),store,{clock:()=>+sessionStorage.getItem('test-now'),eligible:()=>sessionStorage.getItem('test-eligible')==='1'});
window.injectTime=ms=>{sessionStorage.setItem('test-now',String(+sessionStorage.getItem('test-now')+ms));return ui.refresh();};
`.replace('SOURCES',JSON.stringify(model).replace(/</g,'\u003c'))+'</script>';
const srv=http.createServer((q,s)=>{s.setHeader('content-type','text/html');s.end(html)});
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
  await ask('Page.enable');await ask('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});
  const uri='http://127.0.0.1:'+srv.address().port;
  const wait=async q=>{for(let i=0;i<60;i++){if(await ev(q))return;await sleep(40);}throw Error('Délai : '+q);};
  const text=(cls,word)=>'document.querySelector('+JSON.stringify(cls)+')?.textContent.includes('+JSON.stringify(word)+')';
  const heading=word=>wait(text('h2',word));
  const press=x=>ev('document.querySelector(\'[data-pair-action="'+x+'"]\').click()');
  const log=(n,load,feel)=>ev(`(()=>{const form=document.querySelector('form');form.elements.reps.value=${n};form.elements.kg.value=${load};form.querySelector('select').value='${feel}';form.requestSubmit();})()`);
  const count=()=>ev('paper().active.logs.length');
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
  assert(await ev(text('form label','par côté')));assert(await ev(text('[data-pair-action=validate]','les deux côtés')));
  await log(9,18,'normal');await heading('Récupération');assert.equal(await ev('paper().active.logs.at(-1).repetitionBasis'),'per_side');
  await ev('injectTime(90000)');await wait("!document.querySelector('[data-pair-action=continue]').disabled");
  await press('continue');await heading('Développé');
  await log(8,22,'hard');await heading('séries séparées');assert.equal(await count(),4);
  await ask('Page.reload');await heading('séries séparées');
  await ev("sessionStorage.setItem('test-eligible','0')");
  await press('separate');await wait(text('[data-pair-message]','vérifier'));
  assert.equal(await count(),4);
  await ev("sessionStorage.setItem('test-eligible','1')");await press('separate');await heading('Déroulé normal');
  assert.equal(await ev('paper().active.i'),2);assert.equal(await ev('paper().active.s'),1);
  assert.equal(await count(),4);
  await ev('reset()');await ask('Page.reload');await heading('Développé');
  await press('pain');await heading('arrêtée');assert.equal(await count(),1);assert(await ev('paper().active.partial'));
  console.log('Écran isolé : séries A/B, compteur, rechargement en pause et revue, arrêt douleur, journal conservé.');
 }finally{child.kill();srv.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
