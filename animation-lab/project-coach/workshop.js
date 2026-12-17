const make=(tag,label,cls)=>{
  const n=document.createElement(tag);if(label!==undefined)n.textContent=label;if(cls)n.className=cls;return n;
};
const priorityGroups=[{"title":"Priorité Salle · 80 % du travail","ids":[13,14,17,18,19,16,15,23,12,27,24]},{"title":"Sécurité et validation · garde-fous avant toute mise en ligne","ids":[5,6,7,29,30,31,26,28,25,32,1,3,4]},{"title":"Autres chantiers · Maison, vidéo et maintenance","ids":[11,10,20,21,22,8,9]},{"title":"Organisation, déploiement et bilan","ids":[35,34,2,33,36,37]}];
const fields=[['Réalisé','built'],['Disponible','live'],['Vérifications','tests'],['À faire / blocage','next']];
const trackingFields=[['Responsable','owner'],['En cours','inProgress'],['Réalisé','built'],['Reste à développer','next'],['Blocages','blocker'],['Validation et tests','validation'],['Démo','demoStatus'],['Officielle','officialStatus']];
const stamp=new Intl.DateTimeFormat('fr-FR',{dateStyle:'long',timeStyle:'short',timeZone:'Europe/Paris'});
function valid(x){
 return x&&Array.isArray(x.rows)&&x.rows.length===37&&typeof x.demo==='string'&&typeof x.coach==='string'&&
  Number.isFinite(Date.parse(x.date))&&x.rows.every((r,i)=>r&&r.id===i+1&&typeof r.title==='string'&&
    Number.isInteger(r.percent)&&r.percent>=0&&r.percent<=100&&fields.every(([,k])=>typeof r[k]==='string'));
}
const indicatorLabel=(value)=>typeof value==='string'?value.trim():'';
const indicatorStatuses=Object.freeze({
 planned:'À développer',developing:'En développement',prototype:'Prototype fonctionnel',
 validated:'Testé et validé',demo:'Publié sur la Démo',official:'Disponible sur l’Officielle'
});
function indicatorCard(key,title,entry){
 const section=make('section',undefined,'project-coach-overall');
 const label=make('h3',title);label.id='project-coach-indicator-'+key;
 section.setAttribute('aria-labelledby',label.id);section.append(label);
 const evidence=indicatorLabel(entry?.evidence),summary=indicatorLabel(entry?.text);
 const count=entry?.count,total=entry?.total;
 const hasCount=Number.isSafeInteger(count)&&count>=0&&(total===undefined||
  (Number.isSafeInteger(total)&&total>0&&count<=total));
 if(!evidence||(!summary&&!hasCount))section.append(make('p','Non mesuré'));
 else{
  if(hasCount)section.append(make('p',total===undefined?String(count):count+' / '+total,'project-coach-indicator-count'));
  if(summary)section.append(make('p',summary));
  section.append(make('p','Preuve : '+evidence,'project-coach-count'));
 }
 const milestones=Array.isArray(entry?.milestones)?entry.milestones.filter(item=>
  typeof item?.status==='string'&&Object.hasOwn(indicatorStatuses,item.status)&&
  indicatorLabel(item.label)&&indicatorLabel(item.evidence)):[];
 if(milestones.length){
  const list=make('ul',undefined,'project-coach-indicator-milestones');
  list.style.gridColumn='1 / -1';list.style.overflowWrap='anywhere';
  list.setAttribute('aria-label','Jalons vérifiables · '+title);
  for(const item of milestones){
   const row=make('li');
   row.append(make('b',indicatorLabel(item.label)),make('span',' · '+indicatorStatuses[item.status]),
    make('span',' · Preuve : '+indicatorLabel(item.evidence),'project-coach-count'));
   list.append(row);
  }
  section.append(list);
 }
 return section;
}
const shortDate=new Intl.DateTimeFormat('fr-FR',{day:'2-digit',month:'2-digit',timeZone:'Europe/Paris'});
const exactDate=new Intl.DateTimeFormat('fr-CA',{year:'numeric',month:'2-digit',day:'2-digit',timeZone:'Europe/Paris'});
const mean=values=>Math.round(values.reduce((sum,value)=>sum+value,0)/values.length);
const historyOf=s=>{
 const usable=m=>Number.isFinite(Date.parse(m?.date))&&Array.isArray(m?.values)&&m.values.length===37&&m.values.every(v=>Number.isInteger(v)&&v>=0&&v<=100);
 const day=m=>exactDate.format(new Date(m.date));
 const past=[...new Map((Array.isArray(s.history?.daily)?s.history.daily:[]).filter(usable).sort((a,b)=>Date.parse(a.date)-Date.parse(b.date)).filter(m=>day(m)<day(s)).map(m=>[day(m),m])).values()].slice(-6);
 const morning=usable(s.history?.morning)&&day(s.history.morning)===day(s)&&Date.parse(s.history.morning.date)<Date.parse(s.date)?s.history.morning:null;
 const prior=morning??past.at(-1)??null;
 return {past,prior,morning};
};
const getScore=(m,id)=>id===null?mean(m.values):m.values[id-1];
function trendGauge(bar,h,id){
 const wrap=make('div',undefined,'project-coach-trend');
 wrap.append(bar);
 const label=make('span',undefined,'project-coach-sr');
 const values=h.past.map(p=>[p,shortDate.format(new Date(p.date))]);
 if(h.morning)values.push([h.morning,'Ce matin']);
 label.textContent=values.length?'Repères : '+values.map(([p,d])=>d+' : '+getScore(p,id)+' %').join(' ; '):'Pas de relevé antérieur vérifié.';
 wrap.append(label);
 for(const [i,[p,d]] of values.entries()){
  const tick=make('i',undefined,'project-coach-tick');
  const value=getScore(p,id);
  tick.style.setProperty('--pos',value+'%');tick.style.setProperty('--lane',String(i));
  tick.title=d+' : '+value+' %';tick.setAttribute('aria-hidden','true');
  if(d==='Ce matin')tick.dataset.morning='true';
  wrap.append(tick);
 }
 return wrap;
}
function compareText(h,current,id){
 if(!h.prior)return '';
 const delta=current-getScore(h.prior,id), when=h.morning?'depuis ce matin':'depuis le '+shortDate.format(new Date(h.prior.date));
 return delta===0?'Stable '+when:(delta>0?'+':'−')+Math.abs(delta)+(Math.abs(delta)===1?' point ':' points ')+when;
}

