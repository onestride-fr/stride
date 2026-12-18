'use strict';
// Classify supplied evidence. There is no commit function, queue or authority here.
const assert=require('node:assert/strict');
const {isDeepStrictEqual:same}=require('node:util');
const {createHash}=require('node:crypto');
const digest=s=>createHash('sha256').update(s).digest('hex');
const pending='en attente localement',accepted='accepté (témoin fictif)',stop='refus';
const request=Object.freeze({space:'independent',epoch:'E7',owner:'F',session:'new-S',
 attempt:'T',operation:'O',base:4,kind:'close',body:'{"rank":1,"kg":8,"movedFrom":2,"afterIndex":0}'});
function binding({body,...rest}){return {...rest,digest:digest(body)}}
const receipt=Object.freeze({id:'R',binding:Object.freeze(binding(request)),revision:5});
const evidence=Object.freeze({space:'independent',epoch:'E7',owner:'F',session:'new-S',attempt:'T',
 verified:true,terminal:true,durable:true,head:5,receipts:Object.freeze([receipt])});
function classify(q,f){
 if(q.kind!=='close'||q.space!==f.space||q.owner!==f.owner||q.attempt!==f.attempt||
    q.session!==f.session||q.epoch!==f.epoch)return [stop,'scope'];
 if(f.verified!==true||f.terminal!==true||f.durable!==true)return [pending,'unverified'];
 const hits=f.receipts.filter(r=>r.binding.operation===q.operation);
 if(!hits.length)return q.base===f.head?[pending,'no-receipt']:[stop,'revision'];
 const [r]=hits;
 if(hits.length!==1||!r.id||f.receipts.filter(x=>x.id===r.id).length!==1||
   !same(r.binding,binding(q))||r.revision!==q.base+1||r.revision>f.head)return [stop,'collision'];
 return [accepted,r.id];
}
const empty={head:4,receipts:[]};
function check(id,op,facts,expected,reason){
 const q=Object.freeze({...request,...op}),f=Object.freeze({...evidence,...facts});
 const before=structuredClone([q,f]);
 const result=classify(q,f);
 assert.deepEqual(result,[expected,reason]);
 assert.deepEqual(classify(q,f),result);
 assert.deepEqual([q,f],before);
 console.log(JSON.stringify({id,result,provided:f.receipts.length,replaySame:true}));
}
for(const [id,diff] of Object.entries({
 legacy:{space:'old'},thawed:{epoch:'E6'},restored:{epoch:'E1'},reconnected:{epoch:'E6'},
 history:{kind:'import'},neighbor:{owner:'N'},reset:{attempt:'T0'},otherSession:{session:'S0'}
}))check(id,diff,{},stop,'scope');
check('offline',{},empty,pending,'no-receipt');
check('lost-ack',{}, {verified:false},pending,'unverified');
check('in-flight',{}, {terminal:false},pending,'unverified');
check('durability-unknown',{}, {durable:false},pending,'unverified');
check('unknown-operation',{operation:'O2'},{},stop,'revision');
check('changed-order',{body:request.body.replace('Index":0','Index":1')},{},stop,'collision');
check('changed-load',{body:request.body.replace('kg":8','kg":9')},{},stop,'collision');
check('duplicate',{}, {receipts:[receipt,receipt]},stop,'collision');
check('receipt-reused',{}, {receipts:[receipt,{...receipt,binding:{...receipt.binding,operation:'O2'}}]},stop,'collision');
check('rolled-back-head',{}, {head:4},stop,'collision');
check('known',{}, {},accepted,'R');
check('later-head',{}, {head:8},accepted,'R');
