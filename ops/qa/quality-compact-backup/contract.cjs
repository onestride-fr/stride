'use strict';
// Isolated QA model. No storage, network, auth, restore merge, or app dependency.
const assert = require('node:assert/strict');
const {createHash} = require('node:crypto');
const {gzipSync, gunzipSync} = require('node:zlib');
const {TextDecoder} = require('node:util');
const CAP = 220000, RAW = 8 * 1024 * 1024, MAX_NODES = 1000000;
const FORMAT = 'onestride-backup-qa', OLD = 'stride-official-1';
const photoKey = /^(avatar|photo|photos|profilePhoto|avatarPhoto|bodyPhoto|bodyPhotos|progressPhotos|trackingPhotos)$/i;
const imageData = /^\s*(?:data:image\/|blob:)/i;
const secretKey = /^(access_token|refresh_token|accessToken|refreshToken|password|secret|apiKey)$/i;
const forbidden = new Set(['__proto__','prototype','constructor']);
const hash = bytes => createHash('sha256').update(bytes).digest('hex');
class Invalid extends Error {
 constructor(code,message){super(message);this.code=code}
}
const fail = (code,msg) => {throw new Invalid(code,msg)};
const invalid = () => fail('FORMAT','Sauvegarde invalide ou incompatible. Aucune donnée modifiée.');
const tooLarge = () => fail('SIZE','Sauvegarde trop volumineuse. La sauvegarde précédente reste intacte.');
const plain = x => x!==null && typeof x==='object' && Object.getPrototypeOf(x)===Object.prototype;
function validate(x) {
 const stack=[[x,0]]; let count=0;
 while(stack.length){
  const [v,depth]=stack.pop();
  if(++count>MAX_NODES || depth>64) invalid();
  if(v===null || typeof v==='boolean') continue;
  if(typeof v==='string'){if(imageData.test(v)) fail('PHOTO','Média local interdit dans cette sauvegarde.');continue}
  if(typeof v==='number'){if(!Number.isFinite(v)||Object.is(v,-0)) invalid();continue}
  if(!Array.isArray(v)&&!plain(v)) invalid();
  const keys=Object.keys(v);
  if(Array.isArray(v) && (keys.length!==v.length || keys.some((k,i)=>k!==String(i)))) invalid();
  for(const k of keys){
   if(forbidden.has(k)||secretKey.test(k)) invalid();
   if(photoKey.test(k)) fail('PHOTO','Média local interdit dans cette sauvegarde.');
   stack.push([v[k],depth+1]);
  }
 }
}
function shape(p){
 if(!plain(p)||typeof p.name!=='string'||!plain(p.data)) invalid();
 if(!Array.isArray(p.data.history)) invalid();
 return p;
}
function extract(p){
 shape(p);
 // Remove only documented media containers, never filter the local source in place.
 const {avatar,profilePhoto,accountId,backupRevision,...profile}=p;
 const {photos,profilePhoto:localPhoto,...data}=p.data;
 const copy={...profile,data};
 validate(copy);
 return copy;
}
function encode(profile){
 const extracted=extract(profile);
 const raw=Buffer.from(JSON.stringify(extracted),'utf8');
 if(raw.length>RAW) tooLarge();
 const envelope={format:FORMAT,v:1,encoding:'gzip-base64',decodedBytes:raw.length,sha256:hash(raw),payload:gzipSync(raw,{level:9}).toString('base64')};
 const wire=JSON.stringify(envelope);
 const wireBytes=Buffer.byteLength(wire);
 if(wireBytes>CAP) {try{tooLarge()}catch(err){err.wireBytes=wireBytes;throw err}}
 return wire;
}
function decodedJson(raw){
 try{return JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(raw))}catch{invalid()}
}
function decode(wire) {
 if(typeof wire!=='string') invalid();
 if(Buffer.byteLength(wire)>CAP) tooLarge();
 const e=decodedJson(Buffer.from(wire,'utf8'));
 if(plain(e)&&e.format===OLD){
  const snapshot=extract(e);
  // Preview/import candidate only; preserve the old contract and known omissions.
  return {kind:'legacy-preview',snapshot};
 }
 if(!plain(e)||e.format!==FORMAT||e.v!==1||e.encoding!=='gzip-base64'||
   Object.keys(e).length!==6||!Number.isSafeInteger(e.decodedBytes)||e.decodedBytes<2||
   e.decodedBytes>RAW||typeof e.sha256!=='string'||!/^[0-9a-f]{64}$/.test(e.sha256)||typeof e.payload!=='string') invalid();
 const compressed=Buffer.from(e.payload,'base64');
 if(!compressed.length || compressed.toString('base64')!==e.payload) invalid();
 let raw;
 try {raw=gunzipSync(compressed,{maxOutputLength:e.decodedBytes})} catch {invalid()}
 if(raw.length!==e.decodedBytes || hash(raw)!==e.sha256) invalid();
 const snapshot=shape(decodedJson(raw));
 validate(snapshot);
 return {kind:'v1-preview',snapshot};
}
module.exports={encode,decode,extract,CAP,RAW,hash};
if(require.main===module){
 const fixture=require('../quality-backup-contract-r266/fixture.cjs');
 const rows=[];
 for(const n of [0,24,52,104,156,312,468,936]){
  const p=fixture(n),local=JSON.stringify(p);
  const wire=encode(p),r=decode(wire),e=JSON.parse(wire);
  assert.equal(r.kind,'v1-preview');
  assert.deepEqual(r.snapshot,extract(p));assert.deepEqual(r.snapshot.data.history,p.data.history);
  for(const k of ['active','program','programHistory','health','strideResistanceExperience','stridePreferredWeekdays','gymSettings','readiness','externalSports']) assert.deepEqual(r.snapshot.data[k],p.data[k],k);
  assert(!Object.hasOwn(r.snapshot,'avatar'));assert(!Object.hasOwn(r.snapshot.data,'photos'));
  assert.equal(JSON.stringify(p),local); assert.equal(p.data.photos.length,2);
  rows.push({sessions:n,measures:p.data.health.length,raw:e.decodedBytes,gzip:Buffer.from(e.payload,'base64').length,wire:Buffer.byteLength(wire),sha256:e.sha256});
 }
 const linked=fixture(1);linked.accountId='qa-local-link';linked.backupRevision=9;
 assert(!Object.hasOwn(decode(encode(linked)).snapshot,'accountId'));
 assert(!Object.hasOwn(decode(encode(linked)).snapshot,'backupRevision'));
 assert.throws(()=>encode({name:'qa',data:{history:[],access_token:'dummy'}}),e=>e.code==='FORMAT');
 const prev=encode(fixture(24)),next=fixture(468),backupRevision=9;
 let simulatedSaved=prev,simulatedRevision=backupRevision;
 // Represents high-entropy notes/imported IDs, not image payload. Deterministic.
 for(let i=0;i<468;i++)next.data.history[i].feedback.note=Array.from({length:11},(_,j)=>hash('qa-field-'+i+'-'+j)).join(' ');
 let rejectedWireBytes;
 assert.throws(()=>{const candidate=encode(next);simulatedSaved=candidate;simulatedRevision++},e=>{
  rejectedWireBytes=e.wireBytes;return e.code==='SIZE'&&rejectedWireBytes>CAP;
 });
 assert.equal(simulatedSaved,prev);assert.equal(simulatedRevision,9);
 const mutated=JSON.parse(prev);
 const envelopeWith=changes=>JSON.stringify({...mutated,...changes});
 assert.throws(()=>decode(envelopeWith({v:2})),e=>e.code==='FORMAT');
 assert.throws(()=>decode(envelopeWith({sha256:'0'.repeat(64)})),e=>e.code==='FORMAT');
 assert.throws(()=>decode(envelopeWith({payload:mutated.payload.slice(0,-4)})),e=>e.code==='FORMAT');
 assert.throws(()=>decode(envelopeWith({decodedBytes:RAW+1})),e=>e.code==='FORMAT');
 assert.throws(()=>decode(envelopeWith({decodedBytes:50})),e=>e.code==='FORMAT');
 assert.throws(()=>decode(' '.repeat(CAP+1)),e=>e.code==='SIZE');
 assert.throws(()=>decode('{"format":"stride-official-1","name":"qa","data":{"history":[],"__proto__":{"x":1}}}'),e=>e.code==='FORMAT');
 assert.throws(()=>encode({name:'qa',data:{history:[],extension:{photo:'x'}}}),e=>e.code==='PHOTO');
 assert.throws(()=>encode({name:'qa',data:{history:[],extension:'data:image/jpeg;base64,AAAA'}}),e=>e.code==='PHOTO');
 const old={format:OLD,name:'Fictif',data:{history:[{log:[{kg:20}]}],health:[]}};
 const exactLegacy=JSON.stringify(old);
 assert.deepEqual(decode(exactLegacy),{kind:'legacy-preview',snapshot:old});assert.equal(JSON.stringify(old),exactLegacy);
 const border=JSON.stringify(old);
 const limitFixture=border+' '.repeat(CAP-Buffer.byteLength(border));
 assert.equal(Buffer.byteLength(limitFixture),220000);
 assert.deepEqual(decode(limitFixture).snapshot,old);
 assert.throws(()=>decode(limitFixture+' '),e=>e.code==='SIZE');
 console.log(JSON.stringify({limit:CAP,decodedCap:RAW,rows,rejectedWireBytes,rejectLarge:true,noOverwrite:true,photosLocal:true,legacyReadOnly:true,negativeChecks:14},null,2));
}