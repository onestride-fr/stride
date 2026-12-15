'use strict';
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict'),{chromium}=require('playwright');
const root=path.resolve(process.argv[2]),sleep=ms=>new Promise(r=>setTimeout(r,ms));
const mime={'.html':'text/html','.js':'application/javascript','.css':'text/css','.json':'application/json','.webp':'image/webp','.svg':'image/svg+xml'};
const srv=http.createServer((req,res)=>{
 const u=new URL(req.url,'http://127.0.0.1'),p=path.resolve(root,'.'+u.pathname+(u.pathname.endsWith('/')?'index.html':''));
 if(!p.startsWith(root+path.sep))return res.writeHead(400).end();
 try{const b=fs.readFileSync(p);res.writeHead(200,{'Content-Type':mime[path.extname(p)]||'application/octet-stream','Cache-Control':'no-store'});res.end(b);}
 catch{return res.writeHead(404).end();}
});
(async()=>{let b;await new Promise(r=>srv.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+srv.address().port+'/';
try{
 b=await chromium.launch({executablePath:process.env.CHROME_BIN,args:['--no-sandbox','--disable-background-networking']});
 for(const [width,height] of [[390,844],[320,568],[844,390]]){
  const c=await b.newContext({viewport:{width,height},isMobile:true,hasTouch:true,locale:'fr-FR',serviceWorkers:'block'});
  await c.route('**/*',r=>r.request().url().startsWith(base)?r.continue():r.abort());
  const p=await c.newPage(),errors=[];p.on('pageerror',e=>errors.push(String(e)));
  await p.goto(base,{waitUntil:'domcontentloaded'});
  const baseline=await p.evaluate(()=>{
   const gym='Salle fictive',start=Date.now()-400000;
   const plan=['hip','press','row','lat','ham','abduct','pec','kick','incline','leg'];
   if(!plan.every(k=>Object.hasOwn(E,k)))throw Error('Missing fixture exercise');
   const rx=Object.fromEntries(plan.map(k=>[k,{sets:3,reps:'8–12',rest:90,minutes:6}]));
   d={name:'Profil fictif',history:[],health:[],photos:[],settings:{},lastDuration:60,focus:'glutes',level:'regular',birthDate:'1990-01-01',theme:'green',gym,coachScreen:'none',strideGymConfirmed:true,
    program:{id:'drag-only',focus:'glutes',secondary:[],frequency:3,weeks:5,completed:0,total:15,started:start-86400000,sessions:[],changes:[],gym},
    active:{programId:'drag-only',plan,originalPlan:[...plan],i:0,s:1,rest:Date.now()+110000,start,mins:60,plannedMinutes:60,coachRevision:strideCoachRevision,gym,
    prescription:rx,originalPrescription:structuredClone(rx),logs:[{k:'hip',setNumber:1,reps:9,kg:15,feel:'normal',status:'complete',date:start+5000,gym}],deferred:[],skips:[]}};
   profiles={current:'fixture',items:{fixture:{name:d.name,data:d}}};gyms={[gym]:{present:plan,absent:[]}};gymQueue=[];
   localStorage.setItem(profileKey,JSON.stringify(profiles));localStorage.setItem(gymKey,JSON.stringify(gyms));show('train');
   return {plan:[...d.active.plan],state:JSON.stringify([d.active.i,d.active.s,d.active.rest,d.active.logs,d.active.prescription,d.program,d.history])};
  });
  await p.getByRole('button',{name:'Voir la séance',exact:true}).click();
  const dlg=p.locator('#strideActiveRestSession'),selector='[data-route-handle]',handle=dlg.locator(selector).first();
  assert.equal(await dlg.locator('[aria-current=step] '+selector).count(),0);
  assert.equal(await handle.evaluate(e=>getComputedStyle(e).touchAction),'none');const size=await handle.boundingBox();assert(size.width>=48&&size.height>=48);
  const {x,y,edge,beforeScroll,playingFrom}=await dlg.evaluate(e=>{
   const rect=e.getBoundingClientRect();
   const top=Math.max(0,rect.top), edge=Math.min(innerHeight,rect.bottom)-16;
   for(const h of e.querySelectorAll('[data-route-handle]')){
    const r=h.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2;
    if(y>top+54&&y<edge-27&&document.elementFromPoint(x,y)?.closest('[data-route-handle]')===h)return {x,y,edge,beforeScroll:e.scrollTop,playingFrom:Number(h.dataset.routeHandle)};
   }
   throw new Error('No visible grip: '+JSON.stringify({rect:rect.toJSON(),innerHeight,scrollTop:e.scrollTop}));
  });
  const cdp=await c.newCDPSession(p),send=(type,y)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:y==null?[]:[{x:Math.round(x),y:Math.round(y),id:1}]});
  await send('touchStart',y);
  for(let i=1;i<=8;i++){await send('touchMove',y+(edge-y)*i/8);await sleep(22);}
  await sleep(900);
  const during=await dlg.evaluate(e=>({scroll:e.scrollTop,drag:!!e.querySelector('.stride-route-dragging'),target:e.querySelector('.stride-route-drop')?.dataset.routeRow}));
  assert(during.drag&&during.scroll>beforeScroll+15&&Number(during.target)>=2,JSON.stringify({width,height,y,edge,beforeScroll,during}));
  await send('touchEnd',null);
  const got=await p.evaluate(()=>({plan:d.active.plan,state:JSON.stringify([d.active.i,d.active.s,d.active.rest,d.active.logs,d.active.prescription,d.program,d.history]),persisted:JSON.parse(localStorage.getItem(profileKey)).items.fixture.data.active.plan}));
  assert.equal(got.plan[0],'hip');assert(got.plan.indexOf(baseline.plan[playingFrom+1])>playingFrom+1);assert.deepEqual([...got.plan].sort(),[...baseline.plan].sort());assert.deepEqual(got.plan,got.persisted);assert.equal(got.state,baseline.state);
  // Drag a second time without closing the list: the grip is a new DOM
  // node after list replacement. Drag towards the opposite scrolling edge.
  const second=await dlg.evaluate(e=>{
   const rect=e.getBoundingClientRect();
   const edge=Math.max(0,rect.top)+16,bottom=Math.min(innerHeight,rect.bottom);
   for(const h of [...e.querySelectorAll('[data-route-handle]')].reverse()){
    const r=h.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2;
    if(y>edge+47&&y<bottom-32&&document.elementFromPoint(x,y)?.closest('[data-route-handle]')===h)return {x,y,edge,beforeScroll:e.scrollTop,playingFrom:Number(h.dataset.routeHandle)};
   }
   throw new Error('Second grip is outside the viewport');
  });
  assert.equal(Math.round(second.x),Math.round(x));
  await send('touchStart',second.y);
  for(let i=1;i<=8;i++){await send('touchMove',second.y+(second.edge-second.y)*i/8);await sleep(22);}
  await sleep(900);
  const secondDuring=await dlg.evaluate(e=>({scroll:e.scrollTop,drag:!!e.querySelector('.stride-route-dragging')}));
  assert(secondDuring.drag&&secondDuring.scroll<second.beforeScroll-15,JSON.stringify({width,height,second,secondDuring}));
  await send('touchEnd',null);
  const twice=await p.evaluate(()=>({plan:d.active.plan,state:JSON.stringify([d.active.i,d.active.s,d.active.rest,d.active.logs,d.active.prescription,d.program,d.history]),persisted:JSON.parse(localStorage.getItem(profileKey)).items.fixture.data.active.plan}));
  assert.equal(twice.plan[0],'hip');assert(twice.plan.indexOf(got.plan[second.playingFrom+1])<second.playingFrom+1);assert.deepEqual(twice.plan,twice.persisted);assert.equal(twice.state,baseline.state);
  const last=dlg.locator(selector).last();await last.scrollIntoViewIfNeeded();await last.focus();await p.keyboard.press('ArrowUp');
  const reordered=await p.evaluate(()=>({plan:d.active.plan,state:JSON.stringify([d.active.i,d.active.s,d.active.rest,d.active.logs,d.active.prescription,d.program,d.history])}));
  assert.notDeepEqual(reordered.plan,twice.plan);assert.equal(reordered.state,baseline.state);assert.deepEqual(errors,[]);
  console.log(JSON.stringify({touchDrag:true,repeatedTouchDrag:true,width,height,edgeScrollPixels:during.scroll-beforeScroll,newPosition:got.plan.indexOf(baseline.plan[playingFrom+1]),keyboard:true,lockedAndTimerUntouched:true}));
  await c.close();
 }
}finally{await b?.close();srv.close();}})().catch(e=>{console.error(e);process.exitCode=1;});