'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs');
const [a,b]=process.argv.slice(2).map(p=>JSON.parse(fs.readFileSync(p,'utf8')));
assert.equal(a.hash,'4585864acae564680296dd2150dd565d80469035f0d1aba4eecc64aa72a582db');assert.equal(b.hash,'f8c8452921e4146024d8388c4aa938c548a3e2488a940d2e9bd5f04e598a68a9');
assert.equal(Object.keys(a.results).length,7);
for(const k of Object.keys(a.results))assert.deepEqual(a.results[k],b.results[k],k);
assert.deepEqual(Object.keys(b.results.auxiliary),['queue','gym','legacy']);console.log('Native state parity: 7 classical scenarios; 3 auxiliary fault cases');
