// node demo2/tests/coach-biset-browser.cjs /path/to/chromium
'use strict';
const fs=require('node:fs'),path=require('node:path'),os=require('node:os');
const {pathToFileURL}=require('node:url');
const {spawnSync}=require('node:child_process');
const root=path.resolve(__dirname,'..');
const fixture=`const now=Date.now(),keys=['dbpress','dbrow'],gym='Salle test',sets=3;
const rx={dbpress:{sets,reps:'8–12',rest:90,minutes:7},dbrow:{sets,reps:'8–12 par côté',rest:90,minutes:8}};
gyms[gym]={present:keys,absent:[]};
Object.assign(d,{painExcluded:[],gym,birthDate:'1990-01-01',level:'advanced',coachScreen:'none',program:{id:'test',started:now-15*86400000,focus:'muscle',completed:2,total:12,frequency:3},
 readiness:[{day:localDay(),sleep:8,sleepQuality:'good',energy:'good',stress:'normal',soreness:'none',symptoms:'no'}],
 history:[9,5].map(days=>({end:now-days*86400000,start:now-days*86400000-900000,gym,programId:'test',originalPrescription:rx,feedback:{fatigue:'normal',difficulty:'normal'},logs:keys.flatMap(k=>Array.from({length:sets},(_,i)=>({k,gym,status:'complete',setNumber:i+1,kg:10,reps:10,feel:'normal'})))})),
 active:{gym,programId:'test',coachRevision:strideCoachRevision,start:now-5000,plan:[...keys],originalPlan:[...keys],prescription:rx,originalPrescription:structuredClone(rx),i:0,s:0,targetMinutes:30,mins:30,logs:[],skips:[],deferred:[],skipEvents:[],videoOpened:{}}});
profiles.current='test';profiles.items.test={name:'Test',data:d};
page='train';localStorage.setItem(profileKey,JSON.stringify(profiles));render();
`;
const actions=`
const assert=(ok,label)=>{if(!ok)throw Error(label+' '+app.innerText.slice(0,120))};
const el=id=>document.getElementById(id);
function submit(pair,feel='normal'){

 if(pair){assert(el('strideBiset'),'missing option');el('strideMethodLabel').click();el('strideBiset').click()}
 el('kg').value=10;el('reps').value=10;el('feel').value=feel;
 el('strideWorkSetAction').click();
}
function reloadProfile(){
 profiles=JSON.parse(localStorage.getItem(profileKey));d=profiles.items.test.data;render();
}
`;
const generated=`gyms[gym].absent=Object.keys(E).filter(k=>!keys.includes(k)&&['pushH','pullH'].includes(movementPatterns[k]));
Object.assign(d.program,{frequency:2,weeks:8,total:16,secondary:[]});
const spec=coachPrescription(30,d.program,now);
const pos=spec.plan.indexOf('dbpress');
if(pos<0||spec.plan[pos+1]!=='dbrow')throw Error(spec.plan);
Object.assign(d.active,{plan:spec.plan,originalPlan:[...spec.plan],i:pos,prescription:spec.details,originalPrescription:structuredClone(spec.details),targetMinutes:30});
for(const past of d.history)past.originalPrescription=structuredClone(spec.details);
localStorage.setItem(profileKey,JSON.stringify(profiles));render();
`;
const cases=[
  actions + generated + `for(let n=1;n<=sets;n++){
 submit(true);
 reloadProfile();
 assert(d.active.logs.length===2*n-1&&d.active.rest-Date.now()<=30000&&strideBisetSecond(d.active),'transition '+n);
 strideFinishExerciseRest(d.active);
 assert(d.active.s===n-1&&app.innerText.includes('Superset B'),'B '+n);
 submit(false);
 reloadProfile();
 assert(d.active.logs.length===2*n&&d.active.rest-Date.now()>85000,'recovery '+n);
 strideFinishExerciseRest(d.active);
}
assert(d.active.i===pos+2&&d.active.logs.every((z,i)=>z.k===keys[i%2]&&z.setNumber===1+Math.floor(i/2)),'journal');
`,
  actions + `for(let n=1;n<=sets;n++){
 submit(true);
 reloadProfile();
 assert(d.active.logs.length===2*n-1&&d.active.rest-Date.now()<=30000&&strideBisetSecond(d.active),'transition '+n);
 strideFinishExerciseRest(d.active);
 assert(d.active.s===n-1&&app.innerText.includes('Superset B'),'B '+n);
 submit(false);
 reloadProfile();
 assert(d.active.logs.length===2*n&&d.active.rest-Date.now()>85000,'recovery '+n);
 strideFinishExerciseRest(d.active);
}
assert(d.active.i===2&&d.active.logs.every((z,i)=>z.k===keys[i%2]&&z.setNumber===1+Math.floor(i/2)),'journal');
`,
  actions + `gyms[gym].absent=Object.keys(E).filter(k=>!keys.includes(k)&&['pushH','pullH'].includes(movementPatterns[k]));
Object.assign(d.program,{frequency:2,weeks:8,total:16,secondary:[]});
const spec=coachPrescription(45,d.program,now);
const pos=spec.plan.indexOf('dbpress');
if(pos<0||spec.plan[pos+1]!=='dbrow')throw Error(spec.plan);
Object.assign(d.active,{plan:spec.plan,originalPlan:[...spec.plan],i:pos,prescription:spec.details,originalPrescription:structuredClone(spec.details),targetMinutes:45});
for(const past of d.history)past.originalPrescription=structuredClone(spec.details);
localStorage.setItem(profileKey,JSON.stringify(profiles));render();
assert(!el('strideBiset'),'asymmetric');`,
  actions + `
const initial=structuredClone(d);
for(const mutate of [
 ()=>d.strideResistanceExperience='new',()=>d.birthDate='2012-01-01',()=>d.history.pop(),
 ()=>d.active.targetMinutes=3,()=>d.active.isSharedWorkout=true,()=>d.active.once=true,
 ()=>d.readiness[0].energy='low',()=>d.painExcluded=['dbrow'],()=>d.program.focus='strength',
 ()=>d.history[1].logs[0].feel='hard',()=>d.active.plan.push('dbrow')
]){
 mutate();assert(!strideBisetOffer(d.active),String(mutate));Object.assign(d,structuredClone(initial));d.painExcluded=[];delete d.strideResistanceExperience;
}
localStorage.setItem(profileKey,JSON.stringify(profiles));render();submit(false);assert(d.active.i===0&&d.active.s===1&&!d.active.logs[0].biset,'classic');
`,
  actions + `submit(true,'hard');assert(d.active.s===1&&d.active.rest-Date.now()>85000,'hard');`,
  actions + `submit(true);strideFinishExerciseRest(d.active);submit(false);strideFinishExerciseRest(d.active);submit(false);assert(d.active.s===2&&d.active.pendingSets.dbrow===1,'opt out');strideFinishExerciseRest(d.active);submit(false);assert(d.active.i===1&&d.active.s===1,'resume B2');`,
  actions + `submit(true);d.painExcluded=['dbrow'];localStorage.setItem(profileKey,JSON.stringify(profiles));render();assert(d.active.partial&&d.active.logs.length===1,'blocked B');`,
  actions + `window.alert=()=>{};submit(true);strideFinishExerciseRest(d.active);submit(false,'pain');assert(d.active.partial&&d.painExcluded.includes('dbrow')&&d.active.logs[1].status==='partial','pain B');`,
  actions + `window.alert=()=>{};const orig=Storage.prototype.setItem;Storage.prototype.setItem=()=>{throw Error('quota')};try{submit(true)}finally{Storage.prototype.setItem=orig}assert(!d.active.logs.length&&d.active.plan[0]==='dbpress','quota');`,
  actions + `gyms[gym].absent=Object.keys(E).filter(k=>!keys.includes(k)&&['pushH','pullH'].includes(movementPatterns[k]));
Object.assign(d.program,{frequency:2,weeks:8,total:16,secondary:[]});
const spec=coachPrescription(30,d.program,now);
const pos=spec.plan.indexOf('dbpress');
if(pos<0||spec.plan[pos+1]!=='dbrow')throw Error(spec.plan);
Object.assign(d.active,{plan:spec.plan,originalPlan:[...spec.plan],i:pos,prescription:spec.details,originalPrescription:structuredClone(spec.details),targetMinutes:30});
for(const past of d.history)past.originalPrescription=structuredClone(spec.details);
gyms[gym].absent=[];localStorage.setItem(profileKey,JSON.stringify(profiles));render();

submit(true);strideFinishExerciseRest(d.active);
const alt=strideBusyReplaceCandidate(d.active,'dbrow');
assert(alt,'alternative');
strideBusyReplaceHere(d.active,'dbrow',d.active.i,alt);
reloadProfile();
assert(d.active.plan[pos]===alt&&d.active.pendingSets.dbpress===1&&!el('strideBiset'),'replacement');
submit(false);
assert(d.active.logs[1].k===alt&&!d.active.logs[1].biset,'ordinary replacement');
`,
  actions + `submit(true);strideFinishExerciseRest(d.active);strideBusyAbandon(d.active,'dbrow');reloadProfile();assert(d.active.s===1&&d.active.plan[0]==='dbpress'&&!el('strideBiset'),'busy fallback');`,
  actions + `el('strideMethodLabel').click();el('strideBiset').click();el('strideMethodPanel').dataset.at=Date.now()-121000;submit(false);assert(!d.active.logs[0].biset&&d.active.s===1,'expired');`
];

