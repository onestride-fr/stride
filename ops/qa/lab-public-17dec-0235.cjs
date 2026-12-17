const {chromium}=require('playwright-core');
const assert=require('node:assert/strict');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.LAB_CHROME});
 const cx=await b.newContext({viewport:{width:390,height:844},serviceWorkers:'block',extraHTTPHeaders:{'Cache-Control':'no-cache'}});
 const page=await cx.newPage();
 const target='https://onestride-fr.github.io/stride/animation-lab/?atelier=projet-coach&qa='+process.env.GITHUB_RUN_ID;
 await page.goto(target);
 const panel=page.locator('#labProjectCoach');
 const rows=panel.locator('details');
 await rows.last().waitFor({state:'visible'});
 assert.equal(await rows.count(),37);
 assert.equal(await page.locator('#labVersion').innerText(),'Lab V1.92.327');
 const row=rows.filter({has:page.getByText('16. Bisets, supersets et techniques avancées',{exact:true})});
 await row.locator('summary').click();
 assert(await row.getByText(/121894ca/).isVisible());
 assert(await row.getByText(/27 parcours/).isVisible());
 assert.equal(await panel.locator('.project-coach-tick[data-morning]').count(),0);
 assert.equal(await panel.locator('.project-coach-tick[title^="16/12"]').count(),38);
 for(const [title,mark] of [['13. Stratégie de programmation',/49949770160/],['14. Niveaux sportifs',/49949411848/],['15. Bibliothèque et variété',/49951541722/],['17. Progression et périodisation',/49945285261/],['20. Entraînement à domicile',/49951044946/]]){
  const c=rows.filter({has:page.getByText(title,{exact:true})});
  if(!await c.evaluate(e=>e.open))await c.locator('summary').click();
  assert(await c.getByText(mark).first().isVisible(),title);
 }
 assert(await panel.getByText('69 %',{exact:true}).first().isVisible());
 const cycle=rows.filter({has:page.getByText('17. Progression et périodisation',{exact:true})});
 if(!await cycle.evaluate(e=>e.open))await cycle.locator('summary').click();
 assert(await cycle.getByText(/49941395089/).isVisible());
 await page.goto(target.replace('atelier=projet-coach','atelier=qualite-fiabilite'));
 const q=page.locator('#labQualityReliability');
 const protect=q.locator('details').filter({has:page.getByText('2. Protection contre les pertes de données',{exact:true})});
 await protect.waitFor({state:'visible'});
 if(!await protect.evaluate(e=>e.open))await protect.locator('summary').click();
 assert(await protect.getByText(/ancien onglet peut encore écrire/i).isVisible());
 console.log('PUBLIC Chrome: Lab 1.92.327, 37 lignes, CH16 121894ca visible, 38 repères 16/12, aucun repère matin 17/12');
 await b.close();
})().catch(e=>{console.error(e);process.exit(1)});
