'use strict';
// Demonstrator only. The existing app stores all profiles under one storage key;
// therefore lock at the canonical container boundary, not the profile ID.
window.qaWrite=async (owner,expected,{hold=false,wait=10000,unsupported=false,failWrite=false}={})=>{
 const locks=unsupported?null:navigator.locks, key='qaProfileContainer';
 window.qaAttemptInCriticalSection=false;
 if(typeof locks?.request!=='function')return 'unsupported';
 const abort=new AbortController();
 const timeout=setTimeout(()=>abort.abort(),wait);
 try{
  return await locks.request('qa-profile-container-write',{signal:abort.signal,mode:'exclusive'},async()=>{
   clearTimeout(timeout);
   window.qaAttemptInCriticalSection=true;
   // Compare within lock. A lost race may neither mutate nor retry a stale snapshot.
   let fresh;
   try{fresh=JSON.parse(localStorage.getItem(key));}catch{return 'storage';}
   const item=fresh?.profiles?.[owner];
   if(!item||item.rev!==expected)return 'conflict';
   if(hold)await new Promise(r=>{window.qaRelease=r;}); // deterministic test-only interleaving
   try{
    if(failWrite)throw new DOMException('QA quota','QuotaExceededError');
    const changed={...item,rev:item.rev+1,sets:item.sets+1};
    localStorage.setItem(key,JSON.stringify({...fresh,profiles:{...fresh.profiles,[owner]:changed}}));
   }catch{return 'storage';}
   return 'ok';
  });
 }catch(e){return e?.name==='AbortError'?'timeout':'unsupported';}
 finally{clearTimeout(timeout);}
};
