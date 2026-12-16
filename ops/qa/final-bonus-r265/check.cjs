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
const payload=mode==='candidate'?html.replace(marker,guard+marker):html;
const mime={'.html':'text/html','.css':'text/css','.js':'text/javascript','.json':'application/json','.webp':'image/webp','.svg':'image/svg+xml'};
const srv=http.createServer((q,s)=>{let p=path.join(root,new URL(q.url,'http://127.0.0.1').pathname);if(p.endsWith('/'))p+='index.html';if(p===path.join(root,'index.html'))return s.writeHead(200,{'Content-Type':'text/html','Cache-Control':'no-store'}).end(payload);if(!p.startsWith(root+path.sep)||!fs.existsSync(p)||!fs.statSync(p).isFile())return s.writeHead(404).end();s.setHeader('Content-Type',mime[path.extname(p)]||'application/octet-stream');fs.createReadStream(p).pipe(s)});
async function seed(pg){
 await pg.evaluate(()=>{
  const gym='Salle fictive',start=Date.now()-600000,k='ham',dose={sets:2,reps:'8–12',rest:75,minutes:6},plan=[k],prescription={[k]:dose};
  d={name:'Profil test',history:[],health:[],photos:[],settings:{},lastDuration:55,goal:95,theme:'green',powerCharacter:'male',focus:'glutes',level:'regular',birthDate:'1990-01-01',gym,strideGymConfirmed:true,strideGoalsConfirmed:true,coachScreen:'none',
   program:{id:'fixture',focus:'glutes',secondary:[],frequency:3,weeks:5,completed:0,total:15,started:start-86400000,sessions:[],changes:[],gym},
   active:{programId:'fixture',sessionNumber:1,plan,originalPlan:[...plan],prescription,originalPrescription:structuredClone(prescription),i:1,s:0,rest:0,start,mins:55,plannedMinutes:55,targetMinutes:55,coachRevision:strideCoachRevision,gym,logs:[1,2].map(setNumber=>({k,setNumber,reps:10,kg:20,feel:'normal',status:'complete',date:start+setNumber*30000,gym})),deferred:[],skips:[]}};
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
 try{for(const scenario of ['normal','other-series','neighbor','quota'])for(const [w,h] of scenario==='other-series'?[[390,844],[844,390]]:[[390,844]]){
  const ctx=await browser.newContext({viewport:{width:w,height:h},isMobile:true,hasTouch:true,locale:'fr-FR',serviceWorkers:'block'});
  await ctx.route('**/*',r=>r.request().url().startsWith(base)?r.continue():r.abort());
  const pg=await ctx.newPage();const errors=[];pg.on('pageerror',e=>errors.push(String(e)));await pg.goto(base);await pg.waitForFunction(()=>typeof strideAddFinalExtraSet==='function');await seed(pg);
  if(['other-series','neighbor'].includes(scenario)){
   const b=await ctx.newPage();await b.goto(base);await b.waitForFunction(()=>d.active?.logs?.length===2);
   if(scenario==='other-series'){await b.evaluate(()=>show('train'));await extra(b);await set(b);}
   else await b.evaluate(()=>{const x=JSON.parse(localStorage.getItem(profileKey));x.items.peer.data.marker='newer-neighbor';localStorage.setItem(profileKey,JSON.stringify(x));});
   await b.close();await pg.bringToFront();
  }
  if(scenario==='quota')await pg.evaluate(()=>{const orig=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(k===profileKey)throw new DOMException('QA quota','QuotaExceededError');return orig.call(this,k,v);};});
  const before=await snapshot(pg);
  await extra(pg);
  const after=await snapshot(pg);
  const isStale=['other-series','neighbor'].includes(scenario),reject=scenario==='quota'||mode==='candidate'&&isStale;
  if(reject){assert.equal(after.raw,before.raw);assert(await tile(pg).isVisible());const status=pg.locator('[data-stride-final-extra-status]');assert(await status.isVisible());assert.match(await status.textContent(),scenario==='quota'?/Impossible d’enregistrer/:/autre onglet/);}
  else{
   assert.equal(after.active.prescription.ham.sets,3);assert.equal(after.active.logs.length,2);
   if(scenario==='other-series')assert.equal(before.active.logs.length,3);
   else if(scenario==='neighbor'){assert.equal(before.peer.marker,'newer-neighbor');assert.equal(after.peer.marker,'keep');}
   else{await set(pg);assert.equal((await snapshot(pg)).active.logs.length,3);}
  }
  assert.deepEqual(after.history,before.history);assert.deepEqual(after.program,before.program);
  const end=await snapshot(pg);await pg.reload();await pg.waitForFunction(()=>!!d.active);
  assert.deepEqual((await snapshot(pg)).active.logs,end.active.logs);assert.deepEqual(errors,[]);
  console.log(JSON.stringify({mode,scenario,viewport:[w,h],before:before.active.logs.length,after:after.active.logs.length,afterReload:end.active.logs.length,peerPreserved:before.peer.marker===after.peer.marker,rejected:reject}));
  count++;await ctx.close();
 }
 assert.equal(count,5);
 }finally{await browser.close();srv.close();}
})().catch(err=>{console.error(err);srv.close();process.exitCode=1;});
