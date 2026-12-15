'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),assert=require('node:assert/strict');
const {patch,exactR81}=require('../stage.cjs');
const R81={version:'1.2.21',revision:'r81',shell:'stride-officiel-shell-v1.2.21-r81-art',files:{
 'index.html':'458c5a2f202912ccef1b2cb22893cf4d4d9685d3c3d886f848a5e8d976e5abe9',
 'sw.js':'a7a65e320c434f82a631d9e7c6defb50d4697548d249b1ed4a49b0207cf9d2e3',
 'VERSION':'595ad39683176a1a97a7243bec5c87bb5de2f2d6a88510e7973958945b978478',
 'BUILD_REVISION':'bf5ac1b313d4ea5d5390d6f5ba827845f5980afead790e871f1f04c2e8a3168e',
 'CHANGELOG.md':'87ff9375ea7656722dfaa5b5ba140c766801d2e2970039992f8609dc569fe6dc',
 'release-history.json':'126318a4e39bbcd464b1fe2d487f07a4ca85d94e38d6e67d6e4568ba8d217da1',
 'stride-official-art-r80.3e83c27f0c2e.js':'3e83c27f0c2e68f1b20f5865ff47289083ef20c99e0663d014069ff79471ceac',
 'stride-official-art-r81.29f205f1b1ff.js':'29f205f1b1ff24a06900475e5af4e3afa0d64ee1e4ca823a6948e5cd0b381c92',
 'stride-session-ui.7c1ddae78177.js':'7c1ddae78177965b5bf4c17afa94369404146ebe17e798d8a4d5e06442fdb9b8',
 'stride-offline-media.c0ae95999f9e.js':'c0ae95999f9e5f847efb6dbd965640f58af41c4ebedfe566b8c6f091aca97dcc',
 'exercise-art/approved-r80/manifest.json':'e6fd445e1274711d482cff58f8609789133415adb336614242e667c319f9192b',
 'exercise-art/approved-r81/manifest.json':'a697bfddd6944f7f1db34801f9b7cc761c5b28dd53506d84223d3753360728f2',
 'connected-entry.bundle.mjs':'b22ff09e2c6799b766a359b52db3e1a4b65b12f4884c11faa48c0a8346c89a93',
 'manifest.webmanifest':'7da1ed219ba174357d7c767c760af20cd6d5b93f75173d3af34426569cc41229',
 'stride-coach-stock.0944b0f6058e.js':'0944b0f6058ea6b8aaa140c4139aa4b78af5e7ea7070b231cacd1d9cf9db9dad'
}};
const PRE={version:'1.2.22',revision:'r82',shell:'stride-officiel-shell-v1.2.22-r82-art-cooldown'};
const NOTES=[
 'Si le travail principal est terminé, tu peux passer le retour au calme sans que ta séance soit classée partielle.',
 'Le journal conserve le temps réellement effectué. Une séance incomplète le reste, et les consignes de sécurité ne changent pas.'
];
const paths=['BUILD_REVISION','CHANGELOG.md','VERSION','index.html','release-history.json','sw.js'];
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const read=(dir,f)=>fs.readFileSync(path.join(dir,f),'utf8');
const hs=(dir,f)=>sha(fs.readFileSync(path.join(dir,f)));
function one(s,a,b){assert.equal(s.split(a).length,2,a);return s.replace(a,()=>b);}
function list(root,sub=''){
 const r=[];
 for(const entry of fs.readdirSync(path.join(root,sub),{withFileTypes:true})){
  const rel=path.join(sub,entry.name);assert(!entry.isSymbolicLink(),'Unexpected linked resource '+rel);
  if(entry.isDirectory())r.push(...list(root,rel));else{assert(entry.isFile(),rel);r.push(rel);}
 }
 return r.sort();
}
function snapshot(root){return Object.fromEntries(list(root).map(f=>[f,hs(root,f)]));}
function validate(base,fixture){
 for(const [f,v] of Object.entries(R81.files))assert.equal(hs(base,f),v,f);
 const shellSources=read(base,'sw.js').match(/\.addAll\((\[[^]*?\])\)/)[1];
 for(const x of require('node:vm').runInNewContext(shellSources).filter(x=>x!=='./')){
  const p=x.split('?')[0].replace(/^\.\//,'');
  assert(fs.statSync(path.join(base,p)).isFile(),'Missing actual SW shell asset '+x);
 }
 const art=[];
 for(const [pack,expected,sample] of [['approved-r80',393,'emerald-f-press-r1.webp'],['approved-r81',99,'sapphire-f-press-r1.webp']]){
  const dir='exercise-art/'+pack,manifest=JSON.parse(read(base,dir+'/manifest.json')).files;
  assert.equal(Object.keys(manifest).length,expected,pack);
  const names=fs.readdirSync(path.join(base,dir)).filter(x=>x.endsWith('.webp')).sort();
  if(!fixture)assert.deepEqual(names,Object.keys(manifest).sort(),pack+' full approval-asset gate');
  assert(names.includes(sample),pack+' cache sample');
  for(const name of names){assert(/^[a-zA-Z0-9-]+\.webp$/.test(name));assert.equal(hs(base,dir+'/'+name),manifest[name]);}
  art.push({pack,present:names.length,expected,sample:dir+'/'+sample,sha:manifest[sample]});
 }
 return art;
}
function build(base,out,fixture=false){
 assert(!fs.existsSync(out),'Never overwrite an existing build');
 assert(/^\.\.(?:[\\/]|$)/.test(path.relative(path.resolve(base),path.resolve(out))),'Output must be outside input tree');
 const art=validate(base,fixture),before=snapshot(base);
 const html=patch(exactR81(read(base,'index.html')));
 assert.equal(sha(html),'462d0a76e0e89cebb086e8b2f947f48b80530e2bb907ca8be840e41c17379783','Minimal isolated transfer changed');
 const meta=(s,a,b)=>one(s,'name="application-version" content="'+a+'"','name="application-version" content="'+b+'"');
 const index=meta(html,R81.version,PRE.version),sw=one(read(base,'sw.js'),"const C='"+R81.shell+"'","const C='"+PRE.shell+"'");
 assert.equal(meta(index,PRE.version,R81.version),html);
 assert.equal(one(sw,PRE.shell,R81.shell),read(base,'sw.js'),'Only shell cache key may change');
 const history=JSON.parse(read(base,'release-history.json'));
 assert.equal(history.currentVersion,R81.version);assert.equal(history.entries[0].version,R81.version);
 assert(!history.entries.some(e=>e.version===PRE.version));
 history.currentVersion=PRE.version;history.entries.unshift({version:PRE.version,displayVersion:PRE.version,summary:NOTES});
 const log=one(read(base,'CHANGELOG.md'),'## V'+R81.version+'\n','## V'+PRE.version+'\n'+NOTES.map(x=>'- '+x).join('\n')+'\n\n## V'+R81.version+'\n');
 fs.cpSync(base,out,{recursive:true,errorOnExist:true,force:false});
 const edits={'index.html':index,'sw.js':sw,'VERSION':PRE.version+'\n','BUILD_REVISION':PRE.revision+'\n','CHANGELOG.md':log,'release-history.json':JSON.stringify(history,null,2)+'\n'};
 for(const [f,t] of Object.entries(edits))fs.writeFileSync(path.join(out,f),t);
 const after=snapshot(out);
 assert.deepEqual(Object.keys(after),Object.keys(before),'Unexpected added/removed files');
 const changed=Object.keys(after).filter(k=>after[k]!==before[k]);
 assert.deepEqual(changed,paths);
 assert.deepEqual(before,snapshot(base),'Rollback source mutated');
 return {releaseStage:PRE,rollback:R81.version+' '+R81.revision,fixtureOnly:fixture,unchangedFiles:Object.keys(after).length-changed.length,changed:changed.map(path=>({path,r81:before[path],rehearsal:after[path]})),art};
}
if(require.main===module){
 const [a,b,opt]=process.argv.slice(2);
 assert(a&&b&&[undefined,'--test-partial-art'].includes(opt),'Usage: node package.cjs EXACT_R81_SITE NEW_LOCAL_OUTPUT [--test-partial-art]');
 console.log(JSON.stringify(build(a,b,opt==='--test-partial-art'),null,2));
}
module.exports={build,R81,PRE,validate,snapshot};
