'use strict';
// Fictitious inputs. The page's real parser, no model/download or profile data.
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
function load(html) {
 const a=html.indexOf('function parseCoachGoals(');
 const b=html.indexOf('function saveGoals(',a);
 if(a<0||b<=a)throw Error('Parser introuvable');
 return new Function('function localDay(t){return new Date(t).toISOString().slice(0,10)}'+html.slice(a,b)+'\nreturn {suggest:localGoalSuggestions, sport:typeof strideSportIntent===\'function\'?strideSportIntent:()=>null, medical:typeof strideGoalRequiresReview===\'function\'?strideGoalRequiresReview:()=>false};')();
}
const underTest=load(fs.readFileSync(process.argv[2]||path.join(__dirname,'..','index.html'),'utf8'));
const baseline=process.env.STRIDE_GOAL_BASELINE?load(fs.readFileSync(process.env.STRIDE_GOAL_BASELINE,'utf8')):null;
const cases=[
 ['J’aimerais me préparer pour le judo, je suis novice.', ['sport','strength','endurance','core'],'general'],
 ['Je prépare un trail de montagne dans deux mois.', ['sport','endurance','legs','core'],'running'],
 ['Je veux être prête pour le badminton.', ['sport','core','legs','endurance'],'racket'],
 ['En vue de mon premier trek en famille, je m’entraîne.', ['sport','endurance','legs','core'],'general'],
 ['Je vais commencer le volley.', ['sport','endurance','legs','core'],'team'],
 ['Je veux progresser en aviron cette saison.', ['sport','endurance','back','core'],'general'],
 ['Je me prépare à une compétition de tir à l’arc.', ['sport'],'general'],
 ['Je ne veux pas grossir, mais je veux gagner en souplesse.', ['mobility']],
 ['Je ne veux pas muscler mes fessiers. Je veux renforcer mes épaules et mes bras.', ['shoulders','arms']],
 ['Pas de matériel, je veux renforcer mes mollets et mes abdos.', ['legs','core']],
 ['Je veux perdre du poids et surtout bosser mes fessiers.', ['glutes','fat']],
 ['Je veux perdre du poids et garder la forme.', ['fat','maintenance']],
 ['Je veux sculpter mes épaules ainsi que mes pectoraux.', ['shoulders','chest']],
 ['J’aimerais soulever plus lourd et conserver ma condition physique.', ['strength','maintenance']],
 ['Je veux reprendre une activité physique.', ['balanced']],
 ['Je veux être plus souple et gagner en cardio.', ['mobility','endurance']],
 ['Je veux travailler mon gainage avant tout, puis renforcer mes bras.', ['core','arms']],
 ['J’ai une entorse et je veux renforcer mon dos.', [],null,true],
 ['Je viens d’être opéré et je veux reprendre le sport.', [],null,true],
 ['Je me prépare pour une compétition; mon médecin parle de rééducation.', [],null,true],
 ['Je me prépare pour du judo ou de la boxe.', []],
 ['Pas de cardio ni de préparation au marathon.', []],
 ['Je joue déjà au tennis de temps en temps.', []],
 ['Je veux être bien.', []],
 ['Je déteste la randonnée et je n’ai pas d’objectif.', []],
 ['Je veux partir au ski dans deux mois sans matériel.', ['sport','legs','core','endurance'],'ski'],
 ['Développer mes fessiers et améliorer mon endurance.', ['glutes','endurance']],
 ['Je veux perdre du ventre.', ['fat']],
 ['Je veux reprendre le sport et muscler mes jambes.', ['balanced','legs']],
];
let before=0,after=0,errors=[];
for(const [input,expected,family,medical] of cases){
 const x=underTest.suggest(input),s=underTest.sport(input);
 const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
 if(baseline&&same(baseline.suggest(input),expected))before++;
 if(same(x,expected)&&(!family||s?.family===family)&&underTest.medical(input)===!!medical)after++;
 else errors.push({input,expected,actual:x,family,actualFamily:s?.family,medical:underTest.medical(input)});
}
console.log(JSON.stringify({cases:cases.length,legacyExactGoals:baseline?before:undefined,candidateExactAndSafe:after,errors},null,2));
assert.equal(errors.length,0);
