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
function seed({exp,sports,duration,restricted,ambiguous,activeSnapshot,material,historyMode,key='dbrow',preferences='auto',pressure='normal',level='regular'}){
 document.querySelectorAll('dialog').forEach(x=>x.remove());document.querySelector('nav').style.visibility='';
 const gym='Salle fictive',now=Date.now();
 const keys=[key,'press','lat','ham','hip','shoulder','tri','bike','cardio','pal','dead','pec','glutebridge','curl','legext','calf','abduct','adduct',...(key==='stepup'?['row']:['leg'])];
 const focus=key==='stepup'?'legs':'back', contrasts=key==='stepup'?['leg','kbgoblet','hack','belt']:['row','lowrow','highrow','trxrow',...(key==='dbrow'?['cableone']:['dbrow'])];
 const p={id:'levels-gym',name:'Programme fictif',focus,secondary:['balanced'],method:'targeted',frequency:2,weeks:5,
  completed:0,total:10,started:now-86400000,gym,sportFrequency:sports,sports:sports?'Course et vélo':'',changes:[],sessions:[],partialSessions:[],strideWeekdays:[2,4]};
 const history=[];
 if(ambiguous)history.push({gym,start:now-86400000,end:now-86000000,logs:[{k:key,reps:9}]});
 if(historyMode) {
  function prior(at, gymOfSession){
   const plan=[key],dose={sets:2,reps:historyMode==='wrong-unit'?'8–10':'8–10 par côté',rest:120,minutes:6};
   return {programId:'previous',gym:gymOfSession,start:at-3600000,end:at,logs:[1,2].map(n=>({k:key,setNumber:n,status:'complete',
    reps:9,kg:15,feel:historyMode==='hard'?'hard':'normal',gym:gymOfSession,date:at-2000+n})),feedback:{difficulty:'normal'},
    originalPlan:plan,plan,originalPrescription:{[key]:dose},skips:[],skipEvents:[]};
  }
  const station=historyMode==='different-gym'?'Autre salle':gym;
  history.push(prior(now-86400000*7,station),prior(now-86400000*3,station));
 }
 const data={history,program:p,active:activeSnapshot||null,health:[],photos:[],settings:{},gym,level,focus,secondary:['balanced'],
  birthDate:'1990-01-01',lastDuration:duration,coachScreen:'none',strideGymConfirmed:true,strideGoalsConfirmed:true,
  ...(exp?{strideResistanceExperience:exp}:{}),...(restricted?{coachRestrictions:['upper']}:{}),sportFrequency:sports};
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
    return {...chosen,savedActive:await page.evaluate(()=>structuredClone(d.active))};
   } finally {await context.close();}
  }
  for(const key of ['dbrow','cableone','stepup']){
   const base={exp:'new',sports:3,duration:90,key},landscape={width:844,height:390};
   const [before,novice,familiar,returning,three,two,short,shortStock,absent,restricted,known,wrongUnit,otherGym,ambiguous]=await Promise.all([
    visit('stock',base),visit('candidate',base),visit('candidate',{...base,exp:'familiar'},undefined,false),
    visit('candidate',{...base,exp:'returning'},undefined,false),
    visit('candidate',{...base,preferences:'three'},undefined,false),
    visit('candidate',{...base,preferences:'two',level:'beginner'},undefined,false),
    visit('candidate',{...base,duration:30},landscape),visit('stock',{...base,duration:30},landscape),
    visit('candidate',{...base,material:true},undefined,false),
    visit('candidate',{...base,restricted:true},undefined,false),
    visit('candidate',{...base,historyMode:'known'},undefined,false),
    visit('candidate',{...base,historyMode:'wrong-unit'},undefined,false),
    visit('candidate',{...base,historyMode:'different-gym'},undefined,false),
    visit('candidate',{...base,ambiguous:true},undefined,false)
   ]);
   assert.deepEqual(before.plan,novice.plan,'learning never redistributes the program');
   const b=before.details[key],v=novice.details[key],r=returning.details[key];
   console.log(JSON.stringify({key,stock:b,novice:v,returning:r,familiar:familiar.details[key],preferredThree:three.details[key],
     preferredTwoBeginner:two.details[key],oldSameGym:known.details[key],oldWrongUnit:wrongUnit.details[key],oldOther:otherGym.details[key],
     oldUnknown:ambiguous.details[key],short:{stock:shortStock.est,candidate:short.est},plan:novice.plan}));
   assert(b&&v&&r,'native plan must choose this movement');
   for(const k of [v,r]){
    assert.equal(k.reps,'8–10 par côté');
    assert.equal(k.sets,Math.min(2,b.sets));
    assert.equal(k.rest,120);
    assert.equal(k.techniqueGuidance,true);
    assert.match(k.intensity,/Technique d’abord/);
   }
   assert.deepEqual(familiar.details[key],b);
   assert.equal(three.details[key].sets,b.sets,'explicit three preference preserves, does not create, series');
   assert(two.details[key].sets<=2,'beginner preference two respected');
   assert.equal(known.details[key].techniqueGuidance,undefined,'same-station side-coded observations count');
   assert.equal(wrongUnit.details[key].techniqueGuidance,true,'a bilateral dose is not right/left mastery');
   assert.equal(otherGym.details[key].techniqueGuidance,true,'a different gym is not evidence');
   assert.equal(ambiguous.details[key].techniqueGuidance,undefined,'partial old prescriptions not inferred');
   assert.deepEqual(short.plan,shortStock.plan);
   assert(short.est<=30&&shortStock.est<=30);
   assert(!absent.plan.includes(key));
   if(key!=='stepup')assert(!restricted.plan.includes(key));
   assert((await visit('candidate',{...base,activeSnapshot:before.savedActive})).oldActive);
  }
  console.log('PASS three movement-specific comparisons and three stock sessions resumed unchanged under candidate.');
 }finally{await browser?.close();server.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
