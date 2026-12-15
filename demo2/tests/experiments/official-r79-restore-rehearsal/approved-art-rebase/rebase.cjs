'use strict';
const fs=require('node:fs'),path=require('node:path');
const assert=require('node:assert/strict'),crypto=require('node:crypto');
const hash=b=>crypto.createHash('sha256').update(b).digest('hex');
const R75_HTML='a61f2411fa85f4f0e1578763ef51538dfa920119b19cb078b0b158f368a84008';
const R75_SW='8c39106d9d95158ada3feb8deceb258701802b7c905fc09c15f81db0ae61eec0';
const R79={
 'index.html':'3e3b05878c0a56c7984a7cebb184bf01aaf3c9ea990cea7a688570387f5b51e9',
 'sw.js':'1d4a65cc0ce376164919f8315670fcb9852d18c2ebbb1e1addf1c258d7ed736b',
 'VERSION':'2adfb0bfa2f6abbc3304f11f97a886c9f181984b348a4ec2479ec3b082c38d85',
 'BUILD_REVISION':'f1a4700028a9e558ac38594e979adc945dbdb7af9c70d7efad9b354a1bb7468d',
 'CHANGELOG.md':'efbb37d09dce733b8066fca820b361f6560cc585f68c82d997550d3c5194102a',
 'release-history.json':'99700f7d8937bb5e713b16b8c7c110e7d524c006819af0af5289996c81fb0671'
};
const R80={
 version:'1.2.20',revision:'r80',parent:'6ffde064e998091d21922a7433ea664387c6f949',
 files:{
  'index.html':'1a86bf628970b59559ff7dbb46b8b7c708273b2fd7851ec287cddbf1a8703eaa',
  'sw.js':'734ac92aab5ca31bb1dba2b1aaef13286fca8206b75eecd0c85a466f1fbf4de3',
  'VERSION':'5bf3b3a21387ef9be48e428492643f087b7388a97fe4121aee6c425bcea9a1ce',
  'BUILD_REVISION':'68318def57e607169450d72a20a509bba37f78d9c288751da81ee05f8a919298',
  'stride-official-art-r80.3e83c27f0c2e.js':'3e83c27f0c2e68f1b20f5865ff47289083ef20c99e0663d014069ff79471ceac',
  'stride-session-ui.3b73e08123c1.js':'3b73e08123c1f8b9152ec126975e1ccc987be8f555c7a7e8b229dbee8f774cc3',
  'stride-offline-media.744a4c05a486.js':'744a4c05a4860394645fe11c6e7397172cc6336cbcf7f4ef171eae4cc423a3f6',
  'exercise-art/approved-r80/manifest.json':'e6fd445e1274711d482cff58f8609789133415adb336614242e667c319f9192b',
  'connected-entry.bundle.mjs':'b22ff09e2c6799b766a359b52db3e1a4b65b12f4884c11faa48c0a8346c89a93',
  'manifest.webmanifest':'7da1ed219ba174357d7c767c760af20cd6d5b93f75173d3af34426569cc41229',
  'stride-coach-stock.0944b0f6058e.js':'0944b0f6058ea6b8aaa140c4139aa4b78af5e7ea7070b231cacd1d9cf9db9dad'
 },
 htmlOverlay:[['<script src="./stride-session-ui.27d56043698e.js"></script>','<script src="./stride-official-art-r80.3e83c27f0c2e.js"></script><script src="./stride-session-ui.3b73e08123c1.js"></script>'],['<script src="./stride-offline-media.js"></script>','<script src="./stride-offline-media.744a4c05a486.js"></script>']],
 mediaDir:'exercise-art/approved-r80'
};

