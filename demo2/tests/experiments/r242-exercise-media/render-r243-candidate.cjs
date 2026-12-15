
const fs=require('node:fs'),http=require('node:http'),path=require('node:path'),assert=require('node:assert/strict'),{chromium}=require('playwright');
const root=process.argv[2],bin=process.argv[3];const headers={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.webp':'image/webp','.svg':'image/svg+xml'};
const faults=new Map(),n=new Map();
(async()=>{const server=http.createServer((q,s)=>{
 const url=new URL(q.url,'http://127.0.0.1'),p=url.pathname;n.set(p,(n.get(p)||0)+1);
 const fail=faults.get(p);
 if(fail==='404'){s.writeHead(404,{'Cache-Control':'no-store'}).end();return;}
 if(fail==='bad'){s.writeHead(200,{'Content-Type':'image/webp','Cache-Control':'no-store'}).end('not an image');return;}
 let f=path.join(root,p);if(f.endsWith('/'))f+='index.html';
 if(!fs.existsSync(f)||!fs.statSync(f).isFile()){s.writeHead(404).end();return;}
 s.setHeader('Content-Type',headers[path.extname(f)]||'application/octet-stream');s.setHeader('Cache-Control',f.endsWith('.webp')?'public, max-age=31536000, immutable':'no-store');fs.createReadStream(f).pipe(s);
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+server.address().port+'/';const b=await chromium.launch({executablePath:bin,args:['--no-sandbox','--disable-background-networking','--no-proxy-server','--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE localhost, EXCLUDE 127.0.0.1']});
const cases=[
 {k:'bike',theme:'green',sex:'male',fault:'404',lens:1,index:0,viewport:[390,844]},
 {k:'press',theme:'green',sex:'female',fault:'bad',lens:2,index:0,viewport:[844,390]},
 {k:'mobilityShoulder',theme:'blue',sex:'female',fault:null,lens:3,index:0,viewport:[390,844]},
 {k:'dead',theme:'purple',sex:'female',fault:'404',lens:4,index:3,viewport:[844,390]}
];
try{for(const rec of cases){
 const ctx=await b.newContext({viewport:{width:rec.viewport[0],height:rec.viewport[1]},hasTouch:true,isMobile:true,serviceWorkers:'block'});
 const pg=await ctx.newPage();await pg.goto(base);
 const entry=await pg.evaluate(({k,theme,sex})=>{
  d={name:'Fixture média',theme,powerCharacter:sex,history:[],health:[],settings:{},birthDate:'1990-01-01',strideGymConfirmed:true,coachScreen:'none'};
  profiles={current:'fake',items:{fake:{name:'Fixture média',data:d}}};
  return strideAvatarAtlasEntry(k);
 },rec);
 assert.equal(entry.images.length,rec.lens);
 const src=entry.images[rec.index].url,pathname=new URL(src,base).pathname;
 if(rec.fault)faults.set(pathname,rec.fault);
 const health=await pg.evaluate(async url=>{
  const img=new Image();img.src=url;try{await img.decode();return [img.naturalWidth,img.naturalHeight]}catch{return [0,0]}
 },src);
 assert(Boolean(health[0])===!rec.fault);
 const before=n.get(pathname)||0;
 await pg.evaluate(k=>{app.innerHTML=stridePreviewExercise(k);},rec.k);
 const list=pg.locator('.stride-exercise-row');assert.equal(await list.locator('img.stride-atlas-image').count(),1);await list.click();
 const dlg=pg.locator('#strideExerciseInfo');await dlg.waitFor();
 assert.equal(await dlg.locator('.stride-avatar-frame-button').count(),rec.lens);
 
 const expected=rec.fault?'missing':'ready';
 const state=dlg.locator('.stride-atlas-frame').nth(rec.index);
 await pg.waitForFunction(({i,expected})=>document.querySelectorAll('#strideExerciseInfo .stride-avatar-frame-button .stride-atlas-frame')[i]?.dataset.poseState===expected,{i:rec.index,expected});
 const excerpt=await state.evaluate(el=>({state:el.dataset.poseState,back:getComputedStyle(el.querySelector('.stride-atlas-fallback')).display,read:getComputedStyle(el.querySelector('img')).visibility}));
 assert.equal(excerpt.state,expected);
 const failureText='Image inaccessible';
 const btn=dlg.locator('.stride-avatar-frame-button').nth(rec.index);
 await btn.evaluate(e=>e.click());
 const big=pg.locator('#strideLargeViewer');await big.waitFor();
 await pg.waitForTimeout(250);
 const visibleBigError=await big.getByText(failureText,{exact:true}).isVisible();
 assert.equal(visibleBigError,!!rec.fault); const galleryState=await big.locator('.stride-atlas-frame').getAttribute('data-pose-state');assert.equal(galleryState,expected);
 if(!rec.fault)assert.equal(n.get(pathname)||0,before);
 if(rec.index===3){
  await big.getByRole('button',{name:'Image précédente',exact:true}).click();
  assert.equal(await big.getByText(failureText,{exact:true}).isVisible(),false);
 }
 console.log(JSON.stringify({k:rec.k,theme:rec.theme,sex:rec.sex,fault:rec.fault,phases:rec.lens,health,pathname,listNative:true,previewState:excerpt.state,galleryState,largeErrorVisible:visibleBigError,requestsBefore:before,requestsAfter:n.get(pathname)||0}));
 
 await big.getByRole('button',{name:'Fermer',exact:true}).click();
 const healthyLegacy='/exercise-art/lab-192295-azura/sapphire-f-mobilityShoulder-r1.webp';
 await pg.evaluate(img=>strideOpenExerciseGallery([{src:img,title:'Témoin legacy',label:'Image sans atlas'}]),healthyLegacy);
 const legacy=pg.locator('#strideLargeViewer');
 await legacy.locator('.slv-stage img:not([hidden])').evaluate(img=>img.decode());
 assert.equal(await legacy.locator('.stride-atlas-image').count(),0);
 faults.delete(pathname);await ctx.close();
}}finally{await b.close();server.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
