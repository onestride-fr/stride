
const fs=require('node:fs'),http=require('node:http'),path=require('node:path'),assert=require('node:assert/strict'),{chromium}=require('playwright');
const root=path.resolve(process.argv[2]||path.join(__dirname,'..')),types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.json':'application/json','.svg':'image/svg+xml'};
(async()=>{const srv=http.createServer((q,s)=>{let p=path.join(root,new URL(q.url,'http://127.0.0.1').pathname);if(p.endsWith('/'))p+='index.html';if(!fs.existsSync(p)||!fs.statSync(p).isFile())return s.writeHead(404).end();s.setHeader('Content-Type',types[path.extname(p)]||'application/octet-stream');fs.createReadStream(p).pipe(s)});await new Promise(r=>srv.listen(0,'127.0.0.1',r));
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

const expected=process.argv[3]==='broken';
async function inspect(root,key,multi=true){
 const ready=root.locator('.stride-atlas-frame[data-pose-state="ready"]');
 await ready.first().waitFor({timeout:6000});
 const data=await root.locator('.stride-atlas-frame').evaluateAll(nodes=>nodes.map(el=>{const im=el.querySelector('.stride-atlas-image'),r=el.getBoundingClientRect(),v=im.getBoundingClientRect(),css=getComputedStyle(im);return {ready:el.dataset.poseState,ratio:v.width/r.width,left:(v.left-r.left)/r.width,width:r.width,natural:im.naturalWidth,position:css.position,fit:css.objectFit,clip:getComputedStyle(el).overflow};}));
 assert(multi?data.length>=1:data.length===1,JSON.stringify({key,data}));multi=multi&&data.length>1;
 const n=data.length,first=data[0],next=data[1];
 if(expected&&root===work) assert(first.position==='static'&&Math.abs(first.ratio-1)<.02,JSON.stringify({key,data}));
 else{
  assert(first.position==='absolute'&&first.fit==='fill'&&first.clip==='hidden',JSON.stringify({key,data}));
  assert(first.ratio>=n-.05||!multi&&Math.abs(first.ratio-1)<.05,JSON.stringify({key,data}));
  if(multi)assert(next.left<-.9&&next.ratio>=1.9,JSON.stringify({key,data}));
 }
 return data;
}
const work=pg.locator('.routevisual .stride-character-exercise'),final=pg.locator('.routefinish'),bonus=pg.locator('#strideEndBonusDialog');
await pg.evaluate(()=>{const a=d.active;a.i=a.plan.length;a.s=0;a.rest=0;show('train');});
await pg.getByRole('button',{name:'Compléments pour cette séance',exact:true}).click();await bonus.waitFor();
await bonus.getByRole('checkbox').nth(0).check();await bonus.locator('[data-end-bonus-keep]').click();await bonus.waitFor({state:'detached'});
await pg.getByRole('button',{name:'Ajouter des exos hors programme',exact:true}).click();
await bonus.locator('[data-end-bonus-group="back"]').click();
await bonus.getByRole('checkbox').nth(0).check();await bonus.getByRole('checkbox').nth(1).check();await bonus.locator('[data-end-bonus-keep]').click();await bonus.waitFor({state:'detached'});
await final.getByRole('button',{name:'Continuer la séance',exact:true}).click();
const additions=await pg.evaluate(()=>d.active.plan.slice(3));assert.equal(additions.length,3,JSON.stringify(additions));
const reveal=async index=>{await pg.evaluate(i=>{d.active.i=i;d.active.s=0;d.active.rest=0;show('train')},index)};
const rows=[];
for(let j=0;j<additions.length;j++){
 await reveal(j+3);
 rows.push(await inspect(work,additions[j]));
}
assert(rows.some(x=>x.length>1),'at least one real added atlas must be multipose');
if(!expected){
 async function showKey(key){
  await pg.evaluate(k=>{const a=d.active;a.plan[a.i]=k;a.prescription[k]={sets:2,reps:'8–12',rest:75,minutes:6};show('train')},key);
 }
 await showKey('crunch');await inspect(work,'crunch');
 const track=work.locator('.stride-mannequin-track');
 const position=()=>track.evaluate(el=>Math.round(el.scrollLeft/el.clientWidth));
 let first=await position();
 await pg.waitForFunction(n=>{const e=document.querySelector('.routevisual .stride-mannequin-track');return Math.round(e.scrollLeft/e.clientWidth)!==n},first,{timeout:4000});
 await track.focus();await pg.keyboard.press('Space');first=await position();
 await pg.waitForTimeout(1450);assert.equal(await position(),first,'pause did not preserve active phase');
 await pg.keyboard.press('Space');await pg.waitForFunction(n=>{const e=document.querySelector('.routevisual .stride-mannequin-track');return Math.round(e.scrollLeft/e.clientWidth)!==n},first,{timeout:4000});
 if(process.argv[4]==='pause'){
  const frame=track.locator('.stride-avatar-frame-button').nth(await position());const box=await frame.boundingBox();
  async function hold(){await pg.mouse.move(box.x+box.width/2,box.y+box.height/2);await pg.mouse.down();await pg.waitForTimeout(400);await pg.mouse.up();}
  await hold();assert.equal(await pg.locator('#strideLargeViewer').count(),0);
  let at=await position();await pg.waitForTimeout(1250);assert.equal(await position(),at,'long hold must latch pause');
  await hold();await pg.waitForFunction(n=>{const e=document.querySelector('.routevisual .stride-mannequin-track');return Math.round(e.scrollLeft/e.clientWidth)!==n},at,{timeout:3500});
  await track.locator('.stride-avatar-frame-button').nth(await position()).tap();const full=pg.locator('#strideLargeViewer');await full.waitFor();
  await full.locator('.slv-stage').tap();const stopped=await full.locator('footer span').textContent();
  await pg.waitForTimeout(1250);assert.equal(await full.locator('footer span').textContent(),stopped);
  const right=full.getByRole('button',{name:'Image suivante'});const arrow=await right.isEnabled()?right:full.getByRole('button',{name:'Image précédente'});
  await arrow.click({timeout:2500});assert.notEqual(await full.locator('footer span').textContent(),stopped);
  const beforeSwipe=await full.locator('footer span').textContent(),dir=await right.isEnabled()?-1:1;
  await full.locator('.slv-stage').evaluate((el,sign)=>{
   const b=el.getBoundingClientRect(),x=b.x+b.width/2,y=b.y+b.height/2;
   const t=(dx)=>new Touch({target:el,identifier:2,clientX:x+dx,clientY:y});
   el.dispatchEvent(new TouchEvent('touchstart',{touches:[t(0)],bubbles:true,cancelable:true}));
   el.dispatchEvent(new TouchEvent('touchend',{changedTouches:[t(sign*90)],bubbles:true,cancelable:true}));
  },dir);
  assert.notEqual(await full.locator('footer span').textContent(),beforeSwipe);
  await full.getByRole('button',{name:'Fermer',exact:true}).click();
 }
 await pg.getByRole('button',{name:/Guide/}).first().click();
 const guide=pg.locator('#techdialog');await guide.waitFor();const gd=await inspect(guide,'guide Crunch');
 await guide.locator('.stride-avatar-frame-button').first().evaluate(button=>button.click());
 const stage=pg.locator('#strideLargeViewer');await stage.waitFor();
 const before=await stage.locator('footer span').textContent();await pg.waitForFunction(i=>document.querySelector('#strideLargeViewer footer span')?.textContent!==i,before,{timeout:4000});
 assert(await stage.locator('.stride-atlas-image').evaluate(im=>im.getBoundingClientRect().width>im.parentElement.getBoundingClientRect().width*1.9));
 await stage.getByRole('button',{name:'Fermer',exact:true}).click();await guide.evaluate(d=>d.close());
 await showKey('bike');await inspect(work,'bike',false);
 if(w===390){
  const roster=await pg.evaluate(()=>{
   const themes=['green','purple','blue','pink','yellow','orange','red','obsidienne','opale','spectrolite'];
   const pair=[];for(const theme of themes)for(const sex of ['male','female']){
    d.theme=theme;d.powerCharacter=sex;
    pair.push({theme,sex,bike:strideMannequinEntry('bike')?.images.length,ergellip:strideMannequinEntry('ergellip')?.images.length,crunch:strideMannequinEntry('crunch')?.images.length});
   }
   d.theme='green';d.powerCharacter='male';return pair;
  });
  assert.equal(roster.length,20);assert(roster.every(x=>x.bike===1&&x.ergellip===1),JSON.stringify(roster));
  await showKey('ergellip');await inspect(work,'ergellip',false);
  await showKey('ham');await inspect(work,'Seated Leg Curl');
  console.log(JSON.stringify({fixture:'roster cardinality in actual resolver',roster}));
  await pg.evaluate(()=>{gyms[d.gym].present.push('lowrow','bike');});
  await showKey('row');
  await pg.getByRole('button',{name:'Indisponible',exact:true}).click();
  await pg.getByRole('button',{name:/Temporairement hors service/}).click();
  const replacement=await pg.evaluate(()=>({k:d.active.plan[d.active.i],reason:d.active.skipEvents.at(-1)?.reason,previous:d.active.skipEvents.at(-1)?.k}));
  assert(replacement.k!=='row'&&replacement.previous==='row'&&replacement.reason==='not_found',JSON.stringify(replacement));await inspect(work,replacement.k);
  const program=await pg.evaluate(()=>{const frozen=JSON.stringify(d.program);d.active=null;d.strideOnce={focus:'back',effort:'normal',level:'regular',duration:45,done:false};show('home');return frozen;});
  await pg.getByRole('button',{name:/C’est parti/}).click();
  await pg.waitForFunction(()=>!!d.active?.once,undefined,{timeout:5000});
  const one=await pg.evaluate(()=>({plan:d.active.plan,k:d.active.plan.find((k)=>strideMannequinEntry(k)?.images.length>=2),frozen:JSON.stringify(d.program),logs:d.active.logs.length}));
  assert.equal(one.frozen,program);assert.equal(one.logs,0);assert(one.k);
  await reveal(one.plan.indexOf(one.k));await inspect(work,one.k);
  console.log(JSON.stringify({replacement,oneOff:one.k,fixture:'real Indisponible and home launch; one-off parameters seeded'}));
 }
}
console.log(JSON.stringify({w,h,expected,additions,ratios:rows.map(x=>x.map(y=>y.ratio)),fixture:'real final selectors and Continue; force cursor for slots and original keys'}));
await ctx.close();}
}finally{await b.close();srv.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
