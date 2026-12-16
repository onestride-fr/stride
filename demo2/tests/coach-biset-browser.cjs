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
page='train';render();
`;
const actions=`
const assert=(ok,label)=>{if(!ok)throw Error(label+' '+app.innerText.slice(0,120))};
const el=id=>document.getElementById(id);
function submit(pair,feel='normal'){
 if(pair){assert(el('strideBiset'),'missing option');el('strideBiset').click()}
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
render();
`;
const cases=[
  actions + generated + `for(let n=1;n<=sets;n++){
 submit(true);
 reloadProfile();
 assert(d.active.logs.length===2*n-1&&d.active.rest-Date.now()<=30000&&strideBisetSecond(d.active),'transition '+n);
 strideFinishExerciseRest(d.active);
 assert(d.active.s===n-1&&app.innerText.includes('Biset B'),'B '+n);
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
 assert(d.active.s===n-1&&app.innerText.includes('Biset B'),'B '+n);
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
render();
assert(!el('strideBiset'),'asymmetric');`,
  actions + `
const initial=structuredClone(d);
for(const mutate of [
 ()=>d.level='beginner',()=>d.birthDate='2012-01-01',()=>d.history.pop(),
 ()=>d.active.targetMinutes=3,()=>d.active.isSharedWorkout=true,()=>d.active.once=true,
 ()=>d.readiness[0].energy='low',()=>d.painExcluded=['dbrow'],()=>d.program.focus='strength',
 ()=>d.history[1].logs[0].feel='hard',()=>d.active.plan.reverse()
]){
 mutate();assert(!strideBisetOffer(d.active),String(mutate));Object.assign(d,structuredClone(initial));d.painExcluded=[];
}
render();submit(false);assert(d.active.i===0&&d.active.s===1&&!d.active.logs[0].biset,'classic');
`,
  actions + `submit(true,'hard');assert(d.active.s===1&&d.active.rest-Date.now()>85000,'hard');`,
  actions + `submit(true);strideFinishExerciseRest(d.active);submit(false);strideFinishExerciseRest(d.active);submit(false);assert(d.active.s===2&&d.active.pendingSets.dbrow===1,'opt out');strideFinishExerciseRest(d.active);submit(false);assert(d.active.i===1&&d.active.s===1,'resume B2');`,
  actions + `submit(true);d.painExcluded=['dbrow'];render();assert(d.active.partial&&d.active.logs.length===1,'blocked B');`,
  actions + `window.alert=()=>{};submit(true);strideFinishExerciseRest(d.active);submit(false,'pain');assert(d.active.partial&&d.painExcluded.includes('dbrow')&&d.active.logs[1].status==='partial','pain B');`,
  actions + `window.alert=()=>{};const orig=Storage.prototype.setItem;Storage.prototype.setItem=()=>{throw Error('quota')};try{submit(true)}finally{Storage.prototype.setItem=orig}assert(!d.active.logs.length&&d.active.plan[0]==='dbpress','quota');`,
  actions + `gyms[gym].absent=Object.keys(E).filter(k=>!keys.includes(k)&&['pushH','pullH'].includes(movementPatterns[k]));
Object.assign(d.program,{frequency:2,weeks:8,total:16,secondary:[]});
const spec=coachPrescription(30,d.program,now);
const pos=spec.plan.indexOf('dbpress');
if(pos<0||spec.plan[pos+1]!=='dbrow')throw Error(spec.plan);
Object.assign(d.active,{plan:spec.plan,originalPlan:[...spec.plan],i:pos,prescription:spec.details,originalPrescription:structuredClone(spec.details),targetMinutes:30});
for(const past of d.history)past.originalPrescription=structuredClone(spec.details);
gyms[gym].absent=[];render();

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
  actions + `el('strideBiset').click();el('strideBiset').dataset.at=Date.now()-121000;submit(false);assert(!d.active.logs[0].biset&&d.active.s===1,'expired');`
];
const suite=cases.map((test,i)=>'{\n'+(i===1?fixture.replace('sets=3','sets=2'):fixture)+test+'\n}').join('\n');
const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'stride-biset-'));
const file=path.join(root,'tmp-biset-'+process.pid+'.html');
try{
 const page=fs.readFileSync(path.join(root,'index.html'),'utf8');
 const script='<script>try{'+suite+';document.body.textContent="BISET_OK"}catch(e){document.body.textContent="FAIL "+e.stack}</script>';
 fs.writeFileSync(file,page.replace('</body></html>',()=>script+'</body></html>'),{flag:'wx'});
 const result=spawnSync(process.argv[2],['--headless=new','--no-first-run','--disable-gpu','--user-data-dir='+tmp,'--dump-dom',pathToFileURL(file).href],{encoding:'utf8',timeout:60000,maxBuffer:16000000});
 if(result.error)throw result.error;
 if(result.status!==0||!result.stdout.includes('>BISET_OK'))throw Error(result.stdout.slice(-1200)+result.stderr.slice(-300));
 console.log(cases.length+' parcours biset validés');
}finally{
 fs.rmSync(file,{force:true});
 fs.rmSync(tmp,{force:true,recursive:true,maxRetries:4});
}
