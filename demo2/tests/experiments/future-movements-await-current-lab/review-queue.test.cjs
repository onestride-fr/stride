'use strict';
const assert=require('node:assert/strict');
const d=require('./review-queue.json');
assert.equal(d.state,'blocked_by_existing_illustration_reviews');
assert.equal(d.publishable,false);
assert.equal(d.activateInCoach,false);
assert.equal(d.preserveActiveCatalogue,true);
const ids=new Set(d.movements.map(x=>x.identity));
assert.equal(ids.size,d.movements.length);
for(const x of d.movements){
 assert(x.label&&x.category&&x.poses.length>=2&&x.check.length>=2);
 assert.deepEqual(x.scope,['Salle','Maison']);
 assert(x.links.every(id=>id!==x.identity&&ids.has(id)));
 assert.equal(x.copyPriorLoad,false);
 assert.deepEqual(x.approvedAssets,[]);
 assert(!d.existingEntriesToVerifyBeforeAnyRedraw.includes(x.identity));
}
const bank=d.movements.filter(x=>x.labKey);
assert.equal(bank.length,1);
assert.equal(bank[0].labKey,'future-bench-incline-pushup');
assert.equal(bank[0].assetAction,'reuse_existing_lab_entry_after_gate');
assert.equal(d.movements.filter(x=>x.category==='pushH').length,3);
assert.equal(d.movements.find(x=>x.category==='hipExt').repUnit,'répétitions par côté');
console.log('PASS : quatre fiches préparatoires, aucun visuel approuvé ni activation ; une référence Lab réutilisée.');
