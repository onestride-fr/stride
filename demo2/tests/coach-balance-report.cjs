'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=process.argv[2]||path.resolve(__dirname,'..');
const {inspect,message}=require(path.resolve(root,'stride-coach-safety.js'));
const cases=[
 ['Je tombe souvent. Je veux renforcer mes jambes',true],
 ['Je chute régulièrement en allant faire les courses',true],
 ['Je trébuche régulièrement au quotidien',true],
 ['Je suis tombée trois fois ce mois-ci',true],
 ['Je suis tombé 12 fois cette année',true],
 ['Je suis déjà tombé deux fois depuis janvier',true],
 ['J’ai chuté plusieurs fois en me levant',true],
 ['J’ai fait plusieurs chutes depuis ma dernière séance',true],
 ['j ai eu deux chutes récentes',true],
 ['g fait 3 chutes ce mois-ci',true],
 ['J’ai des problèmes d’équilibre',true],
 ['J’ai du mal à garder l’équilibre en marchant',true],
 ['Je perds l’équilibre debout',true],
 ['je perds l equilibre quand je marche'.replace('l equilibre',"l'equilibre"),true],
 ['Je vacille en me levant',true],
 ['Je titube en marchant',true],
 ['Je veux éviter les chutes parce que je tombe souvent',true],
 ['Je ne tombe pas aujourd’hui mais j’ai eu deux chutes cette semaine',true],
 ['Je n’ai ni vertige ni douleur, mais je perds l’équilibre quand je me lève',true],
 ['Je suis tombé trois fois; j’ai une oppression thoracique au repos',true,'chest'],
 ['Je suis tombé trois fois dans les pommes ce mois-ci',true,'faint'],
 ['il y a cinq ans, je tombais souvent',false],
 ['Je suis tombé trois fois il y a dix ans',false],
 ['Il y a plusieurs années, j’ai fait deux chutes',false],
 ['Quand j’étais jeune, je suis tombé trois fois',false],
 ['J’ai glissé une fois l’hiver dernier sans me faire mal',false],
 ['Je voudrais travailler mon équilibre',false],
 ['Je veux prévenir les chutes et gagner en mobilité',false],
 ['Si jamais je tombe souvent, j’en parlerai',false],
 ['Je tombe souvent amoureux',false],
 ['Je tombe souvent malade quand je voyage',false],
 ['Je perds l’équilibre en marchant sur la slackline',false],
 ['Je suis tombé trois fois en apprenant à patiner',false],
 ['J’ai fait deux chutes de tension',false],
 ['J’ai des problèmes d’équilibre dans mon budget',false],
 ['Ma mère est tombée à plusieurs reprises. Je veux prendre du muscle',false],
 ['Je ne tombe plus et je veux faire du vélo',false],
 ['Je n’ai fait aucune chute',false],
 ['Je ne suis pas tombé deux fois',false],
 ['Je ne suis pas tombé trois fois dans les pommes',false],
 ['Je n’ai pas chuté cette semaine, je veux faire du cardio',false],
 ['Aucun problème, aucune chute',false],
 ['Je fatigue vite et je veux travailler l’équilibre',false],
];
let misses=0;
for(const [input,expected,red] of cases){
 const x=inspect(input);
 if(Boolean(x.balanceReported)!==expected||x.blocked!==expected||x.redFlag!==red){misses++;console.error(JSON.stringify({input,expected,red,x}));}
 if(expected&&!red&&!process.env.MEASURE_BASELINE)assert.match(message(x),/chutes répétées|trouble de l’équilibre/);
 if(red&&!process.env.MEASURE_BASELINE)assert.match(message(x),/15 ou 112/);
}
if(!process.env.MEASURE_BASELINE)assert.equal(misses,0);
const html=fs.readFileSync(path.resolve(root,'index.html'),'utf8'),sw=fs.readFileSync(path.resolve(root,'sw.js'),'utf8');
if(!process.env.MEASURE_BASELINE){
 assert.match(html,/stride-coach-safety\.js\?v=12/);
 assert.match(sw,/stride-coach-safety\.js\?v=12/);
 assert.match(html,/state\.balanceReported\?'balance'/);
}
console.log(`Coach chutes et équilibre : ${cases.length} entrées contrastées, ${misses} écarts.`);
