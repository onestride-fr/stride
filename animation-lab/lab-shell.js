(() => {
  'use strict';

  const nav = document.getElementById('labNav');
  if (!nav) return;

  const fragment=document.createDocumentFragment();
  for(const id of ['labDashboard','labSilhouettes','labFutureExercises','labProjectCoach','labQualityReliability','labPersonalisationPartage','labParcoursProfil','labCallisthenie']){
    const el=document.createElement('section');el.id=id;el.className='panel';el.hidden=true;fragment.append(el);
  }
  nav.after(fragment);
  const el=(tag,cls,label)=>{
    const node=document.createElement(tag);if(cls)node.className=cls;if(label!==undefined)node.textContent=label;return node;
  };
  const button=(label,fn,cls)=>{
    const node=el('button',cls,label);node.type='button';node.addEventListener('click',fn);return node;
  };
  const modules = [
    { key:'accueil', label:'Accueil du Lab', panel:'labDashboard' },
    { key:'projet-coach', label:'Projet Coach', panel:'labProjectCoach', load:()=>import('./project-coach/workshop.js?v=359') },
    { key:'qualite-fiabilite', label:'Qualité et fiabilité', panel:'labQualityReliability', load:()=>import('./quality-reliability/workshop.js?v=359') },
    { key:'personnalisation-partage', label:'Personnalisation et partage', panel:'labPersonalisationPartage', load:()=>import('./personalisation-partage/workshop.js?v=359') },
    { key:'onestride-2', label:'OneStride 2.0', panel:'labParcoursProfil', load:()=>import('./suivi-ux-cali.js?v=359') },
    { key:'callisthenie', label:'Callisthénie & Street Workout', panel:'labCallisthenie', load:()=>import('./suivi-ux-cali.js?v=14') },
    { key:'images', label:'Images d’exercices', panel:'labExerciseImages', load:loadExerciseImages },
    { key:'nouveaux-exercices', label:'Nouveaux exercices à vérifier', panel:'labFutureExercises', load:loadExerciseImages, future:true },
    { key:'silhouettes', label:'Silhouettes', panel:'labSilhouettes', load:loadSilhouettes },
    { key:'animations', label:'Animations', panel:'labAnimations' },
    { key:'avatars', label:'Évolution des avatars', panel:'labAvatars', mount:mountAvatars },
    { key:'cartes', label:'Cartes d’accueil', panel:'labHomeCards', mount:mountHomeCards },
  ].map(item=>({...item,element:document.getElementById(item.panel)}));
  if(modules.some(item=>!item.element))return;

  const menu=el('dialog','lab-menu-dialog');menu.id='lab-menu-dialog';menu.setAttribute('aria-labelledby','lab-menu-title');
  const menuHead=el('div','lab-menu-heading'),menuTitle=el('h2','', 'Ateliers du Lab');menuTitle.id='lab-menu-title';
  const close=button('×',()=>menu.close(),'lab-nav-icon');close.setAttribute('aria-label','Fermer le menu');
  menuHead.append(menuTitle,close);menu.append(menuHead);
  const tabs=el('div','lab-module-tabs');tabs.setAttribute('role','tablist');tabs.setAttribute('aria-label','Ateliers OneStride');tabs.setAttribute('aria-orientation','vertical');
  for(const [index,module] of modules.entries()){
    const item=button(module.label,()=>{
      if(menu.open){suppressRestore=true;menu.close();}
      activate(module.key,module.key==='images'?{next:true}:null,!!suppressRestore);
      suppressRestore=false;
    },'lab-module-tab');
    item.id='lab-tab-'+module.key;item.setAttribute('role','tab');item.setAttribute('aria-controls',module.panel);
    item.addEventListener('keydown',event=>navigate(event,index));
    module.button=item;module.element.setAttribute('role','tabpanel');module.element.setAttribute('aria-labelledby',item.id);
    module.element.tabIndex=-1;module.element.classList.add('lab-module-panel');
    tabs.append(item);
  }
  menu.append(tabs);
  const openButton=button('☰',()=>{menu.showModal();modules.find(m=>m.key===currentKey)?.button.focus()},'lab-nav-icon');
  openButton.id='labMenuButton';openButton.setAttribute('aria-label','Ouvrir le menu du Lab');openButton.setAttribute('aria-controls',menu.id);
  openButton.setAttribute('aria-haspopup','dialog');
  let suppressRestore=false;
  menu.addEventListener('close',()=>openButton.setAttribute('aria-expanded','false'));
  openButton.addEventListener('click',()=>openButton.setAttribute('aria-expanded','true'));
  openButton.setAttribute('aria-expanded','false');
  menu.addEventListener('click',event=>{if(event.target===menu)menu.close();});
  const header=document.querySelector('body>.top'),headButton=button('OneStride Lab',()=>activate('accueil',null,true),'lab-home-button');
  headButton.setAttribute('aria-label','Revenir à l’accueil du Lab');
  const homeControl=button('Accueil',()=>activate('accueil',null,true),'lab-nav-home');
  homeControl.id='labHomeControl';homeControl.hidden=true;
  const title=header?.querySelector('h1'),refresh=document.getElementById('refresh');
  if(title)title.replaceChildren(headButton);
  if(header&&refresh){const controls=el('div','lab-header-controls');refresh.before(controls);controls.append(homeControl,refresh,openButton);}
  else nav.append(homeControl,openButton);
  nav.append(menu);
  const avatarLink=new URLSearchParams(location.search).get('avatar');
  const openAvatar=/^(?:(?:obsidienne|opale|spectrolite)-(?:homme|femme)|spectrolite|rubis-homme)$/.test(avatarLink||'');
  const requested=new URLSearchParams(location.search).get('atelier');
  const atelier=['premium','profil-parcours'].includes(requested)?'onestride-2':requested;
  const initialWorkshop=modules.some(module=>module.key===atelier)?atelier:openAvatar?'avatars':'accueil';
  let currentKey='',dashPaint=0;
  let imageModule,silhouetteModule;
  function loadExerciseImages(){
    return imageModule??=import('./exercise-images/review.js?v=1.92.362-cobalt-sideplank-r2').catch(err=>{imageModule=null;throw err});
  }
  function loadSilhouettes(){
    return silhouetteModule??=import('./zone-avatars/workshop.js?v=1.92.63').catch(err=>{silhouetteModule=null;throw err});
  }

  function activate(key,selection,focus=false){
    const was=currentKey;
    const module=modules.find(m=>m.key===key);if(!module)return;
    document.documentElement.classList.toggle('lab-image-deck',key==='images'||key==='nouveaux-exercices');
    document.documentElement.classList.toggle('lab-dashboard-mode',key==='accueil');
    document.documentElement.classList.toggle('lab-tracking', ['projet-coach','qualite-fiabilite','personnalisation-partage','onestride-2'].includes(key));
    for(const item of modules){
      const on=item===module;item.button.tabIndex=on?0:-1;item.button.setAttribute('aria-selected',String(on));item.element.hidden=!on;
    }
    currentKey=key;homeControl.hidden=key==='accueil';
    if(key!==was){window.scrollTo(0,0);if(focus)requestAnimationFrame(()=>{if(currentKey===key)module.element.focus({preventScroll:true})});}
    if(key==='accueil'){mountDashboard(module.element);return}
    if(module.mount&&!module.mounted){module.mounted=true;module.mount(module.element)}
    if(module.load){
      if(!module.api&&!module.loading){
        module.element.textContent='Chargement de l’atelier…';
        module.loading=module.load().then(file=>{module.api=file.mount(module.element,{future:module.future===true});return module.api}).catch(()=>{
          module.element.textContent='Impossible de charger cet atelier. Réessaie ou actualise le Lab.';return null;
        }).finally(()=>{module.loading=null;});
      }
      if(selection)Promise.resolve(module.loading||module.api).then(api=>{if(currentKey===key)api?.open(selection)});
    }
  }

  function navigate(event,index){
    const dir=['ArrowDown','ArrowRight'].includes(event.key)?1:['ArrowUp','ArrowLeft'].includes(event.key)?-1:0;
    const next=dir?(index+dir+modules.length)%modules.length:event.key==='Home'?0:event.key==='End'?modules.length-1:-1;
    if(next<0||event.altKey||event.ctrlKey||event.metaKey||event.shiftKey)return;
    event.preventDefault();modules.forEach((item,i)=>item.button.tabIndex=i===next?0:-1);modules[next].button.focus();
  }
  const actionLabels={ready:'À vérifier',fix:'À reprendre',bad:'Refusées',ok:'Validées'};
  const shade={emerald:'#8bd5b2',amethyst:'#c3a0f4',sapphire:'#86c8f7',rose:'#eba4c9',gold:'#f2cf7d',amber:'#eead73',ruby:'#f19a99',obsidian:'#a8aebd',opal:'#deede7',spectrolite:'#b2c4fa'};
  const fmt=value=>new Intl.NumberFormat('fr-FR').format(value);
  // Editorial focus: visiting an old workshop does not start a new project.
  // Change this once a new workshop takes over; the previous one stays accessible.
  const dashboardFocus='images';
  const workshopStates={'onestride-2':'Suivi','callisthenie':'En attente','projet-coach':'Suivi','qualite-fiabilite':'Suivi','personnalisation-partage':'Suivi',animations:'En pause',avatars:'Terminé',cartes:'Terminé'};
  const foldStorageKey='stride-lab-dashboard-workshops-v1';
  const workshopFold=new Map();
  function foldable(key,classes,defaultOpen){
    const details=el('details',classes+' lab-dash-fold');details.dataset.workshop=key;
    if(!workshopFold.has(key)){
      let value;
      try{value=JSON.parse(localStorage.getItem(foldStorageKey)||'{}')?.[key];}catch{}
      workshopFold.set(key,typeof value==='boolean'?value:defaultOpen);
    }
    details.open=workshopFold.get(key);
    // Persist the native disclosure after keyboard, pointer, or touch activation.
    details.addEventListener('toggle',()=>{
      if(!details.isConnected||workshopFold.get(key)===details.open)return;
      workshopFold.set(key,details.open);
      try{localStorage.setItem(foldStorageKey,JSON.stringify(Object.fromEntries(workshopFold)));}catch{}
    });
    return details;
  }
  function mountDashboard(panel){
    const draw=++dashPaint;
    const top=el('div','lab-dash-intro');
    top.append(el('span','lab-dash-kicker','CENTRE DE REVUE'),el('h2','','Vue d’ensemble'));
    const focus=foldable(dashboardFocus,'lab-dash-section lab-dash-focus',true);
    const focusTitle=el('h3','',modules.find(item=>item.key===dashboardFocus).label);focusTitle.id='lab-dash-focus-title';
    focus.setAttribute('aria-labelledby',focusTitle.id);
    const focusState=el('span','lab-dash-badge','En cours');focusState.dataset.state='current';
    const focusHead=el('summary','lab-dash-title lab-dash-fold-title');focusHead.append(focusTitle,focusState);
    const gauges=el('div','lab-dash-gauges','Chargement des jauges…');
    focus.append(focusHead,gauges);
    const navSection=el('section','lab-dash-section lab-dash-other');navSection.append(el('h3','','Autres ateliers'));
    const other=el('div','lab-dash-directory');navSection.append(other);
    const overview=el('section','lab-dash-section');
    overview.append(el('h3','','Avancement des ateliers'));
    for(const key of ['projet-coach','qualite-fiabilite','personnalisation-partage','onestride-2']){
      const item=modules.find(m=>m.key===key);
      const link=button('',()=>activate(key,null,true),'lab-dash-secondary');
      link.style.cssText='display:block;width:100%;height:auto;white-space:normal;text-align:left;padding:12px;margin:6px 0';
      link.append(el('strong','',item.label+' ›'));link.classList.add('sc-link');
      overview.append(link);
      item.load().then(file=>file.meter(link)).catch(()=>link.append('Suivi indisponible'));
    }
    overview.append(el('small','','Ouvrir un atelier pour consulter les chapitres et les relevés.'));
    panel.replaceChildren(top,overview,focus,navSection);

    function entry(key,title,status,toOpen){
      const section=foldable(key,'lab-dash-entry',false);
      const label=el('strong','',title);
      const entryHead=el('summary','lab-dash-title lab-dash-fold-title');entryHead.append(label);
      const badge=el('span','lab-dash-badge',status);badge.dataset.state=status==='Terminé'?'complete':status==='En pause'?'paused':'review';
      const open=button('Ouvrir l’atelier',toOpen,'lab-dash-secondary');
      open.setAttribute('aria-label','Ouvrir l’atelier : '+title);
      entryHead.append(badge);section.append(entryHead,open);return {section,badge};
    }
    const imgContent=el('div','lab-dash-content','Chargement des fiches…');
    const rosterContent=el('div','lab-dash-content lab-dash-roster');
    const zoneContent=el('div','lab-dash-content','Chargement des silhouettes…');
    const archived={};
    for(const item of modules.filter(m=>m.key!=='accueil'&&m.key!==dashboardFocus&&!(m.key==='onestride-2'))){
      const content=item.key==='images'?imgContent:item.key==='silhouettes'?zoneContent:null;
      const view=entry(item.key,item.label,workshopStates[item.key]||'À vérifier',()=>activate(item.key,item.key==='images'?{next:true}:null,true));
      if(content)view.section.append(content);
      if(item.key==='images'){
        const details=el('details','lab-dash-all');details.append(el('summary','','Voir la progression par personnage'),rosterContent);view.section.append(details);
      }
      archived[item.key]=view;other.append(view.section);
    }
    if(dashboardFocus==='images'){
      const launch=button('Ouvrir l’atelier',()=>activate('images',{next:true},true),'lab-dash-secondary');
      launch.setAttribute('aria-label','Ouvrir l’atelier : Images d’exercices');
      const task=el('div','lab-dash-workshop');task.append(launch,imgContent,rosterContent);focus.append(task);
    }else if(dashboardFocus==='silhouettes'){
      const launch=button('Ouvrir l’atelier',()=>activate('silhouettes',null,true),'lab-dash-secondary');
      focus.append(launch,zoneContent);
    }
    function meter(label,value,total,cls){
      const box=el('div','lab-dash-meter '+cls);
      const heading=el('div','lab-dash-person-title');heading.append(el('span','',label),el('strong','',fmt(value)+' / '+fmt(total)));
      const bar=el('progress','');bar.max=total||1;bar.value=value;bar.setAttribute('aria-label',label);
      box.append(heading,bar);return box;
    }
    function status(key,done,otherwise){
      const badge=key===dashboardFocus?focusState:archived[key]?.badge;
      if(!badge)return;
      badge.textContent=done?'Terminé':key===dashboardFocus?'En cours':otherwise;
      badge.dataset.state=done?'complete':key===dashboardFocus?'current':'review';
    }
    function summary(area,counts,open){
      const actions=el('div','lab-dash-actions');
      for(const state of ['ready','fix','bad','ok']){
        const label=actionLabels[state],control=button('',()=>open(state),'lab-dash-stat');
        control.dataset.dashStatus=state;
        control.append(el('strong','',fmt(counts[state])),el('span','',label));
        control.disabled=!counts[state];
        actions.append(control);
      }
      area.append(actions);
    }
    function row(data){
      const item=el('article','lab-dash-row');item.style.setProperty('--persona',shade[data.id.split('-')[0]]||'#8bd5b2');
      item.dataset.avatar=data.id;
      const title=el('strong','',data.label),line=el('div','lab-dash-person-title');
      if(data.finalState){
        const approved=data.finalState==='approved';
        const badge=el('span',approved?'lab-pack-stamp':'lab-pack-wait',approved?'✓ Validé':'En attente de feu vert');
        badge.setAttribute('aria-label',approved?'Feu vert pour publier sur la Démo et l’Officielle. Ne signifie pas publié sur l’Officielle.':'Toutes les fiches sont validées ; en attente du feu vert final pour ce pack.');
        badge.title=approved?'Feu vert Démo et Officielle, distinct de la mise en ligne.':'Toutes les fiches sont vérifiées ; le feu vert final reste à confirmer.';
        badge.dataset.finalPack=data.finalState;
        title.append(document.createTextNode(' '),badge);
      }
      line.append(title,el('small','muted',data.available+' / '+data.total+' produites'));
      const bar=el('progress','lab-dash-progress');bar.max=data.total;bar.value=data.available;bar.setAttribute('aria-label','Production : '+data.label);
      const actions=el('div','lab-dash-actions');
      if(!data.available)actions.append(el('small','muted','Pas encore d’images'));
      else for(const state of ['ready','fix','bad','ok']){
        if(!data[state])continue;
        const label=data[state]===1&&state==='ok'?'validée':data[state]===1&&state==='bad'?'refusée':actionLabels[state].toLowerCase();
        const b=button(fmt(data[state])+' '+label,()=>activate('images',{avatar:data.id,filter:state},true),'lab-dash-chip');b.dataset.dashStatus=state;actions.append(b);
      }
      item.append(line,bar,actions);return item;
    }
    loadExerciseImages().then(async file=>{
      if(draw!==dashPaint)return;
      const {avatars,last}=await file.getOverview();
      if(draw!==dashPaint)return;
      const rank=a=>a.ready?0:a.fix||a.bad?1:a.missing?2:3;
      const ordered=[...avatars].sort((a,b)=>rank(a)-rank(b)||b.available-a.available);
      const active=[...ordered.filter(a=>a.available>0)].sort((a,b)=>Number(b.missing>0)-Number(a.missing>0)||rank(a)-rank(b)||b.available-a.available);
      const counts=Object.fromEntries(['ok','fix','bad','ready','available','total'].map(k=>[k,avatars.reduce((n,a)=>n+a[k],0)]));
      imgContent.replaceChildren(el('p','muted',dashboardFocus==='images'?'Avis de cet appareil':fmt(counts.available)+' / '+fmt(counts.total)+' fiches produites · Avis de cet appareil'));
      summary(imgContent,counts,state=>{
        const target=ordered.find(a=>a[state]);
        if(target)activate('images',{avatar:target.id,filter:state},true);
      });
      const resume=avatars.find(a=>a.available>0&&a.id===last?.avatar);
      if(resume&&last.id){
        const back=button('Reprendre · '+resume.label,()=>activate('images',null,true),'lab-dash-resume');
        imgContent.append(back);
      }
      if(dashboardFocus==='images')gauges.replaceChildren(meter('Fiches produites',counts.available,counts.total,'production'),meter('Fiches validées',counts.ok,counts.total,'approval'));
      status('images',counts.total>0&&counts.ok===counts.total,counts.available===counts.total?'À vérifier':'À poursuivre');
      const list=el('div','lab-dash-list');
      for(const data of [...active,...ordered.filter(a=>!a.available)])list.append(row(data));
      rosterContent.replaceChildren(el('h3','','Par personnage'),list);
    }).catch(()=>{if(draw===dashPaint){imgContent.textContent='Les compteurs des images sont indisponibles. L’atelier reste accessible.';if(dashboardFocus==='images')gauges.textContent='Jauges indisponibles.';}});
    loadSilhouettes().then(file=>{
      if(draw!==dashPaint)return;
      const overview=file.getOverview(),available=overview.total-overview.missing;
      zoneContent.replaceChildren(el('p','muted',available+' / '+overview.total+' silhouettes disponibles'));
      summary(zoneContent,overview,filter=>activate('silhouettes',{filter},true));
      if(dashboardFocus==='silhouettes')gauges.replaceChildren(meter('Silhouettes produites',available,overview.total,'production'),meter('Silhouettes validées',overview.ok,overview.total,'approval'));
      status('silhouettes',overview.total>0&&overview.ok===overview.total,available===overview.total?'Livré · revue ouverte':'À poursuivre');
    }).catch(()=>{if(draw===dashPaint){zoneContent.textContent='Les compteurs des silhouettes sont indisponibles.';if(dashboardFocus==='silhouettes')gauges.textContent='Jauges indisponibles.';}});
  }

  function mountHomeCards(panel) {
    panel.innerHTML = `<div class="lab-avatar-intro"><h2>Cartes d’accueil</h2><small id="lab-card-version"></small></div>
      <p class="muted lab-card-hint">Le vrai rendu de « Ton parcours », sans créer de profil ni faire de séance.</p>
      <label class="lab-card-select">Personnage<select id="lab-card-character"></select></label>
      <div class="lab-card-window" aria-busy="true">
        <iframe title="Carte Ton parcours de OneStride" class="lab-card-frame" tabindex="-1"></iframe>
      </div>
      <p class="lab-avatar-notice" id="lab-card-status" role="status" hidden></p>
      <label class="lab-card-progress" for="lab-card-percent"><span>Transformation</span><output id="lab-card-value" for="lab-card-percent">100 %</output></label>
      <input id="lab-card-percent" type="range" min="0" max="100" step="1" value="100">
      <div class="lab-card-shortcuts" aria-label="Étapes de la transformation">
        <button type="button" data-percent="0">0 %</button><button type="button" data-percent="40">40 %</button>
        <button type="button" data-percent="80">80 %</button><button type="button" data-percent="100">100 %</button>
      </div>
      <label class="lab-card-fade">Jonction avec l’image <select id="lab-card-fade" aria-describedby="lab-card-format-notice"><option value="cutout">Contour transparent</option><option value="wide">Format large</option><option value="cross">Fondu croisé</option><option value="backdrop">Fond raccordé</option><option value="soft">Plus doux</option><option value="original">Actuel (Démo)</option></select></label>
      <p class="lab-avatar-notice" id="lab-card-format-notice" role="status" hidden></p>
      <div class="lab-card-nav"><button type="button" data-step="-1">← Précédent</button><button type="button" data-step="1">Suivant →</button></div>`;
    const q = selector => panel.querySelector(selector);
    const select = q('#lab-card-character'), frame = q('iframe'), viewport = q('.lab-card-window'),
      slider = q('input'), fade = q('#lab-card-fade'), output = q('output'), status = q('#lab-card-status');
    const themes = [
      ['green','Émeraude'],['purple','Améthyste'],['blue','Saphir'],['pink','Quartz rose'],['yellow','Or'],
      ['orange','Ambre'],['red','Rubis'],['obsidienne','Obsidienne'],['opale','Opale'],['spectrolite','Spectrolite'],
    ];
    for (const [theme,name] of themes) {
      select.add(new Option(name+' · Homme', theme+'/male'));
      select.add(new Option(name+' · Femme', theme+'/female'));
    }
    const query=new URLSearchParams(location.search);
    const chosen=query.get("perso");
    if(chosen&&Array.from(select.options).some(option=>option.value===chosen))select.value=chosen;
    fade.value="wide";
    const formatNotice=q("#lab-card-format-notice");
    let ready = false;
    const setFrameHeight = () => {
      const narrow = matchMedia('(max-width: 600px)').matches;
      frame.style.height = (narrow ? Math.min(852, Math.max(360, innerHeight)) : 852) + 'px';
    };
    const sync = () => {
      const [theme,character] = select.value.split('/');
      const percent = Number(slider.value);
      const available=Object.hasOwn(window.strideLabWideRoster||{},select.value);
      const waiting=fade.value==='wide'&&!available;
      formatNotice.hidden=!waiting;
      formatNotice.textContent=waiting?'Format large pas encore disponible pour ce personnage. Aperçu : Contour transparent.':'';
      const effectiveFade=waiting?'cutout':fade.value;
      output.value = percent + ' %';
      slider.setAttribute('aria-valuetext', output.value);
      for (const b of panel.querySelectorAll('[data-percent]')) b.setAttribute('aria-pressed',String(Number(b.dataset.percent)===percent));
      if (ready) frame.contentWindow.postMessage({type:'stride-lab-card-set',theme,character,percent,fade:effectiveFade}, location.origin);
    };
    addEventListener('message', ({origin,source,data}) => {
      if (origin!==location.origin || source!==frame.contentWindow || data?.type!=='stride-lab-card-measured') return;
      if (!Number.isInteger(data.height) || data.height<60 || data.height>270) return;
      const first = !ready;
      ready = true;
      status.hidden = true;
      viewport.setAttribute('aria-busy','false');
      viewport.style.height = data.height+'px';
      q('#lab-card-version').textContent = 'Démo V'+data.version;
      if (first) sync();
    });
    frame.addEventListener('load', () => {
      if (!ready) setTimeout(() => {
        if (ready) return;
        viewport.setAttribute('aria-busy','false');
        status.textContent = 'L’aperçu n’a pas chargé. Réessaie avec Actualiser.';
        status.hidden = false;
      }, 3500);
    });
    select.addEventListener('change', sync);
    fade.addEventListener('change', sync);
    slider.addEventListener('input', sync);
    for (const button of panel.querySelectorAll('[data-percent]')) button.addEventListener('click', () => {
      slider.value = button.dataset.percent;
      sync();
    });
    for (const button of panel.querySelectorAll('[data-step]')) button.addEventListener('click', () => {
      select.selectedIndex = (select.selectedIndex + Number(button.dataset.step) + select.length) % select.length;
      sync();
    });
    addEventListener('resize', setFrameHeight);
    setFrameHeight();
    sync();
    frame.src = './home-cards-frame.html?lab=1.81';
  }

  function mountAvatars(panel) {
    const tester = '../demo2/avatars-validation.html?v=1.2';

    const header = document.createElement('div');
    header.className = 'lab-avatar-intro';
    const title = document.createElement('h2');
    title.textContent = 'Tester l’évolution des avatars';
    const direct = document.createElement('a');
    direct.href = tester;
    direct.target = '_blank';
    direct.rel = 'noopener';
    direct.textContent = 'Ouvrir la galerie à part ↗';
    header.append(title, direct);

    const message = document.createElement('p');
    message.className = 'lab-avatar-notice';
    message.hidden = true;
    message.setAttribute('role', 'status');
    message.textContent = 'La galerie intégrée ne répond pas. Essaie le lien ci-dessus.';

    const frame = document.createElement('iframe');
    frame.title = 'OneStride : galerie interactive des sept énergies';
    frame.className = 'lab-avatar-frame';
    frame.addEventListener('error', () => { message.hidden = false; });
    frame.addEventListener('load', () => {
      // The dedicated tester is same-origin. A 404 or a blank offline response may still fire "load".
      try {
        const embedded = frame.contentDocument;
        const hasTester = !!embedded?.getElementById('progress');
        message.hidden = !embedded || hasTester;
        // A gesture policy stops at the frame boundary. Apply it only to this borrowed
        // instance of the same-origin tester; the full-size standalone gallery is unchanged.
        if (hasTester) compactAvatarFrame(embedded);
      } catch {
        // The direct link remains usable when the browser restricts frame introspection.
        message.hidden = true;
      }
    });
    frame.src = tester;
    panel.append(header, message, frame);
  }

  function compactAvatarFrame(doc) {
    const controls = doc.querySelector('.control');
    const gallery = doc.getElementById('gallery');
    const slider = doc.getElementById('progress');
    const sliderLabel = doc.querySelector('label[for="progress"]');
    if (!controls || !gallery || !slider || !sliderLabel || controls.dataset.compact) return;
    const rows = [...controls.querySelectorAll('.buttons')];
    const style = doc.createElement('link');
    style.rel = 'stylesheet';
    style.href = new URL('./lab-avatar-compact.css?v=1.49', location.href).href;
    style.addEventListener('load', () => {
      doc.documentElement.classList.add('lab-avatar-compact');
      controls.dataset.compact = 'true';

      const bar = doc.createElement('div');
      bar.className = 'avatar-bar';
      const out = doc.getElementById('pct');
      sliderLabel.replaceChildren('Évolution ', out);
      const toggle = doc.createElement('button');
      toggle.type = 'button';
      toggle.textContent = 'Options';
      toggle.setAttribute('aria-controls', 'labAvatarOptions');
      toggle.setAttribute('aria-expanded', 'false');
      bar.append(sliderLabel, slider, toggle);

      const options = doc.createElement('div');
      options.id = 'labAvatarOptions';
      options.hidden = true;
      options.append(...rows);
      const label = doc.createElement('label');
      label.className = 'avatar-show-stages';
      const stages = doc.createElement('input');
      stages.type = 'checkbox';
      stages.addEventListener('change', () => gallery.classList.toggle('show-stages', stages.checked));
      label.append(stages, ' Afficher les étapes sous les portraits');
      options.append(label);
      toggle.addEventListener('click', () => {
        options.hidden = !options.hidden;
        toggle.setAttribute('aria-expanded', String(!options.hidden));
      });
      controls.prepend(options, bar);

      const scroll = doc.createElement('div');
      scroll.className = 'avatar-gallery-scroll';
      scroll.setAttribute('role', 'region');
      scroll.setAttribute('aria-label', 'Portraits des énergies');
      scroll.tabIndex = 0;
      gallery.before(scroll);
      scroll.append(gallery);
      scroll.after(controls);
      window.mountStrideDragonRoster?.(doc, gallery, slider, options);
      window.mountStrideAmethystePilot?.(doc, gallery, slider, options);
      window.mountStrideSaphirPilot?.(doc, gallery, slider, options);
      window.mountStrideEmeraudeFemmePilot?.(doc, gallery, slider, options);
      window.mountStrideAmethysteHommePilot?.(doc, gallery, slider, options);
      window.mountStrideQuartzHommePilot?.(doc, gallery, slider, options);
      window.mountStrideQuartzFemmePilot?.(doc, gallery, slider, options);
      window.mountStrideOrPilots?.(doc, gallery, slider, options);
      window.mountStrideAmbrePilots?.(doc, gallery, slider, options);
      window.mountStrideRubisPilot?.(doc, gallery, slider, out, options);
      window.mountStrideRubisFemmePilot?.(doc, gallery, slider, options);
      window.mountStrideMonochrome?.(doc, gallery, slider, options);
      for (const id of ['all', 'male', 'female', 'theme']) {
        const input = doc.getElementById(id);
        const update = () => {
          scroll.scrollTop = 0;
          const narrowed = doc.getElementById('theme').value !== 'all'
            || !doc.getElementById('all').classList.contains('active');
          toggle.textContent = narrowed ? 'Options •' : 'Options';
        };
        input?.addEventListener(id === 'theme' ? 'change' : 'click', update);
      }
      if(openAvatar){
        const theme=doc.getElementById('theme');
        theme.value=avatarLink==='rubis-homme'?'red':avatarLink.split('-')[0];
        theme.dispatchEvent(new Event('change'));
        doc.getElementById(avatarLink==='spectrolite'?'all':avatarLink.endsWith('-femme')?'female':'male')?.click();
        slider.value=new URLSearchParams(location.search).get('etat')==='100'?100:0;
        slider.dispatchEvent(new Event('input',{bubbles:true}));
      }
    }, { once: true });
    doc.head.append(style);
  }
  activate(initialWorkshop);
})();
