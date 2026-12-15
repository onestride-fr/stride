(() => {
  'use strict';
  window.mountStrideRubisPilot = (doc, gallery, slider, output, options) => {
    const source = doc.defaultView;
    if (!source || typeof source.draw !== 'function') return;
    const card = () => gallery.querySelector('.card[data-key="red_male"]');
    const anchors = [...(card()?.querySelectorAll('.stages img') || [])].map(image => image.getAttribute('src'));
    if (anchors.length !== 4 || anchors.some(src => !src)) return;
    const assetsRoot = new URL('./rubis-pilot/', location.href);
    const art = n => new URL(String(n).padStart(2,'0')+'.webp',assetsRoot).href;
    // Explicit positions keep the original paintings at their exact 0 / ⅓ / ⅔ / 100 locations.
    const stops = [
      [0,anchors[0]],[8,art(8)],[17,art(17)],[25,art(25)],[100/3,anchors[1]],
      [44,art(44)],[56,art(56)],[200/3,anchors[2]],[75,art(75)],
      [83,art(83)],[92,art(92)],[100,anchors[3]],
    ];
    const label = doc.createElement('label');
    label.className = 'avatar-show-stages';
    const enable = doc.createElement('input');
    enable.type = 'checkbox';
    enable.checked = true;
    label.append(enable,' Rubis Homme : essai 12 images');
    options.append(label);
    for(const [,url] of stops.filter(([,url])=>!url.startsWith('data:'))){
      const prefetch = new source.Image();
      prefetch.src = url;
    }
    const originalDraw = source.draw;
    const marker = entry => {
      let badge = entry?.querySelector('.lab-rubis-test-badge');
      if(!badge && entry){
        badge = doc.createElement('span');
        badge.className = 'lab-rubis-test-badge';
        badge.textContent = '12 paliers · Essai';
        entry.querySelector('.caption').append(badge);
      }
      if(badge)badge.hidden = !enable.checked;
    };
    source.draw = function drawWithRubisPilot() {
      const entry = card();
      marker(entry);
      if(!enable.checked || !entry) return originalDraw();
      // The standalone renderer still owns every other portrait. Only skip the
      // Rubis card during that pass, to avoid swapping two image sources per event.
      entry.classList.remove('card');
      try { originalDraw(); } finally { entry.classList.add('card'); }
      const p = Number(slider.value);
      let i = stops.findIndex(([progress]) => progress >= p);
      if (i < 0) i = stops.length-1;
      const [end, imageEnd] = stops[i];
      const [start, imageStart] = stops[i && end > p ? i-1 : i];
      const amount = start === end ? 0 : (p-start)/(end-start);
      // The late poses have different hair and face silhouettes. Show the closest
      // complete painting instead of superimposing the two subjects.
      const crisp = p >= 75;
      const paint = crisp && amount >= .5 ? imageEnd : imageStart;
      const overlay = crisp ? paint : imageEnd;
      const first = entry.querySelector('.first'), next = entry.querySelector('.second');
      if(first.getAttribute('src')!==paint) first.src=paint;
      if(next.getAttribute('src')!==overlay) next.src=overlay;
      next.style.opacity=String(crisp ? 0 : amount);
      entry.dataset.pilotPhase = String(crisp && amount >= .5 ? end : start);
      entry.querySelector('.stage').textContent = source.stage(p);
      entry.querySelector('.meter i').style.width = p+'%';
    };
    enable.addEventListener('change', () => {
      const entry = card();
      if(entry && !enable.checked) delete entry.dataset.pilotPhase;
      source.draw();
    });
    source.draw();
  };
})();
