const assert=require('node:assert/strict');
const now=require('./calendar.cjs'), old=require('./previous.cjs');
const result=[];
for (const n of [3,5,7]){
 const total=2*n+2; const from=2*n;
 const program={id:'fixture',frequency:n,weeks:3,total,completed:from+1};
 const days=Array.from({length:n},(_,i)=>(i+1)%7);
 const last=[null,from,from+1,null,null,null,null];
 const earlier=Array.from({length:7},(_,i)=>days.includes(i)?n+days.indexOf(i):null);
 const moved=last.slice();moved[6]=moved[2]; moved[2]=null;
 const e={preferredDays:days,program:{id:'fixture',frequency:n,weeks:3,baseDays:days,overrides:[{week:2,days:moved}]}};
 const p={name:'Profil fictif',data:{program,history:[]}};
 assert.throws(()=>old.snapshot(p,e,100),/incompatible/);
 assert.deepEqual(now.restore(now.snapshot(p,e,100)).calendar,e);
 assert.deepEqual(now.checked(e,program,new Map([[1,earlier],[2,last]])),e);
 const invalid=structuredClone(e); invalid.program.overrides[0].days[6]=total;
 assert.throws(()=>now.snapshot(p,invalid,100),/incompatible/);
 const protectedDay=structuredClone(e); protectedDay.program.overrides[0].days[5]=from;protectedDay.program.overrides[0].days[1]=null;
 assert.throws(()=>now.checked(protectedDay,program,new Map([[1,earlier],[2,last]])),/incompatible/);
 const active=new Map([[2,last]]);active.activeOrdinal=from+1;
 assert.throws(()=>now.checked(e,program,active),/incompatible/);
 assert.doesNotThrow(()=>now.checked({...e,program:{...e.program,overrides:[]}},program,active));
 assert.throws(()=>now.snapshot({name:p.name,data:{...p.data,program:{...program,total:2*n}}},e,100),/incompatible/);
 result.push({weekly:n,total,lastWeekSlots:2,oldRefuses:true,passed:7});
}
console.log(JSON.stringify(result,null,2));
