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
    assert(await root.getByText('69 %',{exact:true}).first().isVisible());
    assert.equal(await root.locator('.project-coach-tick').count(),114);
    assert.equal(await root.locator('.project-coach-tick[data-morning]').count(),0);
    assert.equal(await root.getByText(/depuis ce matin/i).count(),0);
    assert(await first.getByText('Historique de la jauge',{exact:true}).isVisible());
    const titles=await root.locator('.project-coach-tick').evaluateAll(xs=>xs.map(x=>x.title));
    assert.equal(titles.filter(t=>/16[ /]déc\.?|16\/12/.test(t)).length,38,titles.slice(0,3));
    assert(titles.every(t=>!/^Ce matin|^17[ /]déc/i.test(t)));
    for(const [title,expected] of [
      ['13. Stratégie de programmation',['de27d562','49949770160','877368eb','ca960ff0']],
      ['14. Niveaux sportifs',['07f20b44','49949411848','49938802313','49939731222','49940250665']],
      ['15. Bibliothèque et variété',['01c1ca6d','49948864680','49951000038','f31ac40d']],
      ['16. Bisets, supersets et techniques avancées',['121894ca','Codex 1 Cloud','27 parcours','Non activé.']],
      ['17. Progression et périodisation',['97228692','49945285261','49940918269','49941395089']],
      ['20. Entraînement à domicile',['11cd986d','49950298196','49951044946']]
    ]){
      const card=rows.filter({has:page.getByText(title,{exact:true})});
      assert.equal(await card.count(),1,title);
      if(!await card.evaluate(e=>e.open))await card.locator('summary').click();
      for(const e of expected){
        const match=card.getByText(e==='Non activé.'?e:new RegExp(e),{exact:e==='Non activé.'});
        assert(await match.first().isVisible(),title+' '+e);
      }
    }
    await root.getByRole('button',{name:'Priorité Salle'}).click();assert.equal(await root.locator('details:visible').count(),11);
    await root.getByRole('button',{name:'Tous les chapitres'}).click();assert.equal(await root.locator('details:visible').count(),37);
    assert(await root.getByRole('heading',{name:'Nouveaux développements du Coach 2.0'}).isVisible());
    assert(await root.getByRole('heading',{name:'Fonctions sportives prioritaires'}).isVisible());
   }
   if(count===19){
    for(const [idx,marker] of [[5,'49945413030'],[6,'49945886804'],[9,'aucune charge'],[15,'49945296010']]){
     const card=rows.filter({has:page.getByText(new RegExp('^'+idx+'\\. '))});
     assert.equal(await card.count(),1,'Chapitre '+idx);
     if(!await card.evaluate(e=>e.open))await card.locator('summary').click();
     assert(await card.getByText(new RegExp(marker,'i')).first().isVisible(),marker);
    }
    assert(await rows.filter({has:page.getByText('6. Programme personnalisé',{exact:true})}).getByText(/n.existe pas encore/i).isVisible());
   }
   if(count===15){
    const protect=rows.filter({has:page.getByText('2. Protection contre les pertes de données',{exact:true})});
    if(!await protect.evaluate(e=>e.open))await protect.locator('summary').click();
    assert(await protect.getByText(/ancien onglet peut encore écrire/i).isVisible());
    assert(await protect.getByText(/aucune preuve d.incident utilisateur/i).isVisible());
   }
   cards+=count;
  }
  await page.goto(origin+'/animation-lab/?atelier=images');
  const iroot=page.getByRole('tabpanel',{name:'Images d’exercices'});
  assert(await iroot.isVisible());
  await iroot.getByRole('button',{name:'Choisir',exact:true}).click();
  await iroot.locator('[data-pick=avatar]').selectOption('gold-f');
  await iroot.locator('[data-pick=move]').selectOption('reverse-lunge');
  await iroot.getByRole('button',{name:'Voir l’exercice',exact:true}).click();
  const d=iroot.locator('[data-part=detail]');
  assert(/Fente arrière/.test(await d.locator('h3').innerText()));
  assert.equal(await d.locator('small[data-action]').innerText(),'À vérifier');
  assert(!await page.evaluate(()=>localStorage.getItem('stride-lab-image-reviews-v1')));
  assert.equal(await page.locator('#labVersion').innerText(),'Lab V1.92.327');
  console.log('PASS',viewport.width,viewport.height,'Coach/Qualité/Personnalisation/Images, sans avis réel');
  await ctx.close();
 }
 assert.equal(cards,142); console.log('Six ouvertures des ateliers Lab, 142 cartes, détails, filtres et indicateurs, portrait/paysage.');
 await n.close();
})().catch(e=>{console.error(e);process.exit(1)});
