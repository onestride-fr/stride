const make=(tag,label,cls)=>{
  const n=document.createElement(tag);if(label!==undefined)n.textContent=label;if(cls)n.className=cls;return n;
};
const priorityGroups=[
 {title:'Premier lot · la séance personnalisée',ids:[5,4,3,12,14,15]},
 {title:'Coach 2.0 · retours sur les séances Maison',ids:[1,2]},
 {title:'Programmes, bibliothèque et partage',ids:[6,7,8,9,13]},
 {title:'Binôme et organisation',ids:[10,11,16]},
 {title:'Défis et sports complémentaires · chantiers à venir',ids:[17,18,19]}
];
const fields=[['Réalisé','built'],['Déployé','live'],['Tests','tests'],['À faire','next'],['Blocage','blocker']];
const trackingFields=[['Responsable','owner'],['En cours','inProgress'],['Réalisé','built'],['Reste à développer','next'],['Blocages','blocker'],['Validation et tests','validation'],['Démo','demoStatus'],['Officielle','officialStatus']];
const chapterCount=priorityGroups.reduce((count,group)=>count+group.ids.length,0);
const formatPercent=value=>value===null?'À estimer':value+' %';
const stamp=new Intl.DateTimeFormat('fr-FR',{dateStyle:'long',timeStyle:'short',timeZone:'Europe/Paris'});
function valid(x){
 return x&&Array.isArray(x.rows)&&x.rows.length===chapterCount&&typeof x.date==='string'&&
  Number.isFinite(Date.parse(x.date))&&x.rows.every((r,i)=>r&&r.id===i+1&&typeof r.title==='string'&&
    (r.percent===null||(Number.isInteger(r.percent)&&r.percent>=0&&r.percent<=100))&&fields.every(([,k])=>typeof r[k]==='string'));
}
export async function mount(panel){
 const root=make('div',undefined,'quality-reliability');
 const h=make('h2','Personnalisation et partage'),intro=make('p','Les 19 chantiers de création et de partage des entraînements. La séance personnalisée passe en premier, sans ralentir le Coach 2.0. Ce tableau est distinct du Coach et de la Qualité.');
 const state=make('p','Chargement du dernier point…','quality-reliability-meta');state.setAttribute('role','status');
 root.append(h,intro,state);panel.replaceChildren(root);
 try{
  const response=await fetch(new URL('./progress-v2.json',import.meta.url),{cache:'no-cache'});
  if(!response.ok)throw Error('Indisponible');
  const snapshot=await response.json();if(!valid(snapshot))throw Error('Données incomplètes');
  state.textContent='Instantané du '+stamp.format(new Date(snapshot.date))+' (Paris)';
  const estimated=snapshot.rows.filter(row=>row.percent!==null).length;
  const overallPercent=estimated===chapterCount?Math.round(snapshot.rows.reduce((sum,row)=>sum+row.percent,0)/chapterCount):null;
  const overall=make('section',undefined,'quality-reliability-overall');overall.setAttribute('aria-labelledby','quality-reliability-overall-title');
  const label=make('h3','Avancement global · Personnalisation et partage');label.id='quality-reliability-overall-title';
  const display=make('strong',formatPercent(overallPercent),'quality-reliability-overall-value');
  const meter=make('progress');meter.max=100;if(overallPercent!==null)meter.value=overallPercent;else meter.hidden=true;meter.setAttribute('aria-labelledby',label.id);
  const method=make('p',overallPercent===null?estimated+' sur '+chapterCount+' chapitres estimés. La jauge s’affichera quand tous seront chiffrés.':'Moyenne des '+chapterCount+' chapitres à parts égales.','quality-reliability-count');
  overall.append(label,display,meter,method);
  const caveat=make('p','Les pourcentages estiment le travail réalisé. Ils ne garantissent pas une date de sortie.','quality-reliability-note');
  const controls=make('div',undefined,'quality-reliability-filters');controls.setAttribute('aria-label','Filtrer les chapitres');
  const all=make('button','Tous les chapitres');const priority=make('button','Premier lot');
  for(const b of [all,priority]){b.type='button';controls.append(b);}
  const count=make('p',undefined,'quality-reliability-count');count.setAttribute('role','status');
  const content=make('div',undefined,'quality-reliability-groups');
  const byId=new Map(snapshot.rows.map(row=>[row.id,row]));
  const cards=[];
  const sections=priorityGroups.map((g,index)=>{
   const section=make('section',undefined,'quality-reliability-group');
   const title=make('h3',g.title,'quality-reliability-group-title');title.id='quality-reliability-group-'+index;
   section.setAttribute('aria-labelledby',title.id);
   const list=make('div',undefined,'quality-reliability-list');
   section.append(title,list);content.append(section);
   for(const id of g.ids){
    const r=byId.get(id);
   const card=make('details',undefined,'quality-reliability-card');
   const summary=make('summary'),label=make('strong',r.id+'. '+r.title),pct=make('span',formatPercent(r.percent),'quality-reliability-pct');
   const bar=make('progress');bar.max=100;if(r.percent!==null)bar.value=r.percent;else bar.hidden=true;bar.setAttribute('aria-label','Avancement estimé : '+r.title);
   summary.append(label,pct,bar);
   const detail=make('dl');
   for(const [caption,key] of (r.owner?trackingFields:fields))detail.append(make('dt',caption),make('dd',r[key]||'Non documenté'));
    card.append(summary,detail);list.append(card);cards.push([index,card]);
   }
   return section;
  });
  const filter=(only)=>{
    all.setAttribute('aria-pressed',String(!only));priority.setAttribute('aria-pressed',String(only));
    sections.forEach((section,index)=>{section.hidden=only&&index!==0});
    let n=0;for(const [index,card] of cards){card.hidden=only&&index!==0;if(!card.hidden)n++;}
    count.textContent=n+' sur '+chapterCount+' chapitres';
  };
  all.addEventListener('click',()=>filter(false));priority.addEventListener('click',()=>filter(true));
  root.append(overall,caveat,controls,count,content);filter(false);
 }catch{
  state.textContent='Le suivi n’a pas pu se charger. Les autres ateliers restent accessibles.';
  const retry=make('button','Réessayer');retry.type='button';retry.addEventListener('click',()=>mount(panel));root.append(retry);
 }
 return {};
}
