const fs=require('node:fs'),http=require('node:http'),path=require('node:path'),A=require('node:assert/strict'),{chromium}=require('playwright');
const root=path.resolve(process.argv[2]||'.'), media=path.resolve(process.argv[3]||root);
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.webp':'image/webp','.svg':'image/svg+xml'};
(async()=>{const srv=http.createServer((q,s)=>{let p=new URL(q.url,'http://127.0.0.1').pathname;if(p.endsWith('/'))p+='index.html';let file=[root,media].map(x=>path.join(x,p)).find(x=>fs.existsSync(x)&&fs.statSync(x).isFile());if(!file)return s.writeHead(404).end();s.setHeader('content-type',types[path.extname(p)]||'application/octet-stream');fs.createReadStream(file).pipe(s)});await new Promise(r=>srv.listen(0,'127.0.0.1',r));
const base='http://127.0.0.1:'+srv.address().port+'/';let b;
try{b=await chromium.launch({executablePath:process.env.CHROME_BIN||'/usr/bin/chromium',args:['--no-sandbox']});
for(const [width,height] of [[390,844],[844,390],[320,568],[640,360]]){
 const ctx=await b.newContext({viewport:{width,height},isMobile:true,hasTouch:true,locale:'fr-FR',serviceWorkers:'block'});
 await ctx.route('**/*',r=>r.request().url().startsWith(base)?r.continue():r.abort());
 const pg=await ctx.newPage(),errors=[];pg.on('pageerror',e=>errors.push(String(e)));await pg.goto(base,{waitUntil:'domcontentloaded'});
 const seed=async(within=true,block=false,future=false)=>pg.evaluate(([within,block,future])=>{
  const gym='Salle fictive',start=Date.now()-3*3600000;
  const dose={sets:2,reps:'8–12',rest:75,minutes:6},plan=['hip','press',future?'kick':'ham'],prescription=Object.fromEntries(plan.map(k=>[k,{...dose}]));
  d={name:'Profil fictif',history:[],health:[],photos:[],settings:{},lastDuration:15,goal:95,theme:'green',powerCharacter:'male',focus:'glutes',level:'regular',birthDate:'1990-01-01',
   gym,strideGymConfirmed:true,strideGoalsConfirmed:true,coachScreen:'none',program:{id:'fixture',focus:'glutes',secondary:[],frequency:3,weeks:5,completed:0,total:15,started:start-86400000,sessions:[],changes:[],gym},
   active:{programId:'fixture',plan,originalPlan:[...plan],prescription,originalPrescription:structuredClone(prescription),i:within?0:1,s:within?1:0,rest:Date.now()+85000,start,mins:15,plannedMinutes:15,coachRevision:strideCoachRevision,gym,
    logs:Array.from({length:within?1:2},(_,i)=>({k:'hip',setNumber:i+1,reps:10,kg:20,feel:'normal',status:'complete',date:start+300000+i,gym})),deferred:[],skips:[]}};
  profiles={current:'fixture',items:{fixture:{name:d.name,data:d}}};gyms={[gym]:{present:block?['hip','press','kick']:['hip','press','kick','abduct','cablekick'],absent:[]}};gymQueue=[];
  localStorage.setItem(profileKey,JSON.stringify(profiles));localStorage.setItem(gymKey,JSON.stringify(gyms));
  show('train');
  const get=()=>strideRestProgramCandidates(d.active).map(({k,sets,reps,rest})=>[k,sets,reps,rest]);
  const ids=[15,45,120].map(n=>{d.active.mins=n;return get()});d.active.mins=15;
  return {ids,rest:d.active.rest,program:JSON.stringify(d.program),plan:[...d.active.plan],state:[d.active.i,d.active.s,d.active.logs.length]};
 },[within,block,future]);
 const button=pg.getByRole('button',{name:/Ajouter un exercice/});
 const dlg=pg.locator('#strideRestInsert');

 const checks=dlg.locator('[data-rest-pick]'), confirm=dlg.locator('[data-rest-confirm]');
 const future=await seed(false,false,true);
 A.deepEqual(future.ids[0].map(x=>x[0]),['abduct']);
 for(const within of [true,false]){
  const original=await seed(within);
  A.equal(original.ids[0][0]?.[0],'abduct',JSON.stringify({original,errors}));A.deepEqual(original.ids[0],original.ids[1]);A.deepEqual(original.ids[1],original.ids[2]);
  A(original.ids[0].length>=2&&original.ids[0].length<=3,JSON.stringify(original));A(original.ids[0].every(([,n])=>n===1));
  await button.click();await dlg.waitFor();
  A.equal(await dlg.getByText('Ajoute ~',{exact:false}).count(),0);
  A(await confirm.isDisabled());
  await dlg.getByRole('button',{name:/Voir le mouvement/}).first().click();
  const preview=pg.locator('#strideExerciseInfo');await preview.waitFor();
  await preview.getByRole('button',{name:'Retour à la liste'}).click();await preview.waitFor({state:'detached'});
  A(await confirm.isDisabled());A.deepEqual(await pg.evaluate(()=>d.active.plan),original.plan);
  await dlg.getByRole('button',{name:'Fermer',exact:true}).click();await dlg.waitFor({state:'detached'});
  A(await button.evaluate(el=>document.activeElement===el),'close returns to the Add button');
  A.deepEqual(await pg.evaluate(()=>d.active.plan),original.plan);
  await button.click();
  await checks.nth(1).check();await checks.nth(0).check();
  A.equal(await confirm.innerText(),'Ajouter 2 exercices');
  A.deepEqual(await pg.evaluate(()=>d.active.plan),original.plan);
  await confirm.evaluate(button=>{button.click();button.click();});await dlg.waitFor({state:'detached'});
  const saved=await pg.evaluate(()=>({plan:d.active.plan,rest:d.active.rest,program:JSON.stringify(d.program),state:[d.active.i,d.active.s,d.active.logs.length],persisted:JSON.parse(localStorage.getItem(profileKey)).items.fixture.data.active.plan}));
  A.deepEqual(saved.plan,['hip',...original.ids[0].slice(0,2).map(x=>x[0]),'press','ham']);A.deepEqual(saved.plan,saved.persisted);A.deepEqual({rest:saved.rest,program:saved.program,state:saved.state},{rest:original.rest,program:original.program,state:original.state});
  const remaining=await pg.evaluate(()=>strideRestProgramCandidates(d.active).map(x=>x.k));
  A(remaining.every(x=>!saved.plan.includes(x))); await button.click();
  if(remaining.length){A.equal(await checks.count(),1);await dlg.getByRole('button',{name:'Fermer',exact:true}).click();}
  else{A.equal(await dlg.count(),0);await pg.locator('.stride-rest-no-complement').waitFor();}
 }
 const stale=await seed(false);await button.click();await checks.nth(0).check();await checks.nth(1).check();
 await pg.evaluate(k=>{gyms[gymName()].absent.push(k);},stale.ids[0][1][0]);
 await confirm.click();
 A.deepEqual(await pg.evaluate(()=>d.active.plan),stale.plan);A(await confirm.isDisabled());await dlg.getByText(/sélection n’a pas été ajoutée/).waitFor();
 await dlg.getByRole('button',{name:'Fermer',exact:true}).click();
 await seed(false,true);await pg.evaluate(()=>{d.excluded=Object.keys(E).filter(k=>!d.active.plan.includes(k));});await button.click();A.equal(await dlg.count(),0);let note=pg.locator('.stride-rest-no-complement');await note.waitFor();A.match(await note.innerText(),/matériel confirmé|adaptée|indisponibles|prévus/);const box=await note.boundingBox();A(box&&box.height>0&&box.y+box.height<=height,'empty info remains visible on screen');
 await button.click();A.equal(await note.count(),1);

 // Reuse the same isolated profile, switching only to a fictitious workout after the last series.
 async function seedEnd({once=false,onlyPress=false,cursor=false}={}){
  await seed(true);
  return pg.evaluate(([once,onlyPress,cursor])=>{
   const a=d.active,now=Date.now(),gym=gymName();
   gyms[gym].present=['hip','press','abduct','kick','cablekick','pec','incline'];
   const plan=onlyPress?['press']:['hip','press'];
   const dose={sets:2,reps:'8–12',rest:75,minutes:6};
   Object.assign(a,{plan,originalPlan:[...plan],i:cursor?plan.length-1:plan.length,s:cursor?1:0,rest:0,sessionNumber:1,
    prescription:Object.fromEntries(plan.map(k=>[k,{...dose}])),
    originalPrescription:Object.fromEntries(plan.map(k=>[k,{...dose}])),
    logs:plan.flatMap((k,j)=>[1,2].filter(n=>!(cursor&&j===plan.length-1&&n===2)).map(setNumber=>({k,setNumber,reps:9,kg:15,feel:'normal',status:'complete',date:now-6000+setNumber,gym}))),skips:[],skipEvents:[]});
   if(once){a.once={focus:'chest'};a.programId=null;}
   sessionStorage.removeItem(strideBonusDraftKey(a));localStorage.setItem(profileKey,JSON.stringify(profiles));show('train');
   return {plan:[...a.plan],program:JSON.stringify(d.program),logs:a.logs.length,i:a.i,mins:a.mins};
  },[once,onlyPress,cursor]);
 }
 const endDlg=pg.locator('#strideEndBonusDialog'), keep=endDlg.locator('[data-end-bonus-keep]'),endPicks=endDlg.locator('[data-end-bonus-choice]');
 const board=pg.locator('.routefinish'),endComp=board.getByRole('button',{name:'Compléments pour cette séance'}),other=board.getByRole('button',{name:'Ajouter des exos hors programme'}),continueButton=board.getByRole('button',{name:'Continuer la séance'});
 const endReturn=()=>endDlg.getByRole('button',{name:'Retour au bilan',exact:true}).last();
 const score=()=>pg.evaluate(()=>({history:d.history.length,s:d.active?.s,i:d.active?.i,program:JSON.stringify(d.program),plan:d.active?.plan,logs:d.active?.logs.length,mins:d.active?.mins}));
 const draft=()=>pg.evaluate(()=>strideBonusDraft(d.active));
 const origin=await seedEnd();
 await endComp.click();A(await endPicks.count()>0);await endPicks.first().check();
 await endDlg.getByRole('button',{name:/Voir le mouvement/}).first().click();
 const movement=pg.locator('#strideExerciseInfo');await movement.getByRole('button',{name:'Retour à la liste'}).click();await movement.waitFor({state:'detached'});
 A(await endPicks.first().isChecked());await keep.click();await endDlg.waitFor({state:'detached'});A.equal((await draft()).length,1);A.deepEqual((await score()).plan,origin.plan);
 await endComp.click();A(await endPicks.first().isChecked());await endPicks.first().uncheck();await endReturn().click();await endDlg.waitFor({state:'detached'});A.equal((await draft()).length,1);
 await other.click();await endDlg.getByRole('button',{name:'Pectoraux',exact:true}).click();
 const kept=(await draft())[0].k;
 A(!(await endDlg.getByRole('button',{name:'Voir le mouvement : '+await pg.evaluate(k=>strideExerciseTitle(k),kept),exact:true}).count()));
 await endReturn().click();await endDlg.waitFor({state:'detached'});
 await other.click();await endDlg.getByRole('button',{name:'Fessiers',exact:true}).click();A(await endPicks.count()>0);await endPicks.first().check();await keep.click();
 const picks=await draft();A.deepEqual(picks.map(x=>x.group),['program','glutes']);A.equal(new Set(picks.map(x=>x.k)).size,2);A.deepEqual((await score()).plan,origin.plan);
 // Reprise de la page : le brouillon est indépendant du plan déjà sauvegardé.
 await pg.reload({waitUntil:'domcontentloaded'});await pg.evaluate(()=>show('train'));A.deepEqual(await draft(),picks);A.deepEqual((await score()).plan,origin.plan);
 await pg.evaluate(()=>{
  const set=Storage.prototype.setItem;let writes=0,fail=true;
  window.qaBonusWrites=()=>writes;window.qaBonusRestore=()=>{fail=false;};
  Storage.prototype.setItem=function(k,v){if(this===localStorage&&k===profileKey){if(fail)throw Error('quota fictif');writes++;}return set.call(this,k,v);};
 });
 await continueButton.click();await board.getByText('Impossible d’enregistrer les exercices. Ta séance est inchangée.',{exact:true}).waitFor();A.deepEqual(await draft(),picks);A.deepEqual((await score()).plan,origin.plan);
 A.equal(await pg.evaluate(()=>qaBonusWrites()),0);
 await pg.evaluate(()=>qaBonusRestore());await continueButton.evaluate(button=>{button.click();button.click();});
 A.equal(await pg.evaluate(()=>qaBonusWrites()),1);
 const resumed=await score();A.deepEqual(resumed.plan,[...origin.plan,...picks.map(x=>x.k)]);A.equal(resumed.i,origin.i);A.equal(resumed.logs,origin.logs);A.equal(resumed.mins,origin.mins);A.equal(resumed.program,origin.program);A.equal(resumed.history,0);
 A(await pg.locator('#strideWorkSetAction').isVisible());A.deepEqual(await draft(),[]);
 // Séance ponctuelle : les mêmes sélecteurs ne changent pas le programme.
 const isolated=await seedEnd({once:true});await other.click();await endDlg.getByRole('button',{name:'Fessiers',exact:true}).click();await endPicks.first().check();await keep.click();await continueButton.click();
 A.equal((await score()).program,isolated.program);A.equal((await score()).plan.length,isolated.plan.length+1);
 // Dernière série, retour à l’écran de séance, puis clôture une seule fois.
 const final=await seedEnd({onlyPress:true,cursor:true});await pg.locator('#kg').fill('15');await pg.locator('#reps').fill('9');await pg.locator('#strideWorkSetAction').click();
 await board.getByRole('button',{name:'Ajouter une série au dernier exercice',exact:true}).click();
 const warning=pg.locator('#strideQuickModal');if(await warning.count())await warning.getByRole('button',{name:'Ajouter quand même',exact:true}).click();
 A.equal((await score()).i,0);A.equal((await score()).logs,final.logs+1);
 await pg.locator('#kg').fill('15');await pg.locator('#reps').fill('9');await pg.locator('#strideWorkSetAction').click();
 A.equal((await score()).logs,final.logs+2);
 await board.getByRole('button',{name:'Terminer la séance',exact:true}).click();
 await pg.locator('#feedbackdialog').getByRole('button',{name:'Enregistrer mon bilan',exact:true}).click();
 const closed=await pg.evaluate(()=>({active:d.active,completed:d.program.completed,count:d.history.length,logged:d.history[0].logs.length}));
 A.deepEqual(closed,{active:null,completed:1,count:1,logged:final.logs+2});
 A.deepEqual(errors,[]);
 console.log(JSON.stringify({width,height,intra:true,inter:true,timeInvariant:true,wholeSessionExclusions:true,focusRestored:true,oneInsertionAfterDoubleClick:true,noModalOnEmpty:true,clockAndProgramUnchanged:true,endByGroup:true,draftAcrossReload:true,endAtomic:true,lastSetAndJournal:true}));
 await ctx.close();
}
}finally{await b?.close();srv.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});