'use strict';
// Reproduce actual r233 engine trajectories with simulated, comparable logs.
// from experiment checkout: TZ=UTC node demo2/tests/experiments/r233-upper-accessory-longitudinal.cjs
// Add --gate to fail if horizontal/vertical pull anchors disappear after substitution. DOM is mocked.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),{execFileSync}=require('node:child_process'),crypto=require('node:crypto');
const root=path.resolve(__dirname,'../..'), source=path.join(root,'index.html');
const exact=fs.readFileSync(source,'utf8');
assert.equal(crypto.createHash('sha256').update(exact).digest('hex'),'64ece3a462dbc27b19d5561b80fe63d16c7920780745e65ff4bd871aeed85023','Use the exact r233 source, not a local build');
const modules=["stride-coach-force.js","stride-coach-consolidation.js","stride-coach-resistance-experience.js","stride-coach-gym-intro.js","stride-coach-safety.js","stride-coach-weekdays.js","stride-coach-aerobic.js"].map(x=>fs.readFileSync(path.join(root,x),'utf8')).join('\n');
const candidate=execFileSync(process.execPath,[path.join(__dirname,'r233-upper-accessory.cjs'),source],{maxBuffer:3*1024*1024}).toString('utf8');
function build(h){
 const inline=h.match(/<script>([\s\S]*?)<\/script>/)[1].split('strideInstallExerciseGallery();if(typeof')[0];
 const code="const nop=()=>{}, document={addEventListener:nop,getElementById:()=>null,querySelector:()=>null,querySelectorAll:()=>[],body:{dataset:{},classList:{add:nop,remove:nop,toggle:nop}}},navigator={userAgent:\"Fixture\"},location={href:\"https://test.invalid\",protocol:\"https:\",hostname:\"test.invalid\",pathname:\"/demo2/\",search:\"\"}, localStorage={getItem:()=>null,setItem:nop}, sessionStorage=localStorage, window={addEventListener:nop,matchMedia:()=>({matches:false})}; window.window=window;const globalThis=window;"+'\n'+modules+'\n'+inline+"\nreturn {set(x,g){d=x;gyms[g.name]=g;profiles={current:'fixture',items:{fixture:{name:d.name,data:d}}};},weekKinds,strideRouteProgramAt,coachPrescription,safeAvailable,isTimed,movementPatterns,localDay,weeklyCounts,muscleCredits};";
 const Base=Date; let at=Base.UTC(2026,11,15,12); class D extends Base{constructor(...a){super(...(a.length?a:[at]))} static now(){return at}};
 const e=new Function('Date',code)(D);e.clock=n=>at=n;return e;
}
function trajectory(E,t){
 const day=86400000, base=Date.UTC(2026,11,14,17), gym='Salle fictive', history=[];
 const p={id:'cycle',name:'Programme fictif',focus:t.focus,secondary:t.focus==='upper'?['back']:[],total:t.freq*8,weeks:8,frequency:t.freq,completed:0,sessions:[],created:base-day,started:base-day,changes:[],gym};
 const d={name:'Profil fictif',history,programHistory:[],health:[],photos:[],settings:{},active:null,focus:t.focus,secondary:p.secondary,level:t.level,preferredFrequency:t.freq,birthDate:'1988-01-01',gym,coachScreen:'none',lastDuration:t.min,readiness:[],strideGymConfirmed:true,strideGoalsConfirmed:true,
 strideResistanceExperience:t.level==='beginner'?'new':'',program:p};
 const all=['press','row','leg','ham','hip','bike','lat','shoulder','calf','pec','legext','curl','tri','pal','rear','abduct','incline','kick','facepull','lateral','eq_highpulley','eq_straightbar'];
 const g={name:gym,present:[...all],absent:[]}; E.set(d,g);
 const xs=[];
 let now=base;
 for(let w=0;w<6;w++){
   if(w===2&&t.what==='restriction')d.painExcluded=['straightpull'];
   if(w===2&&t.what==='equip'){g.present=all.filter(x=>x!=='eq_highpulley');g.absent=['straightpull'];}
   if(w===2&&t.what==='frequency'){p.frequency=Math.max(2,t.freq-1);d.preferredFrequency=p.frequency;}
   const f=p.frequency;
   const gaps= t.what==='compress' && w>=2 ? [0,1,1,1,1] : t.what==='delay' && w>=2 ? [0,4,4,3,3] : [0,2,2,1,1];
   const offset=gaps.slice(1,f).reduce((a,b)=>a+b,0);
   if(w>0)now+=day*Math.max(1,7-(xs.at(-1)?.weekSpan??offset));
   for(let i=0;i<f;i++) {
     now+=day*gaps[i];E.clock(now);
     if(w===2&&t.what==='miss'&&i===0)continue;
     const old=JSON.stringify(d),r=E.strideRouteProgramAt(p,p.completed,t.min);
     if(JSON.stringify(d)!==old)throw Error('preview mutated');
     if(r.valid&&(!r.plan.every(E.safeAvailable)||r.plan.reduce((n,k)=>n+r.details[k].minutes,0)>t.min))throw Error('unsafe');
     const direct=r;
     xs.push({w,i,pos:p.completed,weekSpan:offset,rolling:E.weeklyCounts(now),kind:r.kind,plan:r.plan||[],d:r.details||{},repl:!!r.strideBackComplement,direct:r.valid?direct.plan:[],reason:r.reason??null});
     if(!r.valid)continue;
     const part=w===2&&t.what==='partial'&&i===0;
     const logs=r.plan.filter(k=>!E.isTimed(k)).flatMap(k=>Array.from({length:part?Math.min(1,r.details[k].sets):r.details[k].sets},(_,j)=>({k,reps:Number(String(r.details[k].reps).match(/^\d+/)?.[0])||10,kg:k==='curl'?15:k==='straightpull'?20:35,setNumber:j+1,status:'complete',feel:'normal',gym,date:now+1200000})));
     const rec={programId:p.id,sessionNumber:p.completed+1,sessionKind:r.kind,gym,originalGym:gym,closureKind:part?'partial':'finished',partial:part,start:now,end:now+3600000,originalPrescription:r.details,logs,feedback:{difficulty:'normal',fatigue:'normal'}};
     history.push(rec);p.sessions.push(rec);p.completed++;
   }
 }
 return xs;
}
const E=build(exact),C=build(candidate),result=[];
for(const freq of [3,4,5])for(const min of [60,75])for(const what of ['regular','compress','delay','equip','restriction','frequency','miss','partial']){
 const t={focus:'back',freq,min,level:'advanced',what};
 const a=trajectory(E,t), c=trajectory(C,t);
 result.push({t,positions:Math.min(a.length,c.length),repl:c.filter(y=>y.repl).length,
  lost:a.flatMap((x,i)=>{const y=c[i];if(!y||y.repl||!x.plan.some(k=>['row','lat'].includes(k)&&!y.plan.includes(k)))return [];return [{week:x.w+1,position:x.i+1,old:x.plan,next:y.plan,oldRolling:x.rolling,nextRolling:y.rolling}];})});
}
const failing=result.filter(x=>x.lost.length);
console.log(JSON.stringify({scenarios:result.length,positions:result.reduce((a,x)=>a+x.positions,0),substitutions:result.reduce((a,x)=>a+x.repl,0),failing},null,2));
if(process.argv.includes('--gate')&&!process.argv.includes('--matrix'))assert.equal(failing.length,0,'Prototype changes a future anchor after an earlier accessory substitution.');

