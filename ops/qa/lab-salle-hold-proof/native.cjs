const { chromium }=require('playwright');
const assert=require('node:assert/strict');
const comparison=[]; const stock=process.env.QA_STOCK==='1';
const exit=e=>{console.error(e);process.exit(1);};
(async()=>{let b=await chromium.launch({executablePath:process.env.QA_CHROME,args:['--no-sandbox']});
for(const [width,height] of [[320,568],[667,375]]) {
const p=await b.newPage({viewport:{width,height},hasTouch:true,serviceWorkers:'block'});const errors=[],requests=[];
await p.route('**/*',route=>new URL(route.request().url()).origin==='http://127.0.0.1:8765'?route.continue():route.abort());
 p.on('request', req=>requests.push(new URL(req.url()).pathname));
p.on('pageerror', e=>errors.push(e.message));
await p.goto('http://127.0.0.1:8765/animation-lab/'); 
for(const [tab,panel,card,count,filename,spots] of [
 ['projet-coach','labProjectCoach','details.project-coach-card:not(.project-coach-related)',37,'project-coach/progress.json',[['Niveaux sportifs','Difficulté du mouvement chez le Régulier novice'],['Niveaux sportifs','Leg Curl debout par côté : candidat e3a42e84'],['Bibliothèque et variété','Correctif de couverture encore en QA, ni validé ni admis'],['Récupération et adaptation','PWA Chromium hors ligne confirmée (50132143018)']]],
 ['qualite-fiabilite','labQualityReliability','details.quality-reliability-card',15,'quality-reliability/progress.json',[['Journal d’entraînement','HOLD multi-onglet confirmé : l’isolation des seules activités']]],
 ['personnalisation-partage','labPersonalisationPartage','details.quality-reliability-card',19,'personalisation-partage/progress-v2.json',[]]]){
 await p.locator('#labMenuButton').click();await p.locator('#lab-tab-'+tab).click();
 const panelLoc=p.locator('#'+panel),cards=panelLoc.locator(card);
 await cards.last().waitFor({state:'visible',timeout:5000});assert.equal(await cards.count(),count);
 for(const [index,marker] of spots){
  const el=cards.filter({has:p.locator('summary').filter({hasText:index})});assert.equal(await el.count(),1,[tab,index]);await el.locator('summary').first().click();
  assert.equal(await el.getAttribute('open'),'');
  const body=await el.innerText();
  assert.equal(body.includes(marker),!stock,[tab,index,marker,body.slice(0,300)].join(' / '));
  await el.locator('summary').first().click();
 }
 assert.ok(requests.includes('/animation-lab/'+filename));
 const sz=await p.evaluate(()=>[document.documentElement.clientWidth,document.documentElement.scrollWidth]);comparison.push([width,height,tab,sz[1]-sz[0]]);
 console.log('PASS',width,height,tab,count);
}
console.log('PAGE ERRORS',JSON.stringify(errors));assert.deepEqual(errors,[]);await p.close();
}await b.close();require('node:fs').writeFileSync(stock?'/tmp/lab-stock.json':'/tmp/lab-candidate.json',JSON.stringify(comparison));})().catch(exit);