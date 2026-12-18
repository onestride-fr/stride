'use strict';
function mountTwoDay({screen, trusted, read, commit}) {
 let pressed=null, skipClick=false;
 const selector='[data-stride-journey-week-rows]';
 const statuses=new WeakMap();
 function say(rows,msg) {
  let n=statuses.get(rows);
  if(!n){n=document.createElement('p');n.className='qa-double-status';n.setAttribute('role','status');rows.after(n);statuses.set(rows,n);}
  n.textContent=msg;
 }
 function projected(rows) {
  const identity=screen(rows),gate=trusted(identity);
  if(!gate)return null;
  const frame=normalize(read(identity),gate);
  if(!frame)return null;
  const days=[...rows.querySelectorAll(':scope > [data-par-day]')];
  const cards=[...rows.querySelectorAll('[data-par-slot]')];
  if(days.length!==7||cards.length!==gate.known.length||new Set(cards.map(n=>n.dataset.parSlot)).size!==cards.length)return null;
  const bySlot=new Map(cards.map(n=>[Number(n.dataset.parSlot),n]));
  if(gate.known.some(x=>!bySlot.has(x.slot)))return null;
  return {frame,gate,days,byId:new Map(gate.known.map(k=>[k.id,bySlot.get(k.slot)]))};
 }
 function apply(rows,frame,{day,id},to,before){
  const current=projected(rows);
  if(!current||current.frame.week!==frame.week||current.frame.program!==frame.program)return;
  const src=current.byId.get(id);
  if(src?.matches('.os-par-active,.os-par-done,.os-par-part,.os-par-past')) {say(rows,'Séance protégée.');return;}
  const result=commit({program:frame.program,week:frame.week,revision:frame.revision,from:day,to,id,before});
  if(!result?.ok){
   if(result?.reason==='changed')paint(rows);
   if(result?.reason!=='noop')say(rows,({full:'Ce jour contient déjà deux séances. Aucun déplacement.',changed:'Le planning a changé. Aucun déplacement.','locked-rank':'Ce déplacement changerait le numéro d’une séance protégée.'})[result?.reason]||'Ce déplacement n’est pas disponible.');
   return;
  }
  paint(rows);say(rows,'Déplacement limité à cette semaine dans cet aperçu.');
  [...rows.querySelectorAll('.qa-double-handle')].find(x=>x.closest('[data-qa-occurrence]')?.dataset.qaOccurrence===id)?.focus({preventScroll:true});
 }
 function paint(rows) {
  const p=projected(rows);
  if(!p)return;
  observer.disconnect();
  try{
   const numbers=ranks(p.frame.days,p.gate);
   for(const node of p.byId.values())node.remove();
   for(const col of p.days){
    const day=Number(col.dataset.parDay),ids=p.frame.days[day];
    col.querySelector('.qa-double-stack')?.remove();col.querySelector('.os-ag-rest-label')?.remove();
    col.classList.toggle('os-ag-rest',!ids.length);
    const stack=document.createElement('div');stack.className='qa-double-stack';stack.dataset.count=ids.length;
    if(!ids.length){const n=document.createElement('span');n.className='os-ag-rest-label';n.textContent='Repos';stack.append(n);}
    for(const id of ids){
      const n=p.byId.get(id),item=document.createElement('div');
      item.className='qa-double-card';item.dataset.qaOccurrence=id;
      const name=n.querySelector('b');
      if(name?.firstChild?.nodeType===Node.TEXT_NODE)name.firstChild.textContent=name.firstChild.textContent.replace(/^Séance \d+/, 'Séance '+numbers.get(id));
      n.dataset.qaDisplayRank=numbers.get(id);
      const title=[name?.textContent,n.querySelector('small')?.textContent].filter(Boolean).join(' · ');
      n.setAttribute('aria-label',title);n.title=title;item.append(n);
      const known=p.gate.known.find(x=>x.id===id);
      if(commit&&p.gate.source==='manual'&&p.gate.canPreviewMove===true&&!p.gate.blockedDays.includes(day)&&!known.locked&&!n.matches('.os-par-active,.os-par-done,.os-par-part,.os-par-past')){
       const grip=document.createElement('button');grip.type='button';grip.className='qa-double-handle';grip.setAttribute('aria-label','Déplacer '+title);grip.textContent='⋮⋮';
       grip.addEventListener('pointerdown',e=>{if(e.isPrimary&&e.button===0){skipClick=false;grip.setPointerCapture(e.pointerId);pressed={rows,frame:p.frame,day,id,x:e.clientX,y:e.clientY};}});
       grip.addEventListener('pointercancel',()=>{pressed=null;});
       grip.addEventListener('pointerup',e=>{
        if(!pressed)return;const from=pressed;pressed=null;
        if(Math.hypot(e.clientX-from.x,e.clientY-from.y)<8)return;
        skipClick=true;
        const t=document.elementFromPoint(e.clientX,e.clientY),col=t?.closest('[data-par-day]');
        if(!col||!rows.contains(col))return;
        const to=Number(col.dataset.parDay),item=t?.closest('[data-qa-occurrence]');
        // Between days dropping anywhere in that row appends. In the same row
        // dropping on the other card chooses its place in the pair.
        const other=item?.dataset.qaOccurrence;
        const before=to===from.day&&other&&other!==from.id&&p.frame.days[to][0]===other?other:null;
        if(to!==from.day||other!==from.id)apply(rows,from.frame,from,to,before);
       });
       grip.addEventListener('click',e=>{e.preventDefault();e.stopPropagation(); if(skipClick&&e.detail>0){skipClick=false;return;}const move=promptChoice(rows,p,day,id);if(move)void move;});
       item.append(grip);
      }
      stack.append(item);
    }
    col.append(stack);
   }
  }finally{observer.observe(document.body,{subtree:true,childList:true});}
 }
 // No prompt, picker or backend side effect: keyboard selects a day in a local dialog.
 function promptChoice(rows,p,day,id){
  const dlg=document.createElement('dialog');dlg.className='qa-double-picker';
  dlg.setAttribute('aria-label','Choisir un jour pour cette séance');
  const label=document.createElement('h3');label.textContent='Déplacer cette séance';dlg.append(label);
  for(const col of p.days){
    const to=Number(col.dataset.parDay);
    if(p.gate.blockedDays.includes(to))continue;
    const full=to!==day&&p.frame.days[to].length===2;
    if(to===day&&p.frame.days[day].length<2)continue;
    const buy=document.createElement('button');buy.type='button';
    buy.textContent=col.querySelector('.os-ag-name')?.getAttribute('aria-label')+(to===day?' · changer l’ordre':full?' · déjà complet':'');
    buy.disabled=full;
    buy.addEventListener('click',()=>{dlg.close();const a=p.frame.days[to];apply(rows,p.frame,{day,id},to,to===day&&a[0]!==id?a[0]:null);});dlg.append(buy);
  }
  const cancel=document.createElement('button');cancel.type='button';cancel.textContent='Annuler';cancel.onclick=()=>dlg.close();dlg.append(cancel);
  dlg.addEventListener('close',()=>dlg.remove(),{once:true});document.body.append(dlg);dlg.showModal();
 }
 const observer=new MutationObserver(records=>{
  const rows=document.querySelector(selector);
  if(rows&&records.some(r=>r.target===rows||[...r.addedNodes].some(n=>n.nodeType===1&&(n.matches(selector)||n.contains(rows))))){pressed=null;paint(rows);}
 });
 observer.observe(document.body,{subtree:true,childList:true});
 const rows=document.querySelector(selector);if(rows)paint(rows);
 return ()=>observer.disconnect();
}

