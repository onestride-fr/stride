'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=process.argv[2]||path.resolve(__dirname,'..'),html=fs.readFileSync(path.resolve(root,'index.html'),'utf8');
const range=html.match(/function strideUseHomeSuspensionPush\([\s\S]*?\n\}/)?.[0];
assert(range);
let age=38,gear=['trxrow','trxpress'];const d={level:'regular'};
const use=vm.runInNewContext(range+';strideUseHomeSuspensionPush',{strideAge:()=>age,safeAvailable:k=>gear.includes(k),d});
const base={};
assert(use(base,'balanced',30,'classic',true));
d.level='advanced';assert(use(base,'muscle',45,'classic',true));
for(const [p,g,n,m,c] of [
 [base,'muscle',29,'classic',true],[base,'muscle',45,'mixed',true],[base,'muscle',45,'classic',false],
 [base,'endurance',45,'classic',true],[{onceKind:'fullA'},'muscle',45,'classic',true],[{trial:true},'muscle',45,'classic',true],
 [{secondary:['arms']},'muscle',45,'classic',true]
])assert(!use(p,g,n,m,c));
for(const f of ['coachRestrictions','movementRestrictions','painExcluded']){
 d[f]=['declared'];assert(!use(base,'muscle',45,'classic',true));delete d[f];
}
for(const a of [null,17]){age=a;assert(!use(base,'muscle',45,'classic',true));}
age=38;d.level='beginner';assert(!use(base,'muscle',45,'classic',true));d.level='regular';
for(const keys of [[],['trxrow'],['trxpress'],['trxrow','trxpress','dbpress']]){
 gear=keys;assert(!use(base,'muscle',45,'classic',true));
}
console.log('Coach sangles Maison : 19 contrôles du matériel, âge, priorité, prudence et niveau.');
