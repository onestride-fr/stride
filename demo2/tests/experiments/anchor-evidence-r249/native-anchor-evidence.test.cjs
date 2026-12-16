'use strict';
const assert=require('node:assert/strict'),{test}=require('node:test');
const {evidence,ref}=require('./native-anchor-evidence.cjs');
const now=Date.UTC(2026,11,16),day=86400000,dose={sets:3,reps:'8–12',rest:90};
const ctx={now,key:'row',programId:'fictitious',venue:'Salle fictive',station:'row-01',nextNumber:3,dose,experience:'regular',goal:'muscle'};
function fixture(){
 const history=[8,3].map((days,i)=>{const end=now-days*day,start=end-900000;return {programId:ctx.programId,sessionNumber:i+1,
  start,end,gym:ctx.venue,closureKind:'finished',originalPrescription:{row:dose},feedback:{difficulty:'normal'},
  logs:[8,8,8].map((reps,j)=>({k:'row',reps,kg:15,feel:'normal',gym:ctx.venue,setNumber:j+1,date:start+180000*(j+1),status:'complete'}))}});
 const receipts=history.map(h=>({ref:ref(h),key:ctx.key,station:ctx.station,venue:ctx.venue,restSeconds:90,loadKind:'external',techniqueOk:true}));
 return {history:structuredClone(history),receipts};
}
function run(h,p,settings={}){return evidence(h,{...ctx,...settings},p).phase}
test('two explicitly attested closures allow one optional repetition, without writes',()=>{
 const {history:h,receipts:p}=fixture();const before=JSON.stringify([h,p,ctx]);
 assert.equal(run(h,p),'one_more_rep_same_load');assert.equal(JSON.stringify([h,p,ctx]),before);
});
const cases=[
 ['legacy alone is not evidence',(_,p)=>p.splice(0),'observe'],
 ['same exercise and venue differ by physical station',(_,p)=>p[1].station='row-02','observe'],
 ['planned rest is not actual rest',(_,p)=>delete p[1].restSeconds,'observe'],
 ['native absence of loadKind does not establish external',(_,p)=>delete p[1].loadKind,'observe'],
 ['ambiguous duplicate receipt',(_,p)=>p.push({...p[1]}),'observe'],
 ['duplicate session archive',h=>h.push(structuredClone(h[1])),'abstain'],
 ['duplicate ordinal with different end', (h)=>h.push({...h[1],end:h[1].end+1000}),'abstain'],
 ['future log',h=>h[1].logs[0].date=now+1000,'observe'],
 ['future session',h=>h[1].end=now+1000,'abstain'],
 ['disorder cannot establish a full block',h=>h[1].logs.reverse(),'observe'],
 ['assistance must not be interpreted as external',h=>h[1].logs[0].loadKind='assistance','observe'],
 ['heterogeneous work-set loads',h=>h[1].logs[1].kg=20,'observe'],
 ['too many validation events',h=>h[1].logs.push({...h[1].logs[2]}),'observe'],
 ['movement replaced and restored',h=>h[1].skipEvents=[{k:'row',replacement:'row2'}],'observe'],
 ['exercises added outside programme cannot become evidence',h=>h[1].supplemental=true,'observe'],
 ['paused at another venue',h=>h[1].resumeEvents=[{fromGym:ctx.venue,toGym:'Autre salle'}],'observe'],
 ['pain overrides missing proof',(h,p)=>{h[1].logs[2].feel='pain';p.splice(0)},'safety'],
 ['repeated difficult efforts advise review, not more',h=>h.forEach(x=>x.logs.at(-1).feel='hard'),'recover_review'],
 ['novice does not get more load from two upper-bound visits',h=>h.forEach(x=>x.logs.forEach(z=>z.reps=12)),'consolidate',{experience:'beginner'}],
 ['the same upper-bound visits with familiar exercise are merely optional',h=>h.forEach(x=>x.logs.forEach(z=>z.reps=12)),'consider_small_increment'],
 ['live safety restriction prevents progression',()=>{},'abstain',{restricted:true}]
];
for(const [name,mutate,expected,settings] of cases)test(name,()=>{const {history:h,receipts:p}=fixture();mutate(h,p);assert.equal(run(h,p,settings),expected)});
