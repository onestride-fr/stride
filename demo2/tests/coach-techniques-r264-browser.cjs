'use strict';
// node tests/coach-techniques-r264-browser.cjs [demo2] with CHROME_BIN and playwright.
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict');
const {chromium}=require('playwright');
const root=path.resolve(process.argv[2]||path.join(__dirname,'..'));
const prior=fs.readFileSync(path.join(__dirname,'coach-biset-browser.cjs'),'utf8');
const fixture=prior.split('const fixture=`')[1].split('`;')[0];
const mime={'.html':'text/html','.js':'application/javascript','.css':'text/css','.json':'application/json','.webmanifest':'application/manifest+json','.webp':'image/webp','.png':'image/png','.svg':'image/svg+xml'};
const server=http.createServer((q,s)=>{
 const url=new URL(q.url,'http://127.0.0.1/');
 const f=path.resolve(root,'.'+(url.pathname==='/'?'/index.html':url.pathname));
 if(!f.startsWith(root+path.sep)||!fs.existsSync(f)||!fs.statSync(f).isFile())return s.writeHead(404).end();
 s.setHeader('content-type',mime[path.extname(f)]||'application/octet-stream');fs.createReadStream(f).pipe(s);
});
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROME_BIN,headless:true});
 try{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const origin='http://127.0.0.1:'+server.address().port+'/';
 const errors=[];
 async function open(w=390,h=844,legacy=false){
  const ctx=await browser.newContext({viewport:{width:w,height:h},isMobile:true,hasTouch:true,locale:'fr-FR'});
  await ctx.route('**/*',r=>r.request().url().startsWith(origin)?r.continue():r.abort());
  const pg=await ctx.newPage();pg.setDefaultTimeout(7500);
  pg.on('pageerror',e=>errors.push(e.message));pg.on('dialog',dlg=>dlg.accept());
  if(legacy)await pg.route(origin,r=>r.fulfill({path:path.resolve(process.argv[3]),contentType:'text/html'}),{times:1});
  await pg.goto(origin,{waitUntil:'domcontentloaded'});
  await pg.evaluate('(()=>{'+fixture+'})()');
  return pg;
 }
 const pg=await open();

 // Two isolated storage contexts and the actual backup transport against
 // a deterministic revision store. No external account or service is used.
 let record=null;
 const id='00000000-0000-4000-8000-000000000001';
 const install=async p=>{
  await p.addScriptTag({url:origin+'backup-core.js'});
  await p.exposeFunction('revisionStore',(u,o)=>{
   const q=new URL(u);
   if(o.method==='GET')return record?[record]:[];
   const patch=JSON.parse(o.body);
   if(record&&q.searchParams.get('revision')!=='eq.'+record.revision)return [];
   record={profile_id:id,revision:patch.revision||1,snapshot:patch.snapshot};return [record];
  });
  await p.evaluate(()=>{window.transfer=StrideBackupCore.client({base:'https://test.invalid',key:'local',
   fetcher:async(u,o)=>({ok:true,json:async()=>window.revisionStore(u,o)})})});
 };
 const one=await open(),two=await open();
 await install(one);await install(two);
 await one.evaluate(()=>{strideMethodPick('super');document.getElementById('kg').value=10;document.getElementById('reps').value=10;log()});
 await one.evaluate(id=>transfer.write(id,profiles.items.test,0,'local'),id);
 await two.evaluate(async id=>{
  const [row]=await transfer.list('local');
  const copy=StrideBackupCore.restore(row.snapshot);
  const a=StrideBackupCore.unpackWorkout(copy.data.strideBackupRecovery);
  if(!strideBisetSecond(a)||a.pendingSets.dbpress!==1)throw Error('incomplete A');
  d.active=a;save();show('train');strideFinishExerciseRest(d.active);
  document.getElementById('kg').value=8;document.getElementById('reps').value=10;log();
  if(d.active.logs.length!==2||d.active.logs[1].biset!=='B')throw Error('B');
  await transfer.write(id,profiles.items.test,row.revision,'local');
 },id);
 const stale=await one.evaluate(async id=>{
  try{await transfer.write(id,profiles.items.test,1,'local');return false}
  catch(e){return /plus récente/.test(e.message)&&d.active.logs.length===1}
 },id);
 assert(stale);assert.equal(record.revision,2);
 assert.equal(record.snapshot.data.strideBackupRecovery.state.logs.length,2);
 console.log('two storage contexts, revision conflict OK');
 await one.context().close();await two.context().close();

 const coverage=await pg.evaluate(()=>{
  const a=d.active,keys=Object.keys(E),counts={catalogue:keys.length,examined:0,super:0,biset:0,excluded:0};
  const known=keys.filter(k=>movementPatterns[k]&&!strideUsesEffortClock(k)&&!strideIsAssistanceEntry(a,k));
  gyms[a.gym].present=known;counts.weightedCandidates=known.length;
  const rx=Object.fromEntries(known.map(k=>[k,{sets:3,reps:strideKnownUnilateral(k)?'8–12 par côté':'8–12',rest:90,minutes:10}]));
  a.prescription=rx;a.targetMinutes=60;
  const seen=new Set(),examples=[];
  const panel=document.getElementById('strideMethodPanel');counts.roundTrips=0;
  for(const k of keys)for(const b of keys){
   if(k===b)continue;
   counts.examined++;
   a.plan=[k,b];
   if(!rx[k]||!rx[b]){if(strideBisetOffer(a))throw Error('missing dose');counts.excluded++;continue}
   for(const t of d.history){
    t.originalPrescription=rx;
    t.logs=a.plan.flatMap(key=>[1,2,3].map(setNumber=>({k:key,setNumber,reps:10,kg:8,status:'complete',feel:'normal',gym:t.gym})));
   }
   const x=strideBisetOffer(a);
   if(!x){counts.excluded++;continue}
   if(!safeAvailable(k)||!safeAvailable(b)||strideUsesEffortClock(k)||strideUsesEffortClock(b)||
      (x.method==='biset')!==(muscleFor(k)===muscleFor(b)))throw Error('invalid pair '+k+' / '+b);
   counts[x.method]++;seen.add(k);seen.add(b);
   if(examples.length<3)examples.push([k,b,x.method]);
   const draft={...a,plan:[k,b],logs:[],pendingSets:{}};
   panel.dataset.method=x.method;panel.dataset.at=Date.now();
   const log=key=>({k:key,gym:a.gym,kg:8,reps:10,feel:'normal',setNumber:1,status:'complete',date:Date.now()});
   if(!strideBisetAdvance(draft,log(k))||!strideBisetSecond(draft))throw Error('A '+k+' / '+b);
   draft.rest=0;
   if(!strideBisetAdvance(draft,log(b))||draft.s!==1||draft.plan[0]!==k||draft.pendingSets[b]!==1||draft.logs.length!==2)throw Error('B '+k+' / '+b);
   counts.roundTrips++;
   const old=d.painExcluded;d.painExcluded=[b];
   if(strideBisetOffer(a))throw Error('pain '+b);
   d.painExcluded=old;
  }
  return {...counts,participating:seen.size,examples};
 });
 assert(coverage.super>0&&coverage.biset>0&&coverage.examined===coverage.catalogue*(coverage.catalogue-1));
 assert.equal(coverage.roundTrips,coverage.super+coverage.biset);
 assert.equal(coverage.super+coverage.biset+coverage.excluded,coverage.examined);
 console.log('catalogue',coverage);

 for(const [w,h] of [[320,568],[390,844],[844,390],[640,360]]){
  const p=await open(w,h);
  const check=async selector=>{
   const l=p.locator(selector);await l.scrollIntoViewIfNeeded();
   const box=await l.boundingBox();
   assert(box&&box.x>=-1&&box.x+box.width<=w+1&&box.y>=-1&&box.y+box.height<=h+1,JSON.stringify({w,h,selector,box}));
   await l.click({timeout:3000});
  };
  await check('#strideMethodLabel');await check('#strideBiset');
  await p.locator('#kg').fill('10');await p.locator('#reps').fill('10');
  await check('#strideWorkSetAction');
  assert(await p.evaluate(()=>strideBisetSecond(d.active)));
  await check('.stride-rest-extra-set');
  await p.getByRole('button',{name:'Reprendre maintenant',exact:true}).click();
  assert(await p.evaluate(()=>d.active.prescription.dbpress.sets===4&&d.active.plan[d.active.i]==='dbrow'));
  await p.locator('#kg').fill('8');await p.locator('#reps').fill('9');await check('#strideWorkSetAction');
  assert(await p.evaluate(()=>d.active.logs.length===2&&d.active.logs[1].biset==='B'));
  console.log('viewport OK',w,h);await p.context().close();
 }

 for(const legacy of (process.argv[3]?[false,true]:[false])){
 const off=await open(390,844,legacy);
 await off.evaluate(async()=>{await navigator.serviceWorker.ready});
 await off.waitForFunction(()=>!!navigator.serviceWorker.controller);
 await off.locator('#strideMethodLabel').click();await off.locator('#strideBiset').click();
 await off.locator('#kg').fill('10');await off.locator('#reps').fill('10');await off.locator('#strideWorkSetAction').click();
 await off.context().setOffline(true);await off.reload({waitUntil:'domcontentloaded'});
 assert(await off.evaluate(()=>strideBisetSecond(d.active)&&d.active.logs.length===1));
 await off.evaluate(()=>show('train'));await off.getByRole('button',{name:'Reprendre maintenant',exact:true}).click();
 await off.locator('#kg').fill('8');await off.locator('#reps').fill('9');await off.locator('#strideWorkSetAction').click();
 assert(await off.evaluate(()=>d.active.logs.length===2&&d.active.pendingSets.dbrow===1));
 console.log('offline A to B OK',{legacy});await off.context().close();
 }

 // Optional old codec, supplied locally. No remote service or installed app update.
 if(process.argv[4]){
  const p=await open();
  await p.context().setOffline(true);
  await p.addScriptTag({path:path.resolve(process.argv[4])});
  await p.evaluate(()=>{window.oldCodec=window.StrideBackupCore});
  await p.addScriptTag({path:path.join(root,'backup-core.js')});
  const result=await p.evaluate(()=>{
   const profile=profiles.items.test,a=profile.data.active;
   a.originalPlan=['dbpress','lateral','dbrow'];a.plan=['dbrow','dbpress','lateral'];
   a.prescription.lateral={sets:3,reps:'8–12',rest:90,minutes:7};
   a.originalPrescription=structuredClone(a.prescription);
   a.logs=[{k:'dbpress',status:'complete',setNumber:1,kg:10,reps:10,feel:'normal',
    technique:'super',biset:'A',partner:'dbrow',afterIndex:0,movedFrom:2}];
   a.pendingSets={dbpress:1};a.rest=Date.now()+30000;
   const current=window.StrideBackupCore,old=window.oldCodec;
   const snap=current.snapshot(profile);
   const read=(codec,data)=>codec.unpackWorkout(codec.restore(structuredClone(data)).data.strideBackupRecovery);
   return [read(current,old.snapshot(profile)),read(current,snap),read(old,snap),read(current,snap)]
    .map(x=>[x.plan.join(),x.pendingSets.dbpress,x.logs[0].kg,x.logs[0].movedFrom??null,x.logs[0].afterIndex??null]);
  });
  const base=['dbrow,dbpress,lateral',1,10];
  assert.deepEqual(result,[null,2,null,2].map(j=>[...base,j,j===null?null:0]));
  console.log('Offline codec upgrade and rollback OK',result);
  await p.context().close();
 }

 const launch=async function prepare(home,once){
 d.active=null;d.history=[];d.strideGymConfirmed=true;d.strideGoalsConfirmed=true;d.level='regular';d.strideResistanceExperience='familiar';d.focus='muscle';d.lastDuration=30;d.coachScreen='none';
 if(home){d.gym=strideHome;d.homeMode='classic';d.strideHomeGear={items:['mat','dumbbells','bench'],details:{dumbbells:[4,6,8,10]},custom:[]};gyms[d.gym]={present:['dbrow','dbpress','hammercurl','dblateral'],absent:[]}}
 d.program=strideProgramDraft(6,3);d.program.completed=0;
 if(once)d.strideOnce={focus:'upper',duration:30,effort:'normal',level:'regular',noArm:false,noJump:false};
 save();show('journey');
 await start();
};
 const journey=async([home,once])=>{
  await launch(home,once);
  const a=d.active;
  if(!a)throw Error('launch '+home+' '+once+' '+app.innerText.slice(0,170));
  const plan=a.plan.slice(),index=d.program.completed;
  let guard=0,tempo=0;
  while(d.active===a||d.active?.i<plan.length){
   const current=d.active,k=current.plan[current.i];
   if(!k)break;
   if(++guard>80||current.partial)throw Error('stuck '+k+' '+app.innerText.slice(0,130));
   if(current.rest){strideFinishExerciseRest(current);continue}
   if(strideUsesEffortClock(k)){
    if(!current.cardioTimer)strideCardioPrimary();
    const t=current.cardioTimer;
    if(!t)throw Error('missing timer '+k);
    const duration=t.end-t.start;t.start=Date.now()-duration;t.end=Date.now();
    log();
   }else{
    const choice=document.querySelector('[data-choice="tempo"]');
    if(choice){document.getElementById('strideMethodLabel').click();choice.click();tempo++}
    document.getElementById('kg').value=5;document.getElementById('reps').value=9;
    document.getElementById('strideWorkSetAction').click();
   }
  }
  if(!d.active||d.active.i!==plan.length)throw Error('end '+JSON.stringify(plan));
  finish();commitFeedback();
  const entry=d.history.at(-1);
  return {home,once,plan,tempo,logged:entry?.logs.filter(z=>z.technique==='tempo').length,history:d.history.length,closed:!d.active,advance:d.program.completed-index};
 };
 for(const pair of [[false,false],[true,false],[false,true],[true,true]]){
  await pg.evaluate('(()=>{'+fixture+'})()');
  const result=await pg.evaluate('('+journey.toString().replace("await launch(home,once)","await ("+launch.toString()+")(home,once)")+")("+JSON.stringify(pair)+")");
  console.log(result);
  assert(result.closed&&result.history===1&&result.tempo>0&&result.logged===result.tempo);
  assert.equal(result.advance,pair[1]?0:1);
 }

 // Native launch and close, controlled eligible prescriptions and two prior exposures.
 const matrix=async([home,once,method,accept])=>{
  const history=structuredClone(d.history);
  await launch(home,once);
  let a=d.active,index=d.program.completed,gym=a.gym;
  const pair=['biset','super'].includes(method);
  const plan=method==='biset'?['dbshoulder','dblateral']:pair?['dbpress','dbrow']:['hammercurl'];
  const rx=Object.fromEntries(plan.map(k=>[k,{sets:3,reps:'8–12',rest:90,minutes:7}]));
  gyms[gym].present=plan;
  Object.assign(a,{plan,originalPlan:[...plan],prescription:rx,originalPrescription:structuredClone(rx),targetMinutes:45});
  d.history=history;
  for(const x of history){
   x.gym=gym;x.originalPrescription=structuredClone(rx);
   x.logs=plan.flatMap(k=>[1,2,3].map(setNumber=>({k,gym,status:'complete',setNumber,kg:8,reps:10,feel:'normal'})));
  }
  save();render();
  const el=id=>document.getElementById(id);
  for(let n=0;n<plan.length*3;n++){
   if(a.rest)strideFinishExerciseRest(a);
   const second=strideBisetSecond(a);
   if(!second&&(accept||n===0||['drop','pause'].includes(method))&&(!['drop','pause'].includes(method)||a.s===2)){
    el('strideMethodLabel')?.click();
    const button=document.querySelector('[data-choice="'+method+'"]');
    if(!button)throw Error(JSON.stringify({home,once,method,n,options:strideMethodOptions(a),plan,goal:a.once?.focus,known:strideMethodKnown(a,plan[0],rx[plan[0]])}));
    button.click();
    if(!accept)strideMethodPick('');
   }
   el('kg').value=method==='pyramid'?6+2*a.s:10;
   el('reps').value=method==='pyramid'?12-2*a.s:10;
   el('feel').value='normal';el('strideWorkSetAction').click();
   a=d.active;
   if(a.methodFollow){
    if(method==='pause'){
     if(!el('methodSave').disabled)throw Error('early pause');
     a.methodFollow.until=Date.now()-1;save();render();
    }else el('methodKg').value=6;
    el('methodReps').value=4;el('methodSave').click();
   }
   a=d.active;
   if(a.logs.length!==n+1)throw Error(JSON.stringify([home,once,method,accept,n,d.active===a,d.active.logs.length,app.innerText.slice(0,250)]));
  }
  if(a.rest)strideFinishExerciseRest(a);
  finish();commitFeedback();
  const entry=d.history.at(-1),rows=entry.logs.filter(z=>z.technique===method);
  return [!d.active,d.history.length,d.program.completed-index,entry.logs.length,rows.length,entry.logs.at(-1).segment?.kg||0];
 };
 for(const home of [false,true])for(const once of [false,true]){
  for(const method of ['biset','super','drop','pause','pyramid','tempo'])for(const accept of [true,false]){
   await pg.evaluate('(()=>{'+fixture+'})()');
   const args=[home,once,method,accept];
   const result=await pg.evaluate('('+matrix.toString().replace("await launch(home,once)","await ("+launch.toString()+")(home,once)")+")("+JSON.stringify(args)+")");
   const sets=['biset','super'].includes(method)?6:3,kg={drop:6,pause:10}[method]||0;
   assert.deepEqual(result,[true,3,once?0:1,sets,accept?(kg?1:sets):0,accept?kg:0],JSON.stringify(args));
  }
  console.log('12 controlled journeys OK',{home,once});
 }
 assert.deepEqual(errors,[]);
 }finally{await browser.close();server.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
