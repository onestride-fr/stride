'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const {patch}=require('./stage.cjs');
const source=fs.readFileSync(process.argv[2],'utf8'),candidate=patch(source);
// Each block below is executed from the exact selected r76 source/candidate,
// not a rewritten copy of the app. Storage, DOM and external services are mocks.
function block(s,a,b){
 const i=s.indexOf(a), j=s.indexOf(b,i);assert(i>=0&&j>i,[a,b]);return s.slice(i,j);
}
function getCode(s){
 let code=
  block(s,'function captureInterruptedTimer(a','function currentProgram()')+
  block(s,'function interpretFeedback(note)','function chart(values)')+
  block(s,'function sessionStatus(x)','function sessionStatusLabel(x)')+
  block(s,'function journalReason(code)','function strideJournalVenues(x)')+
  block(s,'function strideBonusEligible(a)','function strideBonusPlan(a')+
  block(s,'function strideQuickActions(k)','function strideQuickModal(');
 return code;
}
const ms=Date.UTC(2026,11,15,17),phys=new Set(['strideCool','strideWarm','strideMarch','strideVid_1']);
const series=(k='leg',r=1)=>({k,reps:9,kg:25,setNumber:r,status:'complete',feel:'normal',date:ms});
const times=(k,n,status='complete')=>({k,reps:0,kg:0,status,feel:'normal',durationSeconds:n,plannedSeconds:180,date:ms});
const neutral={fd:'normal',ff:'medium',fp:'good',fn:'',feel:'normal',stopreason:null};
const A=(over={})=>({id:'s',programId:'fictif',sessionNumber:3,sessionKind:'lowerA',start:ms-2400000,
  plan:['strideWarm','leg','strideCool'],i:2,s:0,rest:0,logs:[times('strideWarm',180),series(),series('leg',2)],
  prescription:{leg:{sets:2},strideCool:{minutes:3}},skips:[],skipEvents:[],gym:'isolée',...over});
