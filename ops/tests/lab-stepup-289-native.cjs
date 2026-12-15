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
 'amethyst-f-stepup-r1.webp':['76bf561d45634a62a6587254135ac7eefa2808f4',1536,768],
 'amethyst-f-stepup-opposite-r2.webp':['7a7ead164a45fe440ebffeb9a2e6c9fd8d791c04',768,768],
 'amethyst-f-stepup-floor-r4.webp':['e4a36935a2ea63f950bb815623bbf64b72d92f89',768,768]
};
async function setCard(p,a,m){
 if(await p.locator('[data-pick=avatar]').inputValue()!==a)await p.locator('[data-pick=avatar]').selectOption(a,{force:true});
 if(await p.locator('[data-pick=move]').inputValue()!==m)await p.locator('[data-pick=move]').selectOption(m,{force:true});
}
(async()=>{ await new Promise(r=>srv.listen(0,'127.0.0.1',r));const b=await chromium.launch({executablePath:process.env.STRIDE_CHROMIUM||path.resolve('local-browser/chrome-headless-shell-linux64/chrome-headless-shell'),headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});try{
 const orig='http://127.0.0.1:'+srv.address().port, outcomes=[];
 for(const a of [{width:375,height:667,isMobile:true},{width:667,height:375,isMobile:true},{width:1024,height:768,isMobile:false}]){
 const ctx=await b.newContext({viewport:{width:a.width,height:a.height},isMobile:a.isMobile,hasTouch:a.isMobile,serviceWorkers:'block'});await ctx.route('**/*',r=>r.request().url().startsWith(orig+'/')?r.continue():r.abort());
 await ctx.addInitScript(()=>{if(!sessionStorage.getItem('vespera-init')){sessionStorage.setItem('vespera-init','1');localStorage.setItem('stride-lab-image-reviews-v1',JSON.stringify({'amethyst-f:stepup:r3':{status:'fix',at:'2026-12-15T10:00:00Z',note:'Donnée fictive'},'sapphire-f:split-squat:r2':{status:'fix',at:'2026-12-15T10:00:00Z',note:'Témoin indépendant'}}));localStorage.setItem('stride-lab-image-reviews-v1:position',JSON.stringify({avatar:'amethyst-f',id:'stepup',filter:'',search:''}));}});
 const p=await ctx.newPage();const collected=new Set();p.on('request',req=>collected.add(new URL(req.url()).pathname+new URL(req.url()).search));
 await p.goto(orig+'/animation-lab/?atelier=images',{waitUntil:'domcontentloaded'});await p.waitForSelector('[data-pick=move]',{state:'attached'});
 const quick=p.locator('[data-avatar=amethyst-f] [data-dash-status=ready]');if(await quick.isVisible())await quick.click();
 await setCard(p,'amethyst-f','stepup');
 assert.equal(await p.locator('#labVersion').textContent(),'Lab V1.92.289');
 const stage=p.locator('.img-review-frame'), shown=()=>stage.locator('[data-exercise-pose][display=inline]').getAttribute('data-exercise-pose');
 assert.equal(await stage.locator('[data-exercise-pose]').count(),4);assert.equal(await shown(),'3');
 assert.equal(await stage.locator('[data-panel-part=centre]').getAttribute('href'),'./exercise-images/amethyst-f-stepup-floor-r4.webp');
 for(const [name,[sha,w,h]] of Object.entries(assets)){
  const url=orig+'/animation-lab/exercise-images/'+name;const res=await ctx.request.get(url);assert(res.ok());assert.equal(blob(await res.body()),sha);
  assert.deepEqual(await p.evaluate(url=>new Promise((resolve,reject)=>{const i=new Image();i.onload=()=>resolve([i.naturalWidth,i.naturalHeight]);i.onerror=reject;i.src=url;}),url),[w,h]);
 }
 assert(collected.has('/animation-lab/exercise-images/review.js?v=1.92.289'));assert(collected.has('/animation-lab/exercise-images/pose-frame.js?v=1.92.289'));
 const cycleLabel='Lire la montée et la descente des deux côtés, depuis le sol';
 const order=await p.evaluate(cycleLabel=>new Promise((resolve,reject)=>{const a=document.querySelector('.img-review-frame'),out=[];const id=setTimeout(()=>reject(new Error(out)),10000);const ob=new MutationObserver(()=>{out.push(a.dataset.pose);if(out.length===9){clearTimeout(id);ob.disconnect();resolve(out)}});ob.observe(a,{attributes:true,attributeFilter:['data-pose']});document.querySelector('[aria-label="'+cycleLabel+'"]').click();}),cycleLabel);
 assert.deepEqual(order,['fourth','left','right','left','fourth','third','right','third','fourth']);
 await p.locator('button[value=both]').click();assert.equal(await stage.locator('[data-exercise-pose][display=inline]').count(),4);
 const svgRects=await stage.locator('[data-exercise-pose]').evaluateAll(els=>els.map(el=>el.getBoundingClientRect().x));
 assert(svgRects[3]<svgRects[0]&&svgRects[0]<svgRects[1]&&svgRects[1]<svgRects[2]);
 const viewport=await p.evaluate(()=>document.documentElement.clientWidth);const bb=await stage.locator('svg').boundingBox();assert(bb&&bb.x>=-2&&bb.x+bb.width<=viewport+2,JSON.stringify({bb,viewport}));
 await p.locator('button[value=fourth]').click();await stage.focus();await stage.press('Enter');assert.equal(await shown(),'0');await stage.press('Space');assert.equal(await shown(),'1');
 if(a.isMobile){await stage.tap();assert.equal(await shown(),'0');await stage.tap();assert.equal(await shown(),'3');}
 else {await stage.click();assert.equal(await shown(),'0');await stage.click();assert.equal(await shown(),'3');}
 await p.setViewportSize({width:a.height,height:a.width});assert.equal(await shown(),'3');assert.equal(await stage.locator('svg').getAttribute('viewBox'),'0 0 768 768');
 const state=await p.evaluate(()=>JSON.parse(localStorage.getItem('stride-lab-image-reviews-v1')));assert.equal(state['amethyst-f:stepup:r3'].note,'Donnée fictive');assert(!state['amethyst-f:stepup:r4']);
 await setCard(p,'sapphire-f','split-squat');assert.equal(await stage.locator('[data-panel-part=centre]').getAttribute('href'),'./exercise-images/sapphire-f-split-squat-centre-r3.webp');
 const oldLabel='Lire la boucle des deux côtés avec retour au centre';await p.getByRole('button',{name:oldLabel}).click();assert.equal(await shown(),'3');
 await setCard(p,'emerald-f','bike');assert.equal(await stage.locator('[data-exercise-pose]').count(),1);assert.equal(await p.getByRole('button',{name:oldLabel}).count(),0);
 await ctx.close();outcomes.push({viewport:a,order,bytesAndDecode:true,comparisonFloorFirst:true,keyboardTapAndRotation:true,azuraAndSylvaControlsUnchanged:true,oldNotePreserved:true,actualApproval:false});
 }console.log(JSON.stringify({version:'1.92.289',outcomes}));
}finally{await b.close();srv.close();}})().catch(e=>{console.error(e);srv.close();process.exitCode=1});
