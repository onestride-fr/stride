import {jours} from './suivi-jours.js?v=359';

const paris=new Intl.DateTimeFormat('fr-CA',{timeZone:'Europe/Paris',year:'numeric',month:'2-digit',day:'2-digit'});
const day=t=>paris.format(new Date(t));
const dateFR=d=>d.split('-').reverse().join('/');
const text=v=>v==null?'À estimer':v.toLocaleString('fr-FR',{maximumFractionDigits:1})+' %';
const normal=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
function el(tag,label,cls){
 const n=document.createElement(tag);
 if(label!=null)n.textContent=label;
 if(cls)n.className=cls;
 return n;
}
function fold(title,...children){
 const d=el('details',null,'sc-fold');d.append(el('summary',title),...children);return d;
}
function model(key,source){
 const demo=key==='demo',rows=demo?source:source.rows;
 const ids=rows.map(r=>demo?r.id.split(' ')[0]:String(r.id));
 const current=Object.fromEntries(rows.map((r,i)=>[ids[i],demo?r.level:r.percent]));
 const stamp=demo?'2026-12-19':day(source.date);
 const today=day(Date.now());
 const yesterday=new Date(Date.parse(today+'T00:00:00Z')-86400000).toISOString().slice(0,10);
 const daily=new Map();
 const valid=v=>Number.isInteger(v)&&v>=0&&v<=(demo?4:100);
 const read=(date,values)=>{
  if(!values||date>today||!/^\d{4}-\d\d-\d\d$/.test(date)||!Number.isFinite(Date.parse(date))||
    new Date(date).toISOString().slice(0,10)!==date)return;
  if(ids.every(id=>values[id]==null||valid(values[id])))daily.set(date,values);
 };
 const historic=source.history;
 const extra=historic?.morning;
 const samples=[...(historic?.daily||[]),extra].filter(m=>m&&Number.isFinite(Date.parse(m.date))&&
  Array.isArray(m.values)&&m.values.length===ids.length&&m.values.every(valid));
 for(const m of samples.sort((a,b)=>Date.parse(a.date)-Date.parse(b.date))){
  read(day(m.date),Object.fromEntries(ids.map((id,i)=>[id,m.values[i]])));
 }
 read(stamp,current);
 // La capture quotidienne vérifiée fait foi pour sa date, sans modifier la source.
 for(const m of jours[key])read(m.date,m.valeurs);
 function series(sub=ids){
  const score=v=>{
   if(!sub.every(id=>valid(v[id])))return null;
   const sum=sub.reduce((s,id)=>s+v[id],0);
   return demo?100*sum/(sub.length*4):Math.round(sum/sub.length);
  };
  const points=[...daily].sort(([a],[b])=>a.localeCompare(b)).map(([date,v])=>({date,value:score(v),units:demo?sub.reduce((n,id)=>n+v[id],0):null})).filter(p=>p.value!=null);
  return {points,yesterday,stamp,value:score(current),coverage:sub.filter(id=>valid(current[id])).length,
   morning:samples.includes(extra)&&day(extra.date)<=today?dateFR(day(extra.date))+' • matin • '+text(score(Object.fromEntries(ids.map((id,i)=>[id,extra.values[i]])))):null,
   levels:demo?sub.map(id=>current[id]):null};
 }
 return {ids,series};
}