const setup=`
d.level='regular';d.strideResistanceExperience='familiar';
d.active.sessionNumber=d.program.completed+1;
function choose(id){
 el('strideMethodLabel').click();
 const b=document.querySelector('[data-choice="'+id+'"]');
 assert(b,'option '+id); b.click();
}
function route(a,b,n=3){
 const plan=[a,b],dose=Object.fromEntries(plan.map(k=>[k,{sets:n,reps:'8–12',rest:90,minutes:9}]));
 gyms[gym].present=plan;
 Object.assign(d.active,{plan,originalPlan:[...plan],prescription:dose,originalPrescription:structuredClone(dose),targetMinutes:45});
 for(const x of d.history){
  x.originalPrescription=structuredClone(dose);
  x.logs=plan.flatMap(k=>Array.from({length:n},(_,i)=>({k,gym,status:'complete',setNumber:i+1,kg:10,reps:10,feel:'normal'})));
 }
 localStorage.setItem(profileKey,JSON.stringify(profiles));render();
}
function lastSet(){
 route('curl','tri');
 for(let i=0;i<2;i++){submit(false);strideFinishExerciseRest(d.active)}
}
`;
const more=[
 "route('curl','tri',4);choose('super');submit(false);assert(strideBisetSecond(d.active),'4 sets');",
 "route('curl','hammercurl');choose('biset');submit(false);strideFinishExerciseRest(d.active);submit(false);assert(d.active.logs[1].technique==='biset','same muscle');",
 "route('legext','ham');choose('super');submit(false);assert(d.active.plan[0]==='ham','legs');",
 "d.strideResistanceExperience='new';route('curl','tri');assert(!el('strideBiset'),'novice');choose('tempo');submit(false);assert(d.active.logs[0].technique==='tempo','tempo');",
 "route('curl','tri');for(let i=0;i<3;i++){choose('pyramid');localStorage.setItem(profileKey,JSON.stringify(profiles));el('kg').value=8+i;el('reps').value=12-i*2;el('strideWorkSetAction').click();strideFinishExerciseRest(d.active)}assert(d.active.logs.every(z=>z.technique==='pyramid'),'pyramid');",
 "lastSet();choose('drop');submit(false);reloadProfile();el('methodKg').value=6;el('methodReps').value=5;el('methodSave').click();reloadProfile();assert(volume(d.active)===330&&d.active.logs.length===3&&strideTechniqueJournal(d.active.logs[2]).includes('6 kg'),'drop volume');",
 "lastSet();choose('pause');submit(false);reloadProfile();assert(el('methodSave').disabled,'pause early');d.active.methodFollow.until=Date.now()-1;localStorage.setItem(profileKey,JSON.stringify(profiles));render();el('methodReps').value=3;el('methodSave').click();assert(volume(d.active)===330&&d.active.logs.length===3&&!d.active.methodFollow,'pause volume');",
 "lastSet();choose('drop');submit(false);el('methodKg').value=11;el('methodReps').value=2;window.alert=()=>{};el('methodSave').click();assert(!d.active.logs.at(-1).segment,'increasing drop');strideMethodFinish(el('methodSave'),false);assert(volume(d.active)===300,'skip');",
 "lastSet();choose('pause');submit(false);strideMethodPain(el('methodSave'));assert(d.active.partial&&d.painExcluded.includes('curl')&&!d.painExcluded.includes('tri'),'pain attribution');",
 "d.active.once={focus:'muscle'};route('curl','tri');choose('tempo');submit(false);assert(d.active.logs[0].technique==='tempo','once');",
 "route('curl','tri');submit(true);assert(strideRestartableSession(d.active)&&strideRestartExerciseIndex(d.active)===1,'reset eligibility');d.active.pendingSets.curl=2;assert(!strideRestartableSession(d.active),'invalid count');",
 "route('curl','tri');submit(true);strideFinishExerciseRest(d.active);submit(false);assert(strideRestartableSession(d.active)&&strideRestartExerciseIndex(d.active)===1,'reset after B');"
];
cases.push(...more.map(x=>actions+setup+x));

