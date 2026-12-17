'use strict';
const fs=require('node:fs'),http=require('node:http'),path=require('node:path'),assert=require('node:assert/strict'),crypto=require('node:crypto'),{chromium}=require('playwright-core');
const root=path.resolve(process.argv[2]),mode=process.argv[3];
const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
assert.equal(crypto.createHash('sha256').update(html).digest('hex'),'545a5745e07eddf6997c84c11f811e6539e9d48b200bea4330adfcf77ab5b9fe');
const pathKey='function strideAddFinalExtraSet(approved=null){';
const marker=' if(!strideCommitRecoveryEdit(a,draft=>{\n  draft.i=c.i;draft.s=c.completed;draft.rest=0;delete draft.restSetChoice;';
assert.equal(html.split(marker).length,2);
const guard=` function same(a,b){
  if(a===b)return true;
  if(a===null||b===null||typeof a!=='object'||typeof b!=='object'||Array.isArray(a)!==Array.isArray(b))return false;
  if(Array.isArray(a))return a.length===b.length&&a.every((v,i)=>same(v,b[i]));
  const keys=Object.keys(a);return keys.length===Object.keys(b).length&&keys.every(k=>Object.hasOwn(b,k)&&same(a[k],b[k]));
 }
 const status=document.querySelector('[data-stride-final-extra-status]');
 const disk=(()=>{try{return JSON.parse(localStorage.getItem(profileKey));}catch{return null;}})();
 // Only the final bonus path. Compare the full serialized profile snapshot,
 // so an unrelated new sibling or journal entry cannot be silently reverted.
 if(!disk||!same(disk,JSON.parse(JSON.stringify(profiles)))){
  if(status){status.hidden=false;status.textContent='La séance ou un profil a changé dans un autre onglet. Recharge avant d’ajouter une série.';}
  return;
 }
`;
assert(html.indexOf(marker)>html.indexOf(pathKey));
const guardMarker="if(status){status.hidden=false;status.textContent='La séance ou un profil a changé";
assert.equal(guard.split(guardMarker).length,2);
const extended=guard.replace(guardMarker,"window.qaFinalReject=a;\n  "+guardMarker);
let payload=mode==='stock'?html:html.replace(marker,(mode==='guard'?guard:extended)+marker);
if(mode==='proposed'){
 const f="function finish(){";
 assert.equal(payload.split(f).length,2);
 payload=payload.replace(f,f+"if(window.qaFinalReject===d.active&&d.active&&!d.active.partial&&d.active.i>=d.active.plan.length){const s=document.querySelector('[data-stride-final-extra-status]');if(s){s.hidden=false;s.textContent='Un autre onglet a changé cette séance. Recharge avant de terminer.';}return;}");
}
const mime={'.html':'text/html','.css':'text/css','.js':'text/javascript','.json':'application/json','.webp':'image/webp','.svg':'image/svg+xml'};
const srv=http.createServer((q,s)=>{let p=path.join(root,new URL(q.url,'http://127.0.0.1').pathname);if(p.endsWith('/'))p+='index.html';if(p===path.join(root,'index.html'))return s.writeHead(200,{'Content-Type':'text/html','Cache-Control':'no-store'}).end(payload);if(!p.startsWith(root+path.sep)||!fs.existsSync(p)||!fs.statSync(p).isFile())return s.writeHead(404).end();s.setHeader('Content-Type',mime[path.extname(p)]||'application/octet-stream');fs.createReadStream(p).pipe(s)});
async function seed(pg){
 await pg.evaluate(()=>{
  const gym='Salle fictive',start=Date.now()-600000,k='ham',dose={sets:2,reps:'8–12',rest:75,minutes:6},plan=[k],prescription={[k]:dose};
  d={name:'Profil test',history:[],health:[],photos:[],settings:{},lastDuration:55,goal:95,theme:'green',powerCharacter:'male',focus:'glutes',level:'regular',birthDate:'1990-01-01',gym,strideGymConfirmed:true,strideGoalsConfirmed:true,coachScreen:'none',
   program:{id:'fixture',focus:'glutes',secondary:[],frequency:3,weeks:5,completed:0,total:15,started:start-86400000,sessions:[],changes:[],gym},
   active:{programId:'fixture',sessionNumber:1,plan,originalPlan:[...plan],prescription,originalPrescription:structuredClone(prescription),i:1,s:0,rest:0,start,mins:55,plannedMinutes:55,targetMinutes:55,coachRevision:strideCoachRevision,gym,logs:[1,2].map(setNumber=>({k,setNumber,reps:10,kg:20,feel:(setNumber===2?'hard':'normal'),status:'complete',date:start+setNumber*30000,gym})),deferred:[],skips:[]}};
  profiles={current:'fixture',items:{fixture:{name:d.name,data:d},peer:{name:'Témoin fictif',data:{history:[],marker:'keep'}}}};
  gyms={[gym]:{present:['ham','hip','leg'],absent:[]}};gymQueue=[];
  localStorage.setItem(profileKey,JSON.stringify(profiles));localStorage.setItem(gymKey,JSON.stringify(gyms));show('train');
 });
}
const snapshot=p=>p.evaluate(()=>{const raw=localStorage.getItem(profileKey),disk=JSON.parse(raw);return {raw,active:disk.items.fixture.data.active,history:disk.items.fixture.data.history,peer:disk.items.peer.data,program:disk.items.fixture.data.program}});
const tile=p=>p.getByRole('button',{name:'Ajouter une série au dernier exercice',exact:true});
async function extra(p){
 await tile(p).tap();
 const yes=p.getByRole('button',{name:'Ajouter quand même',exact:true});
 if(await yes.isVisible())await yes.tap();
}
async function set(p){
 await p.locator('#kg').fill('21');
 await p.locator('#reps').fill('9');
 await p.locator('#strideWorkSetAction').tap();
 await p.waitForFunction(()=>d.active?.logs?.length===3);
}
(async()=>{
 await new Promise(r=>srv.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+srv.address().port+'/';
 const browser=await chromium.launch({executablePath:process.env.CHROME_BIN,headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
 let count=0;
 try{for(const scenario of ['series-and-finish','bonus-and-finish','quota','cancel','race'])for(const [w,h] of ['series-and-finish','bonus-and-finish'].includes(scenario)?[[390,844],[844,390]]:[[390,844]]){
  const ctx=await browser.newContext({viewport:{width:w,height:h},isMobile:true,hasTouch:true,locale:'fr-FR',serviceWorkers:'block'});
  await ctx.route('**/*',r=>r.request().url().startsWith(base)?r.continue():r.abort());
  const pg=await ctx.newPage(),errors=[];pg.on('pageerror',e=>errors.push(String(e)));await pg.goto(base);await seed(pg);
  const b=await ctx.newPage();b.on('pageerror',e=>errors.push(String(e)));await b.goto(base);await b.waitForFunction(()=>d.active?.logs?.length===2);
  await pg.bringToFront();await tile(pg).tap();
  const dialog=pg.locator('#strideQuickModal[open]'),yes=dialog.getByRole('button',{name:'Ajouter quand même',exact:true});
  await dialog.waitFor();await yes.waitFor();
  const pristine=await snapshot(pg);
  if(scenario==='cancel'){
   await dialog.getByRole('button',{name:'Annuler',exact:true}).tap();assert.equal((await snapshot(pg)).raw,pristine.raw);
  }else if(scenario==='race'){
   // No artificial mutation from application code. Pause A exactly before its native write and
   // use CDP on B to perform another native localStorage write at that interleaving point.
   const ca=await ctx.newCDPSession(pg),cb=await ctx.newCDPSession(b);
   await ca.send('Debugger.enable');await cb.send('DOMStorage.enable');
   const targetKey=await pg.evaluate(()=>profileKey);
   await pg.evaluate(()=>{const original=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(k===profileKey){debugger;}return original.call(this,k,v)}});
   const paused=new Promise(r=>ca.once('Debugger.paused',r));
   await pg.waitForFunction(()=>[...document.querySelectorAll('#strideQuickModal button')].some(b=>b.textContent==='Ajouter quand même'&&!b.disabled));
   const click=await yes.elementHandle();
   const action=click.evaluate(z=>z.click());
   let performed=false, sawSecond=null, reason=null;
   try{
    await Promise.race([paused,new Promise((_,j)=>setTimeout(()=>j(Error('A did not pause before write')),3500))]);
    const staged=JSON.parse(pristine.raw);
    staged.items.peer.data.marker='write-between-check-and-set';
    const id={securityOrigin:base.slice(0,-1),isLocalStorage:true},s=JSON.stringify(staged);
    const deadline=p=>Promise.race([p,new Promise((_,j)=>setTimeout(()=>j(Error('CDP B stalled with A paused')),3500))]);
    await deadline(cb.send('DOMStorage.setDOMStorageItem',{storageId:id,key:targetKey,value:s}));
    const second=await deadline(cb.send('DOMStorage.getDOMStorageItems',{storageId:id}));
    sawSecond=second.entries.find(x=>x[0]===targetKey)?.[1];
    if(sawSecond===s)performed=true;else reason='B did not attest its write before A resumed';
   }catch(e){reason=String(e);}
   finally{await ca.send('Debugger.resume').catch(()=>{});await action;await ca.detach();await cb.detach();}
   const after=await snapshot(pg);
   if(performed)assert.equal(after.peer.marker,'keep','non-atomic guard must be exposed or fixture re-evaluated');
   console.log(JSON.stringify({mode,scenario,performed,reason,raceLost:performed&&after.peer.marker==='keep'}));
   if(!performed)throw Error('Methodology did not obtain a verified interleaving: '+reason);
  }else{
   if(scenario==='series-and-finish'){
    await b.bringToFront();await b.evaluate(()=>show('train'));await extra(b);await set(b);
   }
   if(scenario==='bonus-and-finish'){
    await b.bringToFront();await b.evaluate(()=>show('train'));
    await b.getByRole('button',{name:'Ajouter des exos hors programme',exact:true}).tap();
    const bd=b.locator('#strideEndBonusDialog[open]');await bd.locator('[data-end-bonus-group="legs"]').tap();
    const checks=bd.locator('[data-end-bonus-choice]');assert(await checks.count()>0);await checks.first().check();
    await bd.locator('[data-end-bonus-keep]').tap();
    await b.getByRole('button',{name:'Continuer la séance',exact:true}).tap();
    await b.waitForFunction(()=>d.active?.plan?.length===2);
   }
   if(scenario==='quota')await pg.evaluate(()=>{const orig=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(k===profileKey)throw new DOMException('QA quota','QuotaExceededError');return orig.call(this,k,v);};});
   await pg.bringToFront();const before=await snapshot(pg);
   await yes.tap();await dialog.waitFor({state:'detached'});
   const after=await snapshot(pg);
   if(scenario==='quota'){
    assert.equal(after.raw,before.raw);assert.match(await pg.locator('[data-stride-final-extra-status]').textContent(),/Impossible d’enregistrer/);
   }else if(mode==='stock'){
    if(scenario==='series-and-finish'){assert.equal(before.active.logs.length,3);assert.equal(after.active.logs.length,2);}
    else{assert.equal(before.active.plan.length,2);assert.equal(after.active.plan.length,1);}
    assert.deepEqual(after.history,before.history);assert.deepEqual(after.peer,before.peer);
    await pg.reload();await pg.waitForFunction(()=>!!d.active);assert.equal((await snapshot(pg)).raw,after.raw);
   }else{
    assert.equal(after.raw,before.raw);assert.match(await pg.locator('[data-stride-final-extra-status]').textContent(),/autre onglet/);
    await pg.getByRole('button',{name:'Terminer la séance',exact:true}).tap();
    if(mode==='guard'){
     await pg.getByRole('button',{name:'Enregistrer mon bilan',exact:true}).tap();
     const final=await snapshot(pg);
     assert.equal(final.active,null);assert.equal(final.history[0].logs.length,2);
     if(scenario==='bonus-and-finish')assert.equal(final.history[0].plan.length,1);
     await pg.reload();assert.equal((await snapshot(pg)).raw,final.raw);
    }else{
     assert.equal(await pg.locator('#feedbackdialog[open]').count(),0);
     assert.equal((await snapshot(pg)).raw,before.raw);
     await pg.reload();await pg.waitForFunction(()=>!!d.active);assert.equal((await snapshot(pg)).raw,before.raw);
     await pg.getByRole('button',{name:/^Reprendre\s*→$/}).tap();
     await pg.waitForFunction(()=>page==='train');
     assert.equal((await snapshot(pg)).raw,before.raw);
     console.log(JSON.stringify({mode,scenario,reloadedAndResumed:true,logs:before.active.logs.length,plan:before.active.plan.length}));
    }
   }
   console.log(JSON.stringify({mode,scenario,viewport:[w,h],afterConfirmation:[after.active.logs.length,after.active.plan.length],fromNewer:[before.active.logs.length,before.active.plan.length],journal:(await snapshot(pg)).history.length,profilePeer:(await snapshot(pg)).peer.marker}));
  }
  assert.deepEqual(errors,[]);count++;await ctx.close();
 }
 assert.equal(count,7);
 }finally{await browser.close();srv.close();}
})().catch(err=>{console.error(err);srv.close();process.exitCode=1;});
