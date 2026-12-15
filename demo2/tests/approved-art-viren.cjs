'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),
 crypto=require('node:crypto'),assert=require('node:assert/strict');
const root=process.argv[2]||path.resolve(__dirname,'..'),art=path.join(root,'exercise-art');
const folder='lab-192294-viren';
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const lock=JSON.parse(fs.readFileSync(path.join(art,folder,'manifest.json'),'utf8'));
assert.equal(lock.sourceCommit,'fdfd4542e4f64129ecee6189f043741a871e0759');
assert.deepEqual(Object.keys(lock.avatars),['emerald-h']);
const atlas=fs.readFileSync(path.join(root,'stride-exercise-avatar-approved-viren.js'));
assert.equal(sha(atlas),lock.atlasSha256);
const ctx={window:{}};vm.runInNewContext(atlas.toString(),ctx,{timeout:1000});
const packs=ctx.window.STRIDE_DEMO_APPROVED_CHARACTER_ART_VIREN;
assert.deepEqual(Object.keys(packs),['emerald-h']);
const {entries,files,pathRelative}=packs['emerald-h'];
assert.equal(pathRelative,true);assert.equal(Object.keys(entries).length,112);
assert.deepEqual(Object.keys(entries).sort(),Object.keys(lock.avatars['emerald-h']).sort());
assert.equal(lock.avatars['emerald-h'].stepup,10);
const p=entries.stepup;
assert.deepEqual(Array.from(p,x=>x[5]),['Départ au sol','Appui côté A','Debout sur la marche','Appui côté A','Départ au sol','Appui côté B','Debout sur la marche','Appui côté B']);
assert.equal(new Set(p.map(x=>x.slice(0,5).join(','))).size,4);
for(const [a,b] of [[0,4],[1,3],[2,6],[5,7]])assert.equal(p[a].join(','),p[b].join(','));
for(const k of ['bike','ergellip','cardio-2'])assert.equal(entries[k].length,1,k);
const all=[...new Set(Object.values(entries).flat().map(x=>x[0]))].sort();
assert.deepEqual(all,[...files].sort());assert.deepEqual(all,Object.keys(lock.files).sort());
const newAssets=all.filter(f=>f.startsWith(folder+'/'));
assert.equal(newAssets.length,12);assert.equal(all.length,109);
assert.deepEqual(newAssets.map(f=>path.basename(f)).sort(),fs.readdirSync(path.join(art,folder)).filter(f=>f!=='manifest.json').sort());
const approval=[];
for(const [name,digest] of Object.entries(lock.files)){
 assert(/^(?:viren-v1|lab-192294-viren)\/emerald-[a-zA-Z0-9-]+\.webp$/.test(name));
 const b=fs.readFileSync(path.join(art,name));
 assert.equal(b.toString('ascii',0,4),'RIFF');assert.equal(b.toString('ascii',8,12),'WEBP');
 assert.equal(sha(b),digest,name);approval.push([path.basename(name),digest]);
}
approval.sort((a,b)=>a[0]<b[0]?-1:a[0]>b[0]?1:0);
assert.equal(sha(JSON.stringify(approval)),lock.labSeal.assetsSha256);
console.log('Viren seul : 112 fiches, 109 WebP vérifiés par le sceau Lab, 97 réutilisés et 12 nouveaux. Step : quatre poses, huit étapes exactes.');