const restart=`window.confirm=()=>true;window.alert=msg=>{throw Error(msg)};
route('curl','tri');submit(true);
`;
cases.push(...[
 restart+"await strideRestartSessionNow(true);assert(!d.active.logs.length&&d.active.plan[0]==='curl'&&!d.active.s,'reset A');",
 restart+"strideFinishExerciseRest(d.active);submit(false);await strideRestartSessionNow(true);assert(d.active.logs.length===1&&d.active.plan[0]==='tri'&&d.active.pendingSets.curl===1,'reset B');",
 restart+"await strideRestartSessionNow();assert(!d.active.logs.length&&!d.active.pendingSets&&d.active.plan[0]==='curl','session reset');",
 "lastSet();choose('drop');submit(false);await strideRestartSessionNow(true);assert(!d.active.logs.length&&!d.active.methodFollow,'reset drop');"
].map(x=>actions+setup+x));

const transfer=`
const core=window.StrideBackupCore;
function roundTrip(){
 const snap=core.snapshot(profiles.items.test);
 const restored=core.restore(JSON.parse(JSON.stringify(snap))).data;
 return core.unpackWorkout(restored.strideBackupRecovery,Date.now()+60000);
}
`;
cases.push(...[
 "route('curl','tri');submit(true);const a=roundTrip();assert(a.pendingSets.curl===1&&a.rest>Date.now()&&strideBisetSecond(a),'backup A');",
 "route('curl','tri');submit(true);strideFinishExerciseRest(d.active);submit(false);const a=roundTrip();assert(a.pendingSets.tri===1&&a.logs.at(-1).partner==='curl','backup B');",
 "lastSet();choose('drop');submit(false);el('methodKg').value=5;el('methodReps').value=4;el('methodSave').click();const a=roundTrip();assert(volume(a)===320&&a.logs.at(-1).setNumber===3,'backup volume');d.history.push(a);assert(volume(core.restore(core.snapshot(profiles.items.test)).data.history.at(-1))===320,'history');",
 "lastSet();choose('pause');submit(false);const a=roundTrip();assert(a.methodFollow.until>Date.now()+60000&&a.methodFollow.until<a.rest,'frozen pause');",
 "d.gym=d.active.gym=strideHome;d.strideHomeGear={items:['dumbbells','bench'],details:{},custom:[]};for(const x of d.history){x.gym=strideHome;for(const z of x.logs)z.gym=strideHome}localStorage.setItem(profileKey,JSON.stringify(profiles));render();choose('super');submit(false);assert(strideBisetSecond(d.active),'home pair');",
 "route('curl','tri');choose('super');d.readiness[0].energy='low';localStorage.setItem(profileKey,JSON.stringify(profiles));submit(false);assert(d.active.s===1&&!d.active.logs[0].biset,'readiness recheck');",
 "route('curl','tri');d.active.once={focus:'muscle'};d.strideResistanceExperience='new';localStorage.setItem(profileKey,JSON.stringify(profiles));render();assert(!el('strideBiset')&&!!el('strideMethodLabel'),'once tempo only');"
].map(x=>actions+setup+transfer+x));

