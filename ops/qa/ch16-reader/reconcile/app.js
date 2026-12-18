'use strict';
const el=id=>document.getElementById(id),main=document.querySelector('main');
const legacy=()=>JSON.stringify(Object.keys(localStorage).sort().filter(k=>
 /^(stride-demo-web-v1-|coach-pessac-demo2-web-v1-|onestride.manual.templates.v1:)/.test(k)
).map(k=>[k,localStorage.getItem(k)]));
function archive(){
 return new Promise((resolve,reject)=>{
  const r=indexedDB.open('ch16-review-r269',1);
  r.onupgradeneeded=()=>r.transaction.abort();
  r.onerror=()=>reject(Error('ARCHIVE_INDISPONIBLE'));
  r.onsuccess=()=>{
   const db=r.result;
   try{
    const t=db.transaction('copies','readonly'),all=t.objectStore('copies').getAll();
    t.oncomplete=()=>resolve(all.result);
    t.onabort=()=>reject(Error('LECTURE_REFUSEE'));
   }catch(e){reject(e)}finally{db.close()}
  };
 });
}
let generation=0;
function reset(msg){
 generation++;main.replaceChildren();el('save').disabled=true;
 el('save').onclick=null;el('status').textContent='Version 12 · '+msg;
}
function fail(e){reset('Refus · '+e.message)}
async function review(){
 reset('Comparaison');
 const n=generation,s=legacy(),rows=await archive(),report=await Diff.compare(s,rows);
 if(n!==generation)return;
 if(legacy()!==s)throw Error('SOURCE_MODIFIEE');
 el('status').textContent='Version 12 · '+rows.length+' captures · aucune écriture';
 for(const [i,g] of report.sessions.entries()){
  const box=document.createElement('section');
  const add=(parent,tag,text)=>{const x=document.createElement(tag);x.textContent=text;parent.append(x);return x};
  add(box,'strong',g.profile+' · '+JSON.stringify(g.session)+' · '+g.state);
  add(box,'p',g.issues.join(' · '));
  for(const v of g.versions){
   const d=add(box,'details','');
   add(d,'summary',v.kind+' · '+v.origins.join(', '));
   add(d,'pre',JSON.stringify(v.value,null,2));
  }
  if(g.state==='Absente de la source'){
   const label=add(box,'label','Choisir cet extrait QA ');
   const radio=add(label,'input','');radio.type='radio';radio.name='choice';
   radio.onchange=()=>{
    el('save').disabled=false;
    el('save').onclick=async()=>{
     try{
      const text=await Diff.excerpt(report,i);
      if(n!==generation||!radio.checked||JSON.stringify(await archive())!==JSON.stringify(rows)||s!==legacy()||generation!==n)throw Error('RECOMPARER');
      const link=document.createElement('a');
      link.href=URL.createObjectURL(new Blob([text],{type:'application/json'}));
      link.download='extrait-qa.json';link.click();setTimeout(()=>URL.revokeObjectURL(link.href),5000);
     }catch(e){fail(e)}
    };
   };
  }
  main.append(box);
 }
}
window.addEventListener('storage',()=>reset('Source modifiée · recomparer'));
el('read').onclick=()=>review().catch(fail);
navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'}).then(()=>navigator.serviceWorker.ready).then(review).catch(fail);
