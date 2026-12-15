(() => {
  'use strict';

  let nextId = 0;
  const item = (tag, text) => {
    const node = document.createElement(tag);
    if (text !== undefined) node.textContent = text;
    return node;
  };
  const cleanVersion = version => typeof version === 'string' ? version.trim().replace(/^v(?=\d)/i, '') : '';

  window.strideMountReleaseHistory = function (dialog) {
    const close = dialog.querySelector('button');
    if (!close || dialog.querySelector('.stride-release-history')) return;
    dialog.classList.add('stride-about-dialog');

    const toggle = item('button', 'Historique des versions');
    toggle.type = 'button';
    toggle.setAttribute('aria-expanded', 'false');

    const region = item('section');
    region.className = 'stride-release-history';
    region.id = 'stride-release-history-' + (++nextId);
    region.hidden = true;
    region.setAttribute('aria-label', 'Historique des versions');
    toggle.setAttribute('aria-controls', region.id);
    close.before(toggle, region);

    let loaded = false;
    let loading = false;
    toggle.addEventListener('click', () => {
      region.hidden = !region.hidden;
      toggle.setAttribute('aria-expanded', String(!region.hidden));
      if (!region.hidden && !loaded && !loading) readHistory();
    });

    async function readHistory() {
      loading = true;
      const status = item('p', 'Chargement de l’historique…');
      status.setAttribute('role', 'status');
      region.replaceChildren(status);
      try {
        const response = await fetch('./release-history.json', { mode: 'same-origin' });
        if (!response.ok) throw new Error('Historique indisponible');
        const history = await response.json();
        const current = cleanVersion(history?.currentVersion);
        const entries = Array.isArray(history?.entries) ? history.entries.filter(entry =>
          cleanVersion(entry?.version) && Array.isArray(entry?.summary) &&
          entry.summary.length && entry.summary.every(line => typeof line === 'string')) : [];
        const currentEntry = entries.find(entry => cleanVersion(entry.version) === current);
        if (!current || !currentEntry) throw new Error('Historique incomplet');

        renderTimeline(region, entries, currentEntry, history.archiveNote);
        loaded = true;
      } catch (_) {
        status.textContent = 'L’historique n’est pas disponible pour le moment.';
        const retry = item('button', 'Réessayer');
        retry.type = 'button';
        retry.addEventListener('click', () => { if (!loading) readHistory(); });
        region.append(retry);
      } finally {
        loading = false;
      }
    }
  };
  const versionLabel = entry => 'V' + (cleanVersion(entry.displayVersion) || cleanVersion(entry.version));
  const parts = entry => cleanVersion(entry.version).split('.').map(Number);
  const byVersion = (a,b) => {
    const x=parts(a), y=parts(b);
    for(let i=0;i<3;i++){const d=(x[i]||0)-(y[i]||0);if(d)return d;}
    return 0;
  };
  const fold = value => String(value).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
  function chapter(entry) {
    const minor=parts(entry)[1];
    if(minor<10)return 'Les premières démos';
    if(minor<35)return 'Les fondations de STRIDE';
    if(minor<43)return 'STRIDE se précise';
    return 'En route vers la V1';
  }
  function card(entry, open=false, current=false) {
    const record=item('details');record.className='stride-history-card';record.open=open;
    const heading=item('summary');
    heading.append(item('b',versionLabel(entry)));
    if (current) {
      const badge=item('span','Actuelle');badge.className='stride-history-badge';heading.append(badge);
      record.classList.add('stride-history-current');
    } else if (typeof entry.date==='string' && /^\d{4}-\d{2}-\d{2}$/.test(entry.date)) {
      const time=item('time',entry.date.split('-').reverse().join('/'));time.dateTime=entry.date;heading.append(time);
    }
    const list=item('ul');entry.summary.forEach(line=>list.append(item('li',line)));
    record.append(heading,list);
    if(typeof entry.status==='string'&&entry.status.trim()){
      const status=item('small',entry.status);status.className='stride-history-source';record.append(status);
    }
    return record;
  }
  function renderTimeline(region, entries, current, archiveNote) {
    const ascending=entries.slice().sort(byVersion), oldest=ascending[0];
    const prior=ascending.filter(e=>e!==current);
    const hero=item('header');hero.className='stride-history-hero';
    const last=prior.at(-1) || current;
    hero.append(item('h3','L’histoire de OneStride'),item('p',versionLabel(oldest)+' → '+versionLabel(last)+' · '+prior.length+' jalons'));
    const controls=item('div');controls.className='stride-history-controls';
    const input=item('input');input.type='search';input.placeholder='Version, fonction…';
    input.setAttribute('aria-label','Rechercher dans les versions');
    const order=item('button','Plus récentes d’abord');order.type='button';
    controls.append(input,order);
    const result=item('p');result.className='stride-history-count';result.setAttribute('role','status');
    const list=item('div');list.className='stride-history-list';
    const more=item('button','Voir les versions suivantes');more.type='button';more.className='stride-history-more';
    let chronological=true,limit=12;
    const note=item('p',typeof archiveNote==='string'?archiveNote:'');note.className='stride-history-note';
    region.replaceChildren(hero,card(current,true,true),controls,result,list,more,note);
    const matches=(e,value)=>{
      const candidate=value.replace(/^v(?=\d)/,'');
      if(/^\d+\.\d+(?:\.\d+)?$/.test(candidate))
        return candidate===cleanVersion(e.version)||candidate===cleanVersion(e.displayVersion);
      const haystack=fold([versionLabel(e),e.version,e.status||'',...e.summary].join(' '));
      return value.split(/\s+/).every(word=>haystack.includes(word));
    };
    function draw(){
      const query=fold(input.value||'').trim();
      const seq=(query?ascending:prior).filter(e=>!query||matches(e,query));
      if(!chronological)seq.reverse();
      list.replaceChildren();
      let previous='';
      for(const entry of seq.slice(0,limit)){
        const key=chapter(entry);
        if(key!==previous){
          const h=item('h4',key);h.className='stride-history-chapter';
          list.append(h);previous=key;
        }
        list.append(card(entry,query.length>0&&seq.length===1,entry===current));
      }
      result.textContent=seq.length===0?'Aucun résultat':seq.length+' version'+(seq.length>1?'s':'')+(query?' trouvée'+(seq.length>1?'s':''):' dans la frise');
      more.hidden=limit>=seq.length;
    }
    input.addEventListener('input',()=>{limit=12;draw();});
    order.addEventListener('click',()=>{
      chronological=!chronological;limit=12;
      order.textContent=chronological?'Plus récentes d’abord':'Plus anciennes d’abord';draw();
    });
    more.addEventListener('click',()=>{limit+=12;draw();});
    draw();
  }
})();
