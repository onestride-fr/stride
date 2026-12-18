'use strict';
// Pure review of artifacts supplied as immutable strings. Never opens a store.
const {createHash}=require('node:crypto');
const {isDeepStrictEqual:same}=require('node:util');
const hash=s=>createHash('sha256').update(s,'utf16le').digest('hex');
const labels=['legacy','compatible'];
const identity=e=>JSON.stringify([e.owner,e.line,e.session,e.attempt]);
const valid=e=>e&&[e.owner,e.line,e.session,e.attempt].every(v=>typeof v==='string'&&v.length);
// Lex before decoding the document: compare decoded names in each object scope.
// JSON.parse still validates the full grammar after this ambiguity check.
function preflight(text){
 const token=/"(?:[^"\\\u0000-\u001f]|\\(?:["\\/bfnrt]|u[0-9a-fA-F]{4}))*"|[\[\]{}:,]|[ \r\n\t]+|true|false|null|-?(?:0|[1-9]\d*)(?:\.\d+)?(?:[eE][+-]?\d+)?/y;
 const escapes={b:'\b',f:'\f',n:'\n',r:'\r',t:'\t'};
 const stack=[];
 let pos=0,last=null;
 while(pos<text.length){
  token.lastIndex=pos;
  const m=token.exec(text);
  if(!m)return 'UNREADABLE';
  pos=token.lastIndex;
  const t=m[0];
  if(/^\s/.test(t))continue;
  if(t==='{')stack.push(new Set());
  if(t==='[')stack.push(null);
  if(t==='}'||t===']')stack.pop();
  if(t===':'){
   const names=stack.at(-1);
   if(!names||last?.[0]!=='"')return 'UNREADABLE';
   const name=last.slice(1,-1).replace(/\\(u[0-9a-fA-F]{4}|.)/g,(_,x)=>
    x.length===5?String.fromCharCode(parseInt(x.slice(1),16)):escapes[x]??x);
   if(names.has(name))return 'DUPLICATE_KEY';
   names.add(name);
  }
  if(/^[-0-9]/.test(t)&&(!Number.isFinite(Number(t))||
    (Number.isInteger(Number(t))&&!Number.isSafeInteger(Number(t)))))return 'NUMBER_RANGE';
  last=t;
 }
 return null;
}
function piece(raw){
 if(raw==null)return {status:'MISSING'};
 if(typeof raw!=='string')return {status:'UNSUPPORTED'};
 const issue=preflight(raw);
 const info={digest:hash(raw),units:raw.length};
 if(issue)return {...info,status:issue};
 try{JSON.parse(raw);return {...info,status:'JSON'}}catch{return {...info,status:'UNREADABLE'}}
}
function inventory(x){
 const source=typeof x?.source==='string'?x.source:null;
 const reference=typeof x?.reference==='string'?x.reference:null;
 const original=piece(x?.original),copy=piece(x?.copy);
 const issues=[];
 if(!labels.includes(source))issues.push('UNKNOWN_SOURCE');
 if(!reference)issues.push('NO_REFERENCE');
 if(original.status!=='JSON')issues.push('ORIGINAL_'+original.status);
 if(copy.status!=='JSON')issues.push('COPY_'+copy.status);
 if(x?.original!==x?.copy)issues.push('UNEQUAL_RAW');
 return {source,reference,original,copy,issues};
}
// Formats are declared by the fixture, never inferred from the source label.
function qualify(doc){
 const problems=[];
 const format=doc?.format;
 const known=format==='historical-v1'||format==='receipt-v2';
 if(!known)problems.push('FORMAT_UNKNOWN');
 if(!Array.isArray(doc?.events))return {schema:'INSUFFICIENT',issues:[...problems,'EVENTS_UNKNOWN']};
 const structure=typeof doc.program?.id==='string'&&!!doc.program.id&&Number.isSafeInteger(doc.program.completed)&&
  doc.program.completed>=0&&typeof doc.neighbor?.id==='string'&&!!doc.neighbor.id&&Array.isArray(doc.neighbor.journal);
 if(!structure)problems.push('CONTEXT_INSUFFICIENT');
 for(const e of doc.events){
  if(!valid(e)||e.owner!=='fictif'||e.line!=='fixture'||!['once','shared','program'].includes(e.kind)||
    !['closed','reset','active','interrupted'].includes(e.state))problems.push('EVENT_UNQUALIFIED');
  if(e?.state!=='closed')continue;
  if(!Array.isArray(e.logs)||!e.logs.length)problems.push(format==='receipt-v2'?'LOGS_REQUIRED':'LOGS_UNKNOWN');
  if(typeof e.receipt!=='string'||!e.receipt.trim())problems.push(format==='receipt-v2'?'RECEIPT_REQUIRED':'RECEIPT_UNKNOWN');
 }
 const empty=doc.events.length===0;
 if(empty)problems.push('NO_PRIOR_WITNESS');
 const schema=problems.some(x=>x.endsWith('_REQUIRED'))?'REJECTED':
  !known||!structure||problems.includes('EVENT_UNQUALIFIED')?'INSUFFICIENT':
  empty?'EMPTY_LIST_ONLY':problems.length?'PARTIAL':'SHAPE_ONLY';
 return {schema,issues:[...new Set(problems)].sort()};
}
function inspect(inputs,incident,witnesses=[]){
 const flags=new Set(),rows=new Map(),neighbors=[],programs=[];
 const manifests=inputs.map(inventory);
 for(const m of manifests){
  if(manifests.some(x=>x!==m&&x.source===m.source))m.issues.push('REPEATED_SOURCE');
  if(m.reference&&manifests.some(x=>x!==m&&x.reference===m.reference))m.issues.push('REPEATED_REFERENCE');
 }
 const status="exhaustivité inconnue / aucune autorité d’écriture";
 const flag=v=>flags.add(v);
 if(incident)flag(incident);
 for(const source of labels){
  const items=inputs.filter(x=>x?.source===source);
  if(items.length!==1){flag('SOURCE_SET');continue}
  const {original,copy,reference}=items[0];
  if(typeof original!=='string'||typeof copy!=='string'){flag('MISSING_RAW');continue}
  const manifest=manifests.find(m=>m.source===source);
  if(!manifest.reference||original!==copy){flag('RAW_MISMATCH');continue}
  if(manifest.original.status!=='JSON'){flag(manifest.original.status);continue}
  let doc;
  try{doc=JSON.parse(copy)}catch{flag('UNREADABLE');continue}
  const q=manifest.qualification=qualify(doc);
  // Conditional on a trusted external observation supplied separately by the test.
  if(q.schema==='EMPTY_LIST_ONLY'&&!manifest.issues.length){
   const matching=witnesses.filter(w=>w.source===source&&w.reference===reference);
   if(matching.length===1&&matching[0].digest===manifest.original.digest&&
      matching[0].count===0&&matching[0].checkpoint==='fixture-initial'){
    q.schema='EMPTY_AT_FIXTURE_CHECKPOINT';
    q.issues=['HISTORY_OUTSIDE_CHECKPOINT_UNKNOWN'];
   }else if(matching.length)q.issues.push('WITNESS_MISMATCH');
  }
  if(!Array.isArray(doc?.events)||!doc.neighbor||!doc.program){flag('INCOMPLETE');continue}
  neighbors.push(doc.neighbor);programs.push(doc.program);
  for(const e of doc.events){
   if(!valid(e)||e.owner!=='fictif'||e.line!=='fixture'){flag('IDENTITY');continue}
   const key=identity(e);
   if(!rows.has(key))rows.set(key,[]);
   const variants=rows.get(key);
   if(variants.some(x=>x?.source===source))flag('DUPLICATE_IN_SOURCE');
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
 manifests.sort((a,b)=>{const x=JSON.stringify(a),y=JSON.stringify(b);return x<y?-1:x>y?1:0});
 manifests.forEach((m,i)=>{m.slot=i+1});
 if(manifests.some(m=>m.issues.includes('REPEATED_REFERENCE')))flag('ORIGIN_ALIAS');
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
 return {status,manifests,observations:[...rows.values()].reduce((n,r)=>n+r.length,0),
  common,disputed,single,flags:[...flags].sort()};
}
module.exports={inspect};
