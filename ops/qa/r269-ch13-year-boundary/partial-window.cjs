const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),crypto=require('node:crypto');
const input=fs.readFileSync(process.argv[2],'utf8'),sha=crypto.createHash('sha256').update(input).digest('hex');
assert.equal(sha,'c1847c59ceb805a35c49cf486daa70fa891bac6507084a435b7c99bb5828f0a8');
function fn(name){const start=input.indexOf('function '+name+'('),end=input.indexOf('\n}',start);assert.ok(start>0&&end>start);return input.slice(start,end+2);}
const c={strideRecoveryPasses:()=>[],stridePlannedRecovery:()=>false,sessionStatus:x=>x.status,sessionName:(p,i)=>'Ordre '+i,esc:x=>x};
vm.createContext(c);vm.runInContext(['strideParcoursWeek','strideParcoursTitle','strideParcoursRecords','strideParcoursWeekRows'].map(fn).join('\n'),c);
const results=[];
for(const freq of [3,7]){
const [oldYear,newYear]=['2026-12-31T23:59:30+01:00','2027-01-01T00:00:30+01:00'].map(Date.parse);
const local=new Intl.DateTimeFormat('fr-FR',{year:'numeric',month:'2-digit',day:'2-digit',timeZone:'Europe/Paris'});
assert.equal(local.format(oldYear),'31/12/2026');assert.equal(local.format(newYear),'01/01/2027');
const total=freq*2+Math.min(freq,3), p={id:'QA',weeks:3,total,frequency:freq,completed:total-1};
const a={programId:'QA',sessionNumber:total,sessionName:'Actif'};
const h=[{programId:'QA',status:'complete',sessionNumber:total-2,end:oldYear,logs:[],sessionName:'Dernière 2026'},{programId:'QA',status:'complete',sessionNumber:total-1,end:newYear,logs:[],sessionName:'Première 2027'},{programId:'QA',status:'partial',sessionNumber:total-2,end:newYear+1,logs:[],sessionName:'Tentative'}];
const snapshot=JSON.stringify([p,a,h]);assert.equal(c.strideParcoursWeek(p,a),2);
const weeks=[0,1,2].map(w=>c.strideParcoursWeekRows(p,a,h,w));
const slots=weeks.map(x=>[...x.matchAll(/data-par-slot="(\d+)"/g)].map(m=>Number(m[1])));
assert.deepEqual(slots.flat(),Array.from({length:total},(_,i)=>i));
assert.match(weeks[2],/data-par-record="0"/);assert.match(weeks[2],/data-par-record="1"/);
assert.doesNotMatch(weeks[2],/data-par-record="2"/);
assert.match(weeks[2],/Séance en cours/);assert.equal(JSON.stringify([p,a,h]),snapshot);
results.push({freq,total,rows:slots.map(x=>x.length),dates:[local.format(oldYear),local.format(newYear)],records:[0,1],duplicates:0});
}
console.log(JSON.stringify({sha,scope:'Fonctions réelles extraites ; aucun navigateur ou service worker dans cette preuve',results},null,2));
