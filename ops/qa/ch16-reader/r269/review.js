'use strict';
const el=id=>document.getElementById(id);
const statusText=s=>el('status').textContent='Version '+BUILD+' · HOLD · '+s;
const legacy=()=>JSON.stringify(Object.keys(localStorage).sort().filter(k=>
 /^(stride-demo-web-v1-|coach-pessac-demo2-web-v1-|onestride.manual.templates.v1:)/.test(k)
).map(k=>[k,localStorage.getItem(k)]));
const database=new Promise((resolve,reject)=>{
 const r=indexedDB.open('ch16-review-r269',1);
 r.onupgradeneeded=()=>r.result.createObjectStore('copies',{keyPath:'id',autoIncrement:true});
 r.onsuccess=()=>resolve(r.result);
 r.onerror=()=>reject(r.error);
});
async function archive(entry){
 const db=await database;
 return new Promise((resolve,reject)=>{
  const t=db.transaction('copies',entry?'readwrite':'readonly',{durability:'strict'});
  const s=t.objectStore('copies'),request=entry?s.add(entry):s.getAll();
  t.oncomplete=()=>resolve(request.result);
  t.onabort=()=>reject(t.error||Error('ABORT'));
 });
}
async function display(){
 const rows=await archive();
 el('legacy').textContent=legacy();
 el('copies').replaceChildren();
 for(const row of rows){
  const pre=document.createElement('pre');
  pre.textContent=JSON.stringify(row,null,2);
  el('copies').append(pre);
 }
 return rows;
}
function cancel(msg){
 el('confirm').disabled=true;
 statusText(msg);
}
async function prepare(file){
 cancel('Capture en cours');
 const source=legacy(),kind=file?'restore':'import';
 let backup=null;
 if(file){
  backup=await file.text();
  const x=JSON.parse(backup);
  if(x.format!=='qa-r265-profile-1'||typeof x.payload!=='string')throw Error('FORMAT');
  const digest=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(x.payload))),b=>b.toString(16).padStart(2,'0')).join('');
  if(x.digest!==digest)throw Error('DIGEST');
  const p=JSON.parse(x.payload).profiles;
  if(p.current!=='test'||Object.keys(p.items).length!==1||p.items.test.name!=='Test')throw Error('QA_ONLY');
 }
 const id=await archive({kind,source,backup,build:BUILD});
 await display();
 if(source!==legacy())return cancel('SOURCE_CHANGED · activation refusée');
 el('confirm').disabled=false;
 statusText('Copie '+id+' conservée · aucune activation');
}
async function verify(){
 const rows=await display(),last=rows.at(-1);
 cancel(last&&last.source!==legacy()?'SOURCE_CHANGED · activation refusée':'WRITER_UNFENCED · activation refusée');
}
function bind(id,fn,event='click'){
 el(id).addEventListener(event,()=>fn().catch(e=>cancel(e.message)));
}
bind('import',()=>prepare());
bind('file',()=>prepare(el('file').files[0]),'change');
bind('read',verify);
bind('confirm',verify);
window.addEventListener('storage',()=>verify().catch(e=>cancel(e.message)));
navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'}).then(()=>navigator.serviceWorker.ready).then(verify).catch(e=>cancel(e.message));
