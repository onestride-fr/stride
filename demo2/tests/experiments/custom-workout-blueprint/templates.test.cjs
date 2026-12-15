'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const {store,KEY_PREFIX,MAX_MODELS}=require('./templates.cjs');
const catalogue={row:{mode:'reps'},plank:{mode:'timed'}};
const draft={version:1,title:'Tirage – séance test',venueId:'venue-0',exercises:[
 {occurrence:'x',exercise:'row',restAfter:80,series:[{reps:8,rest:75,kg:35},{reps:11,rest:23}]},
 {occurrence:'y',exercise:'row',restAfter:9,series:[{reps:5,rest:4,kg:42}]},
 {occurrence:'z',exercise:'plank',restAfter:19,series:[{seconds:42,rest:0}]}
]};
function context(){
 const data=new Map([['unrelated','leave intact']]);let profile='alice',error=null,reads=0,flip=0,writes=0;
 const storage={getItem:k=>{if(++reads===flip)profile='bob';return data.get(k)??null;},setItem:(k,v)=>{writes++;if(error)throw {name:error};data.set(k,v);}};
 const make=owner=>store({storage,owner,current:()=>profile,catalogue});
 return {data,make,switchTo:v=>profile=v,error:v=>error=v,flip:()=>flip=reads+2,writes:()=>writes};
}
const input={id:'model1',venueRef:'Salle fictive',draft,expectedRevision:0};
test('one versioned key and exact ordered duplicate occurrences/individual doses; no shared profile writes',()=>{
 const c=context(),a=c.make('alice');
 assert.deepEqual(a.read().models,[]);
 let n=a.save(input);assert.equal(n.revision,1);assert.equal(c.writes(),1);
 assert.deepEqual(a.read().models[0].draft.exercises.map(({mode,...x})=>x),draft.exercises);
 n.models[0].draft.exercises[0].series[0].kg=0;
 assert.equal(a.read().models[0].draft.exercises[0].series[0].kg,35);
 c.switchTo('bob');let b=c.make('bob');assert.throws(()=>a.read(),{code:'profile'});assert.deepEqual(b.read().models,[]);
 b.save({...input,draft:{...draft,title:'Bob'}});
 c.switchTo('alice');assert.equal(a.read().models[0].draft.title,draft.title);assert.equal(c.data.get('unrelated'),'leave intact');
});
test('quota / unavailability preserve older bytes including revision; no deleting pre-existing model',()=>{
 const c=context(),a=c.make('alice');a.save(input);const old=c.data.get(a.key);
 for(const [name,code] of [['QuotaExceededError','quota'],['SecurityError','unavailable']]){
  c.error(name);assert.throws(()=>a.save({...input,expectedRevision:1}),{code});assert.equal(c.data.get(a.key),old);
 }
});
test('profile switch occurring after checks but before write has no side effects',()=>{
 const c=context(),a=c.make('alice');a.save(input);const old=c.data.get(a.key);c.flip();
 assert.throws(()=>a.save({...input,expectedRevision:1}),{code:'profile'});assert.equal(c.writes(),1);
 assert.equal(c.data.get(a.key),old);assert.equal(c.data.has(KEY_PREFIX+'bob'),false);
});
test('stale optimistic revision does not overwrite and unreadable/future schema not reset',()=>{
 const c=context(),a=c.make('alice');a.save(input);const registered=c.data.get(a.key);
 assert.throws(()=>a.save(input),{code:'conflict'});assert.equal(c.data.get(a.key),registered);
 for(const broken of ['garbage','null',registered.replace('"version":1','"version":2'),registered.replace('"owner":"alice"','"owner":"bob"')]){
  c.data.set(a.key,broken);assert.throws(()=>a.read(),{code:'unreadable'});assert.throws(()=>a.save({...input,expectedRevision:1}),{code:'unreadable'});assert.equal(c.data.get(a.key),broken);
 }
});
test('bounded template count without silent pruning',()=>{
 const c=context(),a=c.make('alice');
 for(let i=0;i<MAX_MODELS;i++)a.save({...input,id:'m'+i,expectedRevision:i});
 const old=c.data.get(a.key);
 assert.throws(()=>a.save({...input,expectedRevision:MAX_MODELS}),{code:'capacity'});assert.equal(c.data.get(a.key),old);
});
test('unsupported circuits or incompatible dose formats are rejected without conversion',()=>{
 const c=context(),a=c.make('alice');
 const circuit={...draft,blocks:[{rounds:2,exercises:draft.exercises}]};
 assert.throws(()=>a.save({...input,draft:circuit}),{code:'invalid'});
 const wrong=structuredClone(draft);wrong.exercises[0].series[0].seconds=30;
 assert.throws(()=>a.save({...input,draft:wrong}),{code:'invalid'});assert.equal(c.writes(),0);
});
