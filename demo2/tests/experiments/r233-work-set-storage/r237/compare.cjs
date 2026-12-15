'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs');
const [a,b]=process.argv.slice(2).map(p=>JSON.parse(fs.readFileSync(p,'utf8')));
assert.equal(a.hash,'87300d44d52853863ae602f89bb4760333965ff3535f05f5bf07029ab40a003d');assert.equal(b.hash,'88e22a9356daa727241a456ea4ecaeb8db4e487afe854491136d69d14ff9ed7b');
assert.equal(Object.keys(a.results).length,7);
for(const k of Object.keys(a.results))assert.deepEqual(a.results[k],b.results[k],k);
assert.deepEqual(Object.keys(b.results.auxiliary),['queue','gym','legacy']);console.log('Native state parity: 7 classical scenarios; 3 auxiliary fault cases');

