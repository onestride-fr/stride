'use strict';
const fs=require('node:fs'),crypto=require('node:crypto'),assert=require('node:assert/strict');
function patch(html){
const once=(from,to)=>{if(html.split(from).length!==2)throw Error('Missing/ambiguous r233 hook');html=html.replace(from,()=>to);};
const helper=`
function strideCommitLoggedWorkSet(previous,k,row){
 const id=profiles.current,item=profiles.items[id];
 if(d.active!==previous||!item||previous.partial||previous.rest>0)return false;
 const a=structuredClone(previous),dose=exerciseDose(k);
 a.logs.push(row);
 delete a.cardioTimer;
 a.s++;
 if(a.s>=dose.sets){a.i++;resumeDeferred(a)}
 a.rest=Date.now()+strideCoachRestAfterSet(a,k,dose,a.logs.at(-1))*1000;
 const next={...d,active:a},nextProfiles={...profiles,items:{...profiles.items,[id]:{...item,data:next}}};
 try{localStorage.setItem(profileKey,JSON.stringify(nextProfiles))}
 catch(e){alert('Série non enregistrée : stockage indisponible ou plein. Tes valeurs sont conservées sur cet écran ; libère de la place puis réessaie.');return false}
 // Reload prefers this canonical profile. Auxiliary failures must not mark a
 // saved series as failed nor permit replay of an already saved series.
 profiles=nextProfiles;d=next;
 if(id==='initial')try{localStorage.setItem(key,JSON.stringify(d))}catch(e){}
 if(!strideAtHome()&&!String(k).startsWith('stride')){
  try{
   const name=gymName(),current=gyms[name]||{absent:[]},present=[...new Set([...(current.present||[]),k])];
   const inventory={...gyms,[name]:{...current,present,absent:(current.absent||[]).filter(x=>x!==k)}};
   localStorage.setItem(gymKey,JSON.stringify(inventory));gyms=inventory;
   const previousQueue=gymQueue;
   try{queueGym(name,k,'present')}catch(e){gymQueue=previousQueue}
  }catch(e){}
 }
 try{window.StrideBackupPilot?.queue()}catch(e){}
 try{window.StrideGooglePilot?.queue()}catch(e){}
 return true;
}
`;
const open='function log(){let a=d.active;if(!a||a.partial)return;let k=a.plan[a.i],timed=strideUsesEffortClock(k),hold=strideTimedSeries(k);';
once(open,helper+open+'if(!timed&&a.rest>0)return;');
once("}a.logs.push({k,kg,reps,feel,date:at,gym:gymName(),...(!timed?{setNumber:a.s+1}:{}),","}const row={k,kg,reps,feel,date:at,gym:gymName(),...(!timed?{setNumber:a.s+1}:{}),");
once("}:{reason:feel==='pain'?'pain':null})});delete a.cardioTimer","}:{reason:feel==='pain'?'pain':null})};if(!timed&&feel!=='pain'){if(strideCommitLoggedWorkSet(a,k,row))render();return}a.logs.push(row);delete a.cardioTimer");
return html;
}