function harness(a,{s=candidate,e={},rules={},program={}}={}){
 let saves=0,renders=0,logs=0,alerts=0,choices=0,shared=null;
 const p={id:'fictif',completed:2,total:12,changes:[],sessions:[],...program};
 const d={active:a,coachScreen:'none',history:[{id:'preserved',logs:[series('row')]}],program:p};
 const before=JSON.stringify(d.history[0]);
 const field={...neutral,...e};
 const box={
  Date:{now:()=>ms},d,document:{getElementById:id=>field[id]===null?null:{value:field[id],remove(){}}},
  gymName:()=>a.gym,strideActiveEffort:(q,k)=>q.cardioTimer?.k===k?q.cardioTimer:null,
  alert:()=>alerts++,prompt:()=>{choices++;return '';},log:()=>{logs++;a.logs.push({k:a.plan[a.i],feel:'pain',status:'partial'});a.partial=true;},
  coachScreenAllows:()=>rules.allowed!==false,readinessState:()=>({level:rules.level||'none'}),safeAvailable:()=>rules.safe!==false,
  strideSeriesLogged:z=>z.reps>0,isTimed:k=>phys.has(k),strideJunior:()=>false,coachLevel:()=>0,
  strideMayAdvancePartial:()=>false,strideAdvancePastPartial:()=>{throw new Error('partial auto advance')},strideQuickHasEquipment:()=>false,
  strideQuickIcon:()=>'',matchMedia:()=>({matches:true}),strideOncePercent:()=>37,
  strideSharedFinishToHome:(x,value)=>{shared=value;},sessionStatusLabel:x=>box.sessionStatus(x),
  save:()=>saves++,render:()=>renders++,show:()=>{},animatePower:()=>{},drawPower:()=>{},reviewGoals:()=>{}
 };
 vm.createContext(box);vm.runInContext(getCode(s),box,{timeout:1000});
 const pass=()=>box.skip('abandon');
 const commit=()=>{box.commitFeedback();box.commitFeedback();assert.equal(d.active,null);assert.equal(d.history.length,2);
  assert.equal(JSON.stringify(d.history[0]),before);const h=d.history.at(-1), cls=box.sessionStatus(h);
  return {h,cls,p,rows:box.journalExercises(h),shared};
 };
 return {d,box,pass,commit,stats:()=>({saves,renders,logs,alerts,choices}),card:k=>box.strideQuickActions(k)};
}
let n=0;function test(label,fn){fn();n++;console.log('ok - '+label);}
test('baseline bug is reproduced on exact unmodified input',()=>{const r=harness(A(),{s:source});r.pass();const o=r.commit();assert.equal(o.cls,'partial');assert.equal(o.p.completed,2);});
test('all primary series done; skipping cooldown advances exactly one step and retains journal target',()=>{
 const a=A(),r=harness(a),before=JSON.stringify(a.logs);
 assert.match(r.card('strideCool'),/Passer cette phase/);assert.doesNotMatch(r.card('strideWarm'),/Passer cette phase/);
 assert.equal(r.pass(),true);assert.equal(r.box.stridePassCoolDown(a),false);assert.equal(a.i,3);assert.equal(a.skips.length,0);
 assert.equal(JSON.stringify(a.logs),before);
 const o=r.commit();assert.equal(o.cls,'complete');assert.equal(o.p.completed,3);assert.equal(o.h.closureKind,'finished');
 assert.equal(o.p.sessions.length,1);const c=o.rows.find(row=>row.k==='strideCool');assert.equal(c.status,'skipped');
 assert.equal(c.actual,0);assert.equal(c.target,180);assert.match(c.reasons.join(' '),/Retour au calme passé/);
});
test('started cooldown timer is recorded honestly as partial, without counting main workout as partial',()=>{
 const a=A({cardioTimer:{k:'strideCool',index:2,start:ms-47000,end:ms+133000}}),r=harness(a);
 assert(r.pass());assert(!a.cardioTimer);const o=r.commit();assert.equal(o.cls,'complete');assert.equal(o.p.completed,3);
 const row=o.rows.find(r=>r.k==='strideCool');assert.equal(row.status,'partial');assert.equal(row.actual,47);
 assert.equal(row.target,180);assert.equal(row.rows[0].reason,'optional_phase');
});
test('missed principal set stays partial, with no synthetic session or automatic progression',()=>{
 const r=harness(A({logs:[times('strideWarm',180),series()]}));r.pass();const o=r.commit();
 assert.equal(o.cls,'partial');assert.equal(o.p.completed,2);assert.equal(o.h.logs.length,2);
});
test('cancelled if no activity was logged, only optional skip',()=>{
 const r=harness(A({logs:[]}));r.pass();const o=r.commit();assert.equal(o.cls,'cancelled');assert.equal(o.p.completed,2);
});
test('warmup alone is not principal work; empty principal plan also stays unvalidated',()=>{
 const r=harness(A({plan:['strideWarm','strideCool'],i:1,logs:[times('strideWarm',180)]}));
 r.pass();const o=r.commit();assert.equal(o.cls,'partial');assert.equal(o.p.completed,2);
});
test('guided/timed principal work completes, but an interrupted principal timer does not',()=>{
 for(const status of ['complete','partial']){
  const r=harness(A({sessionKind:'guided',plan:['strideVid_1','strideCool'],i:1,
   prescription:{strideVid_1:{minutes:3},strideCool:{minutes:3}},logs:[times('strideVid_1',status==='complete'?180:90,status)]}));
  r.pass();const o=r.commit();assert.equal(o.cls,status);assert.equal(o.p.completed,status==='complete'?3:2);
 }
});
test('pain on current cooldown invokes native pain route and does not advance',()=>{
 const a=A(),r=harness(a,{e:{feel:'pain'}});assert.equal(r.pass(),false);assert.equal(r.stats().logs,1);
 assert.equal(a.i,2);const o=r.commit();assert.equal(o.cls,'partial');assert.equal(o.p.completed,2);
});
test('safety, readiness, equipment, old stop signal, rest and previously interrupted protect live skip',()=>{
 for(const [rules,over] of [[{allowed:false},{}],[{level:'stop'},{}],[{safe:false},{}],
   [{},{skipEvents:[{k:'leg',reason:'restriction'}]}],[{},{rest:180}],[{},{partial:true}]]){
  const a=A(over),r=harness(a,{rules});assert.equal(r.pass(),false);assert.equal(a.i,2);assert.equal(r.stats().saves,0);
 }
});
test('ordinary abandoned exercise stays partial; no optional marker or reinterpretation',()=>{
 const a=A({i:1,logs:[times('strideWarm',180),series()]}),r=harness(a);
 assert.equal(r.pass(),undefined);assert.equal(r.stats().choices,1);assert.deepEqual(a.skips,['leg']);assert.equal(a.plan.includes('leg'),false);
 r.pass();const o=r.commit();assert.equal(o.cls,'partial');assert.equal(o.p.completed,2);
});
test('user stop reason or pain in feedback stays governed by existing guard',()=>{
 for(const opts of [{e:{fn:'douleur'}},{e:{stopreason:'pain'}}]){
  const r=harness(A(),opts);r.pass();const o=r.commit();assert.equal(o.cls,'partial');assert.equal(o.p.completed,2);
 }
});
test('ordinary finished cooldown unchanged',()=>{
 const a=A({i:3,logs:[...A().logs,times('strideCool',180)]}),r=harness(a);const o=r.commit();
 assert.equal(o.cls,'complete');assert.equal(o.p.completed,3);assert.equal(o.rows.find(z=>z.k==='strideCool').status,'complete');
});
test('no change in programme progress for supplemental or outside-programme session',()=>{
 for(const over of [{supplemental:true},{once:{focus:'balanced'},programId:'other'}]){
  const r=harness(A(over));r.pass();const o=r.commit();assert.equal(o.cls,'complete');assert.equal(o.p.completed,2);
 }
});
test('bonus doses cannot mask an incomplete principal workout after cooldown skip',()=>{
 const r=harness(A({logs:[times('strideWarm',180),series()],strideBonusBase:3,strideBonusBaseComplete:true}));
 r.pass();assert.equal(r.box.strideBonusEligible(r.d.active),false);const o=r.commit();assert.equal(o.cls,'partial');assert.equal(o.p.completed,2);
});
console.log(n+' scenario groups passed; VM executes native skip, commitFeedback, journalExercises and sessionStatus using mocked UI/storage only.');
