'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),assert=require('node:assert/strict'),child=require('node:child_process');
const [base,mode,checkout]=process.argv.slice(2);
assert(base&&['list','copy'].includes(mode));
const PIN='8f3cca0be5144f4168528cf62a0d287afab54470';
const p=['approved-r80','approved-r81'],items=[];
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const manifestPins=['e6fd445e1274711d482cff58f8609789133415adb336614242e667c319f9192b','a697bfddd6944f7f1db34801f9b7cc761c5b28dd53506d84223d3753360728f2'];
for(const [i,pack] of p.entries()){
 const dest=path.join(base,'exercise-art',pack),m=fs.readFileSync(path.join(dest,'manifest.json'));
 assert.equal(sha(m),manifestPins[i]);
 const entries=Object.entries(JSON.parse(m).files);assert.equal(entries.length,[393,99][i]);
 for(const [name,expected] of entries){
  assert(/^[a-zA-Z0-9-]+\.webp$/.test(name));
  items.push({name,expected,dest:path.join(dest,name)});
 }
}
const names=[...new Set(items.map(x=>x.name))].sort();
if(mode==='list'){console.log(names.map(n=>'/animation-lab/exercise-images/'+n).join('\n'));process.exit(0);}
assert(checkout&&checkout!==base);
assert.equal(child.execFileSync('git',['-C',checkout,'rev-parse','HEAD'],{encoding:'utf8'}).trim(),PIN);
const files=items.map(x=>({...x,source:path.join(checkout,'animation-lab','exercise-images',x.name)}));
for(const f of files){assert.equal(sha(fs.readFileSync(f.source)),f.expected,f.name);if(fs.existsSync(f.dest))assert.equal(sha(fs.readFileSync(f.dest)),f.expected,f.dest);}
for(const f of files)if(!fs.existsSync(f.dest))fs.copyFileSync(f.source,f.dest,fs.constants.COPYFILE_EXCL);
console.log('Approved asset hashes verified exactly: '+files.length);
