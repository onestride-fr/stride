'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=process.argv[2]||path.resolve(__dirname,'..'),test=process.argv[3]!=='compare';
const {inspect}=require(path.resolve(root,'stride-coach-safety.js'));
const cases=[
 ['Ma cheville est gonflée depuis hier',true],
 ['Mon épaule lâche quand je lève le bras',true],
 ['Je me suis tordu la cheville ce matin',true],
 ['Ça me tire au genou quand je descends',true],
 ['Mon poignet me fait souffrir',true],
 ['Mon genou est instable en descente',true],
 ['Ce n’est pas une courbature, mon épaule me fait mal',true],
 ['Le médecin m’a demandé d’arrêter le sport',true],
 ['On m’a dit de faire une pause sportive, mais je veux une séance',true],
 ['Je n’ai pas de douleur au coude.\nMa cheville est enflée depuis ce matin',true],
 ['Je veux renforcer le dos, mais mon bras ne bouge plus',true],
 ['Mon genou ne gonfle pas, je veux faire un peu de vélo',false],
 ['Je n’ai plus de gêne, je veux nager',false],
 ['Il y a plusieurs années, j’avais des douleurs. Je veux renforcer le dos.',false],
 ['Quand j’étais enfant, j’avais eu une fracture',false],
 ['Mon épaule n’est pas gonflée, je veux travailler le haut du corps',false],
 ['Pas mal cette séance, je veux continuer',false],
 ['Une semaine chargée, je voudrais une séance douce',false],
 ['Je veux pouvoir porter mes courses sans être essoufflé',false],
 ['J’ai mal lu les objectifs',false],
 ['Un mouvement d’équilibre sans sauter',false],
 ['Je préfère éviter les exercices compliqués',false],
 ['On m’a dit de ne pas arrêter le sport',false],
 ['On m’a dit de ne pas faire de sport cette semaine',true],
 ['Je me suis tordu la cheville il y a deux ans et je n’ai plus mal',false],
 ['Je me suis tordu la cheville il y a deux ans mais elle me fait mal aujourd’hui',true]
];
const errors=cases.map(([text,blocked])=>({text,blocked,seen:inspect(text).blocked})).filter(x=>x.blocked!==x.seen);
if(test)assert.deepEqual(errors,[]);
console.log(JSON.stringify({total:cases.length,errors}));
