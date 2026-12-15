'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=process.argv[2]||path.resolve(__dirname,'..'),html=fs.readFileSync(path.resolve(root,'index.html'),'utf8');
const range=html.match(/function strideExplicitPPLGap\([\s\S]*?\n\}/)?.[0];
assert(range);
const report=vm.runInNewContext(range+';strideExplicitPPLGap',{});
assert.equal(report('push',{valid:true}),null);
assert.equal(report('push',null),null);
assert.equal(report('recovery',{valid:false}),null);
for(const [kind,label,reason,re] of [
 ['push','Poussées','equipment',/matériel disponible/],
 ['pull','Tirages','restriction',/restrictions indiquées/],
 ['lowerSplit','Jambes','volume_or_time',/temps disponible et le volume/],
 ['pull','Tirages','event_day',/jour de ton épreuve/],
 ['push','Poussées','safety',/avertissement de santé/],
 ['push','Poussées','recovery',/récupération/],
 ['push','Poussées','unknown',/Aucune séance complète/],
]){
 const result=report(kind,{valid:false,reason});
 assert.equal(result.label,label);assert.match(result.reason,re);
}
assert.equal(report('push',{valid:false,warnings:['Vérification requise.']}).reason,'Vérification requise.');
console.log('Coach semaine PPL : 11 contrôles d’affichage de la cause, sans modification de plan.');
