const {test,expect}=require('@playwright/test');
const url='/ops/qa/ux-parcours-programme-maquette-r265/index.html';
test('Accueil, feuille de route, Parcours et progression réelle du scénario',async({page})=>{
 await page.setViewportSize({width:320,height:568});await page.goto(url);const btn=name=>page.getByRole('button',{name,exact:true});
 await btn('Mon programme').click();await expect(page.getByRole('heading',{name:'Mon programme',exact:true})).toBeFocused();await expect(page.locator('main')).toContainText('3 séances par semaine');await expect(page.getByText('Phases de cet exemple')).toBeVisible();
 await page.locator('#scenario').selectOption('unknown');await expect(page.getByText('Phases de cet exemple')).toHaveCount(0);await btn('Aller au Parcours').click();await expect(btn('Voir et organiser les exercices')).toBeVisible();await expect(page.locator('main')).not.toContainText('Semaine 1');
 await page.locator('#scenario').selectOption('external');await expect(page.getByText('ACTIVITÉ EXTERNE · HORS ONESTRIDE')).toBeVisible();await expect(page.getByText('4 séances sur 12 validées')).toBeVisible();
 await page.locator('#scenario').selectOption('anonymous');await expect(page.getByRole('progressbar')).toHaveCount(0);await expect(btn('Définir mes objectifs')).toBeVisible();await expect.poll(()=>page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
});
for(const theme of ['green','purple'])test('Actif et fiche commune '+theme,async({page})=>{
 await page.setViewportSize({width:375,height:667});await page.goto(url);await page.locator('#theme').selectOption(theme);await page.locator('#scenario').selectOption('active');await page.getByRole('button',{name:'Parcours',exact:true}).click();
 const d=page.getByRole('dialog'),hip=page.locator('main [data-detail=hip]'),resume=page.getByRole('button',{name:'Reprendre la séance',exact:true}),back=d.getByRole('button',{name:'Fermer la fiche'});
 await expect(page.getByText('1 exercice terminé sur 3')).toBeVisible();await hip.click();await expect(d.locator('svg')).toHaveCount(2);await expect(d.locator('[data-zone=glutes][data-kind=primary]')).toHaveCount(1);
 const img=d.locator('.media');await expect.poll(()=>img.evaluate(async el=>{const i=new Image();i.src=getComputedStyle(el).backgroundImage.slice(5,-2);try{await i.decode();return i.naturalWidth>0}catch{return false}})).toBe(true);
 await expect.poll(()=>img.evaluate(el=>getComputedStyle(el).backgroundPositionX)).toBe('100%');await d.getByRole('button',{name:'Mettre en pause'}).click();const saved=await img.evaluate(el=>getComputedStyle(el).backgroundPositionX);await page.waitForTimeout(1150);await expect.poll(()=>img.evaluate(el=>getComputedStyle(el).backgroundPositionX)).toBe(saved);
 await back.click();await expect(hip).toBeFocused();await resume.click();await d.locator('[data-detail=hip]').click();await back.click();await expect(d.getByRole('heading',{name:'Reprendre la séance'})).toBeVisible();await back.click();await expect(resume).toBeFocused();await expect.poll(()=>page.evaluate(()=>[localStorage.length,sessionStorage.length])).toEqual([0,0]);
});