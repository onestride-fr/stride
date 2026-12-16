'use strict';
function check(html){
 const at=html.indexOf('function strideCommitRecoveryEdit('),end=html.indexOf('\nfunction ',at+1);
 if(at<0||end<0)throw Error('Missing function');
 const stock=html.slice(at,end),needle="  localStorage.setItem(profileKey,JSON.stringify({...profiles,items:{...profiles.items,[owner]:{...item,data:{...d,active:draft}}}}));",patch="  const disk=JSON.parse(localStorage.getItem(profileKey)||'null');\n  const comparable=x=>{\n   if(!x?.items?.[owner]?.data?.active)return x;\n   const projected=structuredClone(x);\n   delete projected.items[owner].data.active.restSetChoice;\n   return projected;\n  };\n  if(!disk||JSON.stringify(comparable(disk))!==JSON.stringify(comparable(profiles)))return false;\n  localStorage.setItem(profileKey,JSON.stringify({...disk,items:{...disk.items,[owner]:{...item,data:{...d,active:draft}}}}));";
 if(stock.split(needle).length!==2)throw Error('Replacement point changed');
 const patched=stock.replace(needle,patch),clone=x=>JSON.parse(JSON.stringify(x));
 function run(src,scenario){
  const d={active:{i:0,rest:1234,plan:['leg'],logs:[]}},profiles={current:'p',items:{p:{data:d},q:{data:{history:[]}}}};
  const a=d.active;let disk=clone(profiles),writes=0,queues=0;
  if(scenario==='other-newer') disk.items.q.data.history.push('fictif');
  if(scenario==='self-newer') disk.items.p.data.active.logs.push({reps:9});
  if(scenario==='switch')disk.current='q';
  if(scenario==='choice')a.restSetChoice={i:0};
  const storage={getItem:()=>JSON.stringify(disk),setItem:(_,s)=>{if(scenario==='quota')throw Error('quota');disk=JSON.parse(s);writes++}};
  const fn=new Function('profiles','d','page','localStorage','profileKey','window','key','structuredClone',src+'; return strideCommitRecoveryEdit;')(profiles,d,'train',storage,'profiles',{StrideBackupPilot:{queue(){queues++}}},'legacy',globalThis.structuredClone||clone);
  const ok=fn(a,x=>{x.plan.push('calf');});
  return {ok,writes,queues,active:a===d.active&&a.plan.length===2,rest:a.rest,disk};
 }
 const assert=(ok,msg)=>{if(!ok)throw Error(msg)};
 for(const reason of ['other-newer','self-newer','switch']){
  const a=run(stock,reason),b=run(patched,reason);
  assert(a.ok&&a.writes===1, 'positive witness: '+reason);
  assert(!b.ok&&!b.active&&b.writes===0&&b.queues===0,'no write on conflict: '+reason);
  if(reason==='other-newer')assert(a.disk.items.q.data.history.length===0&&b.disk.items.q.data.history[0]==='fictif','preserve second profile');
  if(reason==='self-newer')assert(a.disk.items.p.data.active.logs.length===0&&b.disk.items.p.data.active.logs[0].reps===9,'preserve newer series');
  if(reason==='switch')assert(a.disk.current==='p'&&b.disk.current==='q','preserve selected profile');
 }
 for(const reason of ['normal','choice']){
  const a=run(patched,reason);assert(a.ok&&a.writes===1&&a.queues===1&&a.active&&a.rest===1234,'timer identity and successful edit: '+reason)
 }
 const q=run(patched,'quota');assert(!q.ok&&q.writes===0&&q.queues===0&&!q.active&&q.rest===1234,'quota leaves timer and plan intact');
 return {conflictWitnesses:3,sameTabSuccesses:2,quotaWitnesses:1};
}
if(typeof require!=='undefined'&&typeof module!=='undefined'&&require.main===module) console.log(check(require('node:fs').readFileSync(process.argv[2]||'demo2/index.html','utf8')));
