const fs=require('node:fs'),assert=require('node:assert/strict');
const [mode,file]=process.argv.slice(2);
const {base:a,candidate:b}=JSON.parse(fs.readFileSync(file));
assert.equal(a.length,b.length);
assert(a.every(x=>x.finish==='finished')&&b.every(x=>x.finish==='finished'));
if(mode!=='positive'){
 assert.deepEqual(b.map(x=>x.original),a.map(x=>x.original));
 assert(!b.some(x=>x.previewExplained));
 if(mode==='prior-replaced')assert.deepEqual(b[3].replacements,['lyingham']);
 return;
}
assert.equal(b.length,8);
assert(b[3].previewExplained&&b[3].firstCurlWeight.some(x=>x.slot===4&&x.k==='lyingham'&&x.initial==='0'));
assert(a[3].firstCurlWeight.some(x=>x.slot===4&&x.k==='ham'&&x.initial==='30'));
for(let i=0;i<8;i++){
 assert.deepEqual(b[i].original.map(k=>k==='lyingham'?'ham':k),a[i].original);
 for(const k of b[i].original)assert.deepEqual(b[i].prescriptions[k],a[i].prescriptions[k==='lyingham'?'ham':k]);
}
for(const i of [3,5,7])for(const k of ['hip','leg'])assert(b[i].prescriptions[k].sets>=2);

