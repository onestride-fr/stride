'use strict';
const assert=require('node:assert/strict');
const vm=require('node:vm');
const fs=require('node:fs'),path=require('node:path');
let calls=0;
function forbidden(){calls++;throw Error('Storage capability requested')}
const api=Object.create(null);
for(const name of ['localStorage','indexedDB','sessionStorage','fetch','caches','navigator','process','writer','restore','migrate'])
 Object.defineProperty(api,name,{get:forbidden});
api.module={exports:{}};
api.require=id=>{
 if(id==='node:crypto')return {createHash:require('node:crypto').createHash};
 if(id==='node:util')return {isDeepStrictEqual:require('node:util').isDeepStrictEqual};
 return forbidden();
};
vm.runInNewContext(fs.readFileSync(path.join(__dirname,'review.cjs'),'utf8'),api,{contextCodeGeneration:{strings:false,wasm:false}});
const inspect=(...args)=>structuredClone(api.module.exports.inspect(...args));
const {createHash}=require('node:crypto');
const {serialize,deserialize}=require('node:v8');
function freeze(value){
 if(value&&typeof value==='object'){Object.values(value).forEach(freeze);Object.freeze(value)}
 return value;
}
const doc={events:[{owner:'fictif',line:'fixture',session:'s1',attempt:'t1',
 kind:'program',state:'closed',logs:[{rank:1,kg:8}],receipt:'r1'}],
 program:{id:'p',completed:1},neighbor:{id:'N',journal:['n1']}};
function artifact(source,edit=()=>{}){
 const value=structuredClone(doc);
 edit(value,value.events[0]);
 const original=JSON.stringify(value);
 // Independent allocation, used for synthetic input only.
 const copy=deserialize(serialize(original));
 return {source,reference:'evidence-'+source,original,copy};
}
const legacy=artifact('legacy'),other=edit=>artifact('compatible',edit);
let cases=0;
function run(id,b,expected,incident,first=legacy){
 const inputs=freeze([first,b]);
 const before=structuredClone(inputs);
 const r=inspect(inputs,incident);
 assert.deepEqual(r.flags,expected.sort(),id);
 assert.deepEqual(inputs,before);
 assert.deepEqual(inspect([...inputs].reverse(),incident),r);
 assert.deepEqual(inspect(inputs,incident),r);
 // Changing chronology cannot select a winner or hide any source.
 for(const times of [[0,900],[900,0],[50,50]]){
  const annotated=inputs.map((x,i)=>({...x,timestamp:times[i]}));
  assert.deepEqual(inspect(freeze(annotated),incident),r);
 }
 assert.deepEqual(Object.keys(r).sort(),['common','disputed','flags','manifests','observations','single']);
 for(const m of r.manifests){
  const a=inputs.find(x=>x.source===m.source);
  assert.equal(m.digest,createHash('sha256').update(Buffer.from(a.original,'utf16le')).digest('hex'));
  assert.equal(m.units,a.original.length);
 }
 if(!incident&&r.manifests.length===2&&!r.flags.some(f=>['RAW_MISMATCH','INCOMPLETE','UNREADABLE','IDENTITY'].includes(f))){
  assert.equal(r.observations,inputs.reduce((n,x)=>n+JSON.parse(x.original).events.length,0));
 }
 cases++;
 console.log(JSON.stringify({id,flags:r.flags,rawSources:r.manifests.length,observed:r.observations,
  common:r.common,disputed:r.disputed,single:r.single}));
 return r;
}
const equal=run('B01',other(),[]);
assert.equal(equal.common,1);assert.equal(equal.observations,2);
assert.equal(equal.manifests[0].digest,equal.manifests[1].digest);
assert.notEqual(equal.manifests[0].reference,equal.manifests[1].reference);
run('B02',other((_,e)=>e.state='active'),['ACTIVE','COMPETING_VERSIONS']);
run('B03',other((_,e)=>e.state='interrupted'),['INTERRUPTED','COMPETING_VERSIONS']);
run('B04',other((d,e)=>{e.kind='once';d.program.completed=0}),['ONCE_SEPARATE','PROGRAM_DIFF','COMPETING_VERSIONS']);
run('B05',other((_,e)=>{e.kind='shared';e.peer='N'}),['SHARED_RIGHTS_UNKNOWN','COMPETING_VERSIONS']);
run('B06',other((_,e)=>e.state='reset'),['RESET_MARKER','COMPETING_VERSIONS']);
run('B07',other(d=>d.events.push({...d.events[0]})),['DUPLICATE_IN_SOURCE','COMPETING_VERSIONS']);
run('B08',other((_,e)=>e.logs[0].kg++),['COMPETING_VERSIONS']);
run('B09',other(d=>d.neighbor.journal=[]),['NEIGHBOR_DIFF']);
run('B10',{...other(),copy:null},['QUOTA','MISSING_RAW','SINGLE_OBSERVATION'],'QUOTA');
run('B11',{...other(),copy:'{'},['CRASH','RAW_MISMATCH','SINGLE_OBSERVATION'],'CRASH');
run('B12',{...other(),reference:legacy.reference},['RESTORE','ORIGIN_ALIAS'],'RESTORE');
run('B13',other(d=>d.events=[]),['ROLLBACK','SINGLE_OBSERVATION'],'ROLLBACK');
run('B14',other((_,e)=>e.attempt='t2'),['SINGLE_OBSERVATION']);
run('B15',other((_,e)=>e.owner='N'),['IDENTITY','SINGLE_OBSERVATION']);
run('B16',{...other(),original:'{',copy:'{'},['UNREADABLE','SINGLE_OBSERVATION']);
run('B17',{...other(),original:'\ud800',copy:'\ufffd'},['RAW_MISMATCH','SINGLE_OBSERVATION']);
run('B18',other((_,e)=>{e.kind='once';e.state='interrupted'}),['ONCE_SEPARATE','INTERRUPTED','COMPETING_VERSIONS']);
run('B19',other((_,e)=>e.state='unknown'),['UNKNOWN_STATE','COMPETING_VERSIONS']);
run('B20',other((_,e)=>{e.kind='shared';e.state='active';e.peer='N'}),['SHARED_RIGHTS_UNKNOWN','ACTIVE','COMPETING_VERSIONS']);
run('B21',other((d,e)=>{e.attempt='retired';e.state='active';d.program.completed=0}),
 ['RESTORE','ACTIVE','PROGRAM_DIFF','SINGLE_OBSERVATION'],'RESTORE');
run('B22',other((d,e)=>{e.state='reset';e.attempt='retired'}),['ROLLBACK','RESET_MARKER','SINGLE_OBSERVATION'],'ROLLBACK');
assert.equal(calls,0);
console.log(JSON.stringify({cases,forbiddenAccesses:calls,scope:'frozen synthetic inputs',authority:'UNPROVEN',verdict:'HOLD'}));
