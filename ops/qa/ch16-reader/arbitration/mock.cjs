'use strict';
// Only these fixed literals are rendered. No file, user input or live storage.
const {inspect}=require('./review.cjs');
const first={owner:'fictif',line:'fixture',session:'S01',attempt:'T1',kind:'program',
 state:'closed',logs:[{rank:1,kg:8}],receipt:'r1'};
const second={...first,session:'S02',state:'interrupted',logs:[{rank:1,kg:12}],receipt:null};
const sources=['legacy','compatible'].map((source,i)=>{
 const original=JSON.stringify({format:i?'receipt-v2':'historical-v1',events:i?[first,second]:[first],
  program:{id:'p',completed:1},neighbor:{id:'N',journal:['private-neighbor']}});
 return {source,reference:'QA-0'+(i+1),original,copy:Buffer.from(original).toString()};
});
const report=inspect(sources);
function card({original,source,reference},i){
 const {events,format}=JSON.parse(original);
 const m=report.manifests.find(m=>m.source===source);
 return `<article><small>${reference} · ${format}</small>
 <h2>Source ${i?'compatible':'historique'}</h2>
 <p>${events.length} entrée${i?'s':''} observée${i?'s':''}</p>
 ${events.map(e=>`<section><b>${e.session} · ${e.attempt}</b><strong>${e.state==='closed'?'Clôturée':'Interrompue'}</strong>
 <p>Série ${e.logs[0].rank} · ${e.logs[0].kg} kg · ${e.receipt?'Reçu déclaré '+e.receipt:'Aucun reçu fourni'}</p></section>`).join('')}
 <details><summary>Vérification de la pièce</summary>
 <p>Original et copie identiques en mémoire. Contrôle de structure uniquement. Le reçu n’est pas authentifié.</p>
 SHA-256 · UTF-16LE<code>${m.original.digest}</code></details></article>`;
}
console.log(`<!doctype html><html lang="fr"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; form-action 'none'; base-uri 'none'">
<title>Journal · Consultation séparée</title>
<style>
*{box-sizing:border-box}body{background:#f2f5f7;color:#172d43;font:16px/1.55 system-ui;margin:0}
main{max-width:980px;margin:auto;padding:5vh 4vw}small,header{font-weight:700;color:#126860;letter-spacing:.05em}
h1{font-size:clamp(27px,4vw,42px);letter-spacing:-.045em;line-height:1.15;margin:.45em 0}
aside{padding:14px 18px;background:#fff0d4;color:#70430b;border-left:4px solid #bc7416;border-radius:4px}
div{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,330px),1fr));gap:18px;margin:22px 0}
article{padding:clamp(14px,2vw,24px);background:white;border:1px solid #d6dfe5;border-radius:16px;display:flex;flex-direction:column}
h2{font-size:21px;margin:6px 0 0}p{margin:4px 0 16px;color:#486076}section,details{border-top:1px solid #dee6eb;padding-top:14px;font-size:14px}
strong{float:right;color:#126860}summary{cursor:pointer;color:#126860;font-weight:600}details{margin-top:auto}
code{overflow-wrap:anywhere;display:block}footer{font-size:15px}
</style><main><header>ONESTRIDE &nbsp; / &nbsp; JOURNAL · QA</header>
<h1>Consultation séparée</h1><p>Profil fictif · Deux captures indépendantes en lecture seule</p>
<aside><b>HOLD</b> · ${report.status}</aside>
<div>${sources.map(card).join('')}</div>
<footer><b>${report.common} entrée commune · ${report.single} entrée observée dans une seule source</b>
<p>S02 apparaît uniquement dans la capture compatible. Ces pièces ne permettent pas de déterminer ce qui a pu disparaître avant la capture. Un ancien onglet peut encore modifier sa propre source.</p></footer></main></html>`);
