'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const {execFileSync}=require('node:child_process'),{chromium}=require('playwright');
const root=path.resolve(__dirname,'..'), repo=path.dirname(root), stockAt='de8bdf055da6dce2f996e7ad7f1406dfef298cf1';
const stock=new Map(['index.html','stride-coach-resistance-experience.js','sw.js'].map(x=>[x,execFileSync('git',['show',stockAt+':demo2/'+x],{cwd:repo,maxBuffer:3000000})]));
const mime={'.html':'text/html','.js':'application/javascript','.css':'text/css','.json':'application/json','.webp':'image/webp','.webmanifest':'application/manifest+json'};
const server=http.createServer((req,res)=>{
 const url=new URL(req.url,'http://127.0.0.1'),old=url.pathname.startsWith('/stock/'),prefix=old?'/stock/':'/candidate/';
 if(!url.pathname.startsWith(prefix)){res.writeHead(404).end();return}
 const name=url.pathname.slice(prefix.length)||'index.html',file=path.resolve(root,name);
 if(!file.startsWith(root+path.sep)){res.writeHead(404).end();return}
 res.setHeader('content-type',mime[path.extname(file)]||'application/octet-stream');
 res.setHeader('cache-control','no-store');
 try{res.end(old&&stock.has(name)?stock.get(name):fs.readFileSync(file));}catch{res.writeHead(404).end();}
});
function seed({exp,sports,duration,restricted,ambiguous,activeSnapshot,material,historyMode,key='kbgoblet',preferences='auto',pressure='normal',level='regular'}){
 document.querySelectorAll('dialog').forEach(x=>x.remove());document.querySelector('nav').style.visibility='';
 const gym='Salle fictive',now=Date.now();
 const hinge=key==='kbdead',frequency=hinge?3:2,focus=hinge?'glutes':'legs';
 const keys=[key,'press','row','lat','ham','hip','shoulder','tri','bike','cardio','pal','dead','pec','glutebridge','curl','legext','calf','abduct','adduct',...(hinge?['leg','kick']:[])];
 const contrasts=hinge?[]:['leg','kbgoblet','hack','belt','stepup'].filter(k=>k!==key);
 const p={id:'levels-gym',name:'Programme fictif',focus,secondary:['balanced'],method:'targeted',frequency,weeks:5,...(hinge?{coachSplit:'lowerfocus'}:{}),
  completed:0,total:frequency*5,started:now-86400000,gym,sportFrequency:sports,sports:sports?'Course et vélo':'',changes:[],sessions:[],partialSessions:[],strideWeekdays:hinge?[2,4,6]:[2,4]};
 const history=[];
 if(ambiguous)history.push({gym,start:now-86400000,end:now-86000000,logs:[{k:key,reps:9}]});
 if(historyMode) {
  function prior(at, gymOfSession){
   const plan=[key],dose={sets:2,reps:historyMode==='wrong-unit'?'8–10 par côté':'8–10',rest:120,minutes:6};
   return {programId:'previous',gym:gymOfSession,start:at-3600000,end:at,logs:[1,2].map(n=>({k:key,setNumber:n,status:'complete',
    reps:9,kg:15,feel:historyMode==='hard'?'hard':'normal',gym:gymOfSession,date:at-2000+n})),feedback:{difficulty:'normal'},
    originalPlan:plan,plan,originalPrescription:{[key]:dose},skips:[],skipEvents:[]};
  }
  const station=historyMode==='different-gym'?'Autre salle':gym;
  const ages=historyMode==='fresh'?[14,4]:historyMode==='threshold'?[67,56]:historyMode==='before-threshold'?[67,55]:[98,84];
  history.push(...ages.map(days=>prior(now-86400000*days,station)));
  if(historyMode==='recent-incomplete')history.push({...prior(now-86400000*2,station),partial:true});
  if(historyMode==='one-after-gap')history.push(prior(now-86400000*3,station));
  if(historyMode==='two-after-gap')history.push(prior(now-86400000*10,station),prior(now-86400000*3,station));
 }
 const data={history,program:p,active:activeSnapshot||null,health:[],photos:[],settings:{},gym,level,focus,secondary:['balanced'],
  birthDate:'1990-01-01',lastDuration:duration,coachScreen:'none',strideGymConfirmed:true,strideGoalsConfirmed:true,
  ...(exp?{strideResistanceExperience:exp}:{}),...(restricted?{movementRestrictions:[hinge?'hinge':'knee']}:{}),sportFrequency:sports};
 if(preferences!=='auto')data.strideSeriesPreference=preferences;
 d=data;
 profiles={current:'fixture',items:{fixture:{name:'Profil fictif',data},other:{name:'Autre profil fictif',data:{history:[],active:{test:'intact'}}}}};
 const present=material?keys.filter(k=>k!==key):keys;
 gyms={[gym]:{present,absent:material?[...contrasts,key]:contrasts}};gymQueue=[];
 persistProfiles();show('home');
}
(async()=>{
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 const origin='http://127.0.0.1:'+server.address().port;let browser;
 try{
  browser=await chromium.launch({executablePath:process.env.CHROME_BIN||'/usr/bin/google-chrome',args:['--no-sandbox','--disable-dev-shm-usage']});
  
  async function visit(side,config,viewport={width:390,height:844},launch=true){
   const context=await browser.newContext({viewport,isMobile:true,hasTouch:true,serviceWorkers:'block'});
   await context.route('**/*',route=>route.request().url().startsWith(origin+'/')?route.continue():route.abort());
   const page=await context.newPage();page.on('dialog',q=>q.accept());
   try {
    await page.goto(origin+'/'+side+'/',{waitUntil:'domcontentloaded'});
    await page.waitForFunction(()=>typeof strideUpcomingSession==='function'&&Boolean(window.OneStrideCoachResistanceExperience));
    await page.evaluate(seed,config);
    if(config.activeSnapshot){
     const prior=await page.evaluate(()=>({active:JSON.stringify(d.active),history:JSON.stringify(d.history),other:JSON.stringify(profiles.items.other)}));
     await page.locator('.routelaunch').getByRole('button',{name:'Reprendre →',exact:true}).click();
     await page.waitForFunction(()=>d.active!==null&&page==='train');
     await page.reload({waitUntil:'domcontentloaded'});
     await page.waitForFunction(()=>d.active!==null);
     const after=await page.evaluate(()=>({active:JSON.stringify(d.active),history:JSON.stringify(d.history),other:JSON.stringify(profiles.items.other)}));
     assert.deepEqual(after,prior,'a stored older session must be preserved byte for byte');
     return {oldActive:true};
    }
    const before=await page.evaluate(()=>({history:JSON.stringify(d.history),other:JSON.stringify(profiles.items.other),program:JSON.stringify(d.program)}));
    await page.getByRole('button',{name:'Parcours',exact:false}).first().click();
    await page.getByRole('button',{name:'Voir et organiser les exercices'}).click();
    const modal=page.locator('#strideUpcomingSession');
    await modal.waitFor();
    const labels=await modal.locator('.stride-route-preview-row').allTextContents();
    assert(labels.length>0,side+' has no preview rows');
    const chosen=await page.evaluate(()=>{
     const p=d.program,mins=strideRouteTarget(),advised=strideRouteProgramAt(p,p.completed,mins),ordinary=strideQaOrdinaryChoice(advised,mins,p);
     const spec=ordinary?strideRouteOrdered(ordinary,strideRouteProgramKey(p,mins),strideRouteFull(ordinary)):advised;
     return {plan:spec.plan,details:spec.details,est:strideEstimateTarget(spec,mins).planned,text:spec.plan.map(k=>[strideRouteExerciseName(k),strideRouteDose(k,spec)])};
    });
    for(const [i,[name,dose]] of chosen.text.entries()){
     assert(labels[i].includes(name),side+' wrong row '+JSON.stringify([i,name,labels[i]]));
     if(dose)assert(labels[i].includes(dose),side+' wrong dose '+JSON.stringify([i,dose,labels[i]]));
    }
    const afterPreview=await page.evaluate(()=>({history:JSON.stringify(d.history),other:JSON.stringify(profiles.items.other),program:JSON.stringify(d.program)}));
    assert.deepEqual(afterPreview,before,'preview must be read only');
    if(!launch)return chosen;
    await modal.getByRole('button',{name:'Fermer',exact:true}).click();
    await page.locator('nav [data-route="home"]').click();
    await page.getByRole('button',{name:/C.est parti/}).click();
    await page.waitForFunction(()=>d.active!==null,undefined,{timeout:10000});
    const active=await page.evaluate(()=>({plan:d.active.plan,details:d.active.originalPrescription,
     history:JSON.stringify(d.history),other:JSON.stringify(profiles.items.other),completed:d.program.completed,
     first:JSON.parse(localStorage.getItem(profileKey)).items.fixture.data.active?.originalPrescription}));
    const dose=(rows,keys)=>Object.fromEntries(keys.map(k=>[k,[rows[k]?.sets,rows[k]?.reps,rows[k]?.rest]]));
    assert.deepEqual(active.plan,chosen.plan,side+' launch must match preview');
    assert.deepEqual(dose(active.details,active.plan),dose(chosen.details,chosen.plan),side+' launch dose must match preview');
    assert.deepEqual(active.first,active.details,'saved prescription must match before reloading');
    assert.equal(active.history,before.history);assert.equal(active.other,before.other);assert.equal(active.completed,0);
    await page.reload({waitUntil:'domcontentloaded'});
    await page.waitForFunction(()=>d.active!==null);
    const restored=await page.evaluate(()=>({plan:d.active.plan,details:d.active.originalPrescription,history:JSON.stringify(d.history),other:JSON.stringify(profiles.items.other)}));
    assert.deepEqual(restored,{plan:active.plan,details:active.details,history:before.history,other:before.other});
    const savedActive=await page.evaluate(()=>structuredClone(d.active));
    let guide='';
    if(config.checkGuide){
     // Use the ordinary workout Guide component with a disposable cursor on
     // the movement, without recording exertion, passing work or saving edits.
     await page.evaluate(key=>{d.active.i=d.active.plan.indexOf(key);show('train');},config.key);
     await page.getByRole('button',{name:/Guide/}).click();
     guide=await page.locator('#techdialog .techcoach p').first().textContent();
    }
    return {...chosen,savedActive,guide};
   } finally {await context.close();}
  }
  for(const key of ['kbgoblet','hack','kbdead']){
   const base={exp:'returning',sports:3,duration:90,key,historyMode:'old'},landscape={width:844,height:390};
   const [before,cand,familiar,fresh,once,twice,oldUnit,other,two,twoStock,three,threeStock,restricted,absent,absentStock,shortBefore,shortCand,unknown]=await Promise.all([
    visit('stock',base),visit('candidate',{...base,checkGuide:true}),visit('candidate',{...base,exp:'familiar'},undefined,false),
    visit('candidate',{...base,historyMode:'fresh'},undefined,false),visit('candidate',{...base,historyMode:'one-after-gap'},undefined,false),
    visit('candidate',{...base,historyMode:'two-after-gap'},undefined,false),visit('candidate',{...base,historyMode:'wrong-unit'},undefined,false),
    visit('candidate',{...base,historyMode:'different-gym'},undefined,false),visit('candidate',{...base,preferences:'two',level:'beginner'},undefined,false),visit('stock',{...base,preferences:'two',level:'beginner'},undefined,false),
    visit('candidate',{...base,sports:0,preferences:'three'},undefined,false),visit('stock',{...base,sports:0,preferences:'three'},undefined,false),visit('candidate',{...base,restricted:true},undefined,false),
    visit('candidate',{...base,material:true},undefined,false),visit('stock',{...base,material:true},undefined,false),visit('stock',{...base,duration:30},landscape),visit('candidate',{...base,duration:30},landscape),
    visit('candidate',{...base,ambiguous:true},undefined,false)
   ]);
   assert(before.details[key]&&cand.details[key]);
   assert.deepEqual(cand.plan,before.plan);
   const doses=x=>Object.fromEntries(x.plan.map(k=>[k,[x.details[k].sets,x.details[k].reps,x.details[k].rest,x.details[k].minutes]]));
   assert.deepEqual(doses(cand),doses(before),'no change in prescriptions, not even extra rest');
   const b=before.details[key],v=cand.details[key];
   assert.equal(b.techniqueGuidance,undefined);
   assert.equal(v.techniqueGuidance,true);
   assert.match(v.intensity,/^Technique d’abord/);
   assert.equal(cand.guide,v.intensity,'new reminder is visibly rendered in the actual Guide');
   for(const a of [familiar,fresh,twice,unknown])assert.equal(a.details[key].techniqueGuidance,undefined);
   assert.equal(once.details[key].techniqueGuidance,true,'a lone recent return should not erase a reminder');
   assert.deepEqual(doses(two),doses(twoStock));
   if(two.details[key])assert(two.details[key].sets<=2);
   assert.deepEqual(doses(three),doses(threeStock));
   assert(!restricted.plan.includes(key));
   assert(!absent.plan.includes(key));
   assert.deepEqual(absent.plan,absentStock.plan);
   assert.deepEqual(shortCand.plan,shortBefore.plan);
   assert.deepEqual(doses(shortCand),doses(shortBefore));
   assert(shortCand.est<=30&&shortBefore.est===shortCand.est);
   assert((await visit('candidate',{...base,activeSnapshot:before.savedActive})).oldActive);
   console.log(JSON.stringify({key,before:b,after:v,guide:cand.guide,oldUnit:oldUnit.details[key],other:other.details[key],prefTwo:two.details[key]?.sets??null,prefThree:three.details[key]?.sets??null,alternateWithEquipmentMissing:absent.plan,
    short:{before:shortBefore.est,after:shortCand.est},plan:cand.plan}));
  }
  console.log('PASS 57 contexts: 12 native preview/launch/reload, 3 older native resume and 3 Guide renders at a prepared cursor.');
 }finally{await browser?.close();server.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
