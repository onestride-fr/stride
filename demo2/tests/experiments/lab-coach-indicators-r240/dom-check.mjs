import fs from 'node:fs';
const read=(file)=>fs.readFileSync(new URL(file,import.meta.url),'utf8');
const source=read('workshop.candidate.mjs'),raw=JSON.parse(read('progress.r240.json'));

function element(tag){return {tag,children:[],attrs:{},listeners:{},className:"",style:{},textContent:"",hidden:false,append(...x){this.children.push(...x)},replaceChildren(...x){this.children=x},setAttribute(k,v){this.attrs[k]=v},addEventListener(k,v){this.listeners[k]=v}}}
const document={createElement:element};
const moduleSrc=source.replace("export async function mount","async function mount").replace("import.meta.url","'https://mock.invalid/project-coach/workshop.js'")+"\nreturn mount;";
const all=(n,fn)=>[...(fn(n)?[n]:[]),...n.children.flatMap(z=>all(z,fn))];
const before=JSON.stringify(raw);
let checks=0;function expect(x,m){if(!x)throw Error(m);checks++};
for(const [name,indicators] of [
 ["real",null],
 ["text",{coachDevelopments:{text:"Essai documenté en Démo",evidence:"preuve QA fictive"}}],
 ["zero",{coachDevelopments:{count:0,evidence:"critère synthétique"},prioritySports:{count:2,total:5,text:"Cas définis",evidence:"preuve fictive"}}],
 ["reject",{coachDevelopments:{count:101,total:10,evidence:"x"},prioritySports:{count:3}}],
 ["statuses",{coachDevelopments:{milestones:['planned','developing','prototype','validated','demo','official'].map(status=>({label:'Jalon fictif',status,evidence:'QA <script>'}))},prioritySports:{milestones:[{label:'Rang non reconnu',status:'complete',evidence:'QA'},{label:'Sans preuve',status:'validated'},{label:'Rang prototype pollution',status:'__proto__',evidence:'QA'}]}}],
 ["neutral",{coachDevelopments:{evidence:" "},prioritySports:{text:" "}}]
]){
 const data=JSON.parse(before);if(indicators!==null)data.indicators=indicators;
 let path,mode;const fetch=async (u,o)=>{path=u.pathname;mode=o.cache;return {ok:true,json:async()=>data}};
 const mount=new Function("document","fetch","URL",moduleSrc)(document,fetch,URL),panel=element("section");await mount(panel);
 const cards=all(panel,x=>x.tag==="section"&&x.className==="project-coach-overall");
 expect(cards.length===3,name+": three indicators");
 expect(cards[0].children[1].textContent===Math.round(data.rows.reduce((s,r)=>s+r.percent,0)/data.rows.length)+" %",name+": identical historic average");
 expect(cards[0].children[3].textContent.includes(data.rows.length+" estimations")&&cards[0].children[3].textContent.includes("ne mesure pas"),name+": scope labelled");
 expect(cards.slice(1).every(c=>!c.children.some(x=>x.tag==="progress")),name+": no new percentage/synthetic bars");
 const status=cards.slice(1).map(c=>c.children.slice(1).filter(x=>x.tag==="p").map(x=>x.textContent).join("|"));
 const targets={real:["Non mesuré","Non mesuré"],text:["Essai documenté en Démo|Preuve : preuve QA fictive","Non mesuré"],zero:["0|Preuve : critère synthétique","2 / 5|Cas définis|Preuve : preuve fictive"],reject:["Non mesuré","Non mesuré"],neutral:["Non mesuré","Non mesuré"],statuses:["Non mesuré","Non mesuré"]};
 expect(status.join(";")===targets[name].join(";"),name+": correct states");
 expect(path==="/project-coach/progress.json"&&mode==="no-cache",name+": same source");
 if(name==="statuses"){
  const list=cards[1].children.find(x=>x.tag==="ul");
  expect(list!==undefined,"milestone list");
  const statuses=list.children.map(x=>x.children[1].textContent.slice(3));
  expect(JSON.stringify(statuses)===JSON.stringify(['À développer','En développement','Prototype fonctionnel','Testé et validé','Publié sur la Démo','Disponible sur l’Officielle']),"exact allowed distinctions");
  expect(!cards[2].children.some(x=>x.tag==="ul"),"unknown, inherited and unsupported milestones omitted");
  expect(list.children.every(x=>x.children[2].textContent===" · Preuve : QA <script>"),"evidence is plain text");
  expect(list.style.overflowWrap==='anywhere',"long evidence wraps");
 }
 const details=all(panel,x=>x.tag==="details"),buttons=all(panel,x=>x.tag==="button");
 expect(details.length===data.rows.length,name+": rows unchanged");
 for(const d of details){const p=d.children[0],x=data.rows[Number(p.children[0].textContent.split(".")[0])-1];expect(p.children[1].textContent===x.percent+" %",name+": % unchanged for "+x.id)}
 buttons.find(x=>x.textContent==="Priorité Salle").listeners.click();
 expect(details.filter(x=>!x.hidden).length===11,name+": filter works");
 buttons.find(x=>x.textContent==="Tous les chapitres").listeners.click();
 expect(details.every(x=>!x.hidden),name+": reset filter");
}
expect(JSON.stringify(raw)===before,"immutable original snapshot");
console.log(JSON.stringify({checks,variants:6,rows:raw.rows.length,avg:Math.round(raw.rows.reduce((s,r)=>s+r.percent,0)/raw.rows.length)}));
