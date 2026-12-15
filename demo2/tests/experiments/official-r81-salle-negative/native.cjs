const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict');
const {chromium}=require('playwright');
const root=process.argv[2]; 
const srv=http.createServer((q,s)=>{let u=new URL(q.url,'http://127.0.0.1');const m=u.pathname.match(/^\/(stock|candidate)\/(.*)$/);if(!m){s.writeHead(404).end();return}
const p=m[2]===''?path.join(root,m[1],'index.html'):path.join(root,path.basename(m[2]));
const ext=path.extname(p);if(!fs.existsSync(p)){s.writeHead(404).end();return}
s.setHeader('content-type',ext==='.html'?'text/html':ext==='.js'?'application/javascript':'application/octet-stream');fs.createReadStream(p).pipe(s)});
(async()=>{
 await new Promise(r=>srv.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+srv.address().port;
 const browser=await chromium.launch({executablePath:process.env.CHROME_BIN,headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
 let versions={};try{
 for(const v of ['stock','candidate']){
  const ctx=await browser.newContext({serviceWorkers:'block',viewport:{width:390,height:844},isMobile:true,hasTouch:true,locale:'fr-FR'});
  await ctx.route('**/*',r=>new URL(r.request().url()).origin===base?r.continue():r.abort());
  const pg=await ctx.newPage();const errors=[];pg.on('pageerror',e=>errors.push(String(e)));
  const src=await pg.goto(base+'/'+v+'/',{waitUntil:'domcontentloaded'});
  assert.equal(src.status(),200);
  await pg.waitForFunction(()=>typeof strideRouteProgramAt==='function'&&typeof d==='object');
  const results=await pg.evaluate(async (v)=>{
   const gym='Salle fictive',now=Date.now(),day=864e5;
   const ex=['press','row','leg','lat','ham','hip','bike','kick','calf','curl','tri','pec','shoulder','dead','pal','abduct','legext','rear','lateral'];
   const eq=(x,y)=>JSON.stringify(x)===JSON.stringify(y);
   const scenarios=[
    ...[2,3].flatMap(f=>['balanced','muscle'].map(focus=>({id:'selected-'+focus+f,f,focus}))),
    ...[2,3].flatMap(f=>['upper','glutes'].map(focus=>({id:'priority-'+focus+f,f,focus}))),
    ...['unknown','progressed','partial','active','minor','restriction','absent','elsewhere','sport3','event','unrelated','home','late','short','long'].map(id=>({id,f:3,focus:'balanced'}))
   ];
   const rows={};let baseline;
   for(const {id,f,focus} of scenarios){
    const p={id,name:'Cycle fictif '+id,focus,secondary:[],frequency:f,weeks:5,completed:0,total:f*5,started:now-day,created:now-day,sessions:[],changes:[],sports:'padel',sportFrequency:1,gym};
    d={name:'Profil fictif '+id,history:[],programHistory:[],health:[{date:now-day,weight:78}],photos:[],settings:{press:{seat:4,kg:37.5}},active:null,focus,secondary:[],level:'regular',
      strideResistanceExperience:'beginner',birthDate:'1990-01-01',gym,planGym:gym,sportFrequency:1,coachScreen:'none',lastDuration:60,readiness:[],strideGymConfirmed:true,strideGoalsConfirmed:true,
      trainingDays:[1,3,5],preferredFrequency:f,program:p};
    gyms[gym]={present:[...ex],absent:[]};profiles={current:'fixture',items:{fixture:{id:'fixture',name:d.name,data:d},witness:{name:'Profil distinct',data:{active:null,history:[{id:'safe',logs:[]}]}}}};
    if(id==='unknown')delete d.strideResistanceExperience;
    if(id==='progressed'){p.completed=1;p.sessions=[{id:'done'}];}
    if(id==='partial'||id==='late')d.history=[{programId:id,start:now-day,logs:[],status:'partial',sessionNumber:id==='late'?3:1}];
    if(id==='active')d.active={programId:id,i:0,s:1,plan:['press'],prescription:{press:{sets:2}},logs:[{k:'press',reps:9,kg:35,status:'complete'}]};
    if(id==='minor')d.birthDate='2012-01-01';
    if(id==='restriction')d.movementRestrictions=['push'];
    if(id==='absent'){gyms[gym].present=ex.filter(k=>k!=='press');gyms[gym].absent=['press'];}
    if(id==='elsewhere')p.gym='Autre salle';
    if(id==='sport3')p.sportFrequency=3;
    if(id==='event')p.eventName='Tournoi fictif';
    if(id==='unrelated')d.history=[{programId:'previous',start:now-16*day,end:now-16*day+3600000,logs:[{k:'press',reps:9,kg:35,status:'complete'}]}];
    if(id==='home'){d.gym='Maison';d.planGym='Maison';p.gym='Maison';}
    const mins=id==='short'?30:id==='long'?90:60;
    const before=JSON.stringify(d),witness=JSON.stringify(profiles.items.witness),canonical=JSON.stringify(p);
    const plan=[...Array(f)].map((_,i)=>strideRouteProgramAt(p,p.completed+i,mins));
    if(JSON.stringify(d)!==before)throw Error('preview mutation '+id);
    const hit=typeof strideR81RehearsalFoundation==='function'&&!!strideR81RehearsalFoundation(p,now,mins,{});
    const row={hit,plan:plan.map(x=>({kind:x.kind,exercises:x.plan,details:x.details,remaining:x.remaining,valid:x.valid}))};
    if(id.startsWith('selected')||id.startsWith('priority')||id==='unrelated'||id==='unknown'){
     persistProfiles(); const written=localStorage.getItem(profileKey);show('journey');
     const button=document.querySelector('[onclick*="strideUpcomingSession(0"]');
     if(button){button.click();row.previewEntry='native-button';}else{strideUpcomingSession(0);row.previewEntry='native-handler';}
     const dlg=document.querySelector('#strideUpcomingSession[open] [data-stride-route-list]');
     if(!dlg)throw Error('missing route detail '+id+' / '+document.body.innerText.slice(0,200));
     if(written!==localStorage.getItem(profileKey)||JSON.stringify(p)!==canonical)throw Error('preview write '+id);
     row.preview=dlg.innerText.slice(0,900);
     document.getElementById('strideUpcomingSession').remove();
     show('home');document.querySelector('#duration').value=String(mins);const launch=document.querySelector('button[onclick="start()"]');if(!launch)throw Error('missing launch '+id);launch.click();
     for(let i=0;i<60&&!d.active;i++)await new Promise(r=>setTimeout(r,25));
     if(!d.active||!eq(d.active.plan,plan[0].plan)||!eq(d.active.prescription,plan[0].details))throw Error('Aperçu/démarrage '+id+': '+JSON.stringify({want:plan[0].plan,got:d.active?.plan,body:document.body.innerText.slice(0,250)}));
     if(JSON.stringify(profiles.items.witness)!==witness||JSON.stringify(d.program)!==canonical||!eq(d.settings,{press:{seat:4,kg:37.5}})||d.history.length!==(id==='unrelated'?1:0))throw Error('launch rewrote state '+id);
     row.launch=true;
    }
    rows[id]=row;
   }
   return rows;
  },v);
  versions[v]={results,errors};await ctx.close();
 }
 for(const [id,c] of Object.entries(versions.candidate.results)){
  const s=versions.stock.results[id];const hit=id.startsWith('selected')||id==='unrelated';
  assert.equal(c.hit,hit,id);
  if(!hit)assert.deepEqual(c.plan,s.plan,id);
  else assert.notDeepEqual(c.plan,s.plan,id);
 }
 for(const v of ['stock','candidate'])assert.deepEqual(versions[v].errors,[]);
 console.log(JSON.stringify(versions,null,2));
 }finally{await browser.close();srv.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
