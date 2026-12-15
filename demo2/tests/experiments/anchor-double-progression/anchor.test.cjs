const test=require('node:test'),a=require('node:assert/strict'),{advise,DAY}=require('./anchor.cjs');
const now=100*DAY,q={now,key:'row',venue:'A',station:'A1',sets:3,lo:8,hi:12,rest:90,experience:'beginner',goal:'muscle'};
const row=(week,reps=[10,10,9],extra={})=>({...q,at:now-week*7*DAY,reps,kg:35,feel:'normal',techniqueOk:true,direct:true,closed:true,loadKind:'external',...extra});
const get=(rows,opts)=>advise(rows,{...q,...opts}).phase;
test('4 weeks observe, earn rep at same load, earn optional increment only after consistent cap',()=>{
 const rows=[row(3),row(2,[11,10,10]),row(1,[12,12,12]),row(0,[12,12,12])];
 a.equal(get(rows.slice(0,2)),'one_more_rep_same_load');
 a.equal(get(rows),'consolidate');a.equal(get(rows,{experience:'regular'}),'consider_small_increment');
 a.equal(get([...rows,row(-1,[12,12,12])],{now:now+7*DAY}),'consider_small_increment');
});
test('8 weeks stable, difficulty then recovery; no universal scheduled deload',()=>{
 const plateau=Array.from({length:8},(_,i)=>row(7-i));
 a.equal(get(plateau),'plateau_review');
 const h=plateau.slice(0,6);h.push(row(1,[8,7,6],{feel:'hard'}),row(0,[8,7,6],{feel:'hard'}));
 a.equal(get(h),'recover_review');
 a.equal(get([...h.slice(0,-1),row(0)]),'consolidate');
 a.equal(get([...h.slice(0,-2),row(1),row(0)]),'plateau_review');
});
test('conservative exclusions and immutable history',()=>{
 const h=[row(2),row(1),row(0)],old=JSON.stringify(h);
 for(const x of [{station:'B'},{venue:'B'},{kg:42},{lo:6},{rest:60},{direct:false},{closed:false},{loadKind:'assistance'}])
 a.equal(get([h[0],{...h[1],...x},h[2]]),'observe');
 a.equal(get(h,{active:true}),'abstain');a.equal(get(h,{restricted:true}),'abstain');
 a.equal(get([h[0],{...h[1],pain:true},h[2]]),'safety');a.equal(JSON.stringify(h),old);
});
