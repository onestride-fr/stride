'use strict';
const assert=require('node:assert/strict'),http=require('node:http'),path=require('node:path'),fs=require('node:fs'),crypto=require('node:crypto');
const {chromium}=require('playwright');
// Overlay contains exact candidate paths starting animation-lab/. Fallback must
// be a full checkout or the corresponding public snapshot, not an edition.
const overlay=path.resolve(process.argv[2]||'.'),existing=path.resolve(process.argv[3]||'stride');
const types={'.html':'text/html','.js':'application/javascript','.css':'text/css','.json':'application/json','.webp':'image/webp','.svg':'image/svg+xml','.webmanifest':'application/manifest+json'};
const srv=http.createServer((q,s)=>{let p=new URL(q.url,'http://127.0.0.1').pathname;if(p.endsWith('/'))p+='index.html'; const a=path.join(overlay,p),b=path.join(existing,p);const f=fs.existsSync(a)?a:b;if((!f.startsWith(existing+'/')&&!f.startsWith(overlay+'/'))||!fs.existsSync(f)){s.writeHead(404).end();return} s.setHeader('content-type',types[path.extname(f)]||'application/octet-stream');fs.createReadStream(f).pipe(s)});
const blob=b=>crypto.createHash('sha1').update('blob '+b.length+'\0').update(b).digest('hex');
const assets={
 'sapphire-f-reverse-lunge-r1.webp':['96c4a8f91c50400aaf84cfe47a65694ebffd1b06',1536,768],
 'sapphire-f-reverse-lunge-opposite-r2.webp':['52bfca7e68b5c1f0a3e17fbe4b4413a517bba9da',768,768]
};
async function setCard(p,a,m){
 if(await p.locator('[data-pick=avatar]').inputValue()!==a)await p.locator('[data-pick=avatar]').selectOption(a,{force:true});
 if(await p.locator('[data-pick=move]').inputValue()!==m)await p.locator('[data-pick=move]').selectOption(m,{force:true});
}
(async()=>{ await new Promise(r=>srv.listen(0,'127.0.0.1',r));const b=await chromium.launch({executablePath:process.env.STRIDE_CHROMIUM||path.resolve('local-browser/chrome-headless-shell-linux64/chrome-headless-shell'),headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});try{
 const orig='http://127.0.0.1:'+srv.address().port, outcomes=[];
 for(const a of [{width:375,height:667,isMobile:true},{width:667,height:375,isMobile:true},{width:1024,height:768,isMobile:false}]){
 const ctx=await b.newContext({viewport:{width:a.width,height:a.height},isMobile:a.isMobile,hasTouch:a.isMobile,serviceWorkers:'block'});await ctx.route('**/*',r=>r.request().url().startsWith(orig+'/')?r.continue():r.abort());
 await ctx.addInitScript(()=>{if(!sessionStorage.getItem('azura-init')){sessionStorage.setItem('azura-init','1');localStorage.setItem('stride-lab-image-reviews-v1',JSON.stringify({'sapphire-f:reverse-lunge:r2':{status:'fix',at:'2026-12-15T10:00:00Z',note:'Donnée fictive'},'sapphire-f:split-squat:r2':{status:'fix',at:'2026-12-15T10:00:00Z',note:'Témoin indépendant'}}));localStorage.setItem('stride-lab-image-reviews-v1:position',JSON.stringify({avatar:'sapphire-f',id:'reverse-lunge',filter:'',search:''}));}});
 const p=await ctx.newPage();const collected=new Set();p.on('request',req=>collected.add(new URL(req.url()).pathname+new URL(req.url()).search));
 await p.goto(orig+'/animation-lab/?atelier=images',{waitUntil:'domcontentloaded'});await p.waitForSelector('[data-pick=move]',{state:'attached'});
 const quick=p.locator('[data-avatar=sapphire-f] [data-dash-status=ready]');if(await quick.isVisible())await quick.click();
 await setCard(p,'sapphire-f','reverse-lunge');
 assert.equal(await p.locator('#labVersion').textContent(),'Lab V1.92.291');
 const stage=p.locator('.img-review-frame'), shown=()=>stage.locator('[data-exercise-pose][display=inline]').getAttribute('data-exercise-pose');
 assert.equal(await stage.locator('[data-exercise-pose]').count(),3);assert.equal(await shown(),'0');
 assert.equal(await p.locator('.img-review-card-title [data-action]').getAttribute('data-action'),'ready');
 for(const [name,[sha,w,h]] of Object.entries(assets)){
  const url=orig+'/animation-lab/exercise-images/'+name;const res=await ctx.request.get(url);assert(res.ok());assert.equal(blob(await res.body()),sha);
  assert.deepEqual(await p.evaluate(url=>new Promise((resolve,reject)=>{const i=new Image();i.onload=()=>resolve([i.naturalWidth,i.naturalHeight]);i.onerror=reject;i.src=url;}),url),[w,h]);
 }
 assert(collected.has('/animation-lab/exercise-images/review.js?v=1.92.291'));assert(collected.has('/animation-lab/exercise-images/pose-frame.js?v=1.92.289'));
 const cycleLabel='Lire la boucle des deux côtés avec retour au centre';
 const order=await p.evaluate(cycleLabel=>new Promise((resolve,reject)=>{const a=document.querySelector('.img-review-frame'),out=[];const id=setTimeout(()=>reject(new Error(out)),6500);const ob=new MutationObserver(()=>{out.push(a.dataset.pose);if(out.length===5){clearTimeout(id);ob.disconnect();resolve(out)}});ob.observe(a,{attributes:true,attributeFilter:['data-pose']});document.querySelector('[aria-label="'+cycleLabel+'"]').click();}),cycleLabel);
 assert.deepEqual(order,['left','right','left','third','left']);
 await p.locator('button[value=both]').click();assert.equal(await stage.locator('[data-exercise-pose][display=inline]').count(),3);
 const svgRects=await stage.locator('[data-exercise-pose]').evaluateAll(els=>els.map(el=>el.getBoundingClientRect().x));
 assert(svgRects[1]<svgRects[0]&&svgRects[0]<svgRects[2]);
 const viewport=await p.evaluate(()=>document.documentElement.clientWidth);const bb=await stage.locator('svg').boundingBox();assert(bb&&bb.x>=-2&&bb.x+bb.width<=viewport+2,JSON.stringify({bb,viewport}));
 await p.locator('button[value=right]').click();await stage.focus();await stage.press('Enter');assert.equal(await shown(),'0');await stage.press('Space');assert.equal(await shown(),'2');
 if(a.isMobile)await stage.tap();else await stage.click();assert.equal(await shown(),'0');
 await p.setViewportSize({width:a.height,height:a.width});assert.equal(await shown(),'0');assert.equal(await stage.locator('svg').getAttribute('viewBox'),'0 0 768 768');
 const state=await p.evaluate(()=>JSON.parse(localStorage.getItem('stride-lab-image-reviews-v1')));assert.equal(state['sapphire-f:reverse-lunge:r2'].note,'Donnée fictive');assert(!state['sapphire-f:reverse-lunge:r3']);
 await setCard(p,'sapphire-f','split-squat');assert.equal(await stage.locator('[data-panel-part=centre]').getAttribute('href'),'./exercise-images/sapphire-f-split-squat-centre-r3.webp');
 await p.getByRole('button',{name:cycleLabel}).click();assert.equal(await shown(),'3');await p.locator('button[value=both]').click();
 const split=await stage.locator('[data-exercise-pose]').evaluateAll(els=>els.map(el=>el.getBoundingClientRect().x));assert(split[0]<split[1]&&split[1]<split[2]&&split[2]<split[3]);
 await setCard(p,'amethyst-f','stepup');assert.equal(await shown(),'3');
 await p.locator('button[value=both]').click();
 const step=await stage.locator('[data-exercise-pose]').evaluateAll(els=>els.map(el=>el.getBoundingClientRect().x));assert(step[3]<step[0]);
 await ctx.close();outcomes.push({viewport:a,order,bytesAndDecode:true,comparison:[1,0,2],keyboardTapAndRotation:true,otherExerciseControlsUnchanged:true,oldNotePreserved:true,newReviewReady:true});
 }console.log(JSON.stringify({version:'1.92.291',outcomes}));
}finally{await b.close();srv.close();}})().catch(e=>{console.error(e);srv.close();process.exitCode=1});
