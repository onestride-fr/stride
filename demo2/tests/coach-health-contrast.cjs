'use strict';
const assert=require('node:assert/strict'),path=require('node:path');
const root=process.argv[2]||path.resolve(__dirname,'..'),{inspect}=require(path.resolve(root,'stride-coach-safety.js'));
const rows=[
 [true,"Aucune douleur au repos, mais à l’effort."],
 [true,"Je n’ai pas mal au repos, mais en courant."],
 [true,"Pas de gêne assis, mais en marchant."],
 [true,"Sans douleur au quotidien mais sous la barre."],
 [true,"Pas de douleur allongée. En revanche dans les escaliers."],
 [true,"Pas de douleur sans charge, par contre en flexion."],
 [true,"Pas de douleur à froid, mais pendant la séance ça revient."],
 [true,"Je n’ai pas de gêne au repos mais quand je plie, donc je veux muscler mes jambes."],
 [true,"Aucune douleur au repos, MAIS A L'EFFORT !"],
 [true,"Pas de douleur quand je reste immobile, par contre si je marche."],
 [true,"Je n’ai plus mal au genou au repos, mais en courant."],
 [false,"Pas de douleur au repos, mais je suis fatigué aujourd’hui."],
 [false,"Aucune douleur au repos, mais à l’effort je veux progresser."],
 [false,"Pas de douleur assis, mais je veux travailler le dos."],
 [false,"Je n’ai pas mal, je veux faire plus de répétitions en courant."],
 [false,"Aucune douleur au repos ni à l’effort."],
 [false,"Pas de gêne au repos et pas de gêne pendant la course."],
 [false,"Pas de douleur au repos. Par contre je ne viens que le jeudi."],
 [false,"Pas de douleur au repos mais en courant je préfère commencer lentement."],
 [false,"Je suis fatiguée au repos, mais en marchant."],
 [true,"Pas de douleur au repos mais une oppression thoracique à l’effort."],
 [true,"Pas de douleur au repos mais à l’effort. On m’a dit d’arrêter le sport."]
];
for(const [expected,phrase] of rows)assert.equal(inspect(phrase).blocked,expected,phrase);
assert.equal(inspect(rows.at(-2)[1]).kind,'stop');
assert.equal(inspect(rows.at(-1)[1]).kind,'stop');
assert.equal(inspect(rows[0][1]).kind,'ambiguous');
console.log(rows.length+' formulations contrastées et 3 vérifications de priorité.');