function certify(html){
 const slice=(a,b)=>{const i=html.indexOf(a),j=html.indexOf(b,i+a.length);if(i<0||j<0)throw Error(a);return html.slice(i,j);};
 const code=[slice('function save(){','function esc('),slice('function persistProfiles(){','async function switchProfile('),slice('function queueGym(','async function gymAPI('),...(html.includes('function strideCommitLoggedWorkSet')?[slice('function strideCommitLoggedWorkSet(','function log(){')]:[]),slice('function log(){','function ')].join('\n');
 return new Function(code+`
const structuredClone=x=>JSON.parse(JSON.stringify(x));
const strideHome='Maison',profileKey='p',gymKey='g',queueKey='q',key='legacy';
let d,profiles,gyms,gymQueue,disk,writes,alerts,renders,backup,blocked;
const window={StrideBackupPilot:{queue(){backup++}},StrideGooglePilot:{queue(){backup++}}};
const localStorage={setItem(k,v){if(blocked===k)throw Error('QuotaExceededError');disk.set(k,v);writes.push(k)}};
const cls={kg:{value:'27.5',focus(){}},reps:{value:'9'},feel:{value:'normal'}};
const document={getElementById(k){return cls[k]||null}};
const alert=m=>alerts.push(m),confirm=()=>true,render=()=>renders++;
const coachScreenAllows=()=>true,readinessState=()=>({level:'normal'}),safeAvailable=()=>true;
const strideUsesEffortClock=()=>false,strideTimedSeries=()=>false,strideIsAssistanceEntry=()=>false,strideAtHome=()=>false,gymName=()=> 'Salle fictive';
const exerciseDose=()=>({sets:2,rest:75}),strideCoachRestAfterSet=()=>75;
function resumeDeferred(a){a.s=a.pendingSets?.[a.plan[a.i]]||0;}
function boot(k='other'){
 d={history:[],settings:{},active:{plan:['press','row'],i:0,s:0,rest:0,logs:[]}};
 profiles={current:k,items:{[k]:{name:'Fictif',data:d},peer:{name:'Témoin',data:{history:[{kind:'fixture'}]}}}};gyms={'Salle fictive':{present:[],absent:[]}};gymQueue=[];
 disk=new Map([[profileKey,JSON.stringify(profiles)],[gymKey,JSON.stringify(gyms)],[queueKey,'[]'],[key,JSON.stringify(d)]]);
 writes=[];alerts=[];renders=0;backup=0;blocked=null;
}
function status(){const x=JSON.parse(disk.get(profileKey)),a=x.items[x.current].data.active;
 return {inMemory:d.active.logs.length,persisted:a.logs.length,inMemorySet:d.active.s,persistedSet:a.s,rest:d.active.rest>0,exercise:d.active.i,renders,backup,alerts:[...alerts],queue:JSON.parse(disk.get(queueKey)).length,inventory:JSON.parse(disk.get(gymKey))['Salle fictive'].present.length,legacy:JSON.parse(disk.get(key)).active.logs.length,peer:x.items.peer.data.history.length,writes:[...writes]};}
function tap(){try{log();return null}catch(e){return String(e)}}
boot();blocked=profileKey;let err=tap();const failed={...status(),err};
blocked=null;err=tap();const recovery={...status(),err};
err=tap();const double={...status(),err};
boot();blocked=queueKey;err=tap();const queueFailure={...status(),err};
boot('initial');blocked=key;err=tap();const legacyFailure={...status(),err};
boot();blocked=gymKey;err=tap();const inventoryFailure={...status(),err};
boot();tap();d.active.rest=0;tap();const normal=status();
return {failed,recovery,double,queueFailure,inventoryFailure,legacyFailure,normal};
`)();
}

const [file,mode]=process.argv.slice(2);
const source=fs.readFileSync(file,'utf8'),sha=crypto.createHash('sha256').update(source).digest('hex');
assert(sha==='64ece3a462dbc27b19d5561b80fe63d16c7920780745e65ff4bd871aeed85023'||process.env.R233_SOURCE_SHA===sha||sha==='4585864acae564680296dd2150dd565d80469035f0d1aba4eecc64aa72a582db','Supply exact packaged r233 or independently pin source SHA');
const candidate=patch(source);
if(mode==='--emit-index'){process.stdout.write(candidate);process.exit(0);}
const base=certify(source),fixed=certify(candidate);
assert.deepEqual([base.failed.inMemory,base.failed.persisted,base.failed.renders,base.failed.queue],[1,0,1,1]);
assert.deepEqual([fixed.failed.inMemory,fixed.failed.persisted,fixed.failed.renders,fixed.failed.queue],[0,0,0,0]);
assert.deepEqual(fixed.failed.writes,[]);
assert.deepEqual([fixed.recovery.inMemory,fixed.recovery.persisted,fixed.double.inMemory,fixed.double.persisted],[1,1,1,1]);
assert.equal(fixed.double.renders,1);assert.equal(fixed.double.peer,1);
for(const k of ['queueFailure','legacyFailure','inventoryFailure']){
 assert.equal(fixed[k].err,null);assert.equal(fixed[k].persisted,1);
}
assert.deepEqual([fixed.normal.inMemory,fixed.normal.persisted,fixed.normal.exercise],[2,2,1]);
console.log(JSON.stringify({sha,base,fixed},null,2));
