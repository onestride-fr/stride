'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),crypto=require('node:crypto'),assert=require('node:assert/strict');
const root=process.argv[2];
const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
assert.equal(crypto.createHash('sha256').update(html).digest('hex'),'87300d44d52853863ae602f89bb4760333965ff3535f05f5bf07029ab40a003d');
const core=[...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script\s*>/gi)].find(x=>x[2].length>100000)[2];
const startup='strideInstallExerciseGallery();if';
assert(core.includes(startup));
const files=['stride-coach-force.js','stride-coach-consolidation.js','stride-coach-resistance-experience.js','stride-coach-gym-intro.js','stride-coach-safety.js','stride-coach-weekdays.js','stride-coach-aerobic.js','onestride-local-sharing.js','exercise-mannequins-v7.js','stride-gym-expansion.js','stride-exercise-avatar-atlas.js','stride-session-ui.js'];
const mods=files.map(f=>fs.readFileSync(path.join(root,f),'utf8')).join('\n');
const stubs="var window=globalThis,navigator={userAgent:''},location={href:'https://synthetic.invalid/demo2/',origin:'https://synthetic.invalid',pathname:'/demo2/',search:''},localStorage={getItem:()=>null,setItem:()=>{},removeItem:()=>{}},sessionStorage=localStorage;\nconst el=()=>new Proxy(function(){},{get(t,p){if(p==='then')return ()=>{};if(p==='length')return 0;if(p===Symbol.iterator)return function*(){};if(p==='classList'||p==='dataset'||p==='style')return {};return el();},apply(){return el();}}), document=el(), fetch=()=>Promise.reject(Error(\"no network\")), URL=class {constructor(x){this.href=x;this.pathname='/';this.searchParams={get:()=>null,has:()=>false};}}, URLSearchParams=class {get(){return null}has(){return false}};\nwindow.addEventListener=()=>{};window.matchMedia=()=>({matches:false});window.location=location;window.document=document;window.localStorage=localStorage;\nconst matchMedia=window.matchMedia, setTimeout=()=>0, clearTimeout=()=>{}, setInterval=()=>0, clearInterval=()=>{}, registration=()=>{};\n"
function matrix(){
 const RealDate=Date,now=RealDate.UTC(2026,1,16,18),day=864e5,gym='Salle fictive';
 window.Date=class extends RealDate{constructor(...a){super(...(a.length?a:[now]));}static now(){return now;}};
 const items=Object.keys(E),selected=['dbpress','dbrow','trxpress','trxrow','pec','rear','tri','cablecurl','cablebarcurl','cablebartri','cablepress','cableone','cablefly','facepull'];
 const metrics={}, observed={}, eligible={}, examples={}, pairList=[
 ['dbpress','dbrow',true,'bench'],
 ['trxpress','trxrow',false,'straps'],['trxrow','trxpress',false,'straps'],
 ['pec','rear',false,'dual-machine'],['rear','pec',false,'dual-machine'],
 ['tri','cablecurl',false,'same-cable-unverified'],['cablecurl','tri',false,'same-cable-unverified'],
 ['cablebartri','cablebarcurl',false,'same-cable-unverified'],['cablebarcurl','cablebartri',false,'same-cable-unverified'],
 ['cablepress','cableone',true,'not-same-cable-hardware'],['cableone','cablepress',false,'not-same-cable-hardware'],
 ['cablefly','facepull',false,'not-same-cable-hardware'],['facepull','cablefly',false,'not-same-cable-hardware']
 ];
 const all=[...items,...equipmentCatalog.map(x=>'eq_'+x[0])];
 const base=['bike','walkmill','pal','dead','leg','ham','hip','dbshoulder','dblateral','hammercurl','triext','eq_mat','eq_dumbbells','eq_treadmill','eq_bike'];
 const stations={
   complete:all,
   dumbbells:[...base,'dbpress','dbrow','eq_bench'],
   straps:[...base,'trxpress','trxrow','eq_trx'],
   pecDeck:[...base,'pec','rear','press','row','lat'],
   cables:[...base,'eq_highpulley','eq_lowpulley','eq_singlepulley','eq_doublepulley','eq_handle','eq_rope','eq_straightbar','eq_ezbar',...items.filter(k=>E[k][4]==='cable')]
 };
 let total=0,plans=0;
 function reps(x){const m=/^(\d+)(?:\s*[-–]\s*(\d+))?(\s+par c[oô]t[eé])?$/.exec(String(x.reps||'').trim());return m&&{hi:Number(m[2]||m[1]),side:!!m[3]}}
 for(const [venue,present] of Object.entries(stations)){
  const absent=all.filter(k=>!present.includes(k));gyms[gym]={present,absent};
  for(const focus of ['muscle','upper','balanced']){
   for(const frequency of [2,3,4])for(const minutes of [30,45,60,75,90,120])for(const ageSlot of [0,2]){
    for(let i=0;i<frequency;i++){
     total++;
     const profile={name:'Profil fictif',history:[],programHistory:[],health:[],photos:[],settings:{},active:null,focus,secondary:[],level:'advanced',preferredFrequency:frequency,birthDate:'1988-01-01',gym,coachScreen:'none',lastDuration:minutes,readiness:[],strideGymConfirmed:true,strideGoalsConfirmed:true,strideResistanceExperience:'familiar'};
     d=profile;profiles.current='fixture';profiles.items={fixture:{name:d.name,data:d}};
     const p=strideProgramDraft(8,frequency,null,now-21*day,'fixture');p.completed=ageSlot*frequency+i;p.started=now-21*day;d.program=p;
     const spec=strideRouteProgramAt(p,p.completed,minutes);
     if(!spec.valid)continue; plans++;
     for(const a of spec.plan)for(const b of spec.plan)if(a!==b&&selected.includes(a)&&selected.includes(b)){const key=a+'>'+b;if(spec.plan.indexOf(b)-spec.plan.indexOf(a)===1)observed[key]=(observed[key]||0)+1;}
     for(const [a,b,sideB,station] of pairList){
      const k=a+'>'+b, index=spec.plan.indexOf(a); if(index<0||!spec.plan.includes(b))continue;
      const rec=(metrics[venue]??={})[k]??={both:0,adjacent:0,shape:0,budget:0};rec.both++;
      if(spec.plan[index+1]!==b)continue;rec.adjacent++;
      const x=spec.details[a],y=spec.details[b];const r1=reps(x),r2=reps(y);
      if(!r1||!r2||r1.side!==false||r2.side!==sideB||r1.hi>25||r2.hi>25||r1.hi<1||r2.hi<1||![2,3].includes(x.sets)||x.sets!==y.sets||![x.rest,y.rest].every(t=>Number.isSafeInteger(t)&&t>=0&&t<=120)||
          [x,y].some(dose=>dose.strengthPhase||dose.strideForceRole||dose.techniqueIntro||dose.techniqueHandoff))continue;
      rec.shape++;
      const rest=Math.max(90,x.rest,y.rest), classic=Math.floor((x.minutes+y.minutes)*60), paired=90+x.sets*(3*r1.hi+(sideB?6:3)*r2.hi+8+30)+(x.sets-1)*rest+(spec.plan[index+2]? y.rest||rest:0);
      const others=spec.plan.filter(v=>v!==a&&v!==b).reduce((sum,v)=>sum+spec.details[v].minutes*60,0);
      if(classic-paired<60||paired+others>minutes*60)continue;
      rec.budget++;
      (eligible[venue]??={})[k]=((eligible[venue]??={})[k]||0)+1;
      examples[venue+'/'+k]??={focus,frequency,minutes,slot:p.completed,station,kinds:spec.kind,plan:spec.plan,dose:[x,y],rest,classic,paired,others,render:[E[a],E[b]]};
     }
    }
   }
 }
 }
 return {total,plans,metrics,top:Object.entries(observed).sort((a,b)=>b[1]-a[1]).slice(0,40),examples};
}
const result=vm.runInNewContext(stubs+mods+'\n'+core.split(startup)[0]+"\nif(typeof strideInstallHomeLunge==='function')strideInstallHomeLunge();if(typeof strideInstallGymBarbellHinge==='function')strideInstallGymBarbellHinge();\n("+matrix.toString()+")()",{structuredClone},{timeout:180000});
console.log(JSON.stringify(result,null,2));

