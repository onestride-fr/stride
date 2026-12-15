/* Approved STRIDE Lab V1.81 cards. Presentation only: never writes profile or workout data. */
(() => {
  'use strict';
  const base = new URL('../home-card-art/v181/', document.currentScript.src);
  const loaded = new Map(), requests = new WeakMap();
  let measured;
  const observer = typeof ResizeObserver === 'function' ? new ResizeObserver(() => anchors(measured)) : null;
  const easing = t => {t=Math.max(0,Math.min(1,t));return t*t*(3-2*t);};
  const source=(set,frame)=>frame===11&&set.final ? set.final :
    set.frameOverrides?.[frame]??((set.revisedPrefix&&frame>=set.revisedFrom?set.revisedPrefix:set.prefix)+String(frame).padStart(2,'0')+'.webp');
  const frameAt=(set,progress)=>progress===100?11:Math.min(Number.isFinite(set.dragonAt)&&progress<set.dragonAt?8:10,Math[set.round?'round':'floor'](11*progress/100));
  function anchors(card){
    if(!card?.isConnected)return;
    const label=card.querySelector('.powerpct');
    let sample=card.querySelector('.lab-meter-probe');
    if(!sample){
      sample=document.createElement('span');sample.className='powerpct lab-meter-probe';
      sample.textContent='100%';sample.setAttribute('aria-hidden','true');label.after(sample);
    }
    const glyphs=sample.firstChild, range=document.createRange();
    range.setStart(glyphs,1);range.setEnd(glyphs,2);const zero=range.getBoundingClientRect();
    range.setStart(glyphs,3);range.setEnd(glyphs,4);const pct=range.getBoundingClientRect();
    const origin=label.getBoundingClientRect().left-sample.getBoundingClientRect().left-card.getBoundingClientRect().left-card.clientLeft;
    const start=origin+zero.right,end=origin+pct.left+.61*pct.width;
    if(zero.width>0&&end>start&&end<card.clientWidth){
      card.style.setProperty('--meter-fade-from',start.toFixed(2)+'px');
      card.style.setProperty('--meter-fade-to',end.toFixed(2)+'px');
    }
  }
  function load(set,frame){
    const url=new URL(source(set,frame),base).href;
    if(loaded.has(url)){const item=loaded.get(url);loaded.delete(url);loaded.set(url,item);return item;}
    const art=new Image();art.className='lab-wide-art';art.alt='';art.decoding='async';
    if(frame===11&&set.framedFinal===true)art.style.transform='none';
    if(set.intro&&frame<=set.intro.through){
      art.style.transform='scale(var(--lab-intro-zoom,1))';
      art.style.transformOrigin=set.intro.x+'% '+set.intro.y+'%';
    }
    const done=typeof art.decode==='function'?null:new Promise(resolve=>{art.onload=()=>resolve(art);art.onerror=()=>resolve(null);});
    art.src=url;
    const item=(done||art.decode().then(()=>art,()=>null)).then(result=>{if(!result&&loaded.get(url)===item)loaded.delete(url);return result;});
    loaded.set(url,item);while(loaded.size>24)loaded.delete(loaded.keys().next().value);
    return item;
  }
  function update(card,theme,character,progress){
    const roster=window.strideLabWideRoster,id=theme+'/'+character;
    if(!card?.isConnected||!roster||!Object.hasOwn(roster,id)||!Number.isFinite(progress))return;
    progress=Math.max(0,Math.min(100,progress));
    const set=roster[id],frame=frameAt(set,progress);
    if(measured!==card){observer?.disconnect();measured=card;observer?.observe(card);}
    card.toggleAttribute('data-wide-baked-dragon',set.bakedDragon===true);
    if(set.intro){
      const limit=100*(set.intro.through+(set.round ? .5 : 1))/11;
      card.style.setProperty('--lab-intro-zoom',(1+(set.intro.end-1)*easing(progress/limit)).toFixed(5));
    }else card.style.removeProperty('--lab-intro-zoom');
    if(set.camera){
      card.style.setProperty('--lab-camera-scale',(1+(set.camera.end-1)*easing((progress-18)/82)).toFixed(5));
      card.style.setProperty('--lab-camera-x',set.camera.x+'%');
      card.style.setProperty('--lab-camera-y',(set.camera.y??0)+'%');
    }else for(const name of ['--lab-camera-scale','--lab-camera-x','--lab-camera-y'])card.style.removeProperty(name);
    card.style.setProperty('--lab-meter-progress',String(progress/100));
    const key=id+':'+frame;
    if(requests.get(card)===key)return;
    requests.set(card,key);
    load(set,frame).then(art=>{
      if(!card.isConnected||requests.get(card)!==key)return;
      if(!art){
        requests.delete(card);
        if(!card.hasAttribute('data-wide-art'))card.removeAttribute('data-wide-meter');
        return;
      }
      const current=card.querySelector('.lab-wide-art');
      if(current!==art){
        if(current)current.replaceWith(art);
        else card.insertBefore(art,card.querySelector('.powerart'));
      }
      card.dataset.wideArt='ready';card.dataset.wideFrame=String(frame);card.toggleAttribute('data-wide-meter',true);
      anchors(card);
    });
  }
  window.strideHomeCardWide=Object.freeze({update});
})();
