
const fs=require('node:fs'),http=require('node:http'),path=require('node:path'),assert=require('node:assert/strict'),{chromium}=require('playwright');
const root=path.resolve(process.argv[2]||path.join(__dirname,'..')),types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.json':'application/json','.svg':'image/svg+xml'};
(async()=>{const srv=http.createServer((q,s)=>{let p=path.join(root,new URL(q.url,'http://127.0.0.1').pathname);if(p.endsWith('/'))p+='index.html';if(!fs.existsSync(p)||!fs.statSync(p).isFile())return s.writeHead(404).end();s.setHeader('Content-Type',types[path.extname(p)]||'application/octet-stream');fs.createReadStream(p).pipe(s)});await new Promise(r=>srv.listen(0,'127.0.0.1',r));
const base='http://127.0.0.1:'+srv.address().port+'/';const b=await chromium.launch({executablePath:process.env.CHROME_BIN||path.resolve('chromium'),args:['--no-sandbox']});
try{for(const mode of ['between','within','unsafe','wide','subset','stale']){
 const ctx=await b.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,locale:'fr-FR',serviceWorkers:'block'});
 await ctx.route('**/*',r=>r.request().url().startsWith(base)?r.continue():r.abort());
 const pg=await ctx.newPage(), errors=[];pg.on('pageerror',e=>errors.push(String(e)));
 await pg.goto(base,{waitUntil:'domcontentloaded'});
 const seed=await pg.evaluate(mode=>{
  const gym='Salle fictive',now=Date.now(),start=now-600000;
  const name=k=>strideExerciseTitle(k), keys=Object.keys(E);
  const lumbar=keys.find(k=>/extension.*lombaire|lombaire.*extension|back extension|lower back/i.test(name(k)));
  const legExt=keys.find(k=>/leg extension|extension des jambes/i.test(name(k)));
  if(!lumbar||!legExt)throw Error('Lookup failed '+JSON.stringify(keys.map(k=>[k,name(k)]).filter(x=>/lombaire|extension|leg/.test(x[1].toLowerCase()))));
  const wide=['wide','subset','stale'].includes(mode), within=mode==='within'||wide, anchor=wide?'press':within?'hip':lumbar;
  const plan=wide?['press','row','leg']:within?['hip','leg','ham']:['bike','hip',lumbar,legExt,'ham'];
  const dose={sets:2,reps:'8–12',rest:75,minutes:6},prescription=Object.fromEntries(plan.map(k=>[k,{...dose}]));
  const row=(k,num,date)=>({k,setNumber:num,reps:10,kg:20,feel:'normal',status:'complete',date,gym});
  const logs=within?[row(anchor,1,start+300000)]:[row('hip',1,start+60000),row('hip',2,start+130000),row(anchor,1,start+220000),row(anchor,2,start+320000)];
  d={name:'Profil fictif',history:[],health:[],photos:[],settings:{},lastDuration:15,goal:95,theme:'green',powerCharacter:'male',focus:'glutes',level:'regular',birthDate:'1990-01-01',
  gym,strideGymConfirmed:true,strideGoalsConfirmed:true,coachScreen:'none',program:{id:'fixture',focus:wide?'chest':'glutes',secondary:[],frequency:3,weeks:5,completed:0,total:15,started:start-86400000,sessions:[],changes:[],gym},
  active:{programId:'fixture',plan,originalPlan:[...plan],prescription,originalPrescription:structuredClone(prescription),i:within?0:3,s:within?1:0,rest:now+85000,start,mins:15,plannedMinutes:15,coachRevision:strideCoachRevision,gym,logs,deferred:[],skips:[]}};
  profiles={current:'fixture',items:{fixture:{name:d.name,data:d}}};
  gyms={[gym]:{present:wide?[...Object.keys(E)]:[...plan,'kbdead','rdl','leg','hack','belt','smithsquat','abduct','kick','cablekick','row','lat','cablelat','pullover','shoulder','pec'],absent:[]}};gymQueue=[];
  const m=muscleFor(anchor), cap=goalCap(d.program,m), done=logs.reduce((v,z)=>v+(muscleCredits(z.k)[m]||0),0),historyDate=now-5*86400000;
  const n=cap-done-(within?1:0);
  if(!m||!Number.isInteger(n)||n<1)throw Error(JSON.stringify({m,cap,done,n,anchor}));
  d.history=wide?[]:[{kind:'fiction',end:historyDate+120000,logs:Array.from({length:n},(_,i)=>row(anchor,i+1,historyDate+i*9000))}];
  if(mode==='unsafe')d.active.logs.at(-1).feel='pain';
  localStorage.setItem(profileKey,JSON.stringify(profiles));localStorage.setItem(gymKey,JSON.stringify(gyms));
  show('train');let outcome={};const rows=strideRestProgramCandidates(d.active,Date.now(),outcome);
  return {lumbar,legExt,anchor,m,cap,done,n,outcome,rows:rows.map(r=>({k:r.k,sets:r.sets,reps:r.reps,rest:r.rest,minutes:r.minutes,credits:muscleCredits(r.k)})),active:JSON.stringify(d.active),minutes:d.active.mins,rest:d.active.rest,history:JSON.stringify(d.history),plan:[...plan],program:JSON.stringify(d.program)};
 },mode);
 console.log(JSON.stringify({fixture:mode,keys:seed.rows.map(r=>r.k),outcome:seed.outcome,anchor:seed.anchor,m:seed.m,n:seed.n}));
 const fixed=process.argv.includes('fixed'), button=pg.getByRole('button',{name:/Ajouter un exercice/}), dlg=pg.locator('#strideRestInsert');
 if(mode==='unsafe'){assert(await button.isDisabled());assert.deepEqual(seed.rows,[]);}
 else {
 assert(await button.isEnabled());await button.tap();
 if(mode==='between'&&!fixed){assert.equal(seed.rows.length,0,JSON.stringify(seed));assert.equal(seed.outcome.reason,'dose',JSON.stringify(seed));}
 if(!seed.rows.length){
  await pg.locator('[data-rest-no-complement]').waitFor();
  assert.equal(fixed,false,JSON.stringify(seed));
  assert.equal(seed.outcome.reason,'dose');
 }else{
  await dlg.waitFor();
  if(mode==='within'){
   if(!fixed)assert.deepEqual(seed.rows.slice(0,2).map(r=>r.k),['abduct','cablekick']);
   else{assert.equal(seed.rows[0].k,'abduct');assert(!seed.rows.some(r=>r.k==='cablekick'));assert(seed.rows.length>1);}
  }
  if(mode==='wide')assert.equal(seed.rows.length,fixed?5:3,JSON.stringify(seed));
  const check=dlg.getByRole('checkbox');assert.equal(await check.count(),seed.rows.length);
  const picked=[];
  const choices=await check.all();
  if(mode==='subset'){for(const i of [choices.length-1,0]){assert(await choices[i].isEnabled());await choices[i].check();}picked.push(seed.rows[0].k,seed.rows.at(-1).k);}
  else for(const [idx,c] of choices.entries())if(fixed||mode!=='within'||idx<2){assert(await c.isEnabled(),JSON.stringify({mode,idx}));await c.check();picked.push(seed.rows[idx].k);}
  if(mode==='stale'){await pg.evaluate(k=>{d.painExcluded=[k]},picked[0]);}
  if(fixed&&mode==='within')assert.equal(picked.length,seed.rows.length);
  if(fixed&&mode==='wide')assert.equal(picked.length,5,JSON.stringify({seed,picked}));
  await dlg.locator('[data-rest-confirm]').tap();
  if((!fixed&&mode==='within')||mode==='stale'){
   assert(await dlg.isVisible());assert.match(await dlg.locator('[data-rest-insert-status]').textContent(),/n’a pas été ajouté/);
   assert.equal(await pg.evaluate(()=>JSON.stringify(d.active)),seed.active);
  }else{
   await dlg.waitFor({state:'detached'});
   const now=await pg.evaluate(()=>({plan:d.active.plan,rest:d.active.rest,history:JSON.stringify(d.history),program:JSON.stringify(d.program),minutes:d.active.mins,doses:d.active.prescription,disk:JSON.parse(localStorage.getItem(profileKey)).items.fixture.data.active.plan}));
   const at=['within','wide','subset','stale'].includes(mode)?1:3;
   assert.deepEqual(now.plan,[...seed.plan.slice(0,at),...picked,...seed.plan.slice(at)]);
   for(const k of picked){const expected=seed.rows.find(r=>r.k===k);for(const field of ['sets','rest','reps','minutes'])assert.deepEqual(now.doses[k][field],expected[field]);}
   assert.deepEqual([now.plan,now.rest,now.history,now.program,now.minutes],[now.disk,seed.rest,seed.history,seed.program,seed.minutes]);
  }
 }
 }
 console.log(JSON.stringify({fixed,mode,...Object.fromEntries(Object.entries(seed).filter(([k])=>!['history','active','program'].includes(k))),errors}));assert.deepEqual(errors,[]);
 await ctx.close();
}}finally{await b.close();srv.close();}})().catch(e=>{console.error(e);process.exitCode=1;});