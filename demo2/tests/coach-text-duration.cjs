'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=process.argv[2]||path.resolve(__dirname,'..'),html=fs.readFileSync(path.resolve(root,'index.html'),'utf8');
const range=html.match(/function strideNormalizeDurationText\([\s\S]*?\n\}\nfunction strideTextDurationValue\([\s\S]*?\n\}/)?.[0];
assert(range);
const parse=vm.runInNewContext(range+';strideTextDurationValue',{
 strideGoalText:value=>String(value??'').normalize('NFD').replace(/\p{M}/gu,'').toLowerCase().replace(/[’‘]/g,"'"),
 strideDurationChoices:()=>Array.from({length:22},(_,i)=>15+i*5)
});
const cases=[
 ["Je n’ai qu’une demi-heure",30],["Je dispose d’une demi-heure",30],["Séances d’une demi-heure",30],
 ["Une séance de 1h15",75],["Je n'ai que 1 h 30",90],["Une heure et demie par séance",90],["1 heure et demi par séance",90],
 ["Je dispose de 1 heure 20",80],["Maximum 45 minutes",45],["50 min maximum",50],["75 min de disponibles",75],
 ["Un créneau de 2 heures",120],["Entre une heure et 90 min",0],["30 à 45 min",0],["Environ 1h15",0],
 ["Au moins 45 minutes par séance",0],["30 min au minimum",0],["Pas de séance de 1h15",0],
 ["J’ai une demi-heure de trajet",0],["J’ai 30 min de repos",0],["J’ai une heure de pause",0],
 ["Je ne peux pas faire une séance de 1h",0],["Je ne veux pas de séance de 45 minutes",0],["Je n’ai pas 45 minutes par séance",0],["Je n’ai que 1h15 la semaine et 1h30 le week-end",0],
 ["J’ai 2 h 15 par séance",0],["Je n'ai que 1h12",0],["Je n’ai que 1h45",105],["Je m’entraîne en salle",0],
 ["J’ai 1h20 à la salle",80],["Je n’ai que 30 minutes disponibles",30],["Pas plus de 60 min de trajet",0],
 ["Je dors une heure de plus",0],["Je n’ai que 30 min avant de partir, et 60 min en salle",0]
];
for(const [phrase,minutes] of cases)assert.equal(parse(phrase),minutes,phrase);
assert.match(html,/select.value!==initial\|\|strideGoalRequiresReview\(field.value\)/);
console.log('Coach durée : 34 formulations, créneaux, négations et ambiguïtés.');
