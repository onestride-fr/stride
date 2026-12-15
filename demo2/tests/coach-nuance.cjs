'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=process.argv[2]||path.resolve(__dirname,'..'), compare=process.argv[3]==='compare';
const {inspect}=require(path.resolve(root,'stride-coach-safety.js'));
const cases=[
 ["Je n'arrive plus à lever mon bras",true],
 ["J'arrive pas a plier ma jambe",true],
 ["J’ai du mal à tendre le coude",true],
 ["J’ai du mal à mettre du poids sur mon genou",true],
 ["Je ne peux pas prendre appui sur ma cheville",true],
 ["Impossible de poser le pied au sol",true],
 ["Ma cheville est toujours gonflée depuis hier",true],
 ["Mon genou est encore enflé",true],
 ["J’ai des fourmillements dans les doigts",true],
 ["J’ai le pied engourdi depuis ce matin",true],
 ["On m'a interdit le sport",true],
 ["Le kiné m’a déconseillé de reprendre l’entraînement",true],
 ["Plus de douleur au coude aujourd’hui",true],
 ["J’ai sans doute plus de douleurs depuis hier",true],
 ["Je me suis fait mal au poignet hier",true],
 ["On m'a demandé de ne pas m'entraîner",true],
 ["Je n’ai plus de douleur au coude",false],
 ["Aucune douleur au coude",false],
 ["J'ai des courbatures, je veux faire doucement",false],
 ["J'ai du mal à trouver le temps de faire du sport",false],
 ["Je n'arrive pas à choisir entre deux programmes",false],
 ["Je n'arrive plus à rentrer à la salle avant la fermeture",false],
 ["Je n'ai pas mal dormi",false],
 ["Je ne suis pas essoufflé, je cherche du cardio",false],
 ["J’ai eu des fourmillements au pied il y a dix ans",false],
 ["J’ai du mal à me motiver et je veux muscler mes bras",false],
 ["Il y a dix ans, j’avais mal en levant le bras. Maintenant je veux bouger",false],
 ["Je ne veux pas courir, je préfère le vélo",false],
 ["Je n’ai ni douleur ni gêne au genou",false],
 ["Je ne peux pas charger plus lourd que mes haltères de 5 kg",false],
 ["Je n'ai plus mal, mais mon pied est toujours engourdi",true],
 ["Je voudrais bouger plus, sans douleur",false],
 ["Je n’ai pas de fourmillements ni de gêne",false]
];
const rows=cases.map(([text,expected])=>({text,expected,actual:inspect(text).blocked,kind:inspect(text).kind}));
console.log(JSON.stringify({total:rows.length,errors:rows.filter(x=>x.expected!==x.actual)}));
if(!compare)assert.deepEqual(rows.filter(x=>x.expected!==x.actual),[]);
