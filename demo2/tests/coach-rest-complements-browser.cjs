
const fs=require('node:fs'),http=require('node:http'),path=require('node:path'),assert=require('node:assert/strict'),{chromium}=require('playwright');
const root=path.resolve(process.argv[2]||path.join(__dirname,'..')),types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.json':'application/json','.svg':'image/svg+xml'};
(async()=>{const srv=http.createServer((q,s)=>{let p=path.join(root,new URL(q.url,'http://127.0.0.1').pathname);if(p.endsWith(path.sep))p+='index.html';if(!fs.existsSync(p)||!fs.statSync(p).isFile())return s.writeHead(404).end();s.setHeader('Content-Type',types[path.extname(p)]||'application/octet-stream');fs.createReadStream(p).pipe(s)});await new Promise(r=>srv.listen(0,'127.0.0.1',r));
const base='http://127.0.0.1:'+srv.address().port+'/';const b=await chromium.launch({executablePath:process.env.CHROME_BIN||path.resolve('chromium'),args:['--no-sandbox']});
try{for(const [w,h] of [[320,568],[390,844],[844,390],[640,360]]){
const ctx=await b.newContext({viewport:{width:w,height:h},isMobile:true,hasTouch:true,locale:'fr-FR',serviceWorkers:'block'});
await ctx.route('**/*',r=>r.request().url().startsWith(base)?r.continue():r.abort());
const pg=await ctx.newPage();pg.on('pageerror',e=>console.error('page error',e));await pg.goto(base,{waitUntil:'domcontentloaded'});
const seeded=await pg.evaluate(()=>{
const gym='Salle fictive';const start=Date.now()-600000;
const dose={sets:2,reps:'8–12',rest:75,minutes:6},plan=['hip','leg','ham'],prescription=Object.fromEntries(plan.map(k=>[k,{...dose}]));
d={name:'Profil fictif',history:[],health:[],photos:[],settings:{},lastDuration:55,goal:95,theme:'green',powerCharacter:'male',focus:'glutes',level:'regular',birthDate:'1990-01-01',
 gym,strideGymConfirmed:true,strideGoalsConfirmed:true,coachScreen:'none',program:{id:'fixture',focus:'glutes',secondary:[],frequency:3,weeks:5,completed:0,total:15,started:start-86400000,sessions:[],changes:[],gym},
 active:{programId:'fixture',plan,originalPlan:[...plan],prescription,originalPrescription:structuredClone(prescription),i:0,s:1,rest:Date.now()+85000,start,mins:55,plannedMinutes:55,coachRevision:strideCoachRevision,gym,logs:[{k:'hip',setNumber:1,reps:10,kg:20,feel:'normal',status:'complete',date:start+300000,gym}],deferred:[],skips:[]}};
profiles={current:'fixture',items:{fixture:{name:d.name,data:d}}};gyms={[gym]:{present:['hip','leg','ham','abduct','kick','cablekick','pec','row','lat','shoulder'],absent:[]}};gymQueue=[];
localStorage.setItem(profileKey,JSON.stringify(profiles));localStorage.setItem(gymKey,JSON.stringify(gyms));
show('train');return {rows:strideRestProgramCandidates(d.active).map(r=>r.k),rest:d.active.rest,program:JSON.stringify(d.program),before:d.active.plan};
});

const resume=pg.getByRole('button',{name:'Reprendre maintenant',exact:true}),stop=pg.getByRole('button',{name:'Terminer',exact:true});
const [timer,card,go,last]=await Promise.all([pg.locator('.stride-rest-core>.stride-pause-timer').boundingBox(),pg.locator('.stride-rest-core>.stride-rest-next').boundingBox(),resume.boundingBox(),stop.boundingBox()]);
assert(timer&&card&&go&&last);
if(h>w)assert(timer.y<card.y&&card.y<go.y);
else assert(timer.x<card.x&&card.y<go.y);
assert(last.y>go.y&&last.y+last.height<=h+1);
const gallery=pg.locator('#strideLargeViewer');
const phase=preview=>preview.locator('.stride-picker-motion').getAttribute('data-phase');
async function zoomProcess(dlg,game,swipe=false){
 const card=dlg.locator('.stride-exercise-picker-row').first(),zoomButton=card.getByRole('button',{name:/Agrandir le mouvement/});
 const check=card.getByRole('checkbox'),title=card.locator('.stride-exercise-picker-label b');
 const m=card.locator('.stride-picker-motion');await m.locator('[data-pose-state="ready"]').waitFor();
 const [pic,label,circle]=await Promise.all([zoomButton.boundingBox(),title.boundingBox(),check.boundingBox()]);
 assert(pic&&label&&circle&&pic.x+pic.width<=label.x&&label.x<label.x+label.width&&label.x+label.width<=circle.x);
 assert(pic.width>=44&&pic.height>=44&&circle.x+circle.width<=w+1);
 assert(circle.width>=24&&Math.abs(circle.width-circle.height)<.25,JSON.stringify(circle));
 assert.equal(await check.evaluate(x=>getComputedStyle(x).borderTopLeftRadius),'50%');
 assert.equal(await check.evaluate(x=>getComputedStyle(x).appearance),'none');
 assert.deepEqual(await zoomButton.evaluate(b=>[...b.children].map(x=>x.className)),['stride-picker-motion']);
 const phaseNumber=await phase(card);assert.equal(phaseNumber,'0');
 // Traverse from the image using real Tab; programmatic focus after a tap retains pointer modality.
 await zoomButton.focus();await pg.keyboard.press('Tab');
 assert(await check.evaluate(x=>document.activeElement===x),'Tab from artwork must reach its checkbox');
 await pg.keyboard.press('Space');assert.equal(await check.isChecked(),true);
 const themes=await check.evaluate(el=>{
  const html=document.documentElement,original=html.getAttribute('data-theme'),results={};
  const rgb=s=>((s.match(/[0-9.]+/g)||[]).slice(0,3)).map(Number);
  const lum=rgb=>rgb.map(x=>x/255).map(n=>n<=.04045?n/12.92:((n+.055)/1.055)**2.4).reduce((num,c,i)=>num+c*[.2126,.7152,.0722][i],0);
  for(const theme of ['green','purple','obsidienne','opale','spectrolite']){
   html.dataset.theme=theme;
   const st=getComputedStyle(el),stroke=decodeURIComponent(st.backgroundImage).match(/stroke=['"]#([0-9a-f]{6})/i)?.[1];
   const f=stroke?.match(/../g).map(x=>parseInt(x,16));const z=f?[lum(f),lum(rgb(st.backgroundColor))].sort((a,b)=>a-b):[];
   results[theme]={ratio:z.length?(z[1]+.05)/(z[0]+.05):0,focus:el.matches(':focus-visible')&&st.outlineStyle!=='none'&&parseFloat(st.outlineWidth)>=2};
  }
  if(original===null)html.removeAttribute('data-theme');else html.dataset.theme=original;
  return results;
 });
 assert(Object.values(themes).every(x=>x.ratio>=3&&x.focus),JSON.stringify(themes));
 await zoomButton.tap();await gallery.waitFor();assert.equal(await check.isChecked(),true);
 const css='#strideLargeViewer footer span',initial=await gallery.locator('footer span').textContent();
 await pg.waitForFunction(({css,initial})=>document.querySelector(css)?.textContent!==initial,{css,initial},{timeout:5500});
 const after=await gallery.locator('footer span').textContent();
 assert.notEqual(after,initial);
 assert.equal(await phase(card),phaseNumber);
 if(swipe){
  await gallery.locator('.slv-stage').evaluate(stage=>{
   const box=stage.getBoundingClientRect();
   const t=(y)=>new Touch({identifier:1,target:stage,clientX:box.left+box.width/2,clientY:box.top+y});
   stage.dispatchEvent(new TouchEvent('touchstart',{touches:[t(10)],bubbles:true,cancelable:true}));
   stage.dispatchEvent(new TouchEvent('touchend',{changedTouches:[t(115)],bubbles:true,cancelable:true}));
  });
 }else await gallery.getByRole('button',{name:'Fermer',exact:true}).click();
 await gallery.waitFor({state:'detached'});assert.equal(await check.isChecked(),true);
 assert.equal(await phase(card),phaseNumber);
 await check.focus();await check.press('Space');assert.equal(await check.isChecked(),false);
 await zoomButton.focus();await zoomButton.press('Enter');await gallery.waitFor();
 await gallery.getByRole('button',{name:'Fermer',exact:true}).click();await gallery.waitFor({state:'detached'});
 assert.equal(await check.isChecked(),false);
 await check.check();
 return {game,initial,after,fixedThumbnail:true,animatedGallery:true,swipe,keyboard:true,themes,pic:pic.x,label:label.x,circle:circle.x};
}
assert(seeded.rows.length>0&&seeded.rows.length<=5);
await pg.getByRole('button',{name:/Ajouter un exercice/}).tap();
const restDlg=pg.locator('#strideRestInsert');await restDlg.waitFor();
const restTest=await zoomProcess(restDlg,'repos',true);
await restDlg.locator('[data-rest-confirm]').tap();await restDlg.waitFor({state:'detached'});
const restResult=await pg.evaluate(()=>({plan:d.active.plan,rest:d.active.rest,program:JSON.stringify(d.program),logs:d.active.logs.length,dose:d.active.prescription?.hip,mins:d.active.mins}));
assert.deepEqual(restResult.plan,['hip',seeded.rows[0],'leg','ham']);assert.equal(restResult.rest,seeded.rest);assert.equal(restResult.program,seeded.program);assert.equal(restResult.logs,1);assert.equal(restResult.mins,55);
await pg.evaluate(()=>{const a=d.active;a.originalPlan=['hip','leg','ham'];a.plan=['hip','leg','ham'];a.i=a.plan.length;a.s=0;a.rest=0;delete a.strideRestInserted;show('train');});
const final=pg.locator('.routefinish.stride-final-layout');
assert.equal(await final.locator('.stride-final-heading h2').textContent(),'Objectif atteint !');
assert.equal(await final.locator('.stride-final-tile').count(),3);
assert(await final.locator('.stride-final-tile-series').isDisabled());
const [head,tiles,fStop]=await Promise.all([final.locator('.stride-final-heading').boundingBox(),final.locator('.stride-final-tiles').boundingBox(),final.getByRole('button',{name:'Terminer la séance'}).boundingBox()]);
assert(head&&tiles&&fStop&&head.y<tiles.y&&tiles.y+tiles.height+8<fStop.y&&fStop.y+fStop.height<=h+1);
const bonus=pg.locator('#strideEndBonusDialog');
 // Exercise picker geometry with five choices and the two advisory notes.
 await pg.evaluate(()=>{
  const original=strideBonusPlan;
  strideBonusPlan=(a,group,preceding,wanted,outcome={})=>{
   outcome.fallback=true;
   return ['hip','abduct','kick','glutebridge','cablekick'].filter(k=>!wanted||wanted===k).map(k=>({k,sets:1,reps:'10',rest:60,minutes:3,advisory:true}));
  };
  try{strideOpenBonusPicker(document.querySelector('.stride-final-tile-program'),'program');}finally{strideBonusPlan=original;}
 });
 await bonus.waitFor();
 assert.equal(await bonus.locator('[data-end-bonus-choice]').count(),5);
 assert.equal(await bonus.locator('.stride-muscle-label').count(),5);
 const badgeStyles=await bonus.locator('.stride-muscle-label').evaluateAll(nodes=>nodes.map(el=>{
  const st=getComputedStyle(el);return {border:parseFloat(st.borderTopWidth),radius:parseFloat(st.borderTopLeftRadius),label:el.textContent};
 }));
 assert(badgeStyles.every(x=>x.border>=1&&x.radius>=15&&x.label),JSON.stringify(badgeStyles));
 const geometry=await bonus.evaluate(el=>{
  const rect=x=>x.getBoundingClientRect();
  const button=rect(el.querySelector('[data-end-bonus-keep]'));
  return {scroll:el.scrollHeight-el.clientHeight,buttonBottom:button.bottom,allVisible:[...el.querySelectorAll('.stride-exercise-picker-row')].every(x=>rect(x).top>=0&&rect(x).bottom<=button.top)};
 });
 assert(geometry.scroll<=2&&geometry.buttonBottom<=h+1&&geometry.allVisible,JSON.stringify({w,h,geometry}));
 await bonus.locator('[data-end-bonus-close]').first().tap();await bonus.waitFor({state:'detached'});


// A declared restriction can leave both pickers empty; the user must have a way out, not an empty confirmation.
await pg.evaluate(()=>{d.coachRestrictions=['lower'];});
await pg.getByRole('button',{name:'Compléments pour cette séance',exact:true}).tap();await bonus.waitFor();
assert.equal(await bonus.locator('[data-end-bonus-choice]').count(),0);
assert.equal(await bonus.locator('[data-end-bonus-keep]').count(),0);
assert.match(await bonus.locator('[data-end-bonus-empty]').textContent(),/restriction|matériel|volume/);
await bonus.getByRole('button',{name:'Retour au bilan',exact:true}).last().tap();await bonus.waitFor({state:'detached'});
await pg.getByRole('button',{name:'Ajouter des exos hors programme',exact:true}).tap();
await bonus.locator('[data-end-bonus-group="legs"]').tap();await bonus.waitFor();
assert.equal(await bonus.locator('[data-end-bonus-choice]').count(),0);
assert.equal(await bonus.locator('[data-end-bonus-keep]').count(),0);
assert.match(await bonus.locator('[data-end-bonus-empty]').textContent(),/restriction|matériel|volume/);
await bonus.getByRole('button',{name:'Retour au bilan',exact:true}).last().tap();await bonus.waitFor({state:'detached'});
assert.equal(await pg.evaluate(()=>strideBonusDraft(d.active).length),0);
await pg.evaluate(()=>{d.coachRestrictions=[];});
await pg.getByRole('button',{name:'Compléments pour cette séance',exact:true}).tap();await bonus.waitFor();
assert(await bonus.locator('[data-end-bonus-keep]').isDisabled());
const same=await zoomProcess(bonus,'fin programme',false);
assert(await bonus.locator('[data-end-bonus-keep]').isEnabled());
await bonus.locator('[data-end-bonus-keep]').tap();await bonus.waitFor({state:'detached'});
assert.equal((await pg.evaluate(()=>strideBonusDraft(d.active))).length,1);
await pg.getByRole('button',{name:'Ajouter des exos hors programme',exact:true}).tap();
await bonus.locator('[data-end-bonus-group="back"]').tap();
const outside=await zoomProcess(bonus,'fin hors programme',false);
await bonus.locator('[data-end-bonus-keep]').tap();await bonus.waitFor({state:'detached'});
assert.equal((await pg.evaluate(()=>strideBonusDraft(d.active))).length,2);
const cont=await final.getByRole('button',{name:'Continuer la séance',exact:true}).boundingBox();const footer=await final.getByRole('button',{name:'Terminer la séance',exact:true}).boundingBox();
assert(cont&&footer&&cont.y+cont.height+16<footer.y);
await pg.getByRole('button',{name:'Continuer la séance',exact:true}).tap();
const ending=await pg.evaluate(()=>({length:d.active.plan.length,i:d.active.i,history:d.history.length,mins:d.active.mins,program:JSON.stringify(d.program),untouched:JSON.stringify(d.active.originalPlan)}));
assert.deepEqual(ending,{length:5,i:3,history:0,mins:55,program:seeded.program,untouched:JSON.stringify(['hip','leg','ham'])});
await pg.evaluate(()=>{const legacy=strideMannequinEntry;strideMannequinEntry=k=>k==='hip'?null:legacy(k);app.insertAdjacentHTML('beforeend',stridePickerArtwork('hip'));});
assert.equal(await pg.getByRole('img',{name:/Illustration indisponible/}).count(),1);
console.log(JSON.stringify({w,h,restTest,same,outside,deadline:true,checks:true,finalOrder:[head.y,tiles.y,cont.y,footer.y],restOrder:[timer.y,card.y,go.y,last.y]}));
await ctx.close();}
}finally{await b.close();srv.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