const lotStates={demo:'Publié Démo',reviewed:'Revu pour composition',delivered:'Livré, à revoir',blocked:'Bloqué',todo:'À faire',unqualified:'État à qualifier'};
const lotRank=['demo','reviewed','delivered','blocked','todo','unqualified'];
const lotCounts=lots=>Object.fromEntries(lotRank.map(k=>[k,lots.filter(l=>l.status===k).length]));
const validLot=l=>l&&typeof l.label==='string'&&typeof l.evidence==='string'&&Object.hasOwn(lotStates,l.status);
function lotSummary(lots){
 const counts=lotCounts(lots);
 const summary=make('div',undefined,'project-coach-lot-counts');
 for(const k of lotRank){if(!counts[k])continue;const badge=make('span',counts[k]+' '+lotStates[k]);badge.dataset.state=k;summary.append(badge);}
 return summary;
}
function lotList(lots){
 const list=make('ul',undefined,'project-coach-lots');
 for(const lot of lots){
  const item=make('li');const title=make('strong',lot.label);
  const status=make('span',lotStates[lot.status],'project-coach-lot-state');status.dataset.state=lot.status;
  item.append(title,status,make('p',lot.evidence,'project-coach-count'));
  if(lot.url&&/^https:\/\/github\.com\/onestride-fr\/stride\/(actions\/runs\/\d+|commit\/[a-f0-9]{40})$/.test(lot.url)){
   const link=make('a','Voir la preuve');link.href=lot.url;link.target='_blank';link.rel='noopener noreferrer';item.append(link);
  }
  list.append(item);
 }
 return list;
}
function lotDashboard(plan){
 const box=make('section',undefined,'project-coach-overall project-coach-lot-dashboard');
 box.append(make('h3','Suivi par lots fonctionnels'));
 if(!plan){box.append(make('p','Inventaire des lots indisponible. Les jauges historiques restent accessibles.'));return box;}
 const all=Object.values(plan.rows),lots=all.flatMap(r=>r.lots);
 const tracked=lots.filter(l=>l.status!=='unqualified');
 box.append(make('strong',lots.length+' lots identifiés · '+all.length+' chapitres','project-coach-overall-value'),
  make('p',tracked.length+' lots avec statut de suivi · '+(lots.length-tracked.length)+' à qualifier. Inventaire initial, non exhaustif : le total peut évoluer après revue du cahier des charges.'),
  lotSummary(lots),make('p','Un lot est une capacité fonctionnelle, pas un commit. « Revu » autorise la préparation du candidat, pas sa mise en ligne. Les activités de validation et d’intégration restent distinctes des jauges historiques.','project-coach-count'));
 return box;
}
async function loadLots(){
 try{
  const r=await fetch(new URL('./lots.json',import.meta.url),{cache:'no-cache'});if(!r.ok)return null;
  const p=await r.json();if(!p.rows||Object.keys(p.rows).length!==37||!Array.from({length:37},(_,i)=>p.rows[i+1]).every(x=>x&&Array.isArray(x.lots)&&x.lots.length>0&&x.lots.every(validLot)))return null;return p;
 }catch{return null;}
}

