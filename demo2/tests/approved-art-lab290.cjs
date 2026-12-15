'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),
 crypto=require('node:crypto'),assert=require('node:assert/strict');
const root=process.argv[2]||path.resolve(__dirname,'..'),art=path.join(root,'exercise-art');
const lock=JSON.parse(fs.readFileSync(path.join(art,'lab-192290','manifest.json'),'utf8'));
const gitHash=(b)=>crypto.createHash('sha1').update('blob '+b.length+'\0').update(b).digest('hex');
assert.equal(lock.sourceCommit,'042497dd514495f59de2bd50de0771a8b049e3da');
const atlasSource=fs.readFileSync(path.join(root,'stride-exercise-avatar-approved-lab290.js'));
assert.equal(gitHash(atlasSource),lock.atlasBlob);
const ctx={window:{}};vm.runInNewContext(atlasSource.toString(),ctx,{timeout:1000});
const packs=ctx.window.STRIDE_DEMO_APPROVED_CHARACTER_ART_LAB290;
assert.deepEqual(Object.keys(packs).sort(),['amethyst-f','emerald-h']);
const expected=['Départ au sol','Appui côté A','Debout sur la marche','Appui côté A','Départ au sol','Appui côté B','Debout sur la marche','Appui côté B'];
const all=new Set();
for(const [k,v] of Object.entries(packs)){
 const p=v.entries.stepup;
 assert.equal(Object.keys(v.entries).length,112);
 assert.deepEqual(Object.keys(v.entries).sort(),Object.keys(lock.avatars[k]).sort());
 assert.equal(lock.avatars[k].stepup,k==='emerald-h'?10:4);
 assert(v.pathRelative);
 assert.equal(p.length,8);
 assert.deepEqual(p.map(x=>x[5]).join(','),expected.join(','));
 assert.equal(new Set(p.map(x=>x.slice(0,5).join(','))).size,4);
 for(const [a,b] of [[0,4],[1,3],[2,6],[5,7]])assert.equal(p[a].join(','),p[b].join(','));
 for(const name of ['bike','ergellip','cardio-2'])assert.equal(v.entries[name].length,1,k+':'+name);
 assert.deepEqual([...new Set(Object.values(v.entries).flat().map(x=>x[0]))].sort(),[...v.files].sort());
 assert.equal(v.files.length,k==='emerald-h'?109:110);
 for(const f of v.files){assert(f.startsWith('lab-192290/'+(k==='emerald-h'?'emerald-':'amethyst-f-'))||k==='emerald-h'&&f.startsWith('viren-v1/emerald-'));all.add(f);}
}
assert.equal(all.size,219);
assert.deepEqual([...all].sort(),Object.keys(lock.files).sort());
assert.equal([...all].filter(f=>f.startsWith('lab-192290/')).length,122);
for(const [name,sha] of Object.entries(lock.files)){
 assert(/^(?:viren-v1|lab-192290)\/[a-zA-Z0-9-]+\.webp$/.test(name));
 const b=fs.readFileSync(path.join(art,name));
 assert.equal(b.toString('ascii',0,4),'RIFF');assert.equal(b.toString('ascii',8,12),'WEBP');
 assert.equal(gitHash(b),sha,name);
}
console.log('Viren et Vespera : 224 fiches, 219 objets vérifiés, 97 réutilisés et 122 copie(s) locale(s). Montée sur step : quatre poses, huit étapes exactes.');
