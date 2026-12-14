'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=process.argv[2]||path.resolve(__dirname,'..');
const {inspect,message}=require(path.resolve(root,'stride-coach-safety.js'));
const rows=require('./coach-joint-report-data.json');
for(const [text,kind] of rows){
 const safety=inspect(text);assert.equal(safety.kind,kind,text);
 assert.equal(safety.blocked,['limitation','stop'].includes(kind),text);
 if(kind==='limitation')assert.match(message(safety),/limitation de mouvement/);
}
const html=fs.readFileSync(path.resolve(root,'index.html'),'utf8'),sw=fs.readFileSync(path.resolve(root,'sw.js'),'utf8');
assert.match(html,/stride-coach-safety\.js\?v=11/);assert.match(sw,/stride-coach-safety\.js\?v=11/);
console.log('Coach dérobement et blocage articulaire : '+rows.length+' formulations contrastées et cache d’amorçage vérifié.');
