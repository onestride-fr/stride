'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const {createHash}=require('node:crypto');
const {compare}=require('./compare.cjs');
const log=o=>console.log(JSON.stringify(o));
function read(name,digest){
 const bytes=fs.readFileSync(path.join(__dirname,'..',name));
 assert.equal(createHash('sha256').update(bytes).digest('hex'),digest);
 return bytes.toString().trim().split('\n').map(JSON.parse);
}
const orders=read('handoff/orders.jsonl','6d3f97d533ebaa2b8390af58aacec9807008edc06ff5d93dc96e5c292f994639');
const p0=read('reconcile/p0.jsonl','6d7dcb6aa9567411bef27961db53c0d691cb45cb38b0eda3aef7306f9a88e9bf');
const before=orders.find(x=>x.case==='before'),during=orders.find(x=>x.case==='during');
const runs=p0.filter(x=>x.series);
assert.deepEqual(runs.map(x=>x.series),[15,24]);
assert(before.blindAcceptance&&before.neighborLost&&!before.visible);
assert.deepEqual(before.events,[2,1]);
assert.equal(before.acceptedHash,during.source);
for(const x of runs){
 assert.equal(x.after,before.acceptedHash);
 assert.equal(x.receipt.parent,during.captured);
 assert.deepEqual(x.product,[2,1]);assert(x.neighborExact);
}
assert.equal(runs[0].receipt.id,runs[1].receipt.id);
assert.notEqual(runs[0].receipt.content,runs[1].receipt.content);
assert.equal(new Set([before.firstHash,...runs.map(x=>x.receipt.digest)]).size,3);
log({evidence:'pinned',differentPriorDocuments:3,commonFinalHash:before.acceptedHash,
 lines:[before.missingLogs,...runs.map(x=>x.series)],neighborLoss:[true,false,false],
 sameReceiptIdentityDifferentContent:true,sourceAloneUnderdetermined:true});
function freeze(obj){
 if(obj&&typeof obj==='object'){Object.values(obj).forEach(freeze);Object.freeze(obj)}
 return obj;
}
const row=(n,session='s2',attempt='t2')=>({line:'L',owner:'A',program:'P',session,attempt,
 logs:Array.from({length:n},(_,i)=>({rank:i+1,kg:20}))});
const first=row(3,'s1','t1'),second=row(15);
const receipt=x=>({line:x.line,owner:x.owner,program:x.program,session:x.session,attempt:x.attempt,rev:2,parent:1,payload:x});
const one={owner:'A',line:'L',program:{id:'P',completed:1},neighbor:{id:'B',history:[]},rev:1,history:[first],active:null};
const full={...one,rev:2,program:{id:'P',completed:2},history:[first,second],receipt:receipt(second)};
const other=row(24);
const variants={...full,history:[first,other],receipt:receipt(other)};
const neighbor={...full,neighbor:{id:'B',history:[{id:'parallel-neighbor'}]}};
const active={...one,active:row(2)};
function check(name,inputs,expected){
 const preserved=structuredClone(inputs);
 const out=compare(freeze(inputs));
 assert.deepEqual(out.flags,expected.sort(),name);
 assert.deepEqual(out,compare(inputs));assert.deepEqual(inputs,preserved);
 assert.equal(out.exhaustive,false);assert.equal(out.activation,false);
 log({fixture:name,flags:out.flags,observations:out.sessions.filter(s=>!s.id.includes('"s1"'))});
 return out;
}
const alone=check('source-seule',[one],['NO_RECEIPT']);
for(const past of [full,variants,neighbor]){
 const observations=[past,one].slice(-1);
 assert.deepEqual(compare(observations),alone);
}
check('copies-identiques',[full,structuredClone(full)],[]);
check('copie-avant',[one,neighbor],['NO_RECEIPT','NEIGHBOR_DIFF','JOURNAL_DIFF','PROGRAM_DIFF']);
check('branches',[one,full,variants],['NO_RECEIPT','JOURNAL_DIFF','PROGRAM_DIFF','CONTENT_CONFLICT']);
check('active-et-close',[active,full],['NO_RECEIPT','JOURNAL_DIFF','PROGRAM_DIFF','ACTIVE_AND_CLOSED','ACTIVE_DIFF']);
check('tentatives-distinctes',[{...one,active:row(2,'s2','t3')},full],['NO_RECEIPT','JOURNAL_DIFF','PROGRAM_DIFF','ACTIVE_DIFF']);
check('deux-actives',[active,{...one,active:row(3)}],['NO_RECEIPT','ACTIVE_CONFLICT']);
check('recu-sans-entree',[{...one,receipt:full.receipt}],['UNLINKED_RECEIPT']);
check('metadata',[{...full,receipt:{...full.receipt,payload:null}}],['RECEIPT_METADATA_ONLY']);
check('revision',[{...full,receipt:{...full.receipt,parent:0}}],['RECEIPT_CONFLICT']);
check('contenu',[{...full,receipt:variants.receipt}],['RECEIPT_CONFLICT']);
check('voisin-seul',[full,neighbor],['NEIGHBOR_DIFF']);
check('voisin-absent',[{...full,neighbor:null}],['NEIGHBOR_UNKNOWN']);
check('recu-voisin',[{...full,receipt:{...full.receipt,owner:'B'}}],['RECEIPT_SCOPE']);
check('profil-et-lignee',[full,{...variants,owner:'B'},{...variants,line:'X'}],['SCOPE']);
check('programme',[{...one,program:full.program}],['COUNT_MISMATCH','NO_RECEIPT']);
check('doublon',[{...full,history:[first,second,second]}],['DUPLICATE','COUNT_MISMATCH','UNLINKED_RECEIPT']);
check('illisible',[null],['UNREADABLE']);
check('journal-inconnu',[{...one,history:null}],['JOURNAL_UNKNOWN']);
const once={...second,once:true,partial:true};
check('ponctuelle-partielle',[{...full,program:one.program,history:[first,once],receipt:receipt(once)}],[]);
const missing={...second,logs:undefined};
check('trace-sans-lignes',[{...full,history:[first,missing],receipt:receipt(missing)}],['LINES_UNKNOWN']);
const changed=structuredClone(second);changed.logs[0].kg=22;
check('meme-compte-charge-distincte',[full,{...full,history:[first,changed],receipt:receipt(changed)}],['CONTENT_CONFLICT']);
check('ordre-distinct',[full,{...full,history:[second,first]}],['JOURNAL_DIFF']);
check('identite-incomplete',[{...one,history:[{...first,attempt:null}]}],['IDENTITY','NO_RECEIPT']);
