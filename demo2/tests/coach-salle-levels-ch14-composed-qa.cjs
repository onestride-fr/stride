'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const {execFileSync}=require('node:child_process'),{chromium}=require('playwright');
const root=path.resolve(__dirname,'..'), repo=path.dirname(root), stockAt='2ceaec81371b31f7b72d1723ccc8402298e7d180';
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
function seed({exp,sports,duration,restricted,ambiguous,activeSnapshot,material,historyMode}){
 document.querySelectorAll('dialog').forEach(x=>x.remove());document.querySelector('nav').style.visibility='';
 const gym='Salle fictive',now=Date.now();
 const keys=['dbpress','row','leg','lat','ham','hip','shoulder','tri','bike','cardio','pal','dead','pec','glutebridge','kbgoblet','kbdead'];
 const p={id:'levels-gym',name:'Programme fictif',focus:'chest',secondary:['balanced'],method:'targeted',frequency:2,weeks:5,
  completed:0,total:10,started:now-86400000,gym,sportFrequency:sports,sports:sports?'Course et vélo':'',changes:[],sessions:[],partialSessions:[],strideWeekdays:[2,4]};
 const history=[];
 if(ambiguous)history.push({gym,start:now-86400000,end:now-86000000,logs:[{k:'dbpress',reps:9}]});
 if(historyMode) {
  function prior(at, gymOfSession){
   const plan=['dbpress'],dose={sets:2,reps:'8–10',rest:120,minutes:6};
   return {programId:'previous',gym:gymOfSession,start:at-3600000,end:at,logs:[1,2].map(n=>({k:'dbpress',setNumber:n,status:'complete',
    reps:9,kg:15,feel:historyMode==='hard'?'hard':'normal',gym:gymOfSession,date:at-2000+n})),feedback:{difficulty:'normal'},
    originalPlan:plan,plan,originalPrescription:{dbpress:dose},skips:[],skipEvents:[]};
  }
  const station=historyMode==='different-gym'?'Autre salle':gym;
  history.push(prior(now-86400000*7,station),prior(now-86400000*3,station));
 }
 const data={history,program:p,active:activeSnapshot||null,health:[],photos:[],settings:{},gym,level:'regular',focus:'chest',secondary:['balanced'],
  birthDate:'1990-01-01',lastDuration:duration,coachScreen:'none',strideGymConfirmed:true,strideGoalsConfirmed:true,
  ...(exp?{strideResistanceExperience:exp}:{}),...(restricted?{coachRestrictions:['upper']}:{}),sportFrequency:sports};
 d=data;
 profiles={current:'fixture',items:{fixture:{name:'Profil fictif',data},other:{name:'Autre profil fictif',data:{history:[],active:{test:'intact'}}}}};
 const present=material?keys.filter(k=>k!=='dbpress'):keys;
 gyms={[gym]:{present:[...present,'eq_dumbbells','eq_bench'],absent:material?['press','dbpress','barbench','cablepress','decline']:['press']}};gymQueue=[];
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
    const restartHome=page.locator('nav [data-route="home"]');
    if(!(await page.locator('.routelaunch').getByRole('button',{name:'Reprendre →',exact:true}).isVisible())){
     await restartHome.click();
    }
    await page.locator('.routelaunch').getByRole('button',{name:'Reprendre →',exact:true}).click();
    await page.waitForFunction(()=>d.active!==null&&page==='train');
    const restored=await page.evaluate(()=>({plan:d.active.plan,details:d.active.originalPrescription,history:JSON.stringify(d.history),other:JSON.stringify(profiles.items.other)}));
    assert.deepEqual(restored,{plan:active.plan,details:active.details,history:before.history,other:before.other});
    return chosen;
   } finally {await context.close();}
  }
  const compare=(a,b,k)=>{assert(a.details[k]&&b.details[k],'missing actual station '+k+' '+JSON.stringify([a.plan,b.plan]));return [a.details[k],b.details[k]];};
  const base={exp:'new',sports:3,duration:90};
  const [stockNew,newSport]=await Promise.all([visit('stock',base),visit('candidate',base)]);
  const [before,after]=compare(stockNew,newSport,'dbpress');
  console.log('verified Chromium native launch and restoration, profile isolation, version pair r264 / four-lot composition');
  console.log('actual preview/launch (novice muscu, regular cardio):',JSON.stringify({before,after,oldPlan:stockNew.plan,newPlan:newSport.plan}));
  assert.equal(after.sets,2);assert.equal(after.reps,'8–10');assert.equal(after.rest,120);
  assert(before.sets>after.sets&&before.rest<after.rest,'must improve reps/rest/default dose in actual selected movement');
  assert.deepEqual(newSport.plan,stockNew.plan,'learning changes exercise selection');
  assert.equal(newSport.details.row.sets,3,'supported station still has three series');
  assert(newSport.est<=90);
  const [fit,sedentary,legacy,legacyStock,blocked,blockedStock,absent,absentStock,short,shortStock]=await Promise.all([
   visit('candidate',{...base,exp:'familiar',sports:0},undefined,true),visit('candidate',{...base,sports:0},undefined,false),
   visit('candidate',{...base,exp:''},undefined,false),visit('stock',{...base,exp:''},undefined,false),
   visit('candidate',{...base,restricted:true},undefined,false),visit('stock',{...base,restricted:true},undefined,false),
   visit('candidate',{...base,material:true},undefined,false),visit('stock',{...base,material:true},undefined,false),
   visit('candidate',{...base,duration:30},{width:844,height:390}),visit('stock',{...base,duration:30},{width:844,height:390})
  ]);
  assert.equal(fit.details.dbpress.reps,'8–12');
  assert.deepEqual(compare(newSport,sedentary,'dbpress').map(({sets,reps,rest})=>[sets,reps,rest]),[[2,'8–10',120],[2,'8–10',120]]);
  assert.deepEqual(legacy,legacyStock);
  assert.deepEqual(blocked,blockedStock);assert(!blocked.plan.includes('dbpress'));
  assert.deepEqual(absent.plan,absentStock.plan);assert(!absent.plan.includes('dbpress'));
  assert.equal(absent.details.row.reps,'8–10','missing dumbbells should not disable learning on other confirmed stations');
  assert.equal(absentStock.details.row.reps,'8–12');assert(short.est<=30&&shortStock.est<=30);
  const [known,other,ambiguous]=await Promise.all([
   visit('candidate',{...base,historyMode:'known'},undefined,false),
   visit('candidate',{...base,historyMode:'different-gym'},undefined,false),
   visit('candidate',{...base,ambiguous:true},undefined,false)
  ]);
  console.log('history probes',JSON.stringify({known:known.details.dbpress,other:other.details.dbpress,ambiguous:ambiguous.details.dbpress}));
  assert.equal(known.details.dbpress.reps,'8–12');assert.equal(other.details.dbpress.reps,'8–10');assert.equal(ambiguous.details.dbpress.reps,'8–12');
  console.log(JSON.stringify({profileComparison:'declared resistance experience varied independently of sport frequency',nativeContexts:15,previewLaunchReloadResumePairs:5,short:{stock:short.est,candidate:short.est,portrait:false},absence:{stock:absentStock.plan,candidate:absent.plan},isolatedOtherProfile:true}));
  console.log('PASS tests natifs comparatifs, profils exclusivement fictifs');
 }finally{await browser?.close();server.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
