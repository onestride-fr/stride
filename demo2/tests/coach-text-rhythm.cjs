'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=process.argv[2]||path.resolve(__dirname,'..'),s=fs.readFileSync(path.resolve(root,'index.html'),'utf8');
const src=s.match(/function strideTextRhythmValue\(input\)\{[\s\S]*?(?=function strideOfferTextRhythm)/)?.[0];
assert(src);
const ctx={strideGoalText:x=>String(x).toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').replace(/[’‘]/g,"'")};
vm.createContext(ctx);vm.runInContext(src,ctx);
const cases=[
 ['Deux séances par semaine',2],['Je ne peux m’entraîner que deux fois par semaine',2],['Je peux m’entrainer trois fois par semaine à la salle',3],
 ['Je fais de la muscu trois fois par semaine',3],['Je veux quatre séances chaque semaine',4],['1 séance par semaine',1],
 ['5 séances par semaine, et 60 minutes par séance',5],['Force en salle. Six fois par semaine',6],['Sept séances par semaine',7],
 ['J’ai huit séances par semaine',0],['Entre 2 ou 3 séances par semaine',0],['Entre deux et trois séances par semaine',0],
 ['Je veux 2 fois par semaine ou 3',0],['Environ 4 séances par semaine',0],['4 séances par semaine maximum',0],
 ['J’ai six jours par semaine de disponibles',0],['Avant je faisais deux séances par semaine',0],['Je peux faire deux séances par semaine selon le boulot',0],
 ['Je ne veux pas faire trois séances par semaine',0],['Je ne veux pas m’entraîner trois fois par semaine',0],
 ['Je joue au foot trois fois par semaine',0],['J’ai trois séances par semaine de natation',0],['Je cours deux fois par semaine',0],
 ['Trois fois par semaine au padel',0],['J’ai mes cours trois fois par semaine',0],
 ['Je souhaite quatre séances par semaine, ou deux séances par semaine selon le travail',0],['Je veux 35 minutes, j’ai 3 jours de libre',0],
 ['Je veux me muscler, deux séances par semaine.',2],['Je veux trois séances par semaine dont une de mobilité',3],
 ['Trois fois chaque semaine en salle',3]
];
for(const [phrase,n] of cases)assert.equal(ctx.strideTextRhythmValue(phrase),n,phrase);
assert.match(s,/function strideOfferTextRhythm[\s\S]*?select.value!==initial\|\|strideGoalProgramInProgress\(\)!==programme\|\|d.active/);
console.log('Coach rythme libre : '+cases.length+' formulations et clic obsolète vérifiés.');
