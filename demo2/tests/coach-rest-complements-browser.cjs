
const fs=require('node:fs'),http=require('node:http'),path=require('node:path'),assert=require('node:assert/strict'),{chromium}=require('playwright');
const root=path.resolve(process.argv[2]||path.join(__dirname,'..')),types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.json':'application/json','.svg':'image/svg+xml'};
(async()=>{const srv=http.createServer((q,s)=>{let p=path.join(root,new URL(q.url,'http://127.0.0.1').pathname);if(p.endsWith('/'))p+='index.html';if(!fs.existsSync(p)||!fs.statSync(p).isFile())return s.writeHead(404).end();s.setHeader('Content-Type',types[path.extname(p)]||'application/octet-stream');fs.createReadStream(p).pipe(s)});await new Promise(r=>srv.listen(0,'127.0.0.1',r));
const base='http://127.0.0.1:'+srv.address().port+'/';const b=await chromium.launch({executablePath:process.env.CHROME_BIN||path.resolve('chromium'),args:['--no-sandbox']});
try{for(const [w,h] of [[390,844],[844,390]]){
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
assert(seeded.rows.length>0&&seeded.rows.length<=3,JSON.stringify(seeded));
assert(seeded.rows.every(k=>['abduct','kick','cablekick'].includes(k)),JSON.stringify(seeded));
const add=pg.getByRole('button',{name:/Ajouter un exercice/});await add.click();const dlg=pg.locator('#strideRestInsert');
assert.equal(await dlg.locator('img,video').count(),0);
await dlg.getByRole('button',{name:/Voir le mouvement/}).first().click();
const atlas=async preview=>{
 const slides=await preview.locator('.stride-atlas-image').evaluateAll(xs=>xs.map(x=>({href:x.src,phase:x.closest('figure')?.querySelector('figcaption')?.textContent,viewBox:x.closest('.stride-atlas-pose')?.style.getPropertyValue('--stride-pose-left')})));
 assert(slides.length>=2);assert.notEqual(slides[0].viewBox,slides[1].viewBox);
 for(const x of slides){const result=await pg.evaluate(href=>new Promise(resolve=>{const im=new Image();im.onload=()=>resolve([im.naturalWidth,im.naturalHeight]);im.onerror=()=>resolve([0,0]);im.src=href;}),x.href);assert(result[0]>0&&result[1]>0);x.decoded=result}
 return slides;
};
const preview=pg.locator('#strideExerciseInfo');await preview.waitFor();const media=await atlas(preview); 
const before=await pg.evaluate(()=>({rest:d.active.rest,plan:d.active.plan}));assert.deepEqual(before.plan,seeded.before);assert.equal(before.rest,seeded.rest);
await preview.getByRole('button',{name:'Fermer',exact:true}).click();await dlg.getByRole('button',{name:/Voir le mouvement/}).nth(1).click();const second=await atlas(preview);await preview.getByRole('button',{name:'Fermer',exact:true}).click();await dlg.locator('[data-rest-choice]').first().click();await dlg.waitFor({state:'detached'});
const after=await pg.evaluate(()=>({plan:d.active.plan,rest:d.active.rest,i:d.active.i,s:d.active.s,logs:d.active.logs.length,program:JSON.stringify(d.program),persisted:JSON.parse(localStorage.getItem(profileKey)).items.fixture.data.active.plan}));
assert.deepEqual(after.plan,['hip',seeded.rows[0],'leg','ham']);assert.deepEqual(after.persisted,after.plan);assert.deepEqual([after.rest,after.i,after.s,after.logs,after.program],[seeded.rest,0,1,1,seeded.program]);
await pg.evaluate(()=>{d.active.mins=15;d.active.start=Date.now()-45*60000;show('train');});
await pg.getByRole('button',{name:/Ajouter un exercice/}).click();assert.equal(await dlg.locator('[data-rest-choice]').count(),0);await dlg.getByText(/Aucun complément recommandé/).waitFor();
console.log(JSON.stringify({w,h,rows:seeded.rows,media,second,deadlineUnchanged:true,catalogueVide:true,programUnchanged:true}));
await ctx.close();}
}finally{await b.close();srv.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