const movePartner="route('curl','tri');d.active.plan.splice(1,0,'lateral');d.active.originalPlan=[...d.active.plan];d.active.prescription.lateral={sets:3,reps:'8–12',rest:90,minutes:7};d.active.originalPrescription=structuredClone(d.active.prescription);localStorage.setItem(profileKey,JSON.stringify(profiles));render();choose('super');submit(false);assert(d.active.plan.join()==='tri,curl,lateral'&&strideRestartableSession(d.active),'non adjacent');";
cases.push(...[
 movePartner+"await strideRestartSessionNow();assert(d.active.plan.join()==='curl,lateral,tri','original order');",
 "route('curl','tri');d.active.plan.splice(1,0,'bike');d.active.prescription.bike={minutes:5};localStorage.setItem(profileKey,JSON.stringify(profiles));render();assert(!document.querySelector('[data-partner=tri]'),'fixed barrier');",
 "route('curl','tri');choose('super');const disk=structuredClone(profiles);disk.items.test.data.active.s=1;localStorage.setItem(profileKey,JSON.stringify(disk));window.alert=()=>{};el('kg').value=10;el('reps').value=10;el('strideWorkSetAction').click();assert(d.active.logs.length===0&&JSON.parse(localStorage.getItem(profileKey)).items.test.data.active.s===1,'stale tab');",
 "route('curl','tri');for(let i=0;i<5;i++){submit(false);strideFinishExerciseRest(d.active)}choose('drop');submit(false);el('methodKg').value=6;el('methodReps').value=5;el('methodSave').click();assert(volume(d.active)===630&&d.active.i===2,'last exercise');",
 "route('curl','tri');choose('tempo');assert(el('strideMethodHint').textContent.includes('Descente'),'tempo clock');strideMethodPick('');submit(false);assert(!d.active.logs[0].technique,'decline');"
].map(x=>actions+setup+x));

