'use strict';
// Revue GPT indépendante 17/12/2026, scénario ciblé, pas une recette navigateur.
// Base de branche r265 aa755d1f; cible: 7ddcec43:demo2/index.html, blob 89de71a16ba5cd297fc683fa9880f297e061ac71.
// Exécution: git show 7ddcec439208d412fd2b33dcde14e787f492f75b:demo2/index.html | node ops/qa/gpt-personalisation-copy-review/restore-concurrent.cjs
// Fichier HTML exact fourni sur stdin. Un autre écrivain legacy ajoute une entrée au profil B
// pendant la confirmation de restauration. Le test doit échouer sur le candidat actuel.
// Seule strideRestoreAll est réelle; données, confirmation, stockage, validation et DOM sont simulés.
// Ne teste ni un vrai SW, ni la connexion réseau, ni un appareil physique.
const vm=require('node:vm'),assert=require('node:assert/strict'),crypto=require('node:crypto'),fs=require('node:fs');
const html=fs.readFileSync(0,'utf8'),start=html.indexOf('async function strideRestoreAll('),end=html.indexOf('\nasync function restore(input)',start);
assert(start>=0&&end>start,'fonction introuvable');
const source=html.slice(start,end),sha=crypto.createHash('sha256').update(source).digest('hex');
assert.equal(sha,'1297f6c512ac80b8ca6a420dc9c9709d2381d5cafb84dc33651e944b33463011','cible exacte attendue');
const initial={current:'a',items:{a:{name:'A',data:{history:[]}},b:{name:'B',data:{history:[]}}}};
const context={
 profiles:structuredClone(initial),profileKey:'fixture',d:initial.items.a.data,
 strideFilterDismissedStarts:x=>x,strideBackupData:x=>x,StrideCreations:{rebind(){}},
 document:{getElementById:()=>null},bootProfile(){},crypto:{randomUUID:()=> 'restored'},
 localStorage:{value:JSON.stringify(initial),setItem(k,val){this.value=val}},
 confirm(){const disk=JSON.parse(context.localStorage.value);disk.items.b.data.history.push({id:'B-new',kg:19});context.localStorage.value=JSON.stringify(disk);return true;}
};
(async()=>{vm.createContext(context);await vm.runInContext(source+'\nstrideRestoreAll({version:1,items:[{name:"copy",data:{history:[]}}]})',context);const after=JSON.parse(context.localStorage.value);assert(after.items.restored);const concurrentPreserved=after.items.b.data.history.some(x=>x.id==='B-new');console.log(JSON.stringify({exactFunctionSHA256:sha,mode:'VM / fictitious storage and confirm stub',restoredAdded:!!after.items.restored,concurrentNeighborEntryPreserved:concurrentPreserved,expected:true,verdict:concurrentPreserved?'pass':'FAIL'}));assert.equal(concurrentPreserved,true,'restauration a écrasé une écriture concurrente du profil B');})().catch(e=>{console.error(e.message);process.exitCode=1;});
