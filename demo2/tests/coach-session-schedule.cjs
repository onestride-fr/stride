'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=process.argv[2]||path.resolve(__dirname,'..'),s=fs.readFileSync(path.resolve(root,'index.html'),'utf8');
const read=(a,b)=>{const lo=s.indexOf('function '+a+'('),hi=s.indexOf('function '+b+'(',lo);assert(lo>0&&hi>lo);return s.slice(lo,hi);};
const ctx={strideGoalText:x=>String(x).toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').replace(/[’‘]/g,"'"),strideDurationChoices:()=>Array.from({length:22},(_,i)=>15+5*i)};
vm.createContext(ctx);
vm.runInContext(read('strideNormalizeDurationText','strideOfferTextDuration')+read('strideTextRhythmValue','strideOfferTextRhythm'),ctx);
const cases=[
 ['Deux séances de 45 minutes par semaine',2,45],
 ['Trois séances de 35 minutes chaque semaine',3,35],
 ['Une séance de 1h15 par semaine',1,75],
 ['Je veux deux séances d’une demi-heure par semaine',2,30],
 ['3 séances par semaine de 60 minutes chacune',3,60],
 ['Je veux me muscler, deux séances de 30 min par semaine.',2,30],
 ['Deux séances de 20 min par semaine',2,20],
 ['Deux séances de 120 min par semaine',2,120],
 ['Trois séances de 25 min par semaine',3,25],
 ['Je peux m’entraîner deux fois par semaine, et 45 minutes par séance',2,45],
 ['Je veux 2 séances par semaine. 60 minutes par séance',2,60],
 ['Je veux 2 séances de 45 min par semaine ou 3',0,45],
 ['Environ 4 séances de 45 min par semaine',0,0],
 ['Je ne veux pas faire trois séances de 45 min par semaine',0,0],
 ['Je joue au foot trois séances de 45 min par semaine',0,0],
 ['Je fais du tennis trois séances de 45 min par semaine',0,0],
 ['Je fais trois séances par semaine de 45 min de boxe',0,0],
 ['Je fais trois séances de 45 min de boxe par semaine',0,0],
 ['Entre 2 ou 3 séances de 45 min par semaine',0,0],
 ['3 séances de 25 ou 45 min par semaine',0,0],
 ['Je me prépare au ski, j’ai 45 minutes pour aller au travail',0,0],
 ['2 séances de 45 min par semaine, mais pas de salle',2,45],
 ['J’ai huit séances de 45 min chaque semaine',0,45],
 ['2 séances de 12 min par semaine',2,0],
 ['3 séances de 60 min par semaine. Séance de 90 min ensuite.',3,0],
];
let fail=0;
for(const [phrase,frequency,time] of cases){
 const got=[ctx.strideTextRhythmValue(phrase),ctx.strideTextDurationValue(phrase)];
 if(got[0]!==frequency||got[1]!==time){fail++;if(process.env.MEASURE_BASELINE)console.log(got,phrase);}
 if(!process.env.MEASURE_BASELINE)assert.deepEqual(got,[frequency,time],phrase);
}
console.log('Coach rythme et durée liés : '+cases.length+' formulations contrastées ; '+fail+' écarts.');
