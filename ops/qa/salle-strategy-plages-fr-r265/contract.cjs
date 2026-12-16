const assert=require('node:assert/strict'), fs=require('node:fs');
const {parseWorkoutDays:parse,estimateLocalDay}=require(process.cwd()+'/demo2/stride-coach-weekdays.js');
const tests=[
 ['Du lundi au vendredi.', 'explicit',[1,2,3,4,5]],
 ["Je peux m’entraîner uniquement du lundi au samedi.",'explicit',[1,2,3,4,5,6]],
 ["Je suis disponible en salle seulement du lundi au jeudi.",'explicit',[1,2,3,4]],
 ["Je peux m’entraîner du mercredi au dimanche.",'explicit',[3,4,5,6,0]],
 ["Je peux m’entraîner du dimanche au mardi.",'clarify',[]],
 ['Du mardi au mardi.','clarify',[]],
 ['Je peux m’entraîner du lundi au vendredi. Je peux m’entraîner du mardi au vendredi.','clarify',[]],
 ['Je peux m’entraîner du lundi au mercredi. Je peux m’entraîner lundi, mardi et mercredi.','explicit',[1,2,3]],
 ['Je peux m’entraîner du lundi au vendredi. Je ne peux pas m’entraîner le mardi.','clarify',[]],
 ['Je peux m’entraîner du lundi au vendredi. Mardi je suis indisponible.','clarify',[]],
 ['Je peux m’entraîner du lundi au vendredi. Mardi je ne peux pas.','clarify',[]],
 ['Je peux m’entraîner du lundi au vendredi. Du mardi au jeudi.','clarify',[]],
 ['Je peux m’entraîner du lundi au vendredi, sauf mercredi.','clarify',[]],
 ['Je peux m’entraîner lundi ou jeudi.','clarify',[]],
 ['Je peux m’entraîner lundi, mardi et mercredi une semaine sur deux.','clarify',[]],
 ['Je peux m’entraîner le lundi / le mercredi / le vendredi.', 'explicit',[1,3,5]],
 ['Mes jours d’entraînement sont le mardi et le jeudi.', 'explicit',[2,4]],
 ['Mes vacances vont du lundi au vendredi.','not_stated',[]],
 ['Je travaille du lundi au vendredi.', 'not_stated',[]],
 ['Je peux m’entraîner en salle.', 'not_stated',[]],
 ["Mercredi pas possible.",'clarify',[]],
 ["Mercredi impossible.",'clarify',[]],
 ["Pas possible mercredi.",'clarify',[]],
 ["Je peux m’entraîner du lundi au vendredi. Mercredi pas possible.",'clarify',[]],
 ["Je peux m’entraîner du lundi au vendredi. Mercredi impossible.",'clarify',[]],
 ["Je peux m’entraîner du lundi au vendredi. Pas possible mercredi.",'clarify',[]],
 ["Mercredi pas dispo.","clarify",[]],
 ["Pas mercredi.","clarify",[]],
 ["Mercredi non.","clarify",[]],
 ["Mercredi ou jeudi.","clarify",[]],
 ["Je peux m’entraîner du lundi au vendredi. Mercredi pas dispo.","clarify",[]],
 ["Je peux m’entraîner du lundi au vendredi. Pas mercredi.","clarify",[]],
 ["Je peux m’entraîner du lundi au vendredi. Mercredi non.","clarify",[]],
 ["Je peux m’entraîner du lundi au vendredi. Mercredi ou jeudi.","clarify",[]],
 ["Je peux m’entraîner du lundi au vendredi. En fait, mercredi, non.","clarify",[]],
 ["Je peux m’entraîner du lundi au vendredi. Pas dispo mercredi.","clarify",[]],
 ["Je peux m’entraîner du lundi au vendredi. Mercredi je peux pas.","clarify",[]],
 ["Je peux m’entraîner du lundi au vendredi. Pas mercredi ni jeudi.","clarify",[]],
 ["Je peux m’entraîner du lundi au vendredi. Mercredi et jeudi non.","clarify",[]],
 ["Je peux m’entraîner du lundi au vendredi. Mercredi ou jeudi selon les semaines.","clarify",[]],
 ["Je peux m’entraîner du lundi au vendredi. Mercredi indispo.","clarify",[]],
 ["Je peux m’entraîner du lundi au vendredi. Ni mercredi ni jeudi.","clarify",[]],
 ["Je peux m’entraîner du lundi au vendredi. Finalement, mercredi pas dispo.","clarify",[]],
 ["Je peux m’entraîner du lundi au vendredi. Je joue au padel mercredi ou jeudi.","explicit",[1,2,3,4,5]],
 ["Je peux m’entraîner du lundi au vendredi. Je travaille le mercredi.","explicit",[1,2,3,4,5]],
 ["Je suis disponible mercredi et jeudi en salle.","explicit",[3,4]],
 ["Je veux travailler le dos.","not_stated",[]],
 ["Mercredi ou jeudi selon les semaines.","not_stated",[]],
 ["Je peux m’entraîner du lundi au vendredi. Mercredi j’peux pas.","clarify",[]],
 ["Je peux m’entraîner du lundi au vendredi. Je ne peux plus m’entraîner le mercredi.","clarify",[]],
 ["Je peux m’entraîner du lundi au vendredi. Je ne travaille pas mercredi.","explicit",[1,2,3,4,5]],
 ["Je peux m’entraîner du lundi au vendredi. Je n’ai pas de match mercredi.","explicit",[1,2,3,4,5]],
 ["Je peux m’entraîner du lundi au vendredi. Je peux aider mercredi.","explicit",[1,2,3,4,5]],
];
for(const [s,status,days] of tests)assert.deepEqual(parse(s),{status,days},s);
const names=['lundi','mardi','mercredi','jeudi','vendredi','samedi','dimanche'], ids=[1,2,3,4,5,6,0];
for(let a=0;a<7;a++)for(let b=0;b<7;b++){
 const actual=parse('Du '+names[a]+' au '+names[b]+'.');
 assert.deepEqual(actual,a<b?{status:'explicit',days:ids.slice(a,b+1)}:{status:'clarify',days:[]});
}
assert.equal(estimateLocalDay(new Date(2026,0,9),1,[1,2,3,4,5]).getDay(),1);
const a=fs.readFileSync('demo2/index.html','utf8'),b=fs.readFileSync('demo2/sw.js','utf8');
assert(a.includes('stride-coach-weekdays.js?v=3')&&b.includes('stride-coach-weekdays.js?v=3'));
for(const version of [1,2])assert(!a.includes('stride-coach-weekdays.js?v='+version)&&!b.includes('stride-coach-weekdays.js?v='+version));
console.log('104 assertions : 53 formulations, 49 plages, 1 date suivante, 1 contrôle de versions.');

const {execFileSync}=require('node:child_process');
const output=execFileSync('git',['show','e657a1f77541da6b12f26864163282fccdcfd8cb:demo2/stride-coach-weekdays.js'],{encoding:'utf8'});
const oldModule={exports:{}};
new Function('module',output)(oldModule);
for(const tail of ["Mercredi pas dispo.","Pas mercredi.","Mercredi non.","Mercredi ou jeudi."]){
 const input='Je peux m’entraîner du lundi au vendredi. '+tail;
 const before=oldModule.exports.parseWorkoutDays(input),after=parse(input);
 assert.deepEqual(before,{status:'explicit',days:[1,2,3,4,5]});
 assert.deepEqual(after,{status:'clarify',days:[]});
 console.log(JSON.stringify({before,after,input}));
}
