'use strict';
// Text specimens for review only. No product script, origin, persistence or worker.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const read=file=>fs.readFileSync(path.join(__dirname,'..',file),'utf8');
function traces(file,expected){
 const s=read(file);
 assert.equal(crypto.createHash('sha256').update(s).digest('hex'),expected);
 return s.trim().split('\n').map(JSON.parse);
}
const [fallback,empty]=traces('handoff/fallback.jsonl','433bc6a458cea0abb98686f03ef3216f02751f7aafad1726c1a6a40c81a3fd9c').slice(-2);
const [before,during,after]=traces('handoff/orders.jsonl','6d3f97d533ebaa2b8390af58aacec9807008edc06ff5d93dc96e5c292f994639').slice(-3);
assert.equal(before.visible,false);assert.equal(before.firstRefusal,'BASE');
assert.equal(during.status,after.status);assert.equal(after.collision,'CONTENT_CONFLICT');
assert.equal(fallback.offline,true);assert(fallback.oldWriterStillLive);
assert.deepEqual(fallback.history,[1,2]);assert.deepEqual(fallback.modes,['readonly']);
assert.equal(empty.entries,0);assert.equal(empty.aborted,'ConstraintError');
assert(read('atomic/app.js').includes(after.status));
const specimens=[
 ['ancien','Ancien onglet','Cet onglet peut encore enregistrer des changements. Les autres copies ne sont pas vérifiées ici.','information externe seulement'],
 ['hors-ligne-vide','Lecture seule hors ligne','Aucune copie confirmée dans cet espace. La source historique est affichée séparément.','capture refusée'],
 ['hors-ligne-deux','Lecture seule hors ligne','La source historique affiche une séance. La copie isolée en affiche deux. Aucune fusion effectuée.','deux vues lisibles'],
 ['compatible','Lecture seule','Les deux versions diffèrent. Cet écran affiche la copie isolée.','divergence'],
 ['compatible-egal','Lecture seule','La source correspond à la capture. Un ancien onglet peut encore la modifier.','comparaison limitée'],
 ['collision','Lecture seule','Deux contenus différents portent le même identifiant. Aucun choix automatique.','conflit confirmé'],
 ['illisible','Lecture refusée','La copie ne peut pas être vérifiée. Son contenu reste inconnu.','lecture impossible']
];
(async()=>{
 const browser=await chromium.launch({executablePath:'/usr/bin/chromium',args:['--no-sandbox']});
 try{
  const context=await browser.newContext({offline:true,serviceWorkers:'block'});
  const p=await context.newPage();
  let requests=0;p.on('request',()=>requests++);
  for(const [id,title,message,condition] of specimens){
   assert(!/récupér|restaur|sans perte|à jour|sauvegardé|tout est|neighbor|qa-actual/i.test(message));
   for(const [width,font] of [[320,16],[390,16],[320,32]]){
    await p.setViewportSize({width,height:640});
    await p.setContent('<!doctype html><html lang="fr"><meta charset="utf-8"><style>body{font:'+font+'px/1.4 sans-serif;color:#152e41;background:white;margin:1rem;overflow-wrap:anywhere}h1{font-size:1.2em}</style><main><h1></h1><p role="status"></p></main></html>');
    await p.evaluate(([a,b])=>{document.querySelector('h1').textContent=a;document.querySelector('p').textContent=b},[title,message]);
    assert.equal(await p.getByRole('heading',{level:1}).innerText(),title);
    assert.equal(await p.getByRole('status').innerText(),message);
    assert(await p.evaluate(()=>!navigator.onLine&&location.href==='about:blank'&&document.documentElement.scrollWidth<=innerWidth&&document.querySelector('p').getBoundingClientRect().bottom<=innerHeight&&!document.querySelector('a,button,input,script,iframe')));
   }
   console.log(JSON.stringify({id,title,message,condition}));
  }
  assert.equal(requests,0);
  console.log(JSON.stringify({chromium:browser.version(),requests,renderings:specimens.length*3,product:false,workers:'blocked'}));
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