export async function mount(panel){
 const root=make('div',undefined,'project-coach');
 const h=make('h2','Projet Coach'),intro=make('p','Les chantiers Salle passent en premier. Les problèmes critiques de sécurité restent prioritaires à tout moment. Ouvre un chapitre pour suivre ce qui avance et ce qu’il reste à faire.');
 const state=make('p','Chargement du dernier point…','project-coach-meta');state.setAttribute('role','status');
 root.append(h,intro,state);panel.replaceChildren(root);
 try{
  const [response,lotPlan]=await Promise.all([fetch(new URL('./progress.json',import.meta.url),{cache:'no-cache'}),loadLots()]);
  if(!response.ok)throw Error('Indisponible');
  const snapshot=await response.json();if(!valid(snapshot))throw Error('Données incomplètes');
  state.textContent='Instantané du '+stamp.format(new Date(snapshot.date))+' (Paris) · Démo '+snapshot.demo+' · Coach '+snapshot.coach+(snapshot.official?' · Officielle '+snapshot.official:'');
  const overallPercent=mean(snapshot.rows.map(row=>row.percent));const history=historyOf(snapshot);
  const overall=make('section',undefined,'project-coach-overall');overall.setAttribute('aria-labelledby','project-coach-overall-title');
  const label=make('h3','Estimation historique des chapitres');label.id='project-coach-overall-title';
  const display=make('strong',overallPercent+' %','project-coach-overall-value');
  const meter=make('progress');meter.value=overallPercent;meter.max=100;meter.setAttribute('aria-labelledby',label.id);
  const method=make('p','Moyenne des '+snapshot.rows.length+' estimations par chapitre, à parts égales. Ce chiffre ne mesure pas les nouveaux développements.','project-coach-count');
  overall.append(label,display,trendGauge(meter,history,null));
  const delta=compareText(history,overallPercent,null);
  if(delta)overall.append(make('p',delta,'project-coach-delta'));
  if(history.past.length||history.morning)overall.append(make('p','Traits fins : derniers relevés quotidiens disponibles. Trait blanc : ce matin. La jauge verte indique le score actuel.','project-coach-count'));
  overall.append(method);
  const caveat=make('p','Les pourcentages estiment l’avancement du travail. Ils ne mesurent ni la qualité sportive ni les résultats des utilisateurs.','project-coach-note');
  const controls=make('div',undefined,'project-coach-filters');controls.setAttribute('aria-label','Filtrer les chapitres');
  const all=make('button','Tous les chapitres');const priority=make('button','Priorité Salle');
  for(const b of [all,priority]){b.type='button';controls.append(b);}
  const count=make('p',undefined,'project-coach-count');count.setAttribute('role','status');
  const content=make('div',undefined,'project-coach-groups');
  const byId=new Map(snapshot.rows.map(row=>[row.id,row]));
  const cards=[];
  const sections=priorityGroups.map((g,index)=>{
   const section=make('section',undefined,'project-coach-group');
   const title=make('h3',g.title,'project-coach-group-title');title.id='project-coach-group-'+index;
   section.setAttribute('aria-labelledby',title.id);
   const list=make('div',undefined,'project-coach-list');
   section.append(title,list);content.append(section);
   for(const id of g.ids){
    const r=byId.get(id);
   const card=make('details',undefined,'project-coach-card');
   const summary=make('summary'),label=make('strong',r.id+'. '+r.title),pct=make('span',r.percent+' %','project-coach-pct');
   const bar=make('progress');bar.max=100;bar.value=r.percent;bar.setAttribute('aria-label','Avancement estimé : '+r.title);
   summary.append(label,pct,trendGauge(bar,history,r.id));
   const plan=lotPlan?.rows[r.id];
   if(plan){summary.append(make('span',plan.lots.length+' lots identifiés · '+(plan.scope==='draft'?'à qualifier':'suivi initial'),'project-coach-lot-line'),lotSummary(plan.lots));}
   const delta=compareText(history,r.percent,r.id);if(delta)summary.append(make('span',delta,'project-coach-delta'));

   const detail=make('dl');
   if(history.past.length||history.morning){const list=history.past.map(p=>shortDate.format(new Date(p.date))+' : '+getScore(p,r.id)+' %');if(history.morning)list.push('Ce matin : '+getScore(history.morning,r.id)+' %');detail.append(make('dt','Historique de la jauge'),make('dd',list.join(' · ')+' · Maintenant : '+r.percent+' %'));}
   for(const [caption,key] of (r.owner?trackingFields:fields))detail.append(make('dt',caption),make('dd',r[key]||'Non documenté'));
   if(r.owner&&r.live)detail.append(make('dt','Détail des versions'),make('dd',r.live));
    card.append(summary);
    if(plan){const area=make('section',undefined,'project-coach-lot-detail');area.append(make('h4','Lots du chapitre'),lotList(plan.lots));card.append(area);}
    card.append(detail);list.append(card);cards.push([index,card]);
   }
   return section;
  });
  const filter=(only)=>{
    all.setAttribute('aria-pressed',String(!only));priority.setAttribute('aria-pressed',String(only));
    sections.forEach((section,index)=>{section.hidden=only&&index!==0});
    let n=0;for(const [index,card] of cards){card.hidden=only&&index!==0;if(!card.hidden)n++;}
    count.textContent=n+' sur 37 chapitres';
  };
  all.addEventListener('click',()=>filter(false));priority.addEventListener('click',()=>filter(true));
  const indicators=snapshot.indicators;
  root.append(lotDashboard(lotPlan));
  if(lotPlan?.related?.lots?.every(validLot)){const other=make('details',undefined,'project-coach-card project-coach-related');other.append(make('summary',lotPlan.related.title),lotSummary(lotPlan.related.lots),lotList(lotPlan.related.lots));root.append(other);}
  root.append(overall,
   indicatorCard('developments','Nouveaux développements du Coach 2.0',indicators?.coachDevelopments),
   indicatorCard('priority-sports','Fonctions sportives prioritaires',indicators?.prioritySports),
   caveat,controls,count,content);filter(false);
 }catch{
  state.textContent='Le suivi n’a pas pu se charger. Les autres ateliers restent accessibles.';
  const retry=make('button','Réessayer');retry.type='button';retry.addEventListener('click',()=>mount(panel));root.append(retry);
 }
 return {};
}
