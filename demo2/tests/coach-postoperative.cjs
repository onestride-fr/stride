'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=process.argv[2]||path.resolve(__dirname,'..'),{inspect,message}=require(path.resolve(root,'stride-coach-safety.js'));
const rows=[
 ["Je viens de sortir du bloc pour mon genou, je reprends le sport",'review',true],
 ["On m’a posé une prothèse au genou, je veux faire des squats",'review',true],
 ["J’ai une prothèse de hanche je veux reprendre le sport",'review',true],
 ["Je porte une prothese totale du genou. Cardio ?", 'review',true],
 ["J’ai une nouvelle prothese de la hanche aujourd’hui", 'review',true],
 ["J’ai reçu une arthroplastie totale du genou",'review',true],
 ["Prothèse totale du genou",'review',true],
 ["Ma prothèse du genou est récente, je veux sauter",'review',true],
 ["Je suis en post-op du genou",'review',true],
 ["Jsuis en postop du genou, je veux faire du vélo",'review',true],
 ["Je suis rentrée de l'hôpital hier",'review',true],
 ["Je reprends le sport après une intervention",'review',true],
 ["Je veux une séance pour ma maman qui vient d'avoir une prothèse de hanche",'review',true],
 ["Je n’ai pas mal mais on m’a posé une prothèse au genou",'review',true],
 ["Je suis en post-op et je ne peux pas respirer",'stop',true],
 ["Je ne suis plus en post-op mais j’ai du mal à lever le bras",'limitation',false],
 ["Je ne suis plus en post-op. Je veux reprendre doucement",'denial',false],
 ["J’ai été opérée du genou il y a 5 ans et je veux courir",'history',false],
 ["J’ai une ancienne prothèse du genou posée il y a 8 ans",'history',false],
 ["Il y a 8 ans, on m’a posé une prothèse au genou",'history',false],
 ["J’ai une prothèse du genou posée il y a 8 ans qui me fait encore mal",'review',true],
 ["Mon père porte une prothèse de hanche, moi je veux faire des pompes",'none',false],
 ["Je cherche une orthèse de genou",'none',false],
 ["Je n’ai pas de prothèse du genou, je veux faire des squats",'denial',false],
 ["Je ne porte pas une prothèse du genou et je travaille les jambes",'denial',false],
 ["Je veux comprendre ce qu’est une prothèse de hanche",'none',false],
 ["Je veux éviter une prothèse de hanche",'none',false],
 ["Si un jour je porte une prothèse du genou, que faire ?",'none',false],
 ["Je sors de l'hôpital pour mon travail et je veux courir",'none',false],
 ["Je sors de l'hôpital pour rendre visite à ma mère, et je veux faire des pompes",'none',false],
 ["Je suis sorti du bloc opératoire hier, je veux courir",'review',true],
 ["Je suis sorti du bloc-notes, je veux faire des pompes",'none',false],
 ["Mon épaule se déboîte et je suis en post-op du genou",'review',true],
 ["Je veux me renforcer sans douleur",'denial',false],
 ["Je suis fatigué après avoir mal dormi",'recovery',false],
];
let fail=0;
for(const [input,kind,postop] of rows){
 const x=inspect(input);
 if(x.kind!==kind||Boolean(x.postOperativeReported)!==postop){fail++;if(process.env.MEASURE_BASELINE)console.log(x.kind,Boolean(x.postOperativeReported),input);}
 if(!process.env.MEASURE_BASELINE){
  assert.equal(x.kind,kind,input);assert.equal(Boolean(x.postOperativeReported),postop,input);
  assert.equal(x.blocked,['review','limitation','stop'].includes(kind),input);
  if(kind==='review')assert.match(message(x),/ne peux pas en déduire les mouvements autorisés/);
 }
}
if(!process.env.MEASURE_BASELINE){
 for(const f of ['index.html','sw.js'])assert.match(fs.readFileSync(path.resolve(root,f),'utf8'),/stride-coach-safety\.js\?v=11/);
}
console.log('Coach déclarations postopératoires : '+rows.length+' formulations contrastées ; '+fail+' écarts.');
