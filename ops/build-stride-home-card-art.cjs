'use strict';
// Publish immutable approved art once, for both applications. Do not copy
// the mutable Lab or any user data into either app.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const {execFileSync}=require('node:child_process');
const [repo,site,ref]=process.argv.slice(2);
if(!repo||!site||!ref||!/^([a-f0-9]{7}|[a-f0-9]{40})$/.test(ref))throw Error('Usage: build-stride-home-card-art.cjs REPO SITE APPROVED_COMMIT');
const approved='7c7d6c8927b1a9d5de08840bef3ecc8cd08254a5';
const git=(...args)=>execFileSync('git',['-C',repo,...args],{maxBuffer:5*1024*1024});
if(git('rev-parse',ref+'^{tree}').toString().trim()!=='5b35d827602d95330f8a894bbb7b58b29b41bfcc')throw Error('The selected files are not from the approved V1.81 tree.');
const registry=git('show',ref+':animation-lab/home-card-wide-roster.js');
if(!registry.equals(fs.readFileSync(path.join(site,'demo2','stride-home-card-roster.js'))))throw Error('Home roster differs from Lab V1.81.');
const c={window:{}};vm.runInNewContext(registry.toString('utf8'),c,{timeout:1000});
const roster=Object.values(c.window.strideLabWideRoster);
if(roster.length!==20)throw Error('Expected twenty avatars.');
const files=new Set();
for(const set of roster)for(let f=0;f<12;f++){
 const name=f===11&&set.final?set.final:set.frameOverrides?.[f]??((set.revisedPrefix&&f>=set.revisedFrom?set.revisedPrefix:set.prefix)+String(f).padStart(2,'0')+'.webp');
 if(!/^[a-z0-9-]+\.webp$/.test(name))throw Error('Unexpected image name');
 files.add(name);
}
const out=path.join(site,'home-card-art','v181');fs.mkdirSync(out,{recursive:true});
for(const file of files){
 const bytes=git('show',ref+':animation-lab/assets/'+file);
 if(bytes.toString('ascii',0,4)!=='RIFF'||bytes.toString('ascii',8,12)!=='WEBP')throw Error('Bad WebP: '+file);
 fs.writeFileSync(path.join(out,file),bytes);
}
const manifest={lab:'1.81',approved,avatars:roster.length,images:[...files].sort()};
fs.writeFileSync(path.join(out,'manifest.json'),JSON.stringify(manifest,null,2)+'\n');
console.log(`${roster.length} cartes · ${files.size} images exactes du Lab V1.81`);
