const assert=require('node:assert/strict'),api=require('../../../demo2/coach-salle-exercise-variation');
const warm=(kind,allowed,experience='new')=>api.warmup({kind,eligible:k=>allowed.includes(k),experience,level:'regular',index:1,frequency:3});
assert.equal(warm('lowerA',['bike','walkmill']),'walkmill');
assert.equal(warm('lowerB',['bike','walkmill']),'bike');
assert.equal(warm('pull',['ergrow']),null);
assert.equal(warm('pull',['ergrow'],'familiar'),'ergrow');
assert.equal(warm('lowerA',[]),null);
const allowed={allowed:true,confirmed:true,media:true,muscle:'chest'};
const info={press:{...allowed,compound:true,credits:{chest:1}},pec:{...allowed,pattern:'fly',credits:{chest:1}},
 cableflylow:{...allowed,pattern:'fly',credits:{chest:1}},row:{...allowed,muscle:'back',compound:true}};
const rows=['press','pec','row'].map(k=>({k,sets:2,reps:'10–12',rest:90,minutes:5}));
const ctx={rows,pool:rows.map(r=>r.k),allocate:(from,to)=>rows.map(r=>r.k===from?{...r,k:to}:r),
 info:k=>info[k],weights:{chest:5},history:[],programId:'P',venue:'QA',frequency:3,index:0};
assert.equal(api.selectComplement(ctx).key,'cableflylow');
assert.equal(api.selectComplement({...ctx,weights:{chest:1}}),null);
assert.equal(api.selectComplement({...ctx,rows:[rows[1],rows[0],rows[2]]}),null);
assert.equal(api.selectComplement({...ctx,allocate:()=>[{...rows[0],sets:3},{...rows[1],k:'cableflylow'},rows[2]]}),null);
assert.equal(api.selectComplement({...ctx,index:3}),null);
const h={programId:'P',gym:'QA',sessionNumber:1,originalPlan:['press','pec','row']};
assert.equal(api.selectComplement({...ctx,index:3,history:[h]}),null);
assert.equal(api.selectComplement({...ctx,index:3,history:[{...h,originalPlan:['press','cableflylow','row']}]}).key,'cableflylow');
assert.equal(api.selectComplement({...ctx,index:3,history:[{...h,originalPlan:['press','cableflylow','row'],partial:true}]}),null);
info.cableflylow.confirmed=false;
assert.equal(api.selectComplement(ctx),null);
console.log('Contrat: choix confirmé, niveau, priorité, repères, dose stricte, support non dupliqué, historique de créneau, absence de preuve');
