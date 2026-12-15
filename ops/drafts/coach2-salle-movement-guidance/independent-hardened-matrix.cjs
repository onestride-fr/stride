const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const [baseline,root]=process.argv.slice(2);
assert(baseline&&root,'node independent-hardened-matrix.cjs BASELINE_R237_HTML HARDENED_DEMO2_ROOT');
const paths=[baseline,path.join(root,'index.html')];
const hashes=['87300d44d52853863ae602f89bb4760333965ff3535f05f5bf07029ab40a003d','25ee483f39c5de257872a45ab7aef355f67188541c66202983f04c202b63bd87'];
const files=['stride-coach-force.js','stride-coach-consolidation.js','stride-coach-resistance-experience.js','stride-coach-gym-intro.js','stride-coach-safety.js','stride-coach-weekdays.js','stride-coach-aerobic.js','onestride-local-sharing.js','exercise-mannequins-v7.js','stride-gym-expansion.js','stride-exercise-avatar-atlas.js','stride-session-ui.js'];
const mods=files.map(f=>fs.readFileSync(path.join(root,f),'utf8')).join('\n');
const stubs="var window=globalThis,navigator={userAgent:''},location={href:'https://synthetic.invalid/demo2/',origin:'https://synthetic.invalid',pathname:'/demo2/',search:''},localStorage={getItem:()=>null,setItem:()=>{},removeItem:()=>{}},sessionStorage=localStorage;\nconst el=()=>new Proxy(function(){},{get(t,p){if(p==='then')return ()=>{};if(p==='length')return 0;if(p===Symbol.iterator)return function*(){};if(p==='classList'||p==='dataset'||p==='style')return {};return el();},apply(){return el();}}), document=el(), fetch=()=>Promise.reject(Error(\"no network\")), URL=class {constructor(x){this.href=x;this.pathname='/';this.searchParams={get:()=>null,has:()=>false};}}, URLSearchParams=class {get(){return null}has(){return false}};\nwindow.addEventListener=()=>{};window.matchMedia=()=>({matches:false});window.location=location;window.document=document;window.localStorage=localStorage;\nconst matchMedia=window.matchMedia, setTimeout=()=>0, clearTimeout=()=>{}, setInterval=()=>0, clearInterval=()=>{}, registration=()=>{};\n"
function matrix(){
 const Raw=Date,day=864e5,now=Raw.UTC(2026,11,15,12),gym='Salle témoin';
 window.Date=class extends Raw{constructor(...a){super(...(a.length?a:[now]));}static now(){return now;}};
 const p={id:'prog',name:'Cycle fictif',started:now-8*day,completed:0,total:12,sessions:[],partialSessions:[],changes:[],weeks:6,frequency:2,focus:'back',secondary:[],coachSplit:'full'};
 const scene={birthDate:'1984-05-21',gym,strideGymConfirmed:true,level:'regular',coachScreen:'none',lastDuration:45,history:[],settings:{},health:[],photos:[],strideResistanceExperience:'new'};
 gyms[gym]={absent:[],present:['row','lat','press','leg','ham','bike','hip']};
 const complete=(k,ago,place=gym,alt={})=>({gym:place,originalPlan:[k],end:now-ago*day,feedback:{difficulty:'normal'},originalPrescription:{[k]:{reps:'8–12',sets:2}},logs:[1,2].map(setNumber=>({k,reps:9,kg:15,setNumber,status:'complete',feel:'normal',gym:place})),...alt});
 const audit={
  new:{},oldSamePair:{history:[complete('row',3000),complete('row',2994)]},
  incompleteUnknown:{history:[complete('row',5,gym,{originalPrescription:{}})]},
  incompleteLogs:{history:[complete('row',5,gym,{logs:complete('row',5).logs.slice(0,1)}),complete('row',2)]},
  differentGym:{history:[complete('row',20,'Autre salle témoin'),complete('row',17,'Autre salle témoin')]},
  differentKey:{history:[complete('lowrow',20),complete('lowrow',17)]},
  switchedGym:{history:[complete('row',20,gym,{resumeEvents:[{fromGym:'Autre salle témoin',toGym:gym}]}),complete('row',17)]},
  labelledReplacement:{history:[complete('row',20,gym,{skipEvents:[{k:'lowrow',replacement:'row',reason:'replacement'}]}),complete('row',17)]},
  unlabelledGeneratedReplacement:{history:[complete('row',20,gym,{skipEvents:[{k:'lowrow',replacement:'row',reason:'not_found'}]}),complete('row',17)]},
  painNotEvidence:{history:[complete('row',20,gym,{feedback:{difficulty:'normal',stopReason:'pain'}}),complete('row',17)]},
  recentPain:{history:[complete('row',1,gym,{feedback:{difficulty:'normal',stopReason:'pain'}})]},
  recentPainAnotherMovement:{history:[complete('lat',1,gym,{feedback:{difficulty:'normal',stopReason:'pain'}})]},
  unorderedLegacyHistory:{history:[complete('row',3),complete('lat',3,gym,{end:undefined}),complete('row',90)]},
  noOriginalPlan:{history:[complete('row',10,gym,{originalPlan:null}),complete('row',6,gym,{originalPlan:null})]},
  sportOnly:{strideResistanceExperience:'unspecified',sportFrequency:3,activity:'padel'},
  active:{active:{i:0,s:1,plan:['row','leg'],prescription:{row:{sets:3,reps:'8–12',rest:90}},cardioTimer:{end:now+3000},logs:[{k:'row',kg:40,reps:10}],gym,start:now-10000,programId:p.id}},
 };
 const out=[];
 for(const [name,extra] of Object.entries(audit)){
  d={...structuredClone(scene),...structuredClone(extra),program:structuredClone(p)};
  profiles.current='fixture';profiles.items={fixture:{name:'Fictif',data:d}};
  const before=JSON.stringify(d),raw=strideRouteProgramAt(d.program,0,45);
  out.push({name,untouched:JSON.stringify(d)===before,valid:raw.valid,plan:raw.plan,r:d.active?null:raw.details?.row?.techniqueGuidance??false,
   doses:Object.fromEntries(Object.entries(raw.details||{}).map(([k,v])=>[k,Object.fromEntries(Object.entries(v).filter(([f])=>!['techniqueGuidance','intensity'].includes(f)))]))});
 }
 return out;}
