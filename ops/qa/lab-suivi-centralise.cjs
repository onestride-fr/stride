const { chromium } = require('playwright-core');
const assert=require('node:assert/strict');
(async()=>{
 const n=await chromium.launch({executablePath:process.env.LAB_CHROME});
 const origin='http://127.0.0.1:8765';
 let cards=0;
 for(const viewport of [{width:390,height:844},{width:844,height:390}]){
  const ctx=await n.newContext({viewport,serviceWorkers:'block'});await ctx.route('**/*',r=>r.request().url().startsWith(origin)?r.continue():r.abort());
  const page=await ctx.newPage();
  for(const [key,panel,count] of [['projet-coach','labProjectCoach',37],['personnalisation-partage','labPersonalisationPartage',19],['qualite-fiabilite','labQualityReliability',15]]){
   await page.goto(origin+'/animation-lab/?atelier='+key);
   const root=page.locator('#'+panel),rows=root.locator('details');
   await rows.last().waitFor({state:'visible'});
   assert.equal(await rows.count(),count);
   const first=rows.first();await first.locator('summary').click();
   for(const name of ['Responsable','En cours','Réalisé','Reste à développer','Blocages','Validation et tests','Démo','Officielle']){
    const label=first.getByText(name,{exact:true});assert.equal(await label.count(),1,name);assert(await label.isVisible(),name);
   }
   assert(await root.evaluate(e=>e.scrollWidth<=e.clientWidth+1),key+' overflow');
   if(count===37){
    assert(await root.getByText('68 %',{exact:true}).first().isVisible());
    assert.equal(await root.locator('.project-coach-tick').count(),114);
    assert.equal(await root.locator('.project-coach-tick[data-morning]').count(),38);
    assert.equal(await root.getByText('Stable depuis ce matin',{exact:true}).count(),38);
    assert(await first.getByText('Historique de la jauge',{exact:true}).isVisible());
    assert.equal(await root.locator('.project-coach-tick[data-morning]').first().evaluate(e=>e.style.getPropertyValue('--pos')),'68%');
    await root.getByRole('button',{name:'Priorité Salle'}).click();assert.equal(await root.locator('details:visible').count(),11);
    await root.getByRole('button',{name:'Tous les chapitres'}).click();assert.equal(await root.locator('details:visible').count(),37);
    assert(await root.getByRole('heading',{name:'Nouveaux développements du Coach 2.0'}).isVisible());
    assert(await root.getByRole('heading',{name:'Fonctions sportives prioritaires'}).isVisible());
   }
   cards+=count;
  }
  await ctx.close();
 }
 assert.equal(cards,142); console.log('Six ouvertures des ateliers Lab, 142 cartes, détails, filtres et indicateurs, portrait/paysage.');
 await n.close();
})().catch(e=>{console.error(e);process.exit(1)});
