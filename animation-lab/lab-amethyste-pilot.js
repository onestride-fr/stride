(() => {
  'use strict';
  window.mountStrideAmethystePilot = (doc, gallery, slider, options) => {
    const asset = new URL('./amethyste-aura-v2.webp', location.href).href;
    const label = doc.createElement('label');
    label.className = 'avatar-show-stages';
    const enable = doc.createElement('input');
    enable.type = 'checkbox';
    enable.checked = true;
    label.append(enable, ' Améthyste Femme : dragon en essai');
    options.append(label);

    // Reuse only the background portion of the approved illustration.
    // The existing twelve images still render the entire face and body.
    const update = () => {
      const portrait = gallery.querySelector('.card[data-key="purple_female"] .portrait');
      if (!portrait) return;
      let aura = portrait.querySelector('.lab-amethyste-aura');
      const progress = (Number(slider.value) - 80) / 20;
      const t = Math.max(0, Math.min(1, progress));
      if (!aura && enable.checked && t > 0) {
        aura = doc.createElement('img');
        aura.className = 'lab-amethyste-aura';
        aura.alt = '';
        aura.setAttribute('aria-hidden', 'true');
        aura.decoding = 'async';
        aura.src = asset;
        portrait.append(aura);
      }
      if (aura) aura.style.opacity = enable.checked ? String(t * t * (3 - 2 * t)) : '0';
    };
    slider.addEventListener('input', update);
    slider.addEventListener('change', update);
    enable.addEventListener('change', update);
    new doc.defaultView.MutationObserver(update).observe(gallery, { childList: true });
    update();
  };
})();