const results=paths.map((p,i)=>{
 const html=fs.readFileSync(p,'utf8');
 assert.equal(crypto.createHash('sha256').update(html).digest('hex'),hashes[i]);
 const core=[...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script\s*>/gi)].find(x=>x[2].length>100000)[2];
 const prep='strideInstallExerciseGallery();if';assert(core.includes(prep));
 return vm.runInNewContext(stubs+mods+'\n'+core.split(prep)[0]+"\nif(typeof strideInstallHomeLunge==='function')strideInstallHomeLunge();if(typeof strideInstallGymBarbellHinge==='function')strideInstallGymBarbellHinge();\n("+matrix.toString()+")()",{structuredClone},{timeout:20000})
 });
const [before,after]=JSON.parse(JSON.stringify(results));
for(let i=0;i<before.length;i++){
 for(const k of ['name','untouched','valid','plan','doses'])assert.deepEqual(before[i][k],after[i][k],before[i].name+':'+k);
 assert(after[i].untouched,before[i].name);
}
const got=Object.fromEntries(after.map(v=>[v.name,v.r]));
const expected={new:true,oldSamePair:false,incompleteUnknown:false,incompleteLogs:true,differentGym:true,differentKey:true,switchedGym:true,labelledReplacement:true,unlabelledGeneratedReplacement:true,painNotEvidence:true,recentPain:false,recentPainAnotherMovement:false,unorderedLegacyHistory:true,noOriginalPlan:false,sportOnly:false,active:null};
assert.deepEqual(got,expected);
console.log(JSON.stringify({gates:got,numericAndProfileParity:after.length},null,2));
