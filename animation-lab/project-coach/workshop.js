const make=(tag,label,cls)=>{
  const n=document.createElement(tag);if(label!==undefined)n.textContent=label;if(cls)n.className=cls;return n;
};
const priorities=new Set([5,6,11,13,14,15,16,17,19,20,21,28]);
const fields=[['Réalisé','built'],['Disponible','live'],['Vérifications','tests'],['À faire / blocage','next']];
const stamp=new Intl.DateTimeFormat('fr-FR',{dateStyle:'long',timeStyle:'short',timeZone:'Europe/Paris'});
function valid(x){
 return x&&Array.isArray(x.rows)&&x.rows.length===37&&typeof x.demo==='string'&&typeof x.coach==='string'&&
  Number.isFinite(Date.parse(x.date))&&x.rows.every((r,i)=>r&&r.id===i+1&&typeof r.title==='string'&&
    Number.isInteger(r.percent)&&r.percent>=0&&r.percent<=100&&fields.every(([,k])=>typeof r[k]==='string'));
}
export async function mount(panel){
 const root=make('div',undefined,'project-coach');
 const h=make('h2','Projet Coach'),intro=make('p','Suis les 37 chapitres du Coach 2.0. Ouvre un chapitre pour voir ce qui est réalisé, disponible sur la Démo, testé et encore à faire.');
 const state=make('p','Chargement du dernier point…','project-coach-meta');state.setAttribute('role','status');
 root.append(h,intro,state);panel.replaceChildren(root);
 try{
  const response=await fetch(new URL('./progress.json',import.meta.url),{cache:'no-cache'});
  if(!response.ok)throw Error('Indisponible');
  const snapshot=await response.json();if(!valid(snapshot))throw Error('Données incomplètes');
  state.textContent='Instantané du '+stamp.format(new Date(snapshot.date))+' (Paris) · Démo '+snapshot.demo+' · Coach '+snapshot.coach;
  const overallPercent=Math.round(snapshot.rows.reduce((sum,row)=>sum+row.percent,0)/snapshot.rows.length);
  const overall=make('section',undefined,'project-coach-overall');overall.setAttribute('aria-labelledby','project-coach-overall-title');
  const label=make('h3','Avancement global du Projet Coach');label.id='project-coach-overall-title';
  const display=make('strong',overallPercent+' %','project-coach-overall-value');
  const meter=make('progress');meter.value=overallPercent;meter.max=100;meter.setAttribute('aria-labelledby',label.id);
  const method=make('p','Moyenne des 37 chapitres, pondérés à parts égales.','project-coach-count');
  overall.append(label,display,meter,method);
  const caveat=make('p','Les pourcentages estiment l’avancement du travail. Ils ne mesurent ni la qualité sportive ni les résultats des utilisateurs.','project-coach-note');
  const controls=make('div',undefined,'project-coach-filters');controls.setAttribute('aria-label','Filtrer les chapitres');
  const all=make('button','Tous les chapitres');const priority=make('button','Chantiers prioritaires');
  for(const b of [all,priority]){b.type='button';controls.append(b);}
  const count=make('p',undefined,'project-coach-count');count.setAttribute('role','status');
  const list=make('div',undefined,'project-coach-list');
  const cards=snapshot.rows.map(r=>{
   const card=make('details',undefined,'project-coach-card');
   const summary=make('summary'),label=make('strong',r.id+'. '+r.title),pct=make('span',r.percent+' %','project-coach-pct');
   const bar=make('progress');bar.max=100;bar.value=r.percent;bar.setAttribute('aria-label','Avancement estimé : '+r.title);
   summary.append(label,pct,bar);
   const detail=make('dl');
   for(const [caption,key] of fields)detail.append(make('dt',caption),make('dd',r[key]));
   card.append(summary,detail);list.append(card);return [r.id,card];
  });
  const filter=(only)=>{
    all.setAttribute('aria-pressed',String(!only));priority.setAttribute('aria-pressed',String(only));
    let n=0;for(const [id,card] of cards){card.hidden=only&&!priorities.has(id);if(!card.hidden)n++;}
    count.textContent=n+' sur 37 chapitres';
  };
  all.addEventListener('click',()=>filter(false));priority.addEventListener('click',()=>filter(true));
  root.append(overall,caveat,controls,count,list);filter(false);
 }catch{
  state.textContent='Le suivi n’a pas pu se charger. Les autres ateliers restent accessibles.';
  const retry=make('button','Réessayer');retry.type='button';retry.addEventListener('click',()=>mount(panel));root.append(retry);
 }
 return {};
}