cases.push(...[
 "lastSet();choose('drop');submit(false);el('methodKg').value=6;el('methodReps').value=5;el('methodSave').click();d.history=[{...d.active,end:Date.now()}];const stats=muscleStats()[muscleGroup('curl')];assert(stats.sets===3&&stats.volume===330,'muscle volume');if(!el('sessionpage')){const target=document.createElement('div');target.id='sessionpage';document.body.append(target);}sessionDetail(0);assert(el('sessionpage').textContent.includes('Drop set · + 5 × 6 kg'),'journal segment');",
 "route('curl','tri');submit(true);strideFinishExerciseRest(d.active);submit(false);d.history=[{...d.active,end:Date.now()}];if(!el('sessionpage')){const target=document.createElement('div');target.id='sessionpage';document.body.append(target);}sessionDetail(0);assert(el('sessionpage').textContent.includes('Superset A')&&el('sessionpage').textContent.includes('Superset B'),'journal pair');",
 "route('curl','tri');submit(true);strideFinishExerciseRest(d.active);submit(false);await strideRestartSessionNow();assert(d.strideRestartedAttempts?.length&&d.active.logs.length===0,'anti replay');",
 "route('curl','tri');submit(true);strideFinishExerciseRest(d.active);submit(false);strideFinishExerciseRest(d.active);submit(true);await strideRestartSessionNow(true);assert(d.active.logs.length===1&&d.active.pendingSets.tri===1&&d.active.plan[0]==='curl','restart A2 keeps B1');"
].map(x=>actions+setup+x));