function bar(s){
 const box=el('span',null,'sc-bar');
 if(s.value==null){box.classList.add('sc-unknown');box.setAttribute('aria-label','Aucun score complet');return box}
 const levels=s.levels?.length===1?Array.from({length:4},(_,i)=>i<s.levels[0]?4:0):s.levels;
 for(const v of levels||[s.value]){
  const segment=el('span',null,'sc-unit'),fill=el('i');
  fill.style.width=(levels?v*25:v)+'%';segment.append(fill);box.append(segment);
 }
 const lanes=[];
 for(const p of s.points){
  let i=lanes.findIndex(xs=>xs.every(x=>Math.abs(x-p.value)>3));
  if(i<0)i=lanes.length;
  (lanes[i]??=[]).push(p.value);
  const mark=el('span',null,'sc-mark');
  mark.title=dateFR(p.date)+' • '+text(p.value);
  if(p.date===s.yesterday)mark.classList.add('sc-yesterday');
  mark.style.left='clamp(0px, calc('+p.value+'% - 1px), 100% - 2px)';
  mark.style.top=(i%5*6)+'px';box.append(mark);
 }
 box.style.setProperty('--lanes',String(Math.min(5,lanes.length)));
 box.setAttribute('aria-hidden','true');
 return box;
}
function prior(s){
 const point=s.points.find(p=>p.date===s.yesterday);
 return point?'Hier · '+text(point.value):'Pas de relevé hier';
}
function history(s){
 const list=el('ul',null,'sc-days');
 for(const p of s.points)list.append(el('li',dateFR(p.date)+' · '+text(p.value)+(p.date===s.yesterday?' · hier':'')));
 if(!s.points.length)list.append(el('li','Aucun chiffre daté disponible.'));
 const prev=s.points.at(-2),last=s.points.at(-1);
 if(prev&&last){
  const diff=last.value-prev.value;
  list.append(el('li',(diff===0?'Stable':(diff>0?'+':'')+diff.toLocaleString('fr-FR',{maximumFractionDigits:1})+' pt')+' depuis le '+dateFR(prev.date)));
 }
 if(s.morning)list.append(el('li',s.morning+' (intra-journée)'));
 return list;
}
function headline(s,count){
 const n=el('div',null,'sc-score');
 const caption=s.levels?s.levels.reduce((x,y)=>x+y,0)+' / '+count*4+' jalons':s.coverage+' / '+count+' chiffrés';
 n.append(el('strong',text(s.value)),el('span',caption),bar(s),el('span',prior(s),'sc-prior'));
 return n;
}
function intro(root,m,name,...notes){
 root.classList.add('sc');
 const s=m.series(),head=el('div',null,'sc-total');
 head.append(el('h2',name),headline(s,m.ids.length));
 const prev=s.points.find(p=>p.date===s.yesterday);
 if(prev&&s.levels)head.querySelector('.sc-prior').append(' · '+prev.units+' / '+m.ids.length*4+' jalons');
 const latest=s.points.at(-1);
 const measured=latest?'Dernier relevé chiffré du '+dateFR(latest.date):'Aucun relevé global chiffré';
 const dayInfo=el('p',measured+' · source du '+dateFR(s.stamp)+' (Paris). Chaque trait correspond à un jour chiffré. Le trait doré indique hier. Les dates et les valeurs restent lisibles dans les détails.');
 const notesBox=fold('Historique et références',history(s),dayInfo,...notes);
 root.append(head,notesBox);
 return notesBox;
}
function chapter(card,label,s,plan){
 card.classList.add('sc-row');
 const summary=el('summary');
 const name=el('strong',label),pct=el('b',text(s.value));
 summary.append(name,pct,bar(s),el('span',prior(s),'sc-prior'));
 if(plan){
  const line=el('span',null,'sc-count');
  const rail=el('span',null,'sc-rail');
  for(const lot of plan.lots)rail.append(el('i'));
  rail.setAttribute('aria-hidden','true');
  line.append(rail,plan.lots.length+' lots '+(plan.scope==='draft'?'à qualifier':'identifiés'));summary.append(line);
 }
 card.replaceChildren(summary);
 const done=fold('Ce qui est fait'),next=fold('Ce qu’il reste à faire'),proof=fold('Tests et références',history(s));
 card.append(done,next,proof);
 return {done,next,proof};
}
function search(root,input,count,items,sections,controls){
 let priority=false;
 const saved=new Map();
 const norm=items.map(({card})=>normal(card.textContent));
 const hints=items.map(({card})=>{
  const hint=el('span',null,'sc-hint');hint.hidden=true;
  card.querySelector('summary').append(hint);return hint;
 });
 const filter=()=>{
  const q=normal(input.value);let total=0;
  items.forEach(({card,group},i)=>{
   if(q&&!saved.has(card))saved.set(card,[...card.querySelectorAll('details'),card].filter(d=>d.open));
   card.hidden=(priority&&group!==0)||!norm[i].includes(q);
   if(q){
    for(const d of [card,...card.querySelectorAll('details')])d.open=false;
   }else if(saved.has(card)){
    for(const d of [card,...card.querySelectorAll('details')])d.open=saved.get(card).includes(d);
    saved.delete(card);
   }
   const hint=hints[i];hint.hidden=true;hint.textContent='';
   if(!card.hidden){
    total++;
    if(q&&!normal(card.querySelector('summary').textContent).includes(q)){
     const leaf=[...card.querySelectorAll('p,b,li,summary')].find(n=>normal(n.textContent).includes(q));
     if(leaf){
      const value=leaf.textContent.trim(),at=normal(value).indexOf(q);
      hint.textContent=(at>24?'…':'')+value.slice(Math.max(0,at-24),at+q.length+34)+(value.length>at+q.length+34?'…':'');
      hint.hidden=false;
     }
    }
   }
  });
  sections.forEach((section,i)=>section.hidden=!items.some(r=>r.group===i&&!r.card.hidden));
  if(q&&total===1){
   const {card}=items.find(i=>!i.card.hidden);card.open=true;
   const match=[...card.querySelectorAll('details')].filter(d=>normal(d.textContent).includes(q));
   if(match.length){
    const target=match.find(d=>normal(d.firstElementChild.textContent).includes(q))||match.find(d=>!d.querySelector('details'))||match[0];
    for(let d=target;d&&d!==card;d=d.parentElement.closest('details'))d.open=true;
   }
  }
  count.textContent=total?total+' / '+items.length+(controls?' chapitres':' lots'):'Aucun résultat. Essaie un autre mot.';
  controls?.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===Number(priority))));
 };
 controls?.forEach((b,i)=>b.addEventListener('click',()=>{priority=!!i;filter()}));
 input.addEventListener('input',filter);filter();
}
export function dashboard(host,key,source){
 const m=model(key,source);host.append(headline(m.series(),m.ids.length));
}

