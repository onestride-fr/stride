const assert=require('node:assert/strict'),http=require('node:http'),path=require('node:path'),fs=require('node:fs');
const {chromium}=require('playwright');
const [rootArg,focus,secondaryArg,station,weeksArg,level,flavor]=process.argv.slice(2);
const root=path.resolve(rootArg),secondary=secondaryArg?secondaryArg.split(','):[],weeks=Number(weeksArg),candidate=flavor==='candidate';
const mime={'.html':'text/html','.js':'application/javascript','.mjs':'application/javascript','.css':'text/css','.json':'application/json','.webmanifest':'application/manifest+json'};
const srv=http.createServer((q,s)=>{let p=path.join(root,new URL(q.url,'http://127.0.0.1').pathname);if(p.endsWith('/'))p+='index.html';if(!p.startsWith(root+'/')||!fs.existsSync(p)||!fs.statSync(p).isFile()){s.writeHead(404).end();return} s.setHeader('content-type',mime[path.extname(p)]||'application/octet-stream');fs.createReadStream(p).pipe(s)});
(async()=>{
 await new Promise(r=>srv.listen(0,'127.0.0.1',r));
 let browser;
 try{
 browser=await chromium.launch({executablePath:process.env.STRIDE_CHROMIUM,args:['--no-sandbox','--disable-dev-shm-usage','--no-proxy-server','--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1, EXCLUDE localhost']});
 const ctx=await browser.newContext({viewport:{width:390,height:844},timezoneId:'Europe/Paris',serviceWorkers:'block'});
 const page=await ctx.newPage(),errors=[];
 page.on('pageerror',err=>errors.push(err.message));
 await page.goto('http://127.0.0.1:'+srv.address().port,{waitUntil:'domcontentloaded'});
 await page.waitForFunction(()=>typeof strideRouteProgramAt==='function');
 const cases=['plateau','frequent-plateau','partial','missing-load','fatigue','other-room','rest-changed','early-set-gain','effort-improving','bonus','old-cycle','unobserved-target','gap','maintenance-objective','renew-good'];
 const out=[];
 for(const test of cases){
  const row=await page.evaluate(({focus,secondary,level,station,weeks,test})=>{
   const t0=Date.UTC(2026,1,16,14),day=864e5,now=t0+weeks*7*day,gym='Salle fictive',keys=Object.keys(E).filter(k=>!k.startsWith('strideVid_'));
   const RealDate=Date;window.Date=class extends RealDate{constructor(...a){super(...(a.length?a:[now]));}static now(){return now;}};
   const p={id:'plateau-'+focus,name:'Cycle fictif',focus:test==='maintenance-objective'?'maintenance':focus,secondary,frequency:3,weeks,completed:0,total:weeks*3,started:t0,sessions:[],changes:[]};
   d={name:'Profil fictif',history:[],programHistory:[],health:[],photos:[],settings:{},active:null,focus:p.focus,secondary,level,birthDate:'1988-01-01',gym,coachScreen:'none',lastDuration:45,preferredFrequency:3,readiness:[],strideGymConfirmed:true,strideGoalsConfirmed:true,
      strideResistanceExperience:'familiar',strideSeriesPreference:'two',program:p};
   gyms={[gym]:{present:keys,absent:[]},'Autre salle fictive':{present:keys,absent:[]}};
   profiles.items={fixture:{name:d.name,data:d}};profiles.current='fixture';
   let planned;
   if(test!=='maintenance-objective')for(const duration of [45,60,90])for(let n=0;n<3&&!planned;n++){
    const i=(weeks-2)*3+n,spec=strideRouteProgramAt(p,i,duration);
    const dose=spec.details[station],range=/^(\d+)[–-](\d+)$/.exec(dose?.reps||'');
    if(range&&dose.sets>=2&&+range[2]>=+range[1]+2)planned={sets:dose.sets,reps:dose.reps,rest:dose.rest,kind:spec.kind,lo:+range[1]};
   }
   if(!planned&&test!=='maintenance-objective')throw Error('Station non prescrite par vrai Parcours : '+focus+'/'+station);
   const dose=planned||{sets:2,reps:'8–12',rest:90,kind:'fullA',lo:8};
   p.completed=p.total;
   d.history=Array.from({length:test==='frequent-plateau'?7:4},(_,j)=>{
    const venue=test==='other-room'&&j===3?'Autre salle fictive':gym,end=now-((test==='frequent-plateau'?25-j*4:22-j*7)+(test==='gap'?16:0))*day;
    const changed=test==='rest-changed'&&j===3?15:0;
    const originalDose={sets:dose.sets,reps:dose.reps,rest:dose.rest+changed};
    const outside=test==='bonus'&&j===3;
    const reps=i=>dose.lo+(i>0?1:0)+(test==='early-set-gain'&&j>=2&&i===0?1:0)+(test==='renew-good'&&j===3&&i>0?1:0);
    const kg=test==='missing-load'?0:20;
    return {programId:test==='old-cycle'&&j===3?'autre-cycle':p.id,sessionNumber:p.total-(test==='frequent-plateau'?18:9)+j*3,sessionKind:dose.kind,
      gym:venue,originalGym:venue,start:end-60e5,end,closureKind:test==='partial'&&j===3?'interrupted':'finished',partial:test==='partial'&&j===3,
      feedback:{difficulty:'normal',fatigue:test==='fatigue'&&j===3?'high':'normal'},
      originalPlan:outside?['bike']:[station],
      originalPrescription:{[station]:originalDose},
      logs:Array.from({length:dose.sets},(_,i)=>({k:station,gym:venue,kg,reps:reps(i),setNumber:i+1,status:'complete',
         feel:test==='effort-improving'&&j>=2?'easy':'normal',date:end-(dose.sets-i)*60000}))};
   });
   if(test==='unobserved-target')d.history.pop();
   p.sessions=d.history.filter(h=>h.programId===p.id).map(h=>({start:h.start,end:h.end,feedback:h.feedback}));
   show('journey');programDialog();
   const box=document.querySelector('#programdialog');
   if(!box?.open||!box.textContent.includes('Bilan du programme'))throw Error('not native cycle review '+test);
   return {test,sourceDose:dose,declaredStable:box.textContent.includes('Performances stables'),offer:!!box.querySelector('[data-stride-cycle-plateau]'),
     html:box.textContent,archive:JSON.stringify(d.history),profile:JSON.stringify([d.program,d.history,d.active,d.focus,d.secondary])};
  },{focus,secondary,level,station,weeks,test});
  if(!candidate){
   assert(!row.offer);
   if(test==='plateau')assert(row.declaredStable,test+': '+row.html);
   console.error('BASELINE',test,row.declaredStable,row.html.slice(0,320));
  }
  if(candidate){
   assert.equal(row.offer,['plateau','frequent-plateau'].includes(test),test+': '+row.html);
   if(test!=='maintenance-objective')assert(!row.declaredStable,test+': '+row.html);
  }
  if(test==='plateau'){
   const unchanged=()=>page.evaluate(()=>JSON.stringify([d.program,d.history,d.active,d.focus,d.secondary]));
   if(candidate){
    const tryChoice=page.locator('[data-stride-plateau-try]');
    const keepChoice=page.locator('[data-stride-plateau-keep]');
    await tryChoice.locator('summary').click();
    assert((await tryChoice.innerText()).includes('deux nouveaux passages'));
    assert.equal(await unchanged(),row.profile);
    await tryChoice.locator('summary').click();
    await keepChoice.locator('summary').click();
    assert((await keepChoice.innerText()).includes('Aucun objectif'));
    assert.equal(await unchanged(),row.profile);
    await keepChoice.locator('summary').click();
   }
   await page.getByRole('button',{name:'Actualiser ou confirmer mes objectifs',exact:false}).click();
   await page.getByRole('button',{name:'Valider mes objectifs et voir le prochain programme',exact:false}).click();
   await page.locator('button[onclick="manualProgram()"]').click({timeout:8000});
   await page.locator('#pweeks').selectOption(String(weeks));
   await page.locator('#pfreq').selectOption('3');
   await page.getByRole('button',{name:'Valider',exact:true}).click();
   const renewed=await page.evaluate(()=>({id:d.program.id,focus:d.program.focus,secondary:d.program.secondary,reps:JSON.stringify(d.history),active:!!d.active,
     plan:strideRouteProgramAt(d.program,0,strideRouteTarget()).plan}));
   assert.notEqual(renewed.id,'plateau-'+focus);
   assert.equal(renewed.focus,focus);
   assert.deepEqual(renewed.secondary,secondary);
   assert.equal(renewed.reps,row.archive);
   assert(!renewed.active&&renewed.plan.length);
   row.planAfterRenewal=renewed.plan;
  }
  out.push(row);
 }
 console.log(JSON.stringify({profile:[focus,secondary,station,weeks,level],out}));
 assert.deepEqual(errors,[]);
 }finally{await browser?.close();srv.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