const R81={
 version:'1.2.21',revision:'r81',parent:'b6f2c2d7b9e8cc79a61653bc2f8d8fc8ad563b6f',
 files:{...R80.files,
 'index.html':'458c5a2f202912ccef1b2cb22893cf4d4d9685d3c3d886f848a5e8d976e5abe9',
 'sw.js':'a7a65e320c434f82a631d9e7c6defb50d4697548d249b1ed4a49b0207cf9d2e3',
 'VERSION':'595ad39683176a1a97a7243bec5c87bb5de2f2d6a88510e7973958945b978478',
 'BUILD_REVISION':'bf5ac1b313d4ea5d5390d6f5ba827845f5980afead790e871f1f04c2e8a3168e',
 'stride-official-art-r81.29f205f1b1ff.js':'29f205f1b1ff24a06900475e5af4e3afa0d64ee1e4ca823a6948e5cd0b381c92',
 'stride-session-ui.7c1ddae78177.js':'7c1ddae78177965b5bf4c17afa94369404146ebe17e798d8a4d5e06442fdb9b8',
 'stride-offline-media.c0ae95999f9e.js':'c0ae95999f9e5f847efb6dbd965640f58af41c4ebedfe566b8c6f091aca97dcc',
 'exercise-art/approved-r81/manifest.json':'a697bfddd6944f7f1db34801f9b7cc761c5b28dd53506d84223d3753360728f2'
 },
 htmlOverlay:[['<script src="./stride-session-ui.27d56043698e.js"></script>','<script src="./stride-official-art-r80.3e83c27f0c2e.js"></script><script src="./stride-official-art-r81.29f205f1b1ff.js"></script><script src="./stride-session-ui.7c1ddae78177.js"></script>'],['<script src="./stride-offline-media.js"></script>','<script src="./stride-offline-media.c0ae95999f9e.js"></script>']]
};
const ART=[R80,R81];
function pick(root){
 const v=get(root,'VERSION'),r=get(root,'BUILD_REVISION');
 const picked=ART.find(a=>v===a.version+'\n'&&r===a.revision+'\n');
 assert(picked,'Unknown or unpinned Official art stage (do not guess latest release)');
 return picked;
}
const HISTORY_NOTES=[
 'Le Coach Salle prépare une semaine cohérente pour certains programmes jamais commencés, selon les objectifs, le matériel confirmé et le contexte.',
 'Le réglage facultatif des séries et la déclaration d’expérience en musculation restent propres à l’appareil et aux exports manuels.',
 'Le retour au calme reste facultatif quand le travail principal est terminé. La restauration manuelle refuse une sauvegarde illisible avant de modifier le profil.'
];
function version(s,v,to){
 return one(s,'name="application-version" content="'+v+'"','name="application-version" content="'+to+'"');
}
function one(s,a,b){
 assert.equal(s.split(a).length,2,'Unexpected scoped marker: '+a);
 return s.replace(a,()=>b);
}
function get(root,file){return fs.readFileSync(path.join(root,file),'utf8');}
function verify(root,pins){
 for(const [f,h] of Object.entries(pins))assert.equal(hash(fs.readFileSync(path.join(root,f))),h,f);
}
function undoArt(s,current,previous,base=R80){
 for(const [plain,art] of base.htmlOverlay)s=one(s,art,plain);
 return version(s,current,previous);
}
function shell(s){
 const m=s.match(/^const C='([^']+)'/m);
 assert(m,'Missing shell cache key');
 return m[1];
}