cases.push(actions+setup+"lastSet();choose('pause');submit(false);assert(el('methodSave').disabled,'timer start');await new Promise(r=>setTimeout(r,21000));assert(!el('methodSave').disabled,'timer expiry');el('methodReps').value=2;el('methodSave').click();assert(volume(d.active)===320&&d.active.rest>Date.now(),'timer recovery');");

const asym=`
function uneven(x,y){
 route('curl','tri');
 d.active.prescription.curl.sets=x;d.active.prescription.tri.sets=y;
 d.active.originalPrescription=structuredClone(d.active.prescription);
 localStorage.setItem(profileKey,JSON.stringify(profiles));render();
}
function verifyUneven(x,y){
 uneven(x,y);
 for(let i=0;i<Math.min(x,y);i++){
  submit(true);reloadProfile();assert(strideBisetSecond(d.active),'second');
  strideFinishExerciseRest(d.active);submit(false);reloadProfile();strideFinishExerciseRest(d.active);
 }
 for(let i=0;i<Math.abs(x-y);i++){
  assert(d.active.plan[d.active.i]===(x>y?'curl':'tri'),'remainder');
  submit(false);strideFinishExerciseRest(d.active);
 }
 assert(d.active.i===2&&d.active.logs.length===x+y,'asymmetric completion');
 for(const k of ['curl','tri'])assert(d.active.logs.filter(z=>z.k===k).every((z,j)=>z.setNumber===j+1),'ranks');
}
`;
cases.push(...[
 "verifyUneven(4,3);",
 "verifyUneven(2,4);",
 "verifyUneven(1,3);",
 "verifyUneven(3,1);",
 "uneven(3,3);submit(true);strideAddSetFromRest();assert(d.active.restSetChoice?.k==='curl','extra A');strideFinishExerciseRest(d.active);assert(d.active.prescription.curl.sets===4&&strideBisetSecond(d.active),'keeps B');submit(false);strideAddSetFromRest();strideFinishExerciseRest(d.active);assert(d.active.prescription.tri.sets===4&&d.active.s===1&&d.active.logs.length===2,'extra B');",
 "uneven(3,2);submit(true);const a=d.active;a.plan.unshift('lateral');a.prescription.lateral={sets:2,reps:'8–12',rest:60,minutes:6};a.strideRestInserted=['lateral'];localStorage.setItem(profileKey,JSON.stringify(profiles));assert(strideRestartExerciseIndex(a)===2,'restart target');await strideRestartSessionNow(true);assert(d.active.plan.join()==='curl,lateral,tri'&&!d.active.logs.length,'restart after insertion');",
 "uneven(3,2);submit(true);strideAddSetFromRest();strideFinishExerciseRest(d.active);await strideRestartSessionNow();assert(d.active.prescription.curl.sets===3&&!d.active.logs.length,'reset dose');strideCancelUnstartedSession();assert(!d.active&&d.history.length===2,'cancel without journal');",
 "route('curl','tri');submit(true);d.active.coachRevision=127;delete d.active.logs[0].technique;localStorage.setItem(profileKey,JSON.stringify(profiles));reloadProfile();strideFinishExerciseRest(d.active);submit(false);assert(d.active.logs.length===2&&d.active.s===1,'old pair');",
 "route('curl','tri');submit(true);strideFinishExerciseRest(d.active);submit(false);strideFinishExerciseRest(d.active);submit(false);strideFinishExerciseRest(d.active);submit(false);strideFinishExerciseRest(d.active);submit(false);strideFinishExerciseRest(d.active);submit(false);assert(strideFinalExtraContext(d.active).target===4,'bonus');strideAddFinalExtraSet();await new Promise(r=>setTimeout(r,400));if(d.active.i===2)[...document.querySelectorAll('dialog[open] button')].find(b=>b.textContent.includes('Ajouter quand même'))?.click();assert(d.active.i===1&&d.active.s===3,'extra at end');"
].map(x=>actions+setup+asym+x));

