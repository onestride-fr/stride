'use strict';
const el=id=>document.getElementById(id);
let token,pending=Promise.resolve(),reader,preview;
const statusText=s=>el('status').textContent='Version '+BUILD+' · '+s;
function stop(){
 reader=null;
 document.querySelector('main').replaceChildren();
 el('keep').disabled=true;
}
function fail(e){
 stop();
 statusText(e.message+' · Relire la dernière écriture confirmée');
}
function action(id,fn,event='click'){
 el(id).addEventListener(event,async()=>{
  try{await pending;await fn()}catch(e){fail(e)}
 });
}
async function refresh(){
 stop();
 const state=await QA.read(),{h,f}=state;
 token=QA.ticket(state,BUILD);
 el('review').textContent='';
 if(f?.build!==BUILD)throw Error('STALE_JS');
 if(!h)return statusText('Import requis');
 if(!QA.equal(token.seen,h.accepted))throw Error('LEGACY_CONFLICT');
 const data=QA.data(h);
 statusText(QA.mode(data)+' · r'+h.rev);
 if(!QA.writable(data)){
  el('review').textContent=JSON.stringify(data,null,2);
  return;
 }
 const frame=document.createElement('iframe');
 frame.id='frame';
 reader={frame,h,t:token};
 frame.src='./frame.html?v='+BUILD;
 document.querySelector('main').append(frame);
}
window.attachReader=(w,n)=>{
 const r=reader;
 if(!r||w!==r.frame.contentWindow||n!==BUILD||r.bound)throw Error('STALE_JS');
 r.bound=true;
 return {bytes:JSON.stringify(QA.project(r.h)),gyms:r.h.gyms||'{}',write(bytes,reset){
  if(reader!==r)throw Error('STALE_JS');
  r.frame.inert=true;
  statusText('Écriture en cours');
  const job=pending.then(async()=>{
   if(reader!==r)return;
   const result=await QA.save(r.t,bytes,reset);
   r.t=result.ticket;
   if(reader!==r)return;
   token=r.t;
   if(pending===job){
    r.frame.inert=false;
    statusText(result.event+' · r'+token.rev);
   }
  }).catch(e=>{if(reader===r)fail(e)});
  pending=job;
 }};
};
action('refresh',refresh);
action('import',async()=>{await QA.importOnce(BUILD);await refresh()});
action('inspect',async()=>{
 stop();
 const state=await QA.read();
 token=QA.ticket(state,BUILD);
 el('legacy').textContent=JSON.stringify({original:state.h.raw,current:token.seen,isolated:QA.project(state.h)},null,2);
 el('keep').disabled=false;
});
action('keep',async()=>{await QA.keep(token);await refresh()});
action('backup',async()=>{
 const a=document.createElement('a');
 a.href=URL.createObjectURL(new Blob([await QA.backup()],{type:'application/json'}));
 a.download='test-r265.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),10000);
});
action('file',async()=>{
 el('confirm').disabled=true;
 el('preview').textContent='';
 const text=await el('file').files[0].text(),doc=await QA.inspect(text);
 preview={text,t:token};
 el('preview').textContent=JSON.stringify(doc,null,2);
 el('confirm').disabled=false;
},'change');
action('confirm',async()=>{
 el('confirm').disabled=true;
 const result=await QA.restore(preview.text,preview.t);
 await refresh();statusText(result);
});
navigator.serviceWorker.addEventListener('controllerchange',()=>fail(Error('STALE_JS')));
navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'}).then(()=>navigator.serviceWorker.ready).then(refresh).catch(fail);
