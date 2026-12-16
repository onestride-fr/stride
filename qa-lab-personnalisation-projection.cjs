'use strict';
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),A=require('node:assert/strict'),{chromium}=require('playwright');
const root=path.resolve(process.argv[2]), snap=JSON.parse(fs.readFileSync(path.join(root,'animation-lab/personalisation-partage/progress-v2.json'),'utf8'));
A.equal(snap.rows.length,19);A.deepEqual(snap.rows.map(r=>r.id),Array.from({length:19},(_,i)=>i+1));
for(const r of snap.rows){
 A.equal(r.percent,null);A.deepEqual(Object.keys(r),['id','title','percent','built','live','tests','next','blocker']);
 for(const v of [r.title,r.built,r.live,r.tests,r.next,r.blocker]){A(typeof v==='string'&&v.trim());A(!/@|https?:|[a-f0-9]{24,}/i.test(v));}
}
A.match(snap.rows[4].live,/Pas de séance personnalisée disponible dans la Démo/);
A.match(snap.rows[12].live,/Non publié pour les créations/);
A.match(snap.rows[15].live,/atelier de suivi/);
const mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.webp':'image/webp','.png':'image/png','.svg':'image/svg+xml'};
const server=http.createServer((req,res)=>{
 let p=new URL(req.url,'http://127.0.0.1').pathname;if(p.endsWith('/'))p+='index.html';
 const f=path.resolve(root,'.'+p);
 if(!f.startsWith(root+path.sep)){res.writeHead(404).end();return;}
 try{res.setHeader('content-type',mime[path.extname(f)]||'application/octet-stream');res.end(fs.readFileSync(f));}catch{res.writeHead(404).end();}
});
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+server.address().port, pathJson='/animation-lab/personalisation-partage/progress-v2.json';let browser;
 try{
 browser=await chromium.launch({executablePath:process.env.CHROME_BIN,args:['--no-sandbox']});
 for(const [width,height] of [[390,844],[844,390]]){
  const ctx=await browser.newContext({viewport:{width,height},isMobile:true,hasTouch:true,locale:'fr-FR',serviceWorkers:'block'});
  let fail=width>height, requests=0;
  await ctx.route('**/*',r=>{
   const url=new URL(r.request().url());
   if(url.origin!==base)return r.abort();
   if(url.pathname===pathJson){requests++;if(fail)return r.fulfill({status:503,body:'Temporarily unavailable'});}
   return r.continue();
  });
  const p=await ctx.newPage();p.setDefaultTimeout(9000);
  await p.goto(base+'/animation-lab/',{waitUntil:'domcontentloaded'});
  const atelier=p.locator('details[data-workshop="personnalisation-partage"]');
  await atelier.locator('summary').click();
  await atelier.getByRole('button',{name:'Ouvrir l’atelier : Personnalisation et partage',exact:true}).click();
  const panel=p.locator('#labPersonalisationPartage');
  if(fail){
    await panel.getByText(/Le suivi n’a pas pu se charger/).waitFor();
    A.equal(await panel.getByRole('progressbar').count(),0);
    fail=false;await panel.getByRole('button',{name:'Réessayer',exact:true}).click();
  }
  await panel.getByText('19 sur 19 chapitres',{exact:true}).waitFor();
  A.match(await panel.locator('.quality-reliability-overall').innerText(),/À estimer/);
  A.equal(await panel.locator('progress:visible').count(),0);
  A.equal(await panel.locator('details.quality-reliability-card:visible').count(),19);
  await panel.getByRole('button',{name:'Premier lot',exact:true}).click();
  A.deepEqual(await panel.locator('details.quality-reliability-card:visible summary strong').allTextContents(),[5,4,3,12,14,15].map(n=>n+'. '+snap.rows[n-1].title));
  await panel.getByText('5. Séance personnalisée',{exact:true}).click();
  const five=panel.locator('details[open]').filter({hasText:'5. Séance personnalisée'});
  A.match(await five.innerText(),/Pas de séance personnalisée disponible dans la Démo/);
  A.match(await five.innerText(),/Quatre parcours Chromium/);
  await panel.getByRole('button',{name:'Tous les chapitres',exact:true}).click();
  await panel.getByText('13. Journal, statistiques et Coach',{exact:true}).click();
  const thirteen=panel.locator('details[open]').filter({hasText:'13. Journal, statistiques et Coach'});
  A.match(await thirteen.innerText(),/Non publié pour les créations/);
  A.match(await thirteen.innerText(),/aucune avance du programme Coach/);
  for(const row of snap.rows){
    const n=panel.locator('details.quality-reliability-card').filter({has:p.getByText(row.id+'. '+row.title,{exact:true})});
    A.equal(await n.count(),1);A.equal(await n.locator('.quality-reliability-pct').textContent(),'À estimer');
    A.deepEqual(await n.locator('dd').allTextContents(),[row.built,row.live,row.tests,row.next,row.blocker]);
  }
  A.equal(requests,width>height?2:1);console.log({width,height,rows:19,unestimated:19,priority:[5,4,3,12,14,15],chapter5:true,chapter13:true,retry:width>height});
  await ctx.close();
 }
 }finally{await browser?.close();server.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
