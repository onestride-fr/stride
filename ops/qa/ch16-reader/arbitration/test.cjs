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
 assert.deepEqual(Object.keys(r).sort(),['common','disputed','flags','manifests','observations','single','status']);
 for(const m of r.manifests){
  const a=inputs.find(x=>x.source===m.source);
  assert.equal(m.original.digest,createHash('sha256').update(Buffer.from(a.original,'utf16le')).digest('hex'));
  assert.equal(m.original.units,a.original.length);
 }
 if(!incident&&r.manifests.length===2&&!r.flags.some(f=>['RAW_MISMATCH','INCOMPLETE','UNREADABLE','IDENTITY'].includes(f))){
  assert.equal(r.observations,inputs.reduce((n,x)=>n+JSON.parse(x.original).events.length,0));
 }
 assert.equal(r.status,'exhaustivité inconnue / aucune autorité d’écriture');
 cases++;
 console.log(JSON.stringify({id,flags:r.flags,status:r.status,rawSources:r.manifests.length,observed:r.observations,
  common:r.common,disputed:r.disputed,single:r.single}));
 return r;
}
const equal=run('B01',other(),[]);
assert.equal(equal.common,1);assert.equal(equal.observations,2);
assert.equal(equal.manifests[0].original.digest,equal.manifests[1].original.digest);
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
const status='exhaustivité inconnue / aucune autorité d’écriture';
let variants=0;
const originalJSON=JSON.stringify;
function raw(source,text,reference='fixture-'+source){
 return {source,reference,original:text,copy:text};
}
function probe(id,inputs,proof=[]){
 variants++;
 const bytes=inputs.map(x=>[x.original,x.copy]);
 const before=structuredClone(inputs);
 const r=inspect(freeze(inputs),null,freeze(proof));
 assert.deepEqual(inputs,before);
 assert.deepEqual(inputs.map(x=>[x.original,x.copy]),bytes);
 assert.deepEqual(inspect([...inputs].reverse(),null,proof),r);
 assert.equal(r.status,status);assert.equal(r.manifests.length,inputs.length);
 assert.equal(new Set(r.manifests.map(m=>m.slot)).size,inputs.length);
 assert.deepEqual(Object.keys(r).sort(),['common','disputed','flags','manifests','observations','single','status']);
 console.log(originalJSON({id,...r}));
 return r;
}
const pair=text=>['legacy','compatible'].map(s=>raw(s,text));
const closed=structuredClone(doc);
delete closed.events[0].logs;delete closed.events[0].receipt;
for(const [format,schema] of [[undefined,'INSUFFICIENT'],['historical-v1','PARTIAL'],['receipt-v2','REJECTED']]){
 const r=probe('G1-'+(format||'unknown'),pair(JSON.stringify({...closed,format})));
 assert.equal(r.common,1);assert.deepEqual(r.flags,[]);
 for(const m of r.manifests){
  assert.equal(m.qualification.schema,schema);
  assert(m.qualification.issues.includes(format==='receipt-v2'?'RECEIPT_REQUIRED':'RECEIPT_UNKNOWN'));
  assert(m.qualification.issues.includes(format==='receipt-v2'?'LOGS_REQUIRED':'LOGS_UNKNOWN'));
 }
}
const empty=probe('G2-insufficient',pair('{"events":[],"program":{},"neighbor":{}}'));
assert.equal(empty.observations,0);
for(const m of empty.manifests)assert.deepEqual(m.qualification,{schema:'INSUFFICIENT',issues:['FORMAT_UNKNOWN','CONTEXT_INSUFFICIENT','NO_PRIOR_WITNESS'].sort()});
const reference='{"format":"historical-v1","program":{"id":"p","completed":0},"neighbor":{"id":"N","journal":[]},"events":[]}';
const attestation={source:'legacy',reference:'fixture-legacy',count:0,checkpoint:'fixture-initial',digest:'292319be8013cc9bc920d0c83fd2ba1df8323dfceb15d8f95a63fb2504582c97'};
const scoped=probe('G2-scoped',pair(reference),[attestation]);
for(const m of scoped.manifests)assert.equal(m.qualification.schema,m.source==='legacy'?'EMPTY_AT_FIXTURE_CHECKPOINT':'EMPTY_LIST_ONLY');
assert(probe('G2-mismatch',pair(reference+' '),[attestation]).manifests.find(m=>m.source==='legacy').qualification.issues.includes('WITNESS_MISMATCH'));
const dup='{"events":'+JSON.stringify(doc.events)+',"events":[]}';
const reject=[dup,dup.replace(',"events"',',"ev\\u0065nts"'),'{"a":[{"x":1,"x":2}]}'];
// Trap any use of JSON.parse on ambiguous inputs, including during inventory.
api.JSON={stringify:JSON.stringify,parse:forbidden};
assert.equal(vm.runInNewContext('JSON.parse',api),forbidden);
for(const [i,text] of reject.entries()){
 const r=probe('G3-'+i,pair(text));
 assert.deepEqual(r.flags,['DUPLICATE_KEY']);
 for(const m of r.manifests){
  assert.equal(m.original.status,'DUPLICATE_KEY');
  assert.equal(m.original.units,text.length);
  assert.equal(m.original.digest,createHash('sha256').update(text,'utf16le').digest('hex'));
 }
}
delete api.JSON;
const extra=raw('archive','{','archive-1');
const three=probe('G4-three',[legacy,other(),extra]);
assert(three.flags.includes('SOURCE_SET'));
assert(three.manifests.some(m=>m.reference==='archive-1'&&m.original.status==='UNREADABLE'));
const repeated=probe('G4-duplicates',[legacy,other(),extra,extra,legacy,raw(null,'[]',null)]);
assert.equal(repeated.manifests.filter(m=>m.issues.includes('REPEATED_REFERENCE')).length,4);
assert.equal(repeated.manifests.filter(m=>m.issues.includes('UNKNOWN_SOURCE')).length,3);
const incomplete=probe('G5',[legacy,{...other(),copy:null}]);
const partial=incomplete.manifests.find(x=>x.source==='compatible');
assert.equal(partial.original.status,'JSON');assert.equal(partial.copy.status,'MISSING');
assert.equal(partial.original.units,other().original.length);
assert(incomplete.flags.includes('MISSING_RAW'));
assert.equal(calls,0);
console.log(JSON.stringify({cases,gptGroups:5,variants,forbiddenAccesses:calls,status,scope:'synthetic memory only',verdict:'HOLD'}));
