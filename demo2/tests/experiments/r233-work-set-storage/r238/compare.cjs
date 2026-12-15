'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs');
const [a,b]=process.argv.slice(2).map(p=>JSON.parse(fs.readFileSync(p,'utf8')));
assert.equal(a.hash,'7fdcd67d16a8ad262456ff495445fa35fb74fd727c368fb7377f374b7ddfefb8');assert.equal(b.hash,'96ce48d0d4151e4e0dce8050f786a8b74c6152e2522f1e6131c864cc3a23afec');
assert.equal(Object.keys(a.results).length,7);
for(const k of Object.keys(a.results))assert.deepEqual(a.results[k],b.results[k],k);
assert.deepEqual(Object.keys(b.results.auxiliary),['queue','gym','legacy']);console.log('Native state parity: 7 classical scenarios; 3 auxiliary fault cases');


