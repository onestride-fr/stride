'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=process.argv[2]||path.resolve(__dirname,'..');
const {inspect,message}=require(path.resolve(root,'stride-coach-safety.js'));
const cases={
 breathing:["J’ai du mal à respirer","Hier j’ai eu du mal à respirer","J’arrive plus à respirer","J’peux pas respirer","Je respire très difficilement","Je manque d’air au repos","Je suis essoufflé au moindre effort","g du mal a respirer","J’ai une gêne à respirer","Pas de douleur, mais j’ai du mal à respirer","Je n’ai pas perdu connaissance mais je manque d’air au repos","Je veux éviter de courir parce que j’ai du mal à respirer","Je respire normalement au repos mais j’arrive pas à respirer dans l’escalier","Je veux faire 20 minutes, car je respire difficilement"],
 chest:["J’ai un poids sur la poitrine","Ça m’écrase la poitrine","J’ai une barre en travers de la poitrine","Je sens une oppression thoracique","Pas de douleurs au genou, mais un étau sur la poitrine"],
 faint:["J’ai perdu connaissance","J’ai failli tomber dans les pommes","Je suis tombée dans les pommes hier","Je me suis évanoui ce matin","J’ai fait une syncope","g perdu connaissance en salle"],
 denial:["Je n’ai pas perdu connaissance","Je ne me suis pas évanouie","Je ne suis pas tombé dans les pommes","Je ne manque pas d’air au repos","Aucune difficulté à respirer","Pas de pression sur la poitrine","Je n’ai pas de difficultés à respirer, je veux faire du vélo","Pas de perte de connaissance ni de vertiges"],
 history:["J’ai perdu connaissance quand j’étais enfant","J’ai fait une syncope il y a huit ans","J’étais essoufflé au moindre effort il y a quelques années"],
 ambiguous:["Je n’ai pas de difficultés à respirer au repos, mais à l’effort.","Pas de pression sur la poitrine au repos, sauf quand je cours."],
 recovery:["J’ai mal dormi et je suis essoufflé après un sprint","J’ai des courbatures, je vais marcher doucement"],
 none:["Je suis essoufflé après un effort intense","Je veux mieux respirer sur les longues sorties","Je veux éviter de perdre connaissance","Je veux apprendre à respirer pendant l’effort","Je veux faire des exercices pour ouvrir la poitrine","Je fais du développé couché avec une barre","J’ai besoin de travailler mon souffle"]
};
let misses=0,n=0;
for(const [expect,phrases] of Object.entries(cases))for(const phrase of phrases){
 for(const variant of [phrase,phrase.toUpperCase(),phrase.normalize('NFD').replace(/\p{M}/gu,'').replace(/’/g,"'")]){
  const r=inspect(variant),flag=['breathing','chest','faint'].includes(expect);
  const ok=r.kind===(flag?'stop':expect)&&r.blocked===(flag||expect==='ambiguous')&&(!flag||r.redFlag===expect&&/15 ou 112 en France/.test(message(r)));
  if(!ok){misses++;if(!process.env.MEASURE_BASELINE)assert(ok,JSON.stringify({variant,expect,r,msg:message(r)}));}
  n++;
 }
}
if(!process.env.MEASURE_BASELINE){
 assert.equal(inspect("J’ai des vertiges").kind,"stop");
 assert.doesNotMatch(message(inspect("Repos strict")),/15 ou 112/);
 assert.equal(inspect("J’ai perdu connaissance il y a cinq ans, mais j’ai perdu connaissance hier aussi").redFlag,"faint");
 assert.equal(inspect("Je nie la douleur, pourtant ça m’écrase la poitrine").redFlag,"chest");
}
console.log('Coach vigilance : '+n+' formulations utiles, '+misses+' écarts sur mots, nuances ou orientation ; quatre garde-fous ciblés.');
