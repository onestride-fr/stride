(() => {
  'use strict';
  const families=[
    {key:'obsidienne',name:'Obsidienne',power:'#bfc6d1',bg:'#1c1e22',border:'#6e7788'},
    {key:'opale',name:'Opale',power:'#5f5561',bg:'#fffdf8',border:'#746b78'},
    {key:'spectrolite',name:'Spectrolite',power:'#93dff7',bg:'#141b2a',border:'#675290'}
  ];
  // Émeraude Homme has its dragon painted into the last two portraits.
  // Match its first clearly visible anchor (10/11) and final full-power
  // anchor rather than starting an independent fade at a fixed 80%.
  const dragonOpacity=p=>{
    const level=Math.max(0,Math.min(11,p*11/100));
    if(level<=9)return 0;
    if(level<=10)return .55*(level-9);
    return .55+.45*(level-10);
  };
  window.mountStrideMonochrome = (doc, gallery, slider, options) => {
    const source=doc.defaultView, select=doc.getElementById('theme');
    if(!source || !select || typeof source.draw!=='function')return;
    const root=new URL('./monochrome/',location.href);
    const revision='?v=1.26';
    const grid=doc.createElement('div');
    grid.id='labMonochromeGallery';
    grid.className='grid';
    gallery.after(grid);
    const obsidianMan='obsidienne-homme';
    const obsidianWoman='obsidienne-femme';
    const opalEdition=new Set(['opale-homme','opale-femme']);
    const spectral=key=>key.startsWith('spectrolite-');
    const extraDragon=key=>opalEdition.has(key)||spectral(key);
    const spectralArt=(key,n)=>{
      // Keep the twelve anchors; the first five are relaxed before the lift at 41%.
      if(n<=5)return new URL(key+'/repos-f'+n+'.webp?v=1.50',root).href;
      const fierce=key==='spectrolite-femme'&&n===11;
      return new URL(key+'/'+(fierce?'focus-':n>=9?'ultime-':'')+'f'+n+'.webp?v='+(fierce?'1.48':n>=9?'1.46':'1.45'),root).href;
    };
    const opalArt=(key,n)=>new URL(key+'/perle/'+(key==='opale-femme'
      ?'nacre-f'+n+'.webp?v=1.43'+(n<9?'&lumiere=blanche':'')
      :(n>=9?'blanc-':'')+'f'+n+'.webp?v='+(n>=9?'1.42':'1.41')),root).href;
    const spectralDragon=key=>spectral(key)?['dragon.svg','collier.svg'].map(part=>new URL(key+'/'+part+'?v='+(key==='spectrolite-femme'&&part==='dragon.svg'?'1.47':'1.46'),root).href):
      key.endsWith('-homme')?[originalDragon(),dragonNeck()]:[femaleDragon(),femaleNeck()];
    const femaleArt=n=>new URL(obsidianWoman+'/rework/'+(n>=9?'impact-':'')+'f'+n+'.webp?v='+(n>=9?'1.43':'1.37'),root).href;
    // Preserve the approved anchors and subdivide only the three largest pose changes.
    const femaleBridgeAfter=[8,9,10];
    const femaleBridgeArt=n=>new URL(obsidianWoman+'/rework/impact-entre-'+n+'.webp?v=1.43',root).href;
    function femaleCrispArt(level){
      const anchor=Math.round(level);
      if(level<8)return femaleArt(anchor);
      const half=Math.round(2*level)/2, earlier=Math.floor(half);
      return half!==earlier&&femaleBridgeAfter.includes(earlier)?femaleBridgeArt(earlier):femaleArt(anchor);
    }
    const femaleDragon=()=>new URL(obsidianWoman+'/rework/amethyste-dragon.webp?v=1.37',root).href;
    const femaleNeck=()=>new URL(obsidianWoman+'/rework/amethyste-neck.webp?v=1.37',root).href;
    const darkArt=n=>new URL(obsidianMan+'/impact-f'+n+'.webp?v=1.43',root).href;
    const art=(key,n,black=false)=>spectral(key)?spectralArt(key,n):opalEdition.has(key)?opalArt(key,n):key===obsidianWoman?femaleArt(n):key===obsidianMan&&n>=8&&black?darkArt(n):new URL(key+'/f'+n+'.webp'+(key===obsidianMan&&n>=8?'?v=1.29':key===obsidianMan?'?v=1.27':revision),root).href;
    const originalDragon=()=>new URL(obsidianMan+'/emeraude-dragon-100.webp?v=1.27',root).href;
    const dragonNeck=()=>new URL(obsidianMan+'/dragon-neck.webp?v=1.31',root).href;
    for(const f of families) {
      const o=doc.createElement('option');
      o.value=f.key; o.textContent=f.name; select.append(o);
    }
    const label=doc.createElement('label'), enabled=doc.createElement('input');
    label.className='avatar-show-stages';
    enabled.type='checkbox'; enabled.checked=true;
    label.append(enabled,' Dragons Obsidienne, Opale et Spectrolite');
    options.append(label);
    const auraLabel=doc.createElement('label'), darkAura=doc.createElement('input');
    auraLabel.className='avatar-show-stages';
    darkAura.type='checkbox';darkAura.id='labObsidianDarkAura';
    darkAura.checked=new URLSearchParams(location.search).get('aura')!=='charbon';
    auraLabel.append(darkAura,' Aura noire · Obsidienne Homme');
    options.append(auraLabel);
    const cache=new Set();
    function preload(key){
      if(cache.has(key)) return;
      cache.add(key);
      const urls=[...Array.from({length:12},(_,i)=>art(key,i)),...(key===obsidianMan?[originalDragon(),dragonNeck(),...[8,9,10,11].map(darkArt)]:key===obsidianWoman?[femaleDragon(),femaleNeck(),...femaleBridgeAfter.map(femaleBridgeArt)]:extraDragon(key)?spectralDragon(key):[new URL(key+'/dragon.webp'+revision,root).href])];
      for(const src of urls) new source.Image().src=src;
    }
    function rebuild(){
      const selected=select.value;
      const chosen=families.find(f=>f.key===selected);
      if(chosen)doc.documentElement.dataset.labEnergy=chosen.key;
      else delete doc.documentElement.dataset.labEnergy;
      gallery.hidden=!!chosen;
      const gender=['male','female'].find(k=>doc.getElementById(k)?.classList.contains('active'));
      grid.replaceChildren();
      for(const f of families){
        if(selected!=='all' && selected!==f.key)continue;
        const title=doc.createElement('h3');
        title.className='group'; title.textContent=f.name+' · Essai'; title.style.color=f.power;
        if(!chosen&&f.key==='opale') title.style.color='#ded5e0';
        grid.append(title);
        for(const [sex,suffix,name] of [['male','homme','Masculin'],['female','femme','Féminin']]){
          if(gender&&gender!==sex)continue;
          const key=f.key+'-'+suffix;
          const row=doc.createElement('article');
          row.className='lab-mono-card';
          row.dataset.key=key;
          row.style.setProperty('--mono-card',f.bg);
          row.style.setProperty('--mono-accent',f.power);
          row.style.setProperty('--mono-border',f.border);
          const portrait=doc.createElement('div'); portrait.className='lab-mono-portrait';
          const layers=[['lab-mono-back',f.name+' '+suffix],['lab-mono-next','']];
          if(key===obsidianMan||key===obsidianWoman||extraDragon(key))layers.push(['lab-mono-neck','']);
          layers.push(['lab-mono-dragon','']);
          for(const [cls,alt] of layers){
            const im=doc.createElement('img'); im.className=cls; im.alt=alt;
            im.decoding='async'; im.loading=chosen?'eager':'lazy';
            if(!alt) im.setAttribute('aria-hidden','true');
            portrait.append(im);
          }
          if(key===obsidianMan){
            const eye=doc.createElementNS('http://www.w3.org/2000/svg','svg');
            eye.classList.add('lab-obsidian-eye');
            eye.setAttribute('viewBox','0 0 336 336');
            eye.setAttribute('aria-hidden','true');
            eye.innerHTML='<g><path class="lab-obsidian-eye-glow" d="M-6.1 1.9Q-3.1-2.25 6.35-2.1Q2.7.8-6.1 1.9Z"/><path class="lab-obsidian-eye-rim" d="M-6.1 1.9Q-3.1-2.25 6.35-2.1Q2.7.8-6.1 1.9Z"/><path class="lab-obsidian-eye-core" d="M-3.1.45Q.2-1.6 3.8-1.5Q1.5-.2-3.1.45Z"/></g>';
            portrait.append(eye);
          }
          if(spectral(key)){
            const eye=doc.createElementNS('http://www.w3.org/2000/svg','svg');
            eye.classList.add('lab-spectral-eye');
            eye.setAttribute('viewBox','0 0 336 336');
            eye.setAttribute('aria-hidden','true');
            eye.innerHTML='<g><path class="lab-spectral-eye-glow" d="M-5 1.6Q-1.6-2.9 4.8-2.2Q2.6.7-5 1.6Z"/><path class="lab-spectral-eye-core" d="M-4.4 1.35Q-1.3-2.5 4.23-1.95Q2.4.38-4.4 1.35Z"/><ellipse class="lab-spectral-eye-pupil" cx=".8" cy="1.1" rx="2.1" ry="1.34"/></g>';
            portrait.append(eye);
          }
          row.append(portrait);
          const cap=doc.createElement('div');cap.className='lab-mono-caption';
          const b=doc.createElement('b');b.textContent=name;
          const n=doc.createElement('small');n.textContent=key===obsidianWoman?'15 poses · Aura noire':key===obsidianMan?'12 étapes · Nouvel essai':opalEdition.has(key)?'12 poses · Énergie opale':spectral(key)?'12 poses · Énergie spectrale':'12 étapes · Essai';
          cap.append(b,n);row.append(cap);grid.append(row);
          if(chosen)preload(key);
        }
      }
      auraLabel.hidden=!grid.querySelector('[data-key="obsidienne-homme"]');
      update();
    }
    function update(){
      const progress=Math.max(0,Math.min(100,Number(slider.value)||0));
      const level=progress*11/100, i=Math.floor(level), j=Math.min(11,i+1);
      const fade=level-i, dragonFade=enabled.checked?dragonOpacity(progress):0;
      for(const row of grid.querySelectorAll('.lab-mono-card')){
        const key=row.dataset.key;
        const a=row.querySelector('.lab-mono-back'), b=row.querySelector('.lab-mono-next'), d=row.querySelector('.lab-mono-dragon');
        if(key!==obsidianMan)row.style.setProperty('--mono-dragon-focus',String(dragonFade));
        // The large final pose changes must never be shown as two overlapping bodies.
        // Keep the dragon's own opacity curve separate from the portrait.
        const crispFemale=key===obsidianWoman&&level>=7, crisp=crispFemale||(key===obsidianMan&&darkAura.checked&&level>=8)||extraDragon(key), portraitIndex=crisp?Math.round(level):i;
        const srcA=crispFemale?femaleCrispArt(level):art(key,portraitIndex,darkAura.checked), srcB=crisp?srcA:art(key,fade?j:i,darkAura.checked);
        if(a.src!==srcA)a.src=srcA;
        if(b.src!==srcB)b.src=srcB;
        b.style.opacity=String(crisp?0:fade);
        if(key===obsidianMan){
          const caption=row.querySelector('.lab-mono-caption small');
          const captionText=darkAura.checked?'12 étapes · Aura noire':'12 étapes · Aura charbon';
          if(caption.textContent!==captionText)caption.textContent=captionText;
          // The entire dragon stays in place. Fade the neck and head in together.
          const t=Math.max(0,Math.min(1,(progress-77)/23)), rise=t*t*(3-2*t);
          const neck=row.querySelector('.lab-mono-neck');
          if(!d.getAttribute('src'))d.src=originalDragon();
          if(!neck.getAttribute('src'))neck.src=dragonNeck();
          row.style.setProperty('--mono-dragon-focus',String(enabled.checked?rise:0));
          row.style.setProperty('--obsidian-dragon-opacity',String(enabled.checked?.92*rise:0));
          // Pin the light within the only visible eye, following its marked position in each pose.
          const positions=[[189.1,46.6],[189.1,46.1],[189.0,45.9],[189.1,45.5],[190.5,44.5]];
          const eyeIndex=Math.max(0,level-7), ei=Math.floor(eyeIndex), ep=positions[ei], eq=positions[Math.min(4,ei+1)], ef=eyeIndex-ei;
          row.querySelector('.lab-obsidian-eye g').setAttribute('transform','translate('+(ep[0]+(eq[0]-ep[0])*ef)+' '+(ep[1]+(eq[1]-ep[1])*ef)+')');
          row.style.setProperty('--obsidian-eye-power',String(Math.pow(Math.max(0,(progress-60)/40),1.44)));
        }else if(key===obsidianWoman){
          // Keep the original Améthyste head, and fade its extended neck with it as one.
          const t=Math.max(0,Math.min(1,(progress-77)/23)), rise=t*t*(3-2*t);
          const neck=row.querySelector('.lab-mono-neck');
          if(!d.getAttribute('src'))d.src=femaleDragon();
          if(!neck.getAttribute('src'))neck.src=femaleNeck();
          row.style.setProperty('--mono-dragon-focus',String(enabled.checked?rise:0));
          row.style.setProperty('--obsidian-dragon-opacity',String(enabled.checked?.90*rise:0));
        }else if(extraDragon(key)){
          // Existing male/female dragons, rising uniformly from behind the figure.
          const t=Math.max(0,Math.min(1,(progress-77)/23)), rise=t*t*(3-2*t);
          const neck=row.querySelector('.lab-mono-neck'), [headSrc,neckSrc]=spectralDragon(key);
          if(!d.getAttribute('src'))d.src=headSrc;
          if(!neck.getAttribute('src'))neck.src=neckSrc;
          row.style.setProperty('--mono-dragon-focus',String(enabled.checked?rise:0));
          row.style.setProperty('--opal-dragon-opacity',String(enabled.checked?(spectral(key) ? .97 : .90)*rise:0));
          if(spectral(key)){
            // Coordinates match the two actual late drawings, not an interpolated face.
            const positions=key==='spectrolite-homme'?[[168.3,44.1],[169.7,44.7]]:[[165.2,53.0],[165.8,51.7]];
            const [x,y]=positions[portraitIndex===11?1:0];
            row.querySelector('.lab-spectral-eye g').setAttribute('transform','translate('+x+' '+y+')');
            const t=Math.max(0,Math.min(1,(progress-88)/12));
            row.style.setProperty('--spectral-eye-power',String(t*t*(3-2*t)));
          }
        }else{
          if(dragonFade>0&&!d.getAttribute('src'))d.src=new URL(key+'/dragon.webp'+revision,root).href;
          d.style.opacity=String(dragonFade);
        }
        row.dataset.progress=String(progress);
      }
    }
    const draw=source.draw;
    source.draw=function(){const result=draw.apply(this,arguments);update();return result;};
    select.addEventListener('change',rebuild);
    for(const id of ['all','male','female'])doc.getElementById(id)?.addEventListener('click',rebuild);
    enabled.addEventListener('change',update);
    darkAura.addEventListener('change',update);
    rebuild();
  };
})();
