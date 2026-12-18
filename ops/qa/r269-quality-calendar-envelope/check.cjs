'use strict';
const assert=require('node:assert/strict'), crypto=require('node:crypto'),fs=require('node:fs');
const raw=require('./stock.cjs'), v=require('./calendar.cjs');
const sha=crypto.createHash('sha256').update(fs.readFileSync(require.resolve('./stock.cjs'))).digest('hex');
assert.equal(sha,'13ca7894f6d6574885a8c51daa7c20b3968ad4174983eb0447134b64cb4032ba');
const cases=[];
const test=(name,fn)=>{fn();cases.push(name);};
for(const n of [3,5,6,7]){
 const base=Array.from({length:n},(_,i)=>i);
 const p={name:'Profil fictif',data:{photos:['NEVER_EXPORT'],photo:'NEVER_EXPORT',history:[{programId:'fixture',plan:['row'],logs:[{k:'row',kg:20,reps:10}]}],program:{id:'fixture',frequency:n,weeks:3,total:3*n,completed:n},active:{start:10,rest:1150,pausedMs:75,i:0,s:1,plan:['row'],logs:[{k:'row',kg:25,reps:10}],programId:'fixture',sessionNumber:n+1}}};
 const originals=Array.from({length:7},(_,i)=>i<n?n+i:null);
 const move=originals.slice();
 if(n<7){move[6]=move[1];move[1]=null;}else [move[1],move[6]]=[move[6],move[1]];
 const e={preferredDays:base,program:{id:'fixture',frequency:n,weeks:3,baseDays:base,overrides:[{week:1,days:move}],privateToken:'NEVER_EXPORT'}};
 const enc=()=>v.snapshot(p,e,100);
 test(n+' séances : une seule semaine',()=>{
   const p0=structuredClone(p);const saved=enc();
   const out=v.restore(JSON.parse(JSON.stringify(saved)));
   assert.deepEqual(p,p0);assert.deepEqual(out.calendar.program.overrides,[{week:1,days:move}]);
   assert.deepEqual(out.calendar.program.baseDays,base);assert.equal(out.profile.data.program.completed,n);
   assert.equal(out.profile.data.active,null);assert.equal(raw.unpackWorkout(out.profile.data.strideBackupRecovery,200).logs[0].kg,25);
   assert.deepEqual(out.profile.data.history,raw.restore(raw.snapshot(p,100)).data.history);
   assert.ok(!JSON.stringify(saved).includes('NEVER_EXPORT'));
 });
 test(n+' séances : ancienne version refusée sans perte silencieuse',()=>{
   assert.throws(()=>raw.restore(enc()),/incompatible/);
   assert.equal(v.restore(raw.snapshot(p,100)).calendar.program,null);
 });
 test(n+' séances : ne pas déplacer la séance en cours',()=>{
   const map=new Map([[1,originals]]);map.activeOrdinal=n;
   assert.doesNotThrow(()=>v.checked(e,p.data.program,map));
   const bad=structuredClone(e);[bad.program.overrides[0].days[0],bad.program.overrides[0].days[6]]=[bad.program.overrides[0].days[6],bad.program.overrides[0].days[0]];
   assert.throws(()=>v.checked(bad,p.data.program,map),/incompatible/);
 });
 test(n+' séances : ne pas modifier la première semaine terminée',()=>{
   const old=Array.from({length:7},(_,i)=>i<n?i:null), shifted=old.slice();
   [shifted[0],shifted[6]]=[shifted[6],shifted[0]];
   const mod=structuredClone(e);mod.program.overrides=[{week:0,days:shifted}];
   assert.throws(()=>v.checked(mod,p.data.program,new Map([[0,old]])),/incompatible/);
 });
 test(n+' séances : la nouvelle sauvegarde préserve le brouillon parqué',()=>{
   const saved=enc(), restored=v.restore(saved);
   const again=v.snapshot(restored.profile,restored.calendar,300);
   assert.deepEqual(again.payload.data.strideBackupRecovery,restored.profile.data.strideBackupRecovery);
   assert.deepEqual(raw.unpackWorkout(again.payload.data.strideBackupRecovery,400),raw.unpackWorkout(saved.payload.data.strideBackupRecovery,400));
   assert.equal(raw.unpackWorkout(again.payload.data.strideBackupRecovery,400).rest,1450);
 });
 test(n+' séances : retirer une exception ne déplace pas la séance ouverte',()=>{
   const prior=originals.slice();
   [prior[0],prior[6]]=[prior[6],prior[0]];
   const m=new Map([[1,prior]]);m.activeOrdinal=n;
   const mod=structuredClone(e);mod.program.overrides=[];
   assert.throws(()=>v.checked(mod,p.data.program,m),/incompatible/);
 });
 test(n+' séances : refuser doublon et index d’une autre semaine',()=>{
   for(const k of [n,0]){const bad=structuredClone(e);bad.program.overrides[0].days[6]=k;assert.throws(()=>v.snapshot(p,bad,100),/incompatible/);}
 });
 test(n+' séances : refuser un calendrier d’un autre programme',()=>{
   const bad=enc();bad.calendar.program.id='different';assert.throws(()=>v.restore(bad),/incompatible/);
 });
}
test('ancien format : aucune préférence de date inventée',()=>{
 const p={name:'Fictif',data:{history:[]}};
 assert.deepEqual(v.restore(raw.snapshot(p,100)).calendar,{preferredDays:null,program:null});
});
test('plafond UTF-8 pris sur l’enveloppe entière, sans tronquer',()=>{
 const p={name:'Fictif',data:{history:[{logs:[{k:'é'}]}]}};
 const e={preferredDays:[1],program:null};
 const bytes=x=>new TextEncoder().encode(JSON.stringify(x)).length;
 const k=220000-bytes(v.snapshot(p,e,100));p.data.history[0].logs[0].k+='x'.repeat(k);
 assert.equal(bytes(v.snapshot(p,e,100)),220000);
 p.data.history[0].logs[0].k+='x';
 assert.throws(()=>v.snapshot(p,e,100),/volumineuse/);
 assert.equal(bytes(v.snapshot({name:p.name,data:{history:[]}},e,100))<220000,true);
});
console.log(JSON.stringify({sha,passed:cases.length,cases},null,2));