cases.push(...[
 "uneven(3,3);gyms[gym].present=Object.keys(E);submit(true);const a=d.active,until=a.rest;const rows=strideRestProgramCandidates(a);assert(rows.length,'rest options');strideAddSetFromRest();assert(strideApplyRestInsert(a,[rows[0]]),'insert during A');assert(a.rest===until&&a.pendingSets.curl===1,'timer kept');strideFinishExerciseRest(a);assert(a.prescription.curl.sets===4&&a.plan[a.i]===rows[0].k&&!strideBisetSecond(a),'series and insertion');await strideRestartSessionNow();assert(d.active.plan.join()==='curl,tri'&&Object.keys(d.active.prescription).length===2,'reset insertion');",
 "verifyUneven(3,2);gyms[gym].present=Object.keys(E);const a=d.active,plan=JSON.stringify(d.program),history=JSON.stringify(d.history);const options=strideBonusPlan(a,'back');assert(options.length===5&&options.every(x=>x.sets===2),'lower median after pair');assert(strideSetBonusDraft(a,options.map(x=>({k:x.k,group:'back'}))),'draft');strideAppendBonus();assert(a.plan.length===7&&a.logs.length===5&&JSON.stringify(d.program)===plan&&JSON.stringify(d.history)===history,'five additions');await strideRestartSessionNow();assert(d.active.plan.join()==='curl,tri'&&Object.keys(d.active.originalPrescription).length===2,'bonus restart');",
 "uneven(2,4);submit(true);strideFinishExerciseRest(d.active);submit(false);strideFinishExerciseRest(d.active);submit(true);strideFinishExerciseRest(d.active);submit(false);assert(d.active.s===2&&d.active.plan[d.active.i]==='tri','B continues');await strideRestartSessionNow(true);assert(d.active.logs.length===2&&d.active.logs.every(z=>z.k==='curl')&&d.active.s===0,'restart asymmetric B');",
 "uneven(2,3);submit(true);d.active.resumeEvents=[{fromGym:gym,toGym:gym}];localStorage.setItem(profileKey,JSON.stringify(profiles));window.alert=()=>{};await strideRestartSessionNow();assert(d.active.logs.length===1,'legacy reopened attempt');"
].map(x=>actions+setup+asym+x));
cases.push(actions+setup+movePartner+transfer+`
 const a=roundTrip(),row=a.logs[0];
 assert(row.movedFrom===2&&row.afterIndex===0,'lost move');
 assert(strideChosenOrder(a).join()==='curl,tri,lateral'&&stridePairRestart(a),'restored order');
 d.active=a;save();reloadProfile();strideFinishExerciseRest(d.active);submit(false);
 assert(d.active.logs[1].k==='tri'&&d.active.logs[1].setNumber===1,'B1 after restore');
 await strideRestartSessionNow();
 assert(d.active.plan.join()==='curl,lateral,tri'&&!d.active.logs.length,'reset after restore');
`);
const suite=cases.map((test,i)=>'{\n'+(i===1?fixture.replace('sets=3','sets=2'):fixture)+test+'\n}').join('\n');
const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'stride-biset-'));
const file=path.join(root,'tmp-biset-'+process.pid+'.html');
try{
 const page=fs.readFileSync(path.join(root,'index.html'),'utf8');
 const script='<script src="./backup-core.js"></script><script>(async()=>{try{window.alert=()=>{};'+suite+';document.body.textContent="BISET_OK"}catch(e){document.body.textContent="FAIL "+e.stack}})()</script>';
 fs.writeFileSync(file,page.replace('</body></html>',()=>script+'</body></html>'),{flag:'wx'});
 const result=spawnSync(process.argv[2],['--headless=new','--no-first-run','--disable-gpu','--user-data-dir='+tmp,'--virtual-time-budget=30000','--dump-dom',pathToFileURL(file).href],{encoding:'utf8',timeout:60000,maxBuffer:16000000});
 if(result.error)throw result.error;
 if(result.status!==0||!result.stdout.includes('>BISET_OK'))throw Error(result.stdout.slice(-1200)+result.stderr.slice(-300));
 console.log(cases.length+' parcours de techniques validés');
}finally{
 fs.rmSync(file,{force:true});
 fs.rmSync(tmp,{force:true,recursive:true,maxRetries:4});
}
