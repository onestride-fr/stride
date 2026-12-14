const assert=require('node:assert/strict');
const {movementPractice:m,guidance}=require('./movement-familiarity.cjs');
const now=Date.UTC(2026,11,14,18),dt=86400000;
const dose='total',row={k:'press',gym:'A',status:'complete',feel:'normal',kg:20,reps:9};
const s=(ago=2,changes={})=>({gym:'A',end:now-ago*dt,doses:{press:dose},logs:[row],...changes});
const input={key:'press',gym:'A',basis:dose,now,safe:true,
 okSession:h=>!h.partial&&!h.shared&&!h.once,okSet:z=>z.status==='complete',dayKey:t=>new Date(t).toISOString().slice(0,10)};
const cases=[
 [[], 'unrecorded'], [[s()], 'one-local-date'], [[s(),s(2.1)],'one-local-date'],
 [[s(),s(6)],'logged-here'], [[s(-1)],'unrecorded'], [[s(42)],'one-local-date'], [[s(43)],'past-local-practice'],
 [[s(2,{logs:[{...row,gym:'B'}]})],'different-venue'],
 [[s(2,{gym:'B'})],'one-local-date'],
 [[s(2,{logs:[row,{...row,gym:'B'}]})],'unrecorded'],
 [[s(2,{logs:[{...row,feel:'pain'}]})],'unrecorded'],
 [[s(2,{logs:[{...row,status:'partial'}]})],'unrecorded'],
 [[s(2,{partial:true})],'unrecorded'],[[s(2,{shared:true})],'unrecorded'],
 [[s(2,{once:true})],'unrecorded'],[[s(2,{skips:[{k:'press',reason:'occupied'}]})],'unrecorded'],
 [[s(2,{doses:{press:'per_side'}})],'unrecorded'],
 [[s(2,{doses:{}})],'unrecorded']
];
let count=0;
for(const [history,state] of cases){
 for(const profile of [{},{trainingLevel:'advanced',aerobicFitness:'low'},{trainingLevel:'regular',aerobicFitness:'high',activities:[{kind:'ebike-commute',assistance:'high'}]}]){
  assert.equal(m({...input,...profile,history}).state,state);count++;
  assert.equal(m({...input,...profile,history,safe:false}).state,'safety-first');count++;
 }
}
assert.equal(guidance('logged-here','new'),'');
assert.equal(guidance('unrecorded','experienced'),'');
assert.match(guidance('different-venue','returning'),/autre salle/);
assert.match(guidance('unrecorded','new'),/Pas de repère récent/);
assert.equal(guidance('safety-first','new'),'');
console.log(JSON.stringify({scenarios:count,guidance:5}));
