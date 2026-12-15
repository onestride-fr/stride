const direction=(dx,dy,limit)=>{
 const ax=Math.abs(dx),ay=Math.abs(dy);
 if(ax>=limit&&ax>=ay*1.35)return dx>0?'ok':'bad';
 if(dy>=limit&&dy>=ax*1.35)return 'fix';
 return '';
};
const symbols={ok:'✓ Validé',bad:'✕ Incorrect',fix:'✎ À reprendre'};
const enter={ok:[1,0,15],bad:[-1,0,-15],fix:[0,1,0]};
export function bindReviewGestures(frame,{flip,vote,preview=()=>{}}){
 let pointer=null,busy=false;
 const cue=document.createElement('span');cue.className='img-review-gesture-cue';cue.setAttribute('aria-hidden','true');cue.hidden=true;frame.append(cue);
 const set=(x=0,y=0,z=0)=>{frame.style.setProperty('--gesture-x',x+'px');frame.style.setProperty('--gesture-y',y+'px');frame.style.setProperty('--gesture-z',z+'deg');};
 const badge=(kind,ready=false)=>{cue.hidden=!kind;cue.dataset.action=kind;cue.dataset.ready=String(ready);cue.textContent=symbols[kind]||'';preview(kind,ready);};
 const reset=()=>{pointer=null;frame.classList.remove('dragging','flying');badge('');set();};
 const play=kind=>{
  if(busy||!enter[kind])return;
  busy=true;pointer=null;frame.classList.remove('dragging');frame.classList.add('flying');badge(kind,true);
  const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const [x,y,z]=enter[kind],rect=frame.getBoundingClientRect();
  if(!reduce)set(x*(rect.width+50),y*(Math.max(rect.height,240)+40),z);
  setTimeout(()=>{if(!frame.isConnected)return;vote(kind);busy=false;reset();},reduce?310:410);
 };
 frame.addEventListener('pointerdown',e=>{
  if(busy)return;
  if(!e.isPrimary){reset();return;}
  if(e.button!==0||pointer)return;
  pointer={id:e.pointerId,x:e.clientX,y:e.clientY};frame.classList.add('dragging');
  frame.setPointerCapture(e.pointerId);
 });
 frame.addEventListener('pointermove',e=>{
  if(e.pointerId!==pointer?.id)return;
  const dx=e.clientX-pointer.x,dy=e.clientY-pointer.y,kind=direction(dx,dy,16);
  badge(kind,!!direction(dx,dy,65));
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches)set(dx*.9,dy*.85,Math.max(-12,Math.min(12,dx*.055)));
 });
 frame.addEventListener('pointerup',e=>{
  if(e.pointerId!==pointer?.id)return;
  const dx=e.clientX-pointer.x,dy=e.clientY-pointer.y,d=direction(dx,dy,65);
  if(d){play(d);return;}reset();
  if(Math.hypot(dx,dy)<13)flip();
 });
 for(const type of ['pointercancel','lostpointercapture'])frame.addEventListener(type,e=>{if(e.pointerId===pointer?.id&&!busy)reset();});
 frame.addEventListener('keydown',e=>{
  if(e.target!==frame||e.repeat||e.altKey||e.ctrlKey||e.metaKey||busy)return;
  const kind={ArrowRight:'ok',ArrowLeft:'bad',ArrowDown:'fix'}[e.key];
  if(kind||e.key===' '||e.key==='Enter'){e.preventDefault();if(kind)play(kind);else flip();}
 });
 return play;
}
