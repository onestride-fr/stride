'use strict';
const fs=require('node:fs'),strict=require('node:assert/strict');
const [a,b]=process.argv.slice(2).map(p=>JSON.parse(fs.readFileSync(p)));
strict.equal(a.sourceHash,'4585864acae564680296dd2150dd565d80469035f0d1aba4eecc64aa72a582db');
strict.equal(b.sourceHash,'dcb4d8dc5c3acec970c9dd8e4cd996bc956685e5218fdb983e6a30b56a566564');
for(const k of ['fatigue','safety','eventChoice','outOfScope'])strict.deepEqual(a.rows[0][k],b.rows[0][k],k);
for(const g of ['glutes','chest']){
 const ref=a.rows[0][g].at(-1),draft=b.rows[0][g].at(-1);
 strict.equal(ref.i,3);strict.equal(ref.completed,4);strict.deepEqual(ref.direct,[]);
 strict.equal(draft.i,3);strict.equal(draft.completed,3);strict.equal(draft.prior.reason,'priority_unavailable');
 strict.equal(draft.attempts.length,3);strict.equal(draft.continueVisible,false);strict.equal(draft.unchanged,true);
 for(const buttons of draft.attempts){strict(buttons.some(b=>b.startsWith('Suivre le conseil')));strict(!buttons.some(b=>b.includes('Continuer ma séance')));}
}
strict.equal(b.rows[0].safety.state,'stop');strict.equal(b.rows[0].eventChoice.advice,'event_day');
strict.equal(b.rows[0].outOfScope.length,7);
console.log('PASS: two verified release-blocking loops and unchanged controls');