// Expanded census. Uses comparisons of two independently evolving mock histories.
if(process.argv.includes('--matrix')){
const oldFlow=trajectory.toString().replace('const direct=r;','const direct=E.coachPrescription(t.min,p,now);').replace('weekSpan:offset,rolling:E.weeklyCounts(now),kind:','weekSpan:offset,kind:');
const evolve=eval('('+oldFlow+')');
let count=0,positions=0,affected=0,substitutions=0,unequalRecords=0,downstreamRecords=0,lostPullAnchors=0;const witnesses=[];
for(const focus of ['back','upper','arms'])for(const freq of [3,4,5])for(const min of [45,60,75,90])for(const level of ['beginner','regular','advanced'])for(const what of ['regular','compress','delay','frequency','equip','restriction','miss','partial']){
 const t={focus,freq,min,level,what};const a=evolve(E,t),b=evolve(C,t);count++;let touched=false;
 for(let i=0;i<Math.min(a.length,b.length);i++){
  const x=a[i],y=b[i];positions++;
  if(y.repl){substitutions++;assert(y.plan.includes('straightpull')&&!y.plan.includes('curl'));}
  if(JSON.stringify(x)===JSON.stringify(y))continue;
  if(!touched&&y.repl)affected++;touched=true;unequalRecords++;
  if(!y.repl){downstreamRecords++;const lost=x.plan.filter(k=>['row','lat'].includes(k)&&!y.plan.includes(k));if(lost.length){lostPullAnchors++;witnesses.push({t,week:x.w+1,position:x.i+1,lost,old:x.plan,next:y.plan});}}
 }
}
console.log(JSON.stringify({count,positions,affected,substitutions,unequalRecords,downstreamRecords,lostPullAnchors,witnesses},null,2));
if(process.argv.includes('--gate'))assert.equal(lostPullAnchors,0,'Prototype changes a future anchor after an earlier accessory substitution.');
}