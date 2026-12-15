'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),crypto=require('node:crypto'),assert=require('node:assert/strict');
const root=process.argv[2]||path.resolve(__dirname,'..'),art=path.join(root,'exercise-art'),folder='lab-192295-azura';
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const lock=JSON.parse(fs.readFileSync(path.join(art,folder,'manifest.json'),'utf8'));
assert.equal(lock.sourceCommit,'8f3cca0be5144f4168528cf62a0d287afab54470');
assert.deepEqual(Object.keys(lock.avatars),['sapphire-f']);
const atlas=fs.readFileSync(path.join(root,'stride-exercise-avatar-approved-azura.js'));
assert.equal(sha(atlas),lock.atlasSha256);
const ctx={window:{}};vm.runInNewContext(atlas.toString(),ctx,{timeout:1000});
const packs=ctx.window.STRIDE_DEMO_APPROVED_CHARACTER_ART_AZURA;
assert.deepEqual(Object.keys(packs),['sapphire-f']);
const {entries,files,pathRelative}=packs['sapphire-f'];
assert.equal(pathRelative,true);assert.equal(Object.keys(entries).length,112);
assert.deepEqual(Object.keys(entries).sort(),Object.keys(lock.avatars['sapphire-f']).sort());
assert.equal(lock.avatars['sapphire-f'].stepup,4);assert.equal(lock.avatars['sapphire-f']['reverse-lunge'],3);
for(const [id,labels,poses] of [
 ['stepup',['Départ au sol','Appui côté A','Debout sur la marche','Appui côté A','Départ au sol','Appui côté B','Debout sur la marche','Appui côté B'],4],
 ['reverse-lunge',['Centre','Côté A','Centre','Côté B'],3]
]){
 const p=entries[id];assert.deepEqual(Array.from(p,x=>x[5]),labels);
 assert.equal(new Set(p.map(x=>x.slice(0,5).join(','))).size,poses);
 assert.equal(p[0].join(','),p[id==='stepup'?4:2].join(','));
}
for(const k of ['bike','ergellip','cardio-2'])assert.equal(entries[k].length,1,k);
const all=[...new Set(Object.values(entries).flat().map(x=>x[0]))].sort();
assert.deepEqual(all,[...files].sort());assert.deepEqual(all,Object.keys(lock.files).sort());
assert.deepEqual(all.map(f=>path.basename(f)),fs.readdirSync(path.join(art,folder)).filter(f=>f!=='manifest.json').sort());
const seal=[];
for(const [name,digest] of Object.entries(lock.files)){
 assert(/^lab-192295-azura\/sapphire-f-[a-zA-Z0-9-]+\.webp$/.test(name));
 const b=fs.readFileSync(path.join(art,name));
 assert.equal(b.toString('ascii',0,4),'RIFF');assert.equal(b.toString('ascii',8,12),'WEBP');
 assert.equal(sha(b),digest,name);seal.push([path.basename(name),digest]);
}
seal.sort((a,b)=>a[0]<b[0]?-1:a[0]>b[0]?1:0);
assert.equal(sha(JSON.stringify(seal)),lock.labSeal.assetsSha256);
console.log('Azura : 112 fiches, '+all.length+' images exactes; step r4 depuis le sol et fente r3 avec retour au centre.');
