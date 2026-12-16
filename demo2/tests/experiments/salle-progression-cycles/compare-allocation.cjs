// Reuse the frozen archive's fixtures, clock, dose/budget and safety assertions.
// Its own acceptance test targets an accessory swap and runs separately.
'use strict';
const {execFileSync} = require('node:child_process');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const archive = 'ff66af5c8bb39b599e4d46623792a4fa38e6720e:demo2/tests/experiments/coach-complements-r240/matrix.cjs';
const source = execFileSync('git',['show',archive],{encoding:'utf8'});
const end = source.indexOf('const stock=load(process.argv[2])');
assert(end>0);
const load = vm.runInThisContext('(function(require){'+source.slice(0,end)+'; return load;})')(require);
const stock = load(process.argv[2]);
const candidate = load(process.argv[3]);
assert.equal(stock.sha,'908b65cbb98e1f0e25ae6f5455ee28c57cd3d4b4dcbd549191204d68f21edbed');
assert.deepEqual(candidate.out,stock.out);
console.log(JSON.stringify({cohorts:stock.out.length,positions:stock.out.reduce((n,x)=>n+x.slots.length,0),stock:stock.sha,candidate:candidate.sha}));
