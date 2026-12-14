'use strict';
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),assert=require('node:assert/strict');
const root=process.argv[2]||path.resolve(__dirname,'..'),s=fs.readFileSync(path.resolve(root,'index.html'),'utf8');
const read=(a,b)=>{const lo=s.indexOf('function '+a+'('),hi=s.indexOf('function '+b+'(',lo);assert(lo>0&&hi>lo);return s.slice(lo,hi);};
const {inspect}=require(path.resolve(root,'stride-coach-safety.js'));
const c=vm.runInNewContext(read('strideLegacyGoalSuggestions','strideCoachHealth')+
 read('strideMuscleMaintenanceIntent','strideGoalProgramInProgress')+
 ';({localGoalSuggestions,strideMuscleMaintenanceIntent})',{strideCoachHealth:inspect,strideGoalRequiresReview:t=>inspect(t).blocked});
const yes=[
 'Je veux perdre du poids tout en conservant ma masse musculaire',
 'Je veux perdre du poids sans perdre mes muscles',
 'Je veux perdre du poids sans perdre de muscle',
 'Je veux perdre du gras sans sacrifier mes muscles',
 'Je veux perdre du ventre en préservant mes muscles',
 'J’aimerais réduire ma masse grasse tout en maintenant ma masse musculaire',
 'Je veux diminuer mon tour de taille, en gardant ma masse musculaire',
 'Je veux PERDRE DU POIDS SANS PERDRE DE MUSCLE',
 'Je veux perdre de la graisse corporelle sans perdre de masse musculaire',
 'Je n’ai pas de douleur. Je veux perdre du poids sans perdre mes muscles',
 'J’avais mal au genou il y a plusieurs années. Je veux perdre du poids sans perdre mes muscles'
];
for(const t of yes){
 assert(c.strideMuscleMaintenanceIntent(t),t);assert.deepEqual([...c.localGoalSuggestions(t)].slice(0,2),['fat','balanced'],t);
}
const no=[
 'Je veux perdre du poids',
 'Je ne veux pas perdre du poids tout en gardant mes muscles',
 'Je veux prendre du muscle sans prendre trop de poids',
 'J’hésite à perdre du poids sans perdre mes muscles ou à me muscler',
 'Je veux perdre du poids sans perdre mes muscles ou seulement réduire mon souffle',
 'J’ai mal au genou. Je veux perdre du poids sans perdre mes muscles',
 'Je veux préserver mes muscles, pas perdre du poids',
 'Je veux perdre du poids mais je ne souhaite pas garder ma masse musculaire',
 'Par exemple perdre du poids sans perdre de muscle',
 'Je veux prendre du muscle, pas perdre du poids en gardant mon muscle'
];
for(const t of no)assert.equal(c.strideMuscleMaintenanceIntent(t),null,t);
assert.deepEqual([...c.localGoalSuggestions('Je veux me muscler sans prendre trop de poids')],['muscle']);
assert.deepEqual([...c.localGoalSuggestions('J’ai mal au genou. Je veux perdre du poids sans perdre mes muscles')],[]);
console.log('Coach objectif préserver les muscles : 21 formulations, priorité, renforcement, ambiguïtés et sécurité.');