/* Optional compact review surface for the constrained viewport. Same rows,
   same cards and existing handlers, no copied state or new writer. */
function openExactWeekOverview(rows) {
 if(!rows?.isConnected||rows.querySelectorAll('[data-qa-occurrence]').length!==14)return null;
 const app=rows.closest('#app'),week=rows.closest('.os-par-week');
 if(!app||!week)return null;
 const anchor=document.createComment('place-notice');
 rows.before(anchor);
 const dlg=document.createElement('dialog');dlg.className='qa-double-overview os-par';
 const titleId='qa-double-overview-title';
 dlg.setAttribute('aria-labelledby',titleId);
 const head=document.createElement('header'),title=document.createElement('b'),close=document.createElement('button');
 title.id=titleId;title.textContent='Agenda · semaine '+(Number(week.dataset.parSelected)+1)+' · 14 séances';
 close.type='button';close.textContent='Fermer';close.onclick=()=>dlg.close();head.append(title,close);
 const sheet=document.createElement('section');sheet.className='os-par-week';
 sheet.dataset.parSelected=week.dataset.parSelected;sheet.append(rows);dlg.append(head,sheet);
 dlg.addEventListener('close',()=>{anchor.replaceWith(rows);dlg.remove();},{once:true});
 app.append(dlg);dlg.showModal();return dlg;
}
