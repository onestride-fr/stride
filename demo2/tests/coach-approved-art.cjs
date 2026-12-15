'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),
 crypto=require('node:crypto'),assert=require('node:assert/strict');
const root=process.argv[2]||path.resolve(__dirname,'..');
const dir=path.join(root,'exercise-art','viren-v1');
const manifest=JSON.parse(fs.readFileSync(path.join(dir,'manifest.json')));
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
assert.equal(manifest.sourceCommit,'d7d9785cf7518161d1e0c1798458814da8144d23');
const atlasSource=fs.readFileSync(path.join(root,'stride-exercise-avatar-atlas.js'));
assert.equal(sha(atlasSource),manifest.atlasSha256);
const ctx={window:{}};vm.runInNewContext(atlasSource.toString(),ctx,{timeout:1000});
assert(ctx.window.STRIDE_DEMO_EXERCISE_ATLAS.trxpress && ctx.window.STRIDE_DEMO_EXERCISE_ATLAS.trxrow);
const entries=Object.values(ctx.window.STRIDE_DEMO_EXERCISE_ATLAS);
assert.equal(entries.length,manifest.entries);
const names=[...new Set(entries.map(([n])=>n))].sort();
assert.deepEqual(names,Object.keys(manifest.files).sort());
for(const f of names){
 assert(/^emerald-[a-zA-Z0-9._-]+\.webp$/.test(f));
 const bytes=fs.readFileSync(path.join(dir,f));
 assert.equal(bytes.toString('ascii',0,4),'RIFF');
 assert.equal(bytes.toString('ascii',8,12),'WEBP');
 assert.equal(sha(bytes),manifest.files[f],f);
}
console.log('Coach Démo : '+entries.length+' fiches et '+names.length+' WebP approuvés, présents et exacts.');

if(fs.existsSync(path.join(root,'stride-exercise-avatar-approved-pair.js')))require('./approved-art-pair.cjs');

if(fs.existsSync(path.join(root,'stride-exercise-avatar-approved-lab290.js')))require('./approved-art-lab290.cjs');

if(fs.existsSync(path.join(root,'stride-exercise-avatar-approved-azura.js')))require('./approved-art-azura.cjs');
