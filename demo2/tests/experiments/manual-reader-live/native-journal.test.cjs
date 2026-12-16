'use strict';
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),A=require('node:assert/strict'),{chromium}=require('playwright');
const root=path.resolve(process.argv[2]),sources=fs.readFileSync(process.argv[3],'utf8');
const mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.svg':'image/svg+xml','.png':'image/png','.webp':'image/webp'};
const server=http.createServer((req,res)=>{
 let p=new URL(req.url,'http://127.0.0.1').pathname;if(p.endsWith('/'))p+='index.html';
 let file=path.resolve(root,'.'+p);if(!file.startsWith(root+path.sep)){res.writeHead(404).end();return;}
 try{const data=fs.readFileSync(file);res.setHeader('content-type',mime[path.extname(file)]||'application/octet-stream');res.end(data);}catch{res.writeHead(404).end();}
});
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+server.address().port+'/';let browser;
 try{browser=await chromium.launch({executablePath:process.env.CHROME_BIN||'/usr/bin/chromium',args:['--no-sandbox']});
 for(const [width,height,salle] of [[320,568,false],[390,844,true],[844,390,true],[640,360,false]]){
 const lift=salle?'press':'strideWallPush';
  const ctx=await browser.newContext({viewport:{width,height},isMobile:true,hasTouch:true,locale:'fr-FR',serviceWorkers:'block'}),p=await ctx.newPage();
  await ctx.route('**/*',r=>r.request().url().startsWith(base)?r.continue():r.abort());
  const errors=[],dialogs=[];let cancel=false;
  p.on('pageerror',err=>errors.push(String(err)));
  p.on('dialog',async dlg=>{dialogs.push(dlg.message());if(cancel&&dlg.type()==='confirm')await dlg.dismiss();else await dlg.accept();});
  await p.clock.install({time:new Date('2026-12-16T02:00:00+01:00')});
  await p.goto(base,{waitUntil:'domcontentloaded'});
  const setup=await p.evaluate(({source,salle,lift})=>{
   const owner='manual-reader-fixture-v2',gym=salle?'Salle fictive QA':strideHome,now=Date.now();
   const {previewManual,recheckManual}=Function('module',source+';return module.exports;')({exports:{}});
   const old={start:now-86400000-60000,end:now-86400000,programId:'archived',plan:['strideWallPush'],i:1,s:0,gym,
    logs:[{k:'strideWallPush',kg:25,reps:12,gym,date:now-86400000,setNumber:1,status:'complete',feel:'normal'}]};
   d={name:'Profil fictif',active:null,history:[old],health:[],photos:[],settings:{},lastDuration:35,goal:95,theme:'green',powerCharacter:'male',level:'regular',
    birthDate:'1990-01-01',gym,strideGymConfirmed:true,strideGoalsConfirmed:true,coachScreen:'none',coachLevel:2,
    strideHomeGear:{items:['mat'],details:{}},program:{id:'main',name:'Programme témoin',focus:'balanced',secondary:[],frequency:3,weeks:5,completed:4,total:15,started:now-86400000*9,sessions:[],changes:[],gym}};
   profiles={current:owner,items:{[owner]:{name:d.name,data:d}}};gyms=salle?{[gym]:{present:['press','plank','eq_mat'],absent:[]}}:{};gymQueue=[];
   localStorage.setItem(profileKey,JSON.stringify(profiles));localStorage.setItem(gymKey,JSON.stringify(gyms));
   const args={owner,revision:1,modelId:'modele',venue:{id:salle?'gym':'home',ref:gym,selectable:true},active:null,adult:true,safetyClear:true,
    catalogue:{plank:{native:'hold'},[lift]:{native:'reps'}},eligible:strideManualQaSafe,
    registry:{owner,version:1,revision:1,models:[{id:'modele',venueRef:gym,draft:{version:1,title:'Séance manuelle fictive',venueId:salle?'gym':'home',exercises:[
      {exercise:'plank',occurrence:'a',mode:'timed',series:[{seconds:42,rest:0},{seconds:42,rest:0}],restAfter:19},
      {exercise:lift,occurrence:'b',mode:'reps',series:[{reps:8,kg:0,rest:17},{reps:8,kg:0,rest:17}],restAfter:31},
    ]}}]}};
   const preview=previewManual(args);
   localStorage.setItem(strideManualCreationKey(),JSON.stringify(args.registry));
   window.qaManualPlace=gym;show('home');
   window.qaManualDisk=()=>JSON.parse(localStorage.getItem(profileKey)).items[owner].data;
   const writer=Storage.prototype.setItem;window.qaManualQuota=false;
   Storage.prototype.setItem=function(k,v){if(window.qaManualQuota&&this===localStorage&&k===profileKey)throw new DOMException('Quota fictif','QuotaExceededError');return writer.call(this,k,v);};
   window.qaManualBaseline={old,program:structuredClone(d.program),coachLevel:d.coachLevel};
   return {...preview,eligible:[lift,'plank'].map(k=>[k,safeAvailable(k),strideManualQaSafe(k,gym),equipmentDeps[k],exercisePresent(k)]),proof:{old,program:structuredClone(d.program),coachLevel:d.coachLevel}};
  },{source:sources,salle,lift});
  A(setup.admissible,JSON.stringify(setup));A.equal(setup.launchEnabled,false);

  await p.locator('.routequick button[onclick="goalEditor()"]').click();
  const library=p.getByRole('region',{name:'Mes créations'}),status=library.getByRole('status');
  const choose=library.getByRole('button',{name:/Voir Séance manuelle/});
  const conf=library.getByRole('button',{name:'Confirmer et lancer'});
  const cancelPreview=library.getByRole('button',{name:'Annuler l’aperçu'});
  const storage=()=>p.evaluate(()=>localStorage.getItem(profileKey));
  const untouched=await storage();
  await choose.click();await cancelPreview.click();A.equal(await conf.count(),0);A.equal(await storage(),untouched);
  await choose.click();await p.evaluate(()=>{const r=strideManualCreationData();r.revision++;localStorage.setItem(strideManualCreationKey(),JSON.stringify(r));});
  await conf.click();A.match(await status.innerText(),/a changé/);A.equal(await storage(),untouched);
  await cancelPreview.click();
  await choose.click();
  await p.evaluate(()=>{window.qaManualBeforeProfile=localStorage.getItem(profileKey);const x=JSON.parse(qaManualBeforeProfile);x.current='other-fake-person';localStorage.setItem(profileKey,JSON.stringify(x));});
  const external=await storage();await conf.click();A.match(await status.innerText(),/Ton profil ou le matériel/);A.equal(await storage(),external);
  await p.evaluate(()=>localStorage.setItem(profileKey,qaManualBeforeProfile));await cancelPreview.click();
  if(salle){
   await choose.click();await p.evaluate(()=>{window.qaManualBeforeGym=localStorage.getItem(gymKey);const g=JSON.parse(qaManualBeforeGym);g[d.gym].present=['eq_mat'];localStorage.setItem(gymKey,JSON.stringify(g));});
   await conf.click();A.match(await status.innerText(),/Ton profil ou le matériel/);A.equal(await storage(),untouched);
   await p.evaluate(()=>localStorage.setItem(gymKey,qaManualBeforeGym));await cancelPreview.click();
   await choose.click();
   await p.evaluate(()=>{gyms[d.gym].present=['plank','eq_mat'];});
   await conf.click();A.match(await status.innerText(),/matériel n’est pas disponible/);A.equal(await storage(),untouched);
   await cancelPreview.click();await choose.click();A.equal(await conf.count(),0);
   await p.evaluate(()=>{gyms[d.gym].present=['press','plank','eq_mat'];gyms[d.gym].absent=['press'];});
   await choose.click();A.equal(await conf.count(),0);A.match(await status.innerText(),/matériel/);A.equal(await storage(),untouched);
   await p.evaluate(()=>{gyms[d.gym].absent=[];});
  }else{
   await choose.click();
   await p.evaluate(()=>{d.strideHomeGear={items:[],details:{}};});
   await conf.click();A.match(await status.innerText(),/matériel n’est pas disponible/);A.equal(await storage(),untouched);
   await p.evaluate(()=>{d.strideHomeGear={items:['mat'],details:{}};});await cancelPreview.click();
  }
  await p.evaluate(()=>{d.active={manualId:'active-sentinel'};});await choose.click();A.equal(await conf.count(),0);A.match(await status.innerText(),/séance en cours/);A.equal(await p.evaluate(()=>d.active.manualId),'active-sentinel');A.equal(await storage(),untouched);
  await p.evaluate(()=>{d.active=null;});
  await choose.click();
  await p.evaluate(()=>{d.coachRestrictions=['upper'];});await conf.click();A.match(await status.innerText(),/restrictions/);A.equal(await storage(),untouched);
  await p.evaluate(()=>{d.coachRestrictions=[];});await cancelPreview.click();
  await choose.click();await p.evaluate(()=>{qaManualQuota=true;});await conf.click();
  A.match(await status.innerText(),/Rien n’a été enregistré/);A.equal(await storage(),untouched);
  await p.evaluate(()=>{qaManualQuota=false;});
  await conf.evaluate(b=>{b.click();b.click();});
  A.equal(await p.evaluate(()=>qaManualDisk().active.sessionKind),'manual');
  A.equal(await p.evaluate(()=>qaManualDisk().history.length),1);
  const identity=await p.evaluate(()=>d.active.manualId);
  const timer=p.locator('#strideCardioAction');
  for(let n=1;n<=2;n++){
   await timer.click();A.equal(await p.evaluate(()=>(d.active.cardioTimer.end-d.active.cardioTimer.start)/1000),42);
   await p.clock.fastForward(42000);
   await timer.click();
   A.deepEqual(await p.evaluate(()=>d.active.logs.map(z=>[z.k,z.plannedSeconds,z.durationSeconds])),Array.from({length:n},()=>['plank',42,42]));
   if(n===1)A.equal(await p.evaluate(()=>d.active.rest),0);
  }
  const resume=p.getByRole('button',{name:'Reprendre maintenant',exact:true});
  await resume.waitFor();
  A(await p.evaluate(()=>Math.abs(d.active.rest-Date.now()-19000)<500));
  await resume.click();
  const kg=p.locator('#kg'),reps=p.locator('#reps');
  A.equal(await kg.inputValue(),'0');A.equal(await reps.inputValue(),'8');
  await reps.fill('9');await p.locator('#strideWorkSetAction').click();
  await p.getByRole('button',{name:'Terminer',exact:true}).click();
  const result=p.getByRole('button',{name:'Enregistrer mon bilan',exact:true});await result.click();
  const openActual=p.locator('#sessionpage button[onclick="sessionDetail(1)"]');
  await openActual.click();
  A.match(await p.locator('.sessionhero h2').innerText(),/personnalisée.*Interrompue/);
  const resumeActual=p.locator('#sessionpage button[onclick="reopenSession(1)"]');
  const partial=await p.evaluate(()=>qaManualDisk().history[1]);A.equal(partial.manualId,identity);A.equal(partial.logs.length,3);
  await p.evaluate(()=>{d.gym='Salle différente';persistProfiles();sessionDetail(1);});
  A.equal(await resumeActual.count(),0);
  await p.evaluate(()=>{d.gym=qaManualPlace;d.movementRestrictions=['overhead'];d.coachRestrictions=['upper'];persistProfiles();sessionDetail(1);});
  A.equal(await resumeActual.count(),0);
  await p.evaluate(()=>{d.movementRestrictions=[];d.coachRestrictions=[];persistProfiles();sessionDetail(1);});
  cancel=true;await resumeActual.click();cancel=false;
  A.equal(await p.evaluate(()=>qaManualDisk().active??null),null);
  A.deepEqual(await p.evaluate(()=>qaManualDisk().history[1]),partial);
  await p.evaluate(()=>{qaManualQuota=true;});await resumeActual.click();await p.evaluate(()=>{qaManualQuota=false;});
  A.match(dialogs.at(-1),/Impossible d’enregistrer la reprise/);
  A.deepEqual(await p.evaluate(()=>qaManualDisk().history[1]),partial);
  await resumeActual.click();
  A.equal(await p.evaluate(()=>qaManualDisk().history.length),1);
  A.equal(await p.evaluate(()=>qaManualDisk().active.manualId),identity);
  A.deepEqual(await p.evaluate(()=>qaManualDisk().active.logs),partial.logs);
  await p.reload({waitUntil:'domcontentloaded'});await p.evaluate(()=>show('train'));
  A.equal(await kg.inputValue(),'0');A.equal(await reps.inputValue(),'8');
  await p.getByRole('button',{name:/Guide/}).click();
  await p.getByRole('button',{name:'Retour à la série',exact:true}).click();
  A.equal(await kg.inputValue(),'0');A.equal(await reps.inputValue(),'8');
  await p.locator('#strideWorkSetAction').click();
  await p.getByRole('button',{name:'Terminer la séance',exact:true}).click();
  await p.evaluate(()=>{
   const writer=Storage.prototype.setItem;window.qaManualQuota=true;
   Storage.prototype.setItem=function(k,v){if(window.qaManualQuota&&this===localStorage&&k===profileKey)throw new DOMException('Quota fictif','QuotaExceededError');return writer.call(this,k,v);};
  });
  await result.click();A.match(dialogs.at(-1),/Impossible d’enregistrer le bilan/);
  A.equal(await p.evaluate(()=>d.active.logs.length),4);
  A.equal(await p.evaluate(()=>d.history.length),1);
  await p.evaluate(()=>{qaManualQuota=false;});
  await result.evaluate(b=>{b.click();b.click();});
  const end=await p.evaluate(()=>({active:d.active,history:d.history,program:d.program,coachLevel:d.coachLevel,saved:JSON.parse(localStorage.getItem(profileKey)).items[profiles.current].data}));
  A.equal(end.active,null);A.equal(end.saved.active,null);A.equal(end.history.length,2);
  A.deepEqual(end.history,end.saved.history);
  A.equal(end.history[1].manualId,identity);A(!end.history[1].partial);
  A.deepEqual(end.history[1].logs.map(z=>[z.k,z.kg,z.reps,z.durationSeconds||0]),[['plank',0,0,42],['plank',0,0,42],[lift,0,9,0],[lift,0,8,0]]);
  for(const v of [end.program,end.saved.program])A.equal(v.completed,4);
  A.equal(end.coachLevel,setup.proof.coachLevel);A.deepEqual(end.program,end.saved.program);A.deepEqual(end.program,setup.proof.program);A.deepEqual(end.history[0],setup.proof.old);A.deepEqual(errors,[]);
  console.log(JSON.stringify({width,height,salle,creationPreviewAndCancel:true,modelRevisionDenied:true,inventoryRechecked:true,nativeRestAndGuide:true,manualZeroLoad:true,oldHistoryPreserved:true,journalResumeReload:true,wrongVenueDenied:true,healthRestrictionDenied:true,quotaAndCancelAtomic:true,noProgramAdvance:true,noDuplicate:true}));
  await ctx.close();
 }
 }finally{await browser?.close();server.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
