'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),
 crypto=require('node:crypto'),assert=require('node:assert/strict');
const root=process.argv[2]||path.resolve(__dirname,'..'),dir=path.join(root,'exercise-art','lab-192287');
const lock=JSON.parse(fs.readFileSync(path.join(dir,'manifest.json'),'utf8'));
const gitHash=(b)=>crypto.createHash('sha1').update('blob '+b.length+'\0').update(b).digest('hex');
assert.equal(lock.sourceCommit,'c23ff3c8a8e604fa0af7ead1b649da7120e3f44e');
const source=fs.readFileSync(path.join(root,'stride-exercise-avatar-approved-pair.js'));
assert.equal(gitHash(source),lock.atlasBlob);
const ctx={window:{}};vm.runInNewContext(source.toString(),ctx,{timeout:1000});
const packs=ctx.window.STRIDE_DEMO_APPROVED_CHARACTER_ART;
assert.deepEqual(Object.keys(packs).sort(),['amethyst-h','emerald-f']);
assert.deepEqual(Object.keys(lock.files).sort(),fs.readdirSync(dir).filter(x=>x.endsWith('.webp')).sort());
assert.equal(Object.keys(lock.files).length,218);
for(const [a,pack] of Object.entries(packs)){
 assert.equal(Object.keys(pack.entries).length,112);
 assert.deepEqual(Object.keys(pack.entries).sort(),Object.keys(lock.avatars[a]).sort());
 assert.equal(pack.files.length,109);
 assert(!Object.keys(pack.entries).some(k=>k.startsWith('future-')));
 for(const k of ['bike','ergellip','cardio-2'])assert.equal(pack.entries[k].length,1,a+':'+k);
 for(const k of ['bird','strideCorePlay-2','dead','stepup','strideBox','reverse-lunge','split-squat']){
  const poses=pack.entries[k];assert.equal(poses.map(p=>p.at(-1)).join(','),'Centre,Côté A,Centre,Côté B',a+':'+k);
  assert.equal(poses[0].join(','),poses[2].join(','));
  assert.notEqual(poses[1][0],poses[3][0]);
 }
 assert.deepEqual([...new Set(Object.values(pack.entries).flat().map(x=>x[0]))].sort(),[...pack.files].sort());
 for(const key of pack.files){
  assert(key.startsWith(a+'-'));const b=fs.readFileSync(path.join(dir,key));
  assert.equal(b.toString('ascii',0,4),'RIFF');
  assert.equal(b.toString('ascii',8,12),'WEBP');
  assert.equal(gitHash(b),lock.files[key],key);
 }
}
console.log('Sylva + Noctis : 224 fiches, 218 WebP du commit Lab exact et révisions actives verrouillées.');
