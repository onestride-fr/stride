'use strict';
// Pure review of artifacts supplied as immutable strings. Never opens a store.
const {createHash}=require('node:crypto');
const {isDeepStrictEqual:same}=require('node:util');
const hash=s=>createHash('sha256').update(s,'utf16le').digest('hex');
const labels=['legacy','compatible'];
const identity=e=>JSON.stringify([e.owner,e.line,e.session,e.attempt]);
const valid=e=>e&&[e.owner,e.line,e.session,e.attempt].every(v=>typeof v==='string'&&v.length);
function inspect(inputs,incident){
 const flags=new Set(),rows=new Map(),neighbors=[],programs=[],manifests=[];
 const flag=v=>flags.add(v);
 if(incident)flag(incident);
 for(const source of labels){
  const items=inputs.filter(x=>x.source===source);
  if(items.length!==1){flag('SOURCE_SET');continue}
  const {original,copy,reference}=items[0];
  if(typeof original!=='string'||typeof copy!=='string'){flag('MISSING_RAW');continue}
  const digest=hash(original);
  manifests.push({source,reference,digest,units:original.length});
  if(!reference||original!==copy){flag('RAW_MISMATCH');continue}
  let doc;
  try{doc=JSON.parse(copy)}catch{flag('UNREADABLE');continue}
  if(!Array.isArray(doc?.events)||!doc.neighbor||!doc.program){flag('INCOMPLETE');continue}
  neighbors.push(doc.neighbor);programs.push(doc.program);
  for(const e of doc.events){
   if(!valid(e)||e.owner!=='fictif'||e.line!=='fixture'){flag('IDENTITY');continue}
   const key=identity(e);
   if(!rows.has(key))rows.set(key,[]);
   const variants=rows.get(key);
   if(variants.some(x=>x.source===source))flag('DUPLICATE_IN_SOURCE');
   variants.push({source,e});
   if(e.kind==='shared')flag('SHARED_RIGHTS_UNKNOWN');
   if(e.kind==='once')flag('ONCE_SEPARATE');
   if(e.state==='active')flag('ACTIVE');
   if(e.state==='interrupted')flag('INTERRUPTED');
   if(e.state==='reset')flag('RESET_MARKER');
   if(!['active','interrupted','reset','closed'].includes(e.state)||
      !['program','once','shared'].includes(e.kind))flag('UNKNOWN_STATE');
  }
 }
 if(inputs.length!==2)flag('SOURCE_SET');
 if(manifests.length===2&&manifests[0].reference===manifests[1].reference)flag('ORIGIN_ALIAS');
 if(neighbors.length===2&&!same(...neighbors))flag('NEIGHBOR_DIFF');
 if(programs.length===2&&!same(...programs))flag('PROGRAM_DIFF');
 let common=0,disputed=0,single=0;
 for(const variants of rows.values()){
  if(variants.length===1){single++;flag('SINGLE_OBSERVATION');continue}
  if(variants.length===2&&variants[0].source!==variants[1].source&&same(variants[0].e,variants[1].e)){
   common++;continue;
  }
  disputed++;flag('COMPETING_VERSIONS');
 }
 // A report is a partition of evidence. It is never a proposed document.
 return {manifests,observations:[...rows.values()].reduce((n,r)=>n+r.length,0),
  common,disputed,single,flags:[...flags].sort()};
}
module.exports={inspect};
