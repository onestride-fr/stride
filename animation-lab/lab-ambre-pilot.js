(() => {
  'use strict';
  function mount(doc, gallery, slider, options, sex, title) {
    const base = new URL('./ambre-pilot/' + sex + '/', location.href);
    const src = new URL('dragon.webp', base).href;
    const art = n => new URL('f' + n + '.webp', base).href;
    let preloaded = false;
    const label = doc.createElement('label');
    const enable = doc.createElement('input');
    label.className = 'avatar-show-stages';
    enable.type = 'checkbox';
    enable.checked = true;
    label.append(enable, ' ' + title + ' : dragon en essai');
    options.append(label);
    const posesLabel = doc.createElement('label');
    const poses = doc.createElement('input');
    posesLabel.className = 'avatar-show-stages';
    poses.type = 'checkbox';
    poses.checked = true;
    posesLabel.append(poses, ' ' + title + ' : essai 12 étapes');
    options.append(posesLabel);

    function drawPoses(portrait) {
      let layer = portrait.querySelector('.lab-ambre-poses');
      if (!poses.checked) {
        layer?.remove();
        return;
      }
      if (!layer) {
        layer = doc.createElement('span');
        layer.className = 'lab-ambre-poses';
        layer.setAttribute('aria-hidden', 'true');
        for (let i=0; i<2; i++) {
          const img = doc.createElement('img');
          img.alt = '';
          img.decoding = 'async';
          layer.append(img);
        }
        portrait.append(layer);
      }
      const level = Math.max(0, Math.min(11, Number(slider.value) * .11));
      const first = Math.floor(level), second = Math.min(11, first + 1);
      const mix = level - first;
      const [a,b] = layer.children;
      if (a.src !== art(first)) a.src = art(first);
      if (b.src !== art(second)) b.src = art(second);
      b.style.opacity = String(mix * mix * (3 - 2 * mix));
      layer.dataset.level = slider.value;
      if (!preloaded) {
        preloaded = true;
        const idle = doc.defaultView.requestIdleCallback || (fn => doc.defaultView.setTimeout(fn, 80));
        idle(() => { for (let n=0; n<12; n++) new doc.defaultView.Image().src = art(n); });
      }
    }

    function update() {
      const row = gallery.querySelector('.card[data-key="orange_' + sex + '"]');
      if (!row) return;
      row.classList.toggle('lab-ambre-preview', enable.checked);
      const portrait = row.querySelector('.portrait');
      drawPoses(portrait);
      let aura = portrait.querySelector('.lab-ambre-aura');
      if (!enable.checked) {
        aura?.remove();
        return;
      }
      if (!aura) {
        aura = doc.createElement('img');
        aura.className = 'lab-ambre-aura';
        aura.alt = '';
        aura.setAttribute('aria-hidden', 'true');
        aura.decoding = 'async';
        aura.src = src;
        portrait.append(aura);
      }
      const t = Math.max(0, Math.min(1, (Number(slider.value) - 80) / 20));
      aura.style.opacity = String(t * t * (3 - 2 * t));
      row.querySelector('.lab-roster-dragon')?.remove();
    }

    slider.addEventListener('input', update);
    slider.addEventListener('change', update);
    enable.addEventListener('change', update);
    poses.addEventListener('change', update);
    new doc.defaultView.MutationObserver(update).observe(gallery, { childList: true });
    update();
  }

  window.mountStrideAmbrePilots = (doc, gallery, slider, options) => {
    mount(doc, gallery, slider, options, 'male', 'Ambre Homme');
    mount(doc, gallery, slider, options, 'female', 'Ambre Femme');
  };
})();