export function compact({key,root,snapshot,controls,count,content,sections,cards,plan,lotList,lotSummary,notes}){
 const m=model(key,snapshot);
 const title=root.querySelector('h2').textContent;
 const old=[...root.children].filter(n=>n.tagName!=='H2');
 root.replaceChildren();
 const method=key==='coach'?'Moyenne des 37 estimations historiques à parts égales. Les petits tirets verts indiquent le nombre de lots recensés, pas leur achèvement. Inventaire provisoire.':'Moyenne à parts égales seulement si tous les chapitres sont chiffrés. Un trait discontinu indique une estimation manquante.';
 intro(root,m,title,el('p',method),...old,...notes);
 if(key==='perso')root.querySelector('.sc-total').append(el('small','16 chapitres + 3 chantiers à venir'));
 const input=el('input');input.type='search';input.placeholder='Rechercher un chapitre…';input.setAttribute('aria-label','Rechercher un chapitre');
 root.append(input,controls,count,content);
 const items=cards.map(([group,card,r])=>{
  const part=plan?.rows[r.id];
  const {done,next,proof}=chapter(card,r.id+'. '+r.title,m.series([String(r.id)]),part);
  const fields=[
   [done,'Réalisé','built'],[done,'Responsable','owner'],[done,'En cours','inProgress'],
   [next,'Reste à développer','next'],[next,'Blocages','blocker'],
   [proof,'Validation et tests','validation'],[proof,'Tests','tests'],[proof,'Démo','demoStatus'],
   [proof,'Officielle','officialStatus'],[proof,'Détail des versions','live']
  ];
  for(const [dest,label,k] of fields){
   if(!r[k]&&(!['built','next','blocker','validation','demoStatus','officialStatus'].includes(k)))continue;
   if(k==='tests'&&r.tests===r.validation)continue;
   dest.append(el('b',label),el('p',r[k]||'Non documenté'));
  }
  if(part)proof.append(el('h4','Lots du chapitre'),lotSummary(part.lots),lotList(part.lots));
  return {group,card};
 });
 search(root,input,count,items,sections,[...controls.children]);
}

export function demoView(root,lots,stages,input,count,list){
 const m=model('demo',lots);
 const notes=[...root.children].filter(n=>!['STYLE','H2','LABEL'].includes(n.tagName)&&n!==list&&n!==count);
 for(const d of root.querySelectorAll('details'))d.open=false;
 const label=input.parentElement;
 const style=root.querySelector('style');
 root.replaceChildren(style);
 const legend=el('p','Une section par lot dans les groupes. Dans chaque lot, quatre jalons de preuve. Les fiches du cahier n’ont pas de note individuelle.');
 intro(root,m,'OneStride 2.0',legend,...notes);
 root.append(label,count,list);
 const sections=[],items=[];
 for(const [prefix,title] of [['UX','Profil, objectifs et parcours'],['PRE','Interface et séance'],['SJ','Stats, Journal et illustrations']]){
  const group=sections.length,section=el('section'),subset=lots.filter(l=>l.id.startsWith(prefix));
  const series=m.series(subset.map(l=>l.id.split(' ')[0]));
  const header=fold(title+' · '+text(series.value),history(series));
  header.classList.add('sc-group');header.querySelector('summary').append(bar(series),el('span',prior(series),'sc-prior'));
  section.append(header);list.append(section);sections.push(section);
  for(const l of subset){
   const card=el('details'),s=m.series([l.id.split(' ')[0]]);
   const {done,next,proof}=chapter(card,l.id,s);
   done.append(el('b',l.level+'/4 · '+stages[l.level]),el('p',l.state),el('p','Démo · '+(l.demo||'Livraison non confirmée')+' / Officielle · '+(l.official||'Livraison non confirmée')));
   const [checked,...todo]=l.proof.split('Reste à vérifier :');
   proof.append(el('p',checked),el('b','TV v5 p. '+l.pages));
   next.append(el('p',todo.length?'Reste à vérifier :'+todo.join('Reste à vérifier :'):l.level<4?'Prochain jalon · '+stages[l.level+1]:'Tous les jalons sont documentés.'));
   for(const [title,body] of l.chapters)proof.append(fold(title,el('p',body)));
   section.append(card);items.push({card,group});
  }
 }
 search(root,input,count,items,sections);
}
