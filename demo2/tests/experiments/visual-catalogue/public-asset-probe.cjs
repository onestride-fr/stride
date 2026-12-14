'use strict';
// Five previously approved actual Lab asset bytes are used only as local
// fixtures. No production manifest or active exercise is created.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {localInspector,inspectWebP}=require('./asset-inspect.cjs');
const {createGate,avatarFor,THEMES,AVATARS}=require('./visual-gate.cjs');
const root=path.resolve(process.argv[2]||path.join(__dirname,'fixture'));
const shell=fs.readFileSync(process.argv[3]||path.join(__dirname,'r217/index.html'),'utf8');
const map=Object.fromEntries([...shell.match(/const strideAvatarNames=\{([\s\S]+?)\n\};/)[1].matchAll(/([a-z]+):\{female:'([^']+)',male:'([^']+)'\}/g)].map(([,t,f,h])=>[t,[f,h]]));
assert.deepEqual(Object.keys(map).sort(),Object.keys(THEMES).sort());
const ids=Object.keys(map).flatMap(theme=>['female','male'].map(c=>avatarFor(theme,c)));
assert.equal(new Set(ids).size,20);assert(ids.every(x=>AVATARS.has(x)));
assert.equal(avatarFor('bogus','male'),null);assert.equal(avatarFor('green',null),null);
const hashes={
 'bench-incline-pushup':'52d1c0ea0bd0e8929d7d37ab5a87b9202c0bd96535b12c8086345b50c8a48d6b',
 'db-pullover-bench':'a4e6220cf4ab11a2ccc8e12e38afd213ec18d240576bdc0648b7ec5740e5a060',
 'parallel-bar-dips':'7001ba24b8054048958680fa88bc600ba28f9b153cf09f0050d244110b2b0b94',
 'rear-fly-db':'7ce7dfae8bb0e5c3eacb1f214dc1536780625a6df68f28f54fde7788b7ace407',
 'spider-curl-db':'1731fd863a9ae181e3b9eda0597bbeab1a0a521d23c93703edfd21cd59edc20b'
};
const inspect=localInspector(root);
const approved=Object.entries(hashes).map(([exercise,sha256])=>{
 const rel=`exercise-avatar-assets/emerald-h/${exercise}-r2.webp`, found=inspect(rel);
 assert(found);assert.equal(found.sha256,sha256);assert.equal(found.width,found.height*2);
 const buf=fs.readFileSync(path.join(root,rel));assert.equal(inspectWebP(buf.subarray(0,-1)),null);
 const corrupt=Buffer.from(buf);corrupt.write('RIFF',8,'ascii');assert.equal(inspectWebP(corrupt),null);
 return {exercise,avatar:'emerald-h',revision:2,status:'ok',images:[{role:'primary',path:rel,columns:2,...found}]};
});
assert.equal(inspect('../outside.webp'),null);
const g=createGate({edition:'demo',build:'r901',legacy:['press'],candidates:approved.map(({exercise})=>({exercise,enabled:true,revisions:{'emerald-h':2}})),
 manifest:{edition:'demo',build:'r901',approved},inspect});
let cases=0;
for(const avatar of ids)for(const {exercise} of approved)for(const path of ['preview','launch','substitute']){
 assert.equal(g.allow(exercise,{avatar,path,sportEligible:true}),avatar==='emerald-h');
 assert(g.allow('press',{avatar,path,sportEligible:true}));cases++;
}
console.log(JSON.stringify({scopedPublicAssetFiles:approved.length,decode:'WebP structure, dimensions, digest',activeAppPaletteIds:ids.length,activationDecisions:cases,enabledInApp:false}));
