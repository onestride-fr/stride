(() => {
  'use strict';
  window.mountStrideSaphirPilot = (doc, gallery, slider, options) => {
    const base = new URL('./saphir-pilot/', location.href);
    const art = id => new URL(id+'.webp', base).href;
    const label = doc.createElement('label'), enabled=doc.createElement('input');
    label.className = 'avatar-show-stages';
    enabled.type='checkbox'; enabled.checked=true;
    label.append(enabled, ' Saphir Femme : essai 12 étapes');
    options.append(label);
    const maleLabel=doc.createElement('label'), maleEnabled=doc.createElement('input');
    maleLabel.className='avatar-show-stages';
    maleEnabled.type='checkbox'; maleEnabled.checked=true;
    maleLabel.append(maleEnabled,' Saphir Homme : essai dragon');
    options.append(maleLabel);
    const rendered=new Set();
    function load(id) {
      if (rendered.has(id)) return;
      rendered.add(id);
      const img = new doc.defaultView.Image(); img.src=art(id);
    }
    const card = () => gallery.querySelector('.card[data-key="blue_female"]');
    const sync = () => {
      const row=card(); if(!row)return;
      const portrait=row.querySelector('.portrait');
      let cover=portrait.querySelector('.lab-saphir-stage');
      row.classList.toggle('lab-saphir-preview',enabled.checked);
      let badge=row.querySelector('.lab-saphir-badge');
      if(!badge){badge=doc.createElement('small');badge.className='lab-saphir-badge';badge.textContent='12 étapes · Essai';row.querySelector('.caption').append(badge);}
      badge.hidden=!enabled.checked;
      if(!enabled.checked){if(cover)cover.remove();return;}
      if(!cover){
        cover=doc.createElement('span'); cover.className='lab-saphir-stage';
        cover.setAttribute('aria-label','Aperçu de la transformation de Saphir Femme');
        for(const n of ['pose','fondu','fond','dragon']){
          const img=doc.createElement('img');img.className='lab-saphir-'+n;img.alt='';img.decoding='async';cover.append(img);
        }
        portrait.append(cover);
      }
      const p=+slider.value, f=p*11/100, k=Math.floor(f), m=f-k;
      const [a,b,clear,aura]=cover.children;
      const urls=(el,id)=>{const u=art(id);if(el.src!==u)el.src=u;};
      if((p>=64&&p<=72)||(p>=91&&p<100)){urls(a,'p'+p);b.style.opacity='0';}
      else if([3,8].includes(k)){urls(a,'f'+(m<.5?k:k+1));b.style.opacity='0';}
      else{urls(a,'f'+k);urls(b,'f'+Math.min(11,k+1));b.style.opacity=String(m);}
      if(p>80&&p<100){
        urls(clear,'clean'); urls(aura,'lit');
        const t=(p-80)/20,g=Math.min(1,(p-80)/10);
        clear.style.opacity=String(g*g*(3-2*g)); aura.style.opacity=String(t*t*(3-2*t));
      }else{clear.style.opacity='0';aura.style.opacity='0';}
      cover.dataset.level=String(p);
      if(!rendered.size) {
        const idle=doc.defaultView.requestIdleCallback||((fn)=>doc.defaultView.setTimeout(fn,100));
        // Prefetch only once Saphir has appeared in the gallery, not on the animation tab.
        idle(()=>{for(let i=0;i<12;i++)load('f'+i);for(let i=64;i<=72;i++)load('p'+i);for(let i=91;i<100;i++)load('p'+i);for(const id of ['clean','lit'])load(id);});
      }
    };
    function syncMale(){
      const row=gallery.querySelector('.card[data-key="blue_male"]');if(!row)return;
      row.classList.toggle('lab-saphir-preview',maleEnabled.checked);
      const portrait=row.querySelector('.portrait');
      let img=portrait.querySelector('.lab-saphir-male-aura'), badge=row.querySelector('.lab-saphir-badge');
      if(!badge){badge=doc.createElement('small');badge.className='lab-saphir-badge';badge.textContent='Dragon · Essai';row.querySelector('.caption').append(badge);}
      badge.hidden=!maleEnabled.checked;
      const t=Math.max(0,Math.min(1,(Number(slider.value)-80)/20));
      if(!img&&maleEnabled.checked&&t>0){img=doc.createElement('img');img.className='lab-saphir-male-aura';img.alt='';img.src=art('male-emeraude-scale');portrait.append(img);}
      if(img)img.style.opacity=maleEnabled.checked?String(t*t*(3-2*t)):'0';
    }
    const redraw=()=>{sync();syncMale();};
    slider.addEventListener('input',redraw); slider.addEventListener('change',redraw); enabled.addEventListener('change',redraw);maleEnabled.addEventListener('change',redraw);
    new doc.defaultView.MutationObserver(redraw).observe(gallery,{childList:true});
    redraw();
  };
})();