function verifyArtContract(root,full=true){
 const base=pick(root);
 const files=full?base.files:Object.fromEntries(['index.html','sw.js','VERSION','BUILD_REVISION'].map(k=>[k,base.files[k]]));
 verify(root,files);
 const original=undoArt(get(root,'index.html'),base.version,'1.2.15',base);
 assert.equal(hash(original),R75_HTML,'Art stage must not have changed Coach');
 const sw=get(root,'sw.js');
 assert.equal(shell(sw),'stride-officiel-shell-v'+base.version+'-'+base.revision+'-art');
 assert(sw.includes("const MEDIA='stride-officiel-illustrations-v7-1'"));
 const dirs=[[R80.mediaDir,393],...(base===R81?[['exercise-art/approved-r81',99]]:[])];
 for(const [dir,count] of dirs){
  assert(sw.includes("new URL('./"+dir+"/'"));
  if(!full)continue;
  const media=JSON.parse(get(root,dir+'/manifest.json'));
  assert.equal(Object.keys(media.files).length,count);
  assert.deepEqual(fs.readdirSync(path.join(root,dir)).filter(f=>f.endsWith('.webp')).sort(),Object.keys(media.files).sort());
  for(const [f,h] of Object.entries(media.files)){
   assert(/^[a-zA-Z0-9-]+\.webp$/.test(f));
   assert.equal(hash(fs.readFileSync(path.join(root,dir,f))),h,f);
  }
 }
 return base;
}
function assemble(art,oldSW,coach,out,targetVersion,targetRevision){
 const base=pick(art);
 assert(/^1\.2\.\d+$/.test(targetVersion)&&Number(targetVersion.split('.')[2])>Number(base.version.split('.')[2]));
 assert(/^r[1-9]\d+$/.test(targetRevision)&&Number(targetRevision.slice(1))>Number(base.revision.slice(1)));
 assert.equal(hash(fs.readFileSync(oldSW)),R75_SW,'Need exact public r75 service worker to verify Coach changes do not discard offline code');
 verify(coach,R79); // refuse missing exact r79 prerequisites before staging any product bytes
 verifyArtContract(art,true);
 assert(!fs.existsSync(out),'Output must be an entirely new isolated directory');
 for(const root of [art,coach])assert((/^\.\.(?:[\\/]|$)/.test(path.relative(path.resolve(root),path.resolve(out)))),'Output must not be within an input');
 const core=get(coach,'index.html');
 let final=version(core,'1.2.19',targetVersion);
 for(const [plain,artRef] of base.htmlOverlay) final=one(final,plain,artRef);
 assert.equal(undoArt(final,targetVersion,'1.2.19',base),core,'Only art refs and release version may differ from frozen Coach HTML');
 const before=fs.readFileSync(oldSW,'utf8'),onlyCoach=get(coach,'sw.js');
 assert.equal(one(onlyCoach,shell(onlyCoach),shell(before)),before,'Unexpected Coach worker delta beyond shell version');
 const withArt=get(art,'sw.js');
 const freshShell='stride-officiel-shell-v'+targetVersion+'-'+targetRevision+'-art-coach';
 const sw=one(withArt,shell(withArt),freshShell);
 assert.equal(one(sw,freshShell,shell(withArt)),withArt,'All existing artwork cache policy must remain intact');
 const changelog=one(get(art,'CHANGELOG.md'),'## V'+base.version+'\n','## V'+targetVersion+'\n'+HISTORY_NOTES.map(x=>'- '+x).join('\n')+'\n\n## V'+base.version+'\n');
 const history=JSON.parse(get(art,'release-history.json'));
 assert.equal(history.currentVersion,base.version);
 assert.equal(history.entries[0].version,base.version);
 history.currentVersion=targetVersion;
 history.entries.unshift({version:targetVersion,displayVersion:targetVersion,summary:HISTORY_NOTES});
 fs.cpSync(art,out,{recursive:true,errorOnExist:true,force:false,dereference:true});
 const writes={'index.html':final,'sw.js':sw,'VERSION':targetVersion+'\n','BUILD_REVISION':targetRevision+'\n','CHANGELOG.md':changelog,'release-history.json':JSON.stringify(history,null,2)+'\n'};
 for(const [f,s] of Object.entries(writes))fs.writeFileSync(path.join(out,f),s);
 console.log(JSON.stringify({version:targetVersion,revision:targetRevision,artSource:base.parent,changed:Object.fromEntries(Object.keys(writes).map(f=>[f,hash(fs.readFileSync(path.join(out,f)))]))},null,2));
}
if(require.main===module){
 const [mode,...args]=process.argv.slice(2);
 if(mode==='--check-public-core'||mode==='--check-art-stage'){
  assert.equal(args.length,1);const base=verifyArtContract(args[0],mode==='--check-art-stage');
  console.log(base.revision+' exact pinned stage and reversible asset refs: PASS');
 }else if(mode==='--merge'){
  assert.equal(args.length,6);assemble(...args);
 }else throw Error('Use --check-public-core ART or --merge ART EXACT_R75_SW FROZEN_R79 OUT NEXT_VERSION NEXT_REVISION');
}
module.exports={verifyArtContract,assemble,undoArt};
