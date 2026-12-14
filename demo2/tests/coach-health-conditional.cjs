'use strict';
const assert=require('node:assert/strict'),path=require('node:path');
const root=process.argv[2]||path.resolve(__dirname,'..'),{inspect}=require(path.resolve(root,'stride-coach-safety.js'));
const tests=[
 ['Pas de douleur sauf au genou',true],['pas de douleur, sauf au coude',true],
 ['Je n’ai pas mal sauf quand je plie le genou',true],['Je n’ai plus mal sauf quand je cours',true],
 ['pas de douleur sauf si je mets du poids',true],['Pas de douleur sauf en flexion',true],
 ['Pas de douleur hors effort',true],['Je n’ai jamais mal hors effort',true],
 ['Pas mal au genou sauf pour les mouvements en flexion',true],
 ['Rien à signaler sauf le genou',true],['Pas de problème, hormis mon poignet',true],
 ['Pas de douleur sauf à l’épaule',true],['Pas de douleur hormis pendant la course',true],
 ['Je n’ai pas de douleur sauf une gêne quand je monte un escalier',true],
 ['Pas de douleur sauf aujourd’hui, mon épaule me fait mal',true],
 ['Je n’ai pas de douleur',false],['Pas de douleur ni de gêne',false],
 ['Je n’ai plus mal au genou depuis lundi',false],['Mon épaule ne me fait plus mal',false],
 ['Je n’ai pas de douleur, sauf pour la durée je préfère 30 minutes',false],
 ['Rien à signaler sauf la durée de séance',false],['Pas de problème sauf le matériel',false],
 ['Pas de douleur en pliant le genou',false],['Aucune douleur. Je veux travailler le dos',false],
 ['Pas de douleur ; je ne viens que le mardi',false],['J’avais mal au genou il y a cinq ans',false],
 ['Pas de doute, sauf pour la durée',false],['Courbatures ordinaires',false]
];
for(const [phrase,stop] of tests)assert.equal(inspect(phrase).blocked,stop,phrase);
assert.equal(inspect('Pas de douleur sauf au genou').kind,'ambiguous');
assert.equal(inspect('Pas de douleur sauf au genou. Je suis enceinte.').kind,'review');
console.log('Coach santé : '+tests.length+' négations et exceptions locales plus 2 vérifications de priorité.');
