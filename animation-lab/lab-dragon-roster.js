(() => {
  'use strict';
  const base = new URL('./dragon-roster/', location.href);
  const energies = ['green','purple','blue','pink','yellow','orange','red'];
  const expected = {
    male: energies.filter(key => !['green','red'].includes(key)),
    female: energies.filter(key => key !== 'purple'),
  };
  const phases = p => { const t=Math.max(0,Math.min(1,(p-80)/20)); return t*t*(3-2*t); };
  function loadFamily(gender) {
    return fetch(new URL(gender+'.json',base)).then(response => {
      if (!response.ok) throw new Error('Silhouettes indisponibles');
      return response.json();
    }).then(entries => Object.fromEntries(expected[gender].map(energy => {
      const key=energy+'_'+gender, entry=entries[key];
      if (!entry || ![entry.x,entry.y,entry.w].every(Number.isFinite) || entry.w<=0 || entry.w>100) throw new Error('Cadrage manquant');
      const src=entry.src || gender+'.webp';
      if (!/^[\w.-]+\.(?:png|webp)$/i.test(src)) throw new Error('Illustration invalide');
      return [key,{ ...entry,src:new URL(src,base).href }];
    })));
  }

  window.mountStrideDragonRoster = (doc,gallery,slider,options) => {
    const label=doc.createElement('label'), enable=doc.createElement('input');
    label.className='avatar-show-stages';
    enable.type='checkbox';
    enable.checked=false;
    enable.disabled=true;
    label.append(enable,' Dragons des autres énergies : essai');
    options.append(label);
    let roster={};
    const update=() => {
      const opacity=enable.checked ? phases(Number(slider.value)) : 0;
      for(const entry of gallery.querySelectorAll('.card')){
        const art=roster[entry.dataset.key];
        if(entry.classList.contains('lab-saphir-preview') || entry.classList.contains('lab-emeraude-femme-preview') || entry.classList.contains('lab-amethyste-homme-preview') || entry.classList.contains('lab-quartz-homme-preview') || entry.classList.contains('lab-quartz-femme-preview') || entry.classList.contains('lab-or-preview') || entry.classList.contains('lab-ambre-preview')){entry.querySelector('.lab-roster-dragon')?.remove();continue;}
        if (!art) continue;
        const portrait=entry.querySelector('.portrait');
        let overlay=portrait.querySelector('.lab-roster-dragon');
        if(!overlay && opacity>0){
          overlay=doc.createElement('img');
          overlay.className='lab-roster-dragon';
          overlay.alt='';
          overlay.setAttribute('aria-hidden','true');
          overlay.decoding='async';
          overlay.style.left=art.x+'%';
          overlay.style.top=art.y+'%';
          overlay.style.width=art.w+'%';
          if(Number.isFinite(art.hue))overlay.style.filter='hue-rotate('+art.hue+'deg)';
          if(art.blend==='screen')overlay.style.mixBlendMode='screen';
          overlay.src=art.src;
          portrait.append(overlay);
        }
        if(overlay)overlay.style.opacity=String(opacity*(Number.isFinite(art.opacity)? Math.max(0,Math.min(1,art.opacity)):1));
      }
    };
    slider.addEventListener('input',update);
    slider.addEventListener('change',update);
    enable.addEventListener('change',update);
    new doc.defaultView.MutationObserver(update).observe(gallery,{childList:true});
    Promise.all([loadFamily('male'),loadFamily('female')]).then(([male,female]) => {
      roster={...male,...female}; enable.disabled=false; update();
    }).catch(() => { label.hidden=true; });
  };
})();
