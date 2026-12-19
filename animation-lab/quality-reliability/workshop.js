import {compact,dashboard} from '../suivi-compact.js?v=359';
const make=(tag,label,cls)=>{
  const n=document.createElement(tag);if(label!==undefined)n.textContent=label;if(cls)n.className=cls;return n;
};
const priorityGroups=[
 {title:'Critique · données et sécurité',ids:[11,2,1,3,4]},
 {title:'Fiabilité au quotidien',ids:[14,9,8,5,6,12]},
 {title:'Ergonomie, performances et maintenance',ids:[7,10,13,15]}
];
const fields=[['Réalisé','built'],['Déployé','live'],['Tests','tests'],['À faire','next'],['Blocage','blocker']];
const chapterCount=priorityGroups.reduce((count,group)=>count+group.ids.length,0);
const stamp=new Intl.DateTimeFormat('fr-FR',{dateStyle:'long',timeStyle:'short',timeZone:'Europe/Paris'});
function valid(x){
 return x&&Array.isArray(x.rows)&&x.rows.length===chapterCount&&typeof x.date==='string'&&
  Number.isFinite(Date.parse(x.date))&&x.rows.every((r,i)=>r&&r.id===i+1&&typeof r.title==='string'&&
    (r.percent===null||(Number.isInteger(r.percent)&&r.percent>=0&&r.percent<=100))&&fields.every(([,k])=>typeof r[k]==='string'));
}
export async function meter(host){
 const response=await fetch(new URL('./progress.json',import.meta.url),{cache:'no-cache'});
 if(!response.ok)throw Error('Indisponible');
 const data=await response.json();
 if(!valid(data))throw Error('Données incomplètes');
 dashboard(host,'qualite',data);
}
export async function mount(panel){
 const root=make('div',undefined,'quality-reliability');
 const h=make('h2','Qualité et fiabilité'),intro=make('p','Le suivi des 15 chantiers de fiabilité de OneStride, distinct du Projet Coach. Les risques de perte de données ou de sécurité passent en premier. Le Coach 2.0 reste prioritaire pour le reste.');
 const state=make('p','Chargement du dernier point…','quality-reliability-meta');state.setAttribute('role','status');
 root.append(h,intro,state);panel.replaceChildren(root);
 try{
  const response=await fetch(new URL('./progress.json',import.meta.url),{cache:'no-cache'});
  if(!response.ok)throw Error('Indisponible');
  const snapshot=await response.json();if(!valid(snapshot))throw Error('Données incomplètes');
  state.textContent='Instantané du '+stamp.format(new Date(snapshot.date))+' (Paris)';
  const caveat=make('p','Les pourcentages estiment le travail réalisé. Ils ne garantissent pas l’absence de bugs.','quality-reliability-note');
  const controls=make('div',undefined,'quality-reliability-filters');controls.setAttribute('aria-label','Filtrer les chapitres');
  const all=make('button','Tous les chapitres');const priority=make('button','Priorités critiques');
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
   list.append(card);cards.push([index,card,r]);
   }
   return section;
  });
  compact({root,snapshot,controls,count,content,sections,cards,key:'qualite',notes:[caveat]});
 }catch{
  state.textContent='Le suivi n’a pas pu se charger. Les autres ateliers restent accessibles.';
  const retry=make('button','Réessayer');retry.type='button';retry.addEventListener('click',()=>mount(panel));root.append(retry);
 }
 return {};
}
