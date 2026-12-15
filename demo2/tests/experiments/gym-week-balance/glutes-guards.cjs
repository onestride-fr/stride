'use strict';
// Direct checks of guard boundaries against the real packaged helper.
// Other coach and equipment calls are replaced by strict fixtures.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const html=fs.readFileSync(process.argv[2],'utf8');
const x=html.indexOf('function strideTwoSessionGluteBalance('),y=html.indexOf('function coachPrescription(',x+1);
assert(x>=0&&y>x);
const now=Date.UTC(2026,11,15,12),day=86400000;
function test(mode){
 const p={id:'cycle',frequency:2,focus:'glutes',secondary:['balanced'],completed:1,started:now-5*day};
 const args={p,kind:'fullB',mins:30,now,opts:{},factor:1,tired:false,ext:{hard:false,muscles:new Set()},ready:{factor:1},event:{factor:1}};
 const d={level:'regular',strideGymConfirmed:true,coachScreen:'none',history:[]};
 const cfg={atHome:false,age:30,layout:null,screen:true,fatigue:false,health:false,equip:new Set(['hip','press','leg','lat']),first:['lat','press','hip']};
 const h={programId:p.id,sessionNumber:1,sessionKind:'fullA',gym:'station',closureKind:'finished',end:now-day,
  originalPrescription:{press:{sets:2},hip:{sets:2}},feedback:{},logs:['press','hip'].flatMap(k=>[1,2].map(n=>({k,status:'complete',gym:'station',feel:'normal',reps:9,setNumber:n})))};
 d.history=[h];
 const pool=['lat','press','leg','hip'];
 const dose=k=>({k,sets:2,rest:75,reps:'8–12'});
 const baseline=['lat','press','hip'].map(dose);
 const allocate=k=>k.map(dose);
 mode?.({p,args,d,cfg,h,pool,baseline});
 const ctx={d,strideAtHome:()=>cfg.atHome,strideAge:()=>cfg.age,exercisePresent:k=>cfg.equip.has(k),safeAvailable:k=>cfg.equip.has(k),strideProgramLayout:()=>cfg.layout,
  coachScreenAllows:()=>cfg.screen,hardFatigue:()=>cfg.fatigue,strideRecentHealthSignal:()=>cfg.health,
  muscleFor:k=>({hip:'glutes',press:'chest',leg:'quads',lat:'back'})[k],coachPrescription:()=>({valid:true,plan:cfg.first}),gymName:()=> 'station',strideHistoryHealthSignal:z=>!!z.health};
 const f=vm.runInNewContext(html.slice(x,y)+'\nstrideTwoSessionGluteBalance',ctx);
 const snap=[JSON.stringify(p),JSON.stringify(d),JSON.stringify(baseline)];
 const {kind,mins,opts,factor,tired,ext,ready,event}=args;
 const r=f(p,kind,mins,now,opts,factor,tired,ext,ready,event,baseline,pool,allocate);
 assert.deepEqual([JSON.stringify(p),JSON.stringify(d),JSON.stringify(baseline)],snap);
 return r?Array.from(r,z=>z.k):r;
}
assert.deepEqual(test(),['lat','leg','hip']);
assert.deepEqual(test(({args,d})=>{args.opts.futurePreview=true;d.history=[];}),['lat','leg','hip']);
const refusals={
 otherDay:({args})=>args.kind='fullA',
 otherPriorities:({p})=>p.secondary=['force','balanced'],
 manuallySelectedSplit:({cfg})=>cfg.layout='upper-lower',
 noConfirmedGym:({d})=>d.strideGymConfirmed=false,
 noCompatiblePress:({cfg})=>cfg.equip.delete('leg'),
 home:({cfg})=>cfg.atHome=true,
 minor:({cfg})=>cfg.age=17,
 active:({d})=>d.active={phase:'series'},
 fatigue:({cfg})=>cfg.fatigue=true,
 painFlag:({cfg})=>cfg.health=true,
 limitation:({d})=>d.movementRestrictions=['quads'],
 screen:({cfg})=>cfg.screen=false,
 firstDayAlreadyHasLegPress:({cfg})=>cfg.first.push('leg'),
 priorCompletedQuadWork:({h})=>h.logs.push({k:'leg',status:'complete'}),
 firstDayNoUpperPush:({cfg})=>cfg.first=cfg.first.filter(x=>x!=='press'),
 previousSessionNotFound:({d})=>d.history=[],
 duplicateRows:({d,h})=>d.history.push({...h}),
 otherVenue:({h})=>h.gym='Autre salle',
 partial:({h})=>h.partial=true,
 resumedInOtherVenue:({h})=>h.resumeEvents=[{fromGym:'Autre salle',toGym:'station'}],
 painDuringTraining:({h})=>h.feedback.stopReason='pain',
 incompleteSet:({h})=>h.logs[1].status='partial',
 sameSetRepeated:({h})=>h.logs[1].setNumber=1,
 futureLog:({h})=>h.end=now+1000,
 oldLog:({h})=>h.end=now-8*day
};
for(const [name,mutate] of Object.entries(refusals))assert.equal(test(mutate),null,name);
console.log(JSON.stringify({successful:2,refusals:Object.keys(refusals).length}));
