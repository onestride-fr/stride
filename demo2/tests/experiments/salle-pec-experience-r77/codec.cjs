'use strict';
const fs=require('node:fs'),crypto=require('node:crypto'),assert=require('node:assert/strict');
const s=fs.readFileSync(process.argv[2],'utf8');
assert.equal(crypto.createHash('sha256').update(s).digest('hex'),'b22ff09e2c6799b766a359b52db3e1a4b65b12f4884c11faa48c0a8346c89a93');
const a=s.indexOf('var Sa='),b=s.indexOf('Pn.exports={snapshot:xn,restore:xa',a);
assert(a>0&&b>a);const codec=Function(s.slice(a,b)+'\nreturn {snapshot:xn,restore:xa};')();
for(const fullBackup of [false,true]){
 const opts={name:'Profil synthétique',fullBackup,data:{level:'regular',birthDate:'1990-01-01',history:[],health:[],strideResistanceExperience:'new',strideSeriesPreference:'three',program:{id:'fixture',frequency:2,completed:0,strideWeekStrategy:'priority-pec-machine'}}};
 const snap=codec.snapshot(opts),rest=codec.restore(snap);
 assert(!Object.hasOwn(snap.data,'strideResistanceExperience')&&!Object.hasOwn(rest.data,'strideResistanceExperience'));
 assert.equal(rest.data.program?.strideWeekStrategy,fullBackup?'priority-pec-machine':undefined);
 console.log(JSON.stringify({fullBackup,experienceCaptured:false,experienceRestored:false,marker:rest.data.program?.strideWeekStrategy||null}));
}
