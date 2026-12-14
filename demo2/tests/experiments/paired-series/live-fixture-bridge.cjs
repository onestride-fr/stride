'use strict';
// Local test bridge to the actual profile storage API. NOT an app module.
const pair=require('./pair-machine.cjs');
function isolatedProfileStore(api){
 if(!api||api.origin!=='http://127.0.0.1'||api.fixtureId!=='pair-fixture')throw TypeError('local fixture only');
 let ticket=0,seen=new Map();
 function read(){
  const cur=api.read();
  if(cur.id!==api.fixtureId||!cur.active||cur.profile?.credential||typeof cur.raw!=='string')return null;
  let stored;try{stored=JSON.parse(cur.raw)}catch{return null}
  if(stored.current!==cur.id||!stored.items?.[cur.id]||
    JSON.stringify(stored.items[cur.id].data?.active)!==JSON.stringify(cur.active))return null;
  const version=++ticket;
  if(seen.size>9)seen.delete(seen.keys().next().value);
  seen.set(version,{...cur,activeJSON:JSON.stringify(cur.active)});
  return {version,active:structuredClone(cur.active)};
 }
 function compareAndSet(version,active,beforeCommit){
  // If the caller shares storage between tabs, use its lock and recheck
  // inside it. The standalone in-memory fixture can run synchronously.
  return typeof api.withLock==='function'?api.withLock(()=>commit(version,active,beforeCommit)):commit(version,active,beforeCommit);
 }
 function commit(version,active,beforeCommit){
  const first=seen.get(version);seen.delete(version);
  if(!first||!active)return false;
  const cur=api.read();
  if(cur.id!==api.fixtureId||cur.raw!==first.raw||cur.profile!==first.profile||
     JSON.stringify(cur.active)!==first.activeJSON||cur.active.start!==active.start||
     cur.active.programId!==active.programId||cur.active.gym!==active.gym)return false;
  if(beforeCommit&&!beforeCommit(cur.active))return false;
  const data={...cur.profile.data,active};
  if(['pain','unusual_symptom'].includes(active.pairStopReason)){
   const k=first.active.plan[first.active.i],at=active.stoppedAt;
   if(!pair.KEYS.includes(k)||!Number.isSafeInteger(at))return false;
   const reason=active.pairStopReason==='pain'?'pain':'restriction';
   const symptom=active.pairStopReason==='unusual_symptom';
   const note=symptom?'Malaise ou symptôme inhabituel signalé pendant la séance.':'Douleur signalée pendant la séance.';
   data.active={...active,skipEvents:[...(active.skipEvents||[]),{k,reason,date:at,completed:active.s,note}]};
   if(symptom&&typeof api.dayKey==='function'){
    const day=api.dayKey(at),readiness=Array.isArray(data.readiness)?data.readiness:[];
    const prior=readiness.findLast(e=>e.day===day)||{day,sleep:null,sleepQuality:'unknown',stress:'unknown',energy:'unknown',soreness:'unknown'};
    data.readiness=[...readiness.filter(e=>e.day!==day),{...prior,symptoms:'yes'}];
   }
   if(reason==='pain')data.painExcluded=[...new Set([...(data.painExcluded||[]),k])];
  }
  // Serialize just once into the app's local profile record. Do not invoke
  // its sync hooks. Do not change the live object until the write succeeds.
  const stored=JSON.parse(cur.raw);
  stored.items[cur.id]={...stored.items[cur.id],data};
  api.write(JSON.stringify(stored),stored,data);
  return true;
 }
 return Object.freeze({read,compareAndSet});
}
module.exports=Object.freeze({isolatedProfileStore});
