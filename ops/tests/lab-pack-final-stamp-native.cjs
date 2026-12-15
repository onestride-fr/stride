#!/usr/bin/env node
'use strict';
const assert=require('node:assert/strict'),http=require('node:http'),path=require('node:path'),fs=require('node:fs'),vm=require('node:vm'),crypto=require('node:crypto');
const {chromium}=require('playwright');
// Overlay contains the candidate paths starting animation-lab/. Supply a full or
// equivalent pinned base tree as the fallback; all routes are loopback-only.
const overlay=path.resolve(process.argv[2]||'.'),existing=path.resolve(process.argv[3]||'stride');
function resolve(url){
 if(url.endsWith('/'))url+='index.html';
 const a=path.join(overlay,url),b=path.join(existing,url);
 const f=fs.existsSync(a)?a:b;
 return (f.startsWith(existing+'/')||f.startsWith(overlay+'/'))&&fs.existsSync(f)?f:null;
}
const mime={'.html':'text/html','.js':'application/javascript','.css':'text/css','.json':'application/json','.webp':'image/webp','.svg':'image/svg+xml','.webmanifest':'application/manifest+json'};
const srv=http.createServer((q,s)=>{const pp=new URL(q.url,'http://127.0.0.1').pathname,f=resolve(pp);if(!f){s.writeHead(404).end();return} s.setHeader('content-type',mime[path.extname(f)]||'application/octet-stream');fs.createReadStream(f).pipe(s)});
const get=url=>fs.readFileSync(resolve(url),'utf8');
(async()=>{
 const root='/animation-lab/',apPath=root+'exercise-images/pack-approval.js',reviewPath=root+'exercise-images/review.js';
 const ap=get(apPath),review=get(reviewPath),html=get(root+'index.html');
 const mod=await import('data:text/javascript;base64,'+Buffer.from(ap).toString('base64'));
 const fixtureModule=records=>ap.replace(/documentedFinalApprovals=Object\.freeze\([\s\S]*?\);/,'documentedFinalApprovals=Object.freeze('+JSON.stringify(records)+');');
 const fixtureEmpty=fixtureModule({});
 assert(fixtureEmpty.includes('documentedFinalApprovals=Object.freeze({});'));
 const catalogue=JSON.parse(html.match(/id="catalog">([\s\S]*?)<\/script>/)[1]);
 const start=review.indexOf('const variants=')+'const variants='.length,end=review.indexOf('\n};\nconst KEY=',start)+2;
 assert(start>0&&end>start);
 const variants=vm.runInNewContext('('+review.slice(start,end)+')',Object.create(null),{timeout:1000,contextCodeGeneration:{strings:false,wasm:false}});
 const avatar='amethyst-f';
 const key=avatar+':stepup',line=review.split('\n').find(l=>l.startsWith(" '"+key+"':"));
 const original=variants[key].rev;
 const manifest=mod.getPackManifest(avatar,catalogue,variants);assert.equal(manifest.total,112);
 const crc=x=>crypto.createHash('sha256').update(x).digest('hex');
 const freeze={[avatar]:{manifestSha256:crc(manifest.text),assetsSha256:'0'.repeat(64)}};
 const fixtureApproval=fixtureModule(freeze);assert.notEqual(fixtureApproval,fixtureEmpty);
 const revised=review.replace(line,line.replace('"rev":'+original,'"rev":'+(original+1)));
 const changed=review.replace(line,line.replace(variants[key].oppositeFile,'synthetic-other-angle.webp'));
 assert.notEqual(revised,review);assert.notEqual(changed,review);
 const reviews=Object.fromEntries(catalogue.map(x=>[avatar+':'+x.id+':r'+variants[avatar+':'+x.id].rev,{status:'ok',note:'Fictif',at:'2026-12-15T11:00:00Z'}]));
 reviews[avatar+':stepup:r1']={status:'fix',note:'Historique fictif',at:'2026-12-14T11:00:00Z'};
 const liveKey=key+':r'+original,revKey=key+':r'+(original+1);
 const incomplete={...reviews};delete incomplete[liveKey];
 const revReviews={...reviews,[revKey]:{status:'ok',note:'Fictif',at:'2026-12-15T11:00:00Z'}};
 const newId='synthetic-113th-exercise',newPackKey=avatar+':'+newId;
 const longer=[...catalogue,{...catalogue[0],id:newId}];
 const expandedHtml=html.replace(/(id="catalog">)[\s\S]*?(<\/script>)/,(_,start,end)=>start+JSON.stringify(longer)+end);
 const extra={...variants[key],rev:1};
 const expandedReview=review.replace(line,line+"\n '"+newPackKey+"':"+JSON.stringify(extra)+",");
 assert.notEqual(expandedHtml,html);assert.notEqual(expandedReview,review);
 const manifest113=mod.getPackManifest(avatar,longer,{...variants,[newPackKey]:extra});assert.equal(manifest113.total,113);
 const fixtureApproval113=fixtureModule({[avatar]:{manifestSha256:crc(manifest113.text),assetsSha256:'0'.repeat(64)}});
 const reviews113={...reviews,[newPackKey+':r1']:{status:'ok',note:'Fictif',at:'2026-12-15T11:00:00Z'}};
 const contexts=[
  {kind:'111-of-112 with valid final seal',notes:incomplete,sealed:true,expect:null},
  {kind:'112/112 but no final seal',notes:reviews,sealed:false,expect:'waiting'},
  {kind:'112/112 and exact final seal',notes:reviews,sealed:true,expect:'approved'},
  {kind:'new revision still 112/112, old final seal',notes:revReviews,sealed:true,src:revised,expect:'waiting'},
  {kind:'new artwork path, unchanged review count',notes:reviews,sealed:true,src:changed,expect:'waiting'},
  {kind:'113/113, old 112-key seal',notes:reviews113,sealed:true,html:expandedHtml,src:expandedReview,total:113,expect:'waiting'},
  {kind:'113/113, exact 113-key seal',notes:reviews113,sealed:true,html:expandedHtml,src:expandedReview,total:113,approval:fixtureApproval113,expect:'approved'}
 ];
 await new Promise(r=>srv.listen(0,'127.0.0.1',r));
 const b=await chromium.launch({executablePath:process.env.STRIDE_CHROMIUM||path.resolve('local-browser/chrome-headless-shell-linux64/chrome-headless-shell'),headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
 const origin='http://127.0.0.1:'+srv.address().port;
 try{
  for(const viewport of [{width:375,height:667},{width:1024,height:768}])for(const x of contexts){
   const ctx=await b.newContext({viewport,serviceWorkers:'block'});const photoReq=[];let approvalLoads=0;
   await ctx.route('**/*',r=>{
    const u=new URL(r.request().url());if(u.origin!==origin)return r.abort();
    if(u.pathname===root&&x.html)return r.fulfill({contentType:'text/html',body:x.html});
    if(u.pathname===apPath){approvalLoads++;return r.fulfill({contentType:'application/javascript',body:x.sealed?(x.approval||fixtureApproval):fixtureEmpty});}
    if(u.pathname===reviewPath&&x.src)return r.fulfill({contentType:'application/javascript',body:x.src});
    if(/\/exercise-images\/[^/]+\.webp$/.test(u.pathname))photoReq.push(u.pathname);
    return r.continue();
   });
   await ctx.addInitScript(notes=>{if(sessionStorage.getItem('fixture-initialized'))return;
    sessionStorage.setItem('fixture-initialized','yes');
    localStorage.setItem('stride-lab-image-reviews-v1',JSON.stringify(notes));
   },x.notes);
   const p=await ctx.newPage();
   await p.goto(origin+root+'?atelier=accueil',{waitUntil:'domcontentloaded'});
   const pack=p.locator('.lab-dash-row[data-avatar='+avatar+']');
   await pack.waitFor({state:'visible'});
   const actual=await pack.locator('[data-final-pack]').count()?await pack.locator('[data-final-pack]').getAttribute('data-final-pack'):null;
   assert.equal(actual,x.expect,x.kind);
   if(x.total===113)assert.match(await pack.textContent(),/113 \/ 113 produites/);
   if(x.expect==='approved'){
    const badge=pack.locator('.lab-pack-stamp');
    assert.equal(await badge.textContent(),'✓ Validé');
    assert.match(await badge.getAttribute('aria-label'),/distinct|Ne signifie pas publié sur l’Officielle/);
    await p.reload({waitUntil:'domcontentloaded'});
    await pack.locator('.lab-pack-stamp').waitFor({state:'visible'});
    const loaded=approvalLoads;
    await ctx.setOffline(true);
    await p.evaluate(()=>document.getElementById('labHomeControl').click());
    await pack.locator('.lab-pack-stamp').waitFor({state:'visible'});
    assert.equal(approvalLoads,loaded,'already loaded dashboard rerequested approval script offline');
    await ctx.setOffline(false);
   }
   assert.deepEqual(await p.evaluate(()=>JSON.parse(localStorage.getItem('stride-lab-image-reviews-v1'))),x.notes,'fixture reviews changed');
   assert.deepEqual(photoReq,[],'dashboard downloaded artwork to show badge');
   await ctx.close();
  }
  console.log('Native Lab dashboard: 14 paths (2 viewports × 7), exact 112 and 113 seals, approved reload and already-loaded offline reopening, no exercise-image requests or review writes.');
 }finally{await b.close();srv.close();}
})().catch(err=>{console.error(err);srv.close();process.exitCode=1;});
