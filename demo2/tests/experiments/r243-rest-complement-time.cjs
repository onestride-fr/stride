'use strict';
/*
OneStride Démo r243 — expérience de complément court pendant la pause, non déployée.
Base ccae558dc172bf5b30398ef84d5b3ea0a957e0a83550dca9dbb52e39fa6287d6c9.
Le banc reprend l'extraction de coach-rest-complements.cjs, enrichie d'un appel
à l'allocateur natif et de profils fictifs. Pas de modification de profil.
Exécution : node demo2/tests/experiments/r243-rest-complement-time.cjs
--emit-html émet l'index modifié en stdout, aucune écriture automatique.
--emit-css émet les règles isolées à ajouter à stride-session-ui.css.
Les tests ne sont pas un contrôle de mise en page réel.
*/
const stage=(()=>{const module={exports:{}};
'use strict';
module.exports=function stage(html){
 const once=(from,to)=>{
  if(html.indexOf(from)<0||html.indexOf(from)!==html.lastIndexOf(from))throw Error('Missing/ambiguous native anchor: '+from);
  html=html.replace(from,()=>to);
 };
 once('function strideRestProgramCandidates(a,now=Date.now()){', 'function strideRestProgramCandidates(a,now=Date.now(),outcome={}){');
 once("const p=strideRestProgramContext(a,now);\n if(!p)return [];", "const p=strideRestProgramContext(a,now);\n if(!p){outcome.reason='context';return [];}");
 once(' if(!(budget>0))return [];\n const seen=new Set([...a.plan', ' const seen=new Set([...a.plan');
 once(" const candidates=Object.keys(E).filter(k=>score(k)>0&&!seen.has(strideRestComplementFamily(k))&&\n  !strideUsesEffortClock(k)&&safeAvailable(k)&&(home||exercisePresent(k)||!(equipmentDeps[k]||[]).length))",
 " const aligned=Object.keys(E).filter(k=>score(k)>0&&!strideUsesEffortClock(k));\n const fresh=aligned.filter(k=>!seen.has(strideRestComplementFamily(k)));\n const supplied=fresh.filter(k=>home||exercisePresent(k)||!(equipmentDeps[k]||[]).length);\n const candidates=supplied.filter(safeAvailable)");
 once(" const rows=[];\n for(const k of candidates){\n  const family=strideRestComplementFamily(k);",
 " const rows=[];\n const short=[];\n for(const k of candidates){\n  const family=strideRestComplementFamily(k);");
 once("  const [row]=strideSeriesBudget(p,[k],now,{home,recent,counts:{...counts},factor,protectRecent,budget,maxExercises:1});\n  if(row?.k!==k||!Number.isSafeInteger(row.sets)||row.sets<1)continue;\n  seen.add(family);rows.push(row);\n  if(rows.length===3)break;\n }\n return rows;\n}",
 "  const allocate=(minutes,limit)=>strideSeriesBudget(p,[k],now,{home,recent,counts:{...counts},factor,protectRecent,budget:minutes,maxExercises:1,...(limit?{restComplementCeil:limit}:{})})[0];\n  const eligible=row=>row?.k===k&&Number.isSafeInteger(row.sets)&&row.sets>0&&Number.isFinite(row.minutes)&&row.minutes>0;\n  const row=budget>0?allocate(budget,2):null;\n  if(eligible(row)){seen.add(family);rows.push(row);if(rows.length===3)break;continue;}\n  // Relax time only. The same allocator checks weekly credits, effort and recovery.\n  // Above time budget, only offer a single set with bounded duration; never auto-insert.\n  if(short.length<3&&!short.some(x=>strideRestComplementFamily(x.k)===family)){\n   const reduced=allocate(6,1);\n   if(eligible(reduced)&&reduced.sets===1&&reduced.minutes<=6)short.push(reduced);\n  }\n }\n if(rows.length)return rows;\n if(short.length)return short;\n // Do not attribute an empty result to volume or pain without evidence of either.\n outcome.reason=!aligned.length?'goals':!fresh.length?'already':!supplied.length?'equipment':!candidates.length?(home?'home':'unavailable'):'dose';\n return [];\n}");
 once('if(opts.qaColdCeil?.[k])desired=Math.min(desired,opts.qaColdCeil[k]);','if(opts.qaColdCeil?.[k])desired=Math.min(desired,opts.qaColdCeil[k]);if(Number.isInteger(opts.restComplementCeil)&&opts.restComplementCeil>=1)desired=Math.min(desired,opts.restComplementCeil);');
 once("function strideApplyRestInsert(a,k){\n const row=strideRestProgramCandidates(a).find(row=>row.k===k);\n if(!row)return false;",
 "function strideApplyRestInsert(a,k,expected){\n const row=strideRestProgramCandidates(a).find(row=>row.k===k);\n if(!row||(expected&&['sets','reps','rest','minutes'].some(field=>row[field]!==expected[field])))return false;");
 once(" const rows=strideRestProgramCandidates(a);\n const dialog=strideRecoveryDialog('strideRestInsert'",
 " const outcome={},rows=strideRestProgramCandidates(a,Date.now(),outcome);\n const tiles=trigger?.closest?.('.stride-rest-action-tiles');\n tiles?.querySelector('[data-rest-no-complement]')?.remove();\n if(!rows.length){\n  if(tiles){\n   const note=document.createElement('p');note.className='stride-rest-no-complement';note.dataset.restNoComplement='';note.setAttribute('role','status');\n   note.textContent=({context:'Complément indisponible pour cette pause.',goals:'Aucun autre mouvement ne correspond à cette séance.',already:'Les mouvements adaptés sont déjà prévus ou écartés.',equipment:'Aucun autre mouvement adapté avec le matériel confirmé.',home:'Aucun autre mouvement compatible avec ton inventaire et tes restrictions.',unavailable:'Les autres mouvements adaptés sont indisponibles ou exclus.',dose:'Aucune série supplémentaire adaptée à la dose de cette séance.'})[outcome.reason];\n   tiles.append(note);\n  }\n  return;\n }\n const dialog=strideRecoveryDialog('strideRestInsert'");
 once("  (rows.length?rows.map((row,i)=>'<section><b>'+esc(strideExerciseTitle(row.k))+'</b>'+strideMuscleBadge(row.k)+",
 "  rows.map((row,i)=>'<section><b>'+esc(strideExerciseTitle(row.k))+'</b>'+strideMuscleBadge(row.k)+'<small class=\"stride-rest-added-time\">Ajoute ~'+Math.ceil(row.minutes)+' min</small>'+");
 once("  '<p>Aucun complément recommandé : aucun mouvement adapté ne rentre dans le matériel, le temps et le volume restants de cette séance.</p>')+", "");
 once("+'</button></section>').join(''):\n", "+'</button></section>').join('')+\n");
 once("strideApplyRestInsert(a,rows[Number(b.dataset.restChoice)]?.k)", "strideApplyRestInsert(a,rows[Number(b.dataset.restChoice)]?.k,rows[Number(b.dataset.restChoice)])");
 once("if(preferenceAnchor?.n===2&&fits(preferenceAnchor,1))assign(preferenceAnchor,1);","if(preferenceAnchor?.n===2&&!(opts.restComplementCeil<3)&&fits(preferenceAnchor,1))assign(preferenceAnchor,1);");
 return html;
};

return module.exports;})();
const run=(()=>{const module={exports:{}};
'use strict';
module.exports=function run(html,stage,A){
 const nativeNames=['strideRestComplementFamily','strideRestComplementScores','strideRestKnownProgramKeys','strideRestProgramCandidates','strideApplyRestInsert','strideOpenRestInsert','strideSeriesBudget','strideSeriesMinutes'];
 const code=h=>h.startsWith('function strideRestComplementFamily(')?h:nativeNames.map(n=>{
  const s=h.indexOf('function '+n+'('),e=h.indexOf('\n}',s);if(s<0||e<s)throw Error(n);return h.slice(s,e+2);
 }).join('\n');
 const setup=()=>{
  const E=Object.fromEntries(['hip','glutebridge','kick','cablekick','abduct','leg','legext','pec','press','row','lat','shoulder','push','cool'].map(k=>[k,[k]]));
  const ms={hip:'glutes',glutebridge:'glutes',kick:'glutes',cablekick:'glutes',abduct:'glutes',leg:'quads',legext:'quads',
   pec:'chest',press:'chest',row:'back',lat:'back',shoulder:'shoulders',push:'chest'};
  const muscleFor=k=>ms[k],goalMuscles={glutes:['glutes']}, strideUsesEffortClock=k=>k==='cool',isTimed=strideUsesEffortClock,strideCompound=k=>['leg','press','hip'].includes(k);
  const strideRestWithinExercise=a=>a.logs.at(-1)?.k===a.plan[a.i];
  const p={id:'fake',focus:'glutes'};let deny=new Set(),confirmed=new Set(),recent=new Set(),counts={},protect=false,home=false,factor=1;
  const strideRestProgramContext=a=>a===d.active?p:null,strideAtHome=()=>home,safeAvailable=k=>!deny.has(k),exercisePresent=k=>confirmed.has(k);
  const equipmentDeps=Object.fromEntries(['kick','cablekick','abduct','legext','pec'].map(k=>[k,['machine']]));
  const timedMinutes={cool:3}, externalExposure=()=>({muscles:[],hard:protect}),recentMuscles=()=>new Set(recent),
   weeklyCounts=()=>({...counts}),strideSeriesLogged=z=>z.status==='complete';
  const muscleCredits=k=>ms[k]?{[ms[k]]:1}:{},hardFatigue=()=>false,readinessState=()=>({factor}),eventContext=()=>({factor:1});
  const weekKinds=()=>[],goalCap=()=>8,strideWeeklyTarget=()=>6,doseCost=(n,rest)=>Math.ceil(1.5+n*(45+rest)/60),
   stridePrefersThreeSets=()=>true,strideEligiblePPL=()=>false,strideKnownUnilateral=()=>false,plannedSets=()=>3,
   strideGymSeriesPreference=()=>'try-three',strideJunior=()=>false,strideCoachRestFor=()=>90,strideLiftTechniqueState=()=>'',
   strideSetPriority=()=>1,movementPatterns={},strideForceLabPick=()=>null;
  const d={active:null},esc=x=>x,strideExerciseTitle=k=>k,strideMuscleBadge=k=>'<small>'+k+'</small>';
  const strideCommitRecoveryEdit=(a,edit)=>{edit(a);return true;};
  let calls=[],buttons={},dialogStatus={},note=null;
  const tiles={append(n){note=n;},querySelector(){return note;}};
  const document={createElement:()=>({dataset:{},setAttribute(){},remove(){note=null;}})};
  const trigger={closest:()=>tiles};
  function strideRecoveryDialog(id,title,trigger,a,html){
   const dlg={close(){calls.push('close');},querySelector(){return dialogStatus;},querySelectorAll(sel){
    const tag=sel.includes('preview')?'preview':'choice';
    return buttons[sel]=[...html.matchAll(new RegExp('data-rest-'+tag+'="(\\d+)"','g'))].map(x=>({dataset:{restPreview:x[1],restChoice:x[1]}}));
   }};
   calls.push(html);return {dlg,valid:()=>true,changed:()=>calls.push('changed')};
  }
  const strideExerciseInfo=k=>calls.push('preview:'+k);
  // Extend the r243 bank’s fictitious glutes + mixed route, replace its mocked allocator with native one.
  const now=10000000,Date={now:()=>now},dose={sets:2,minutes:5};
  const active=(mins=60,i=1,plan=['hip','press','cool'])=>d.active={plan,originalPlan:[...plan],
   prescription:Object.fromEntries(plan.filter(k=>k!=='cool').map(k=>[k,dose])),originalPrescription:Object.fromEntries(plan.map(k=>[k,{...dose}])),
   i,s:0,rest:now+60000,start:now-1200000,mins,logs:[{k:plan[0],status:'complete'}]};
 };
 const inline=setup.toString(),body=inline.slice(inline.indexOf('{')+1,inline.lastIndexOf('}'));
 const bind=h=>Function(body+'\n'+code(h)+'\nreturn {active,p,d,calls,buttons,trigger,note:()=>note,now,strideRestProgramCandidates,strideOpenRestInsert,strideApplyRestInsert,set:x=>{({deny,confirmed,recent,counts,protect,home,factor}={deny,confirmed,recent,counts,protect,home,factor,...x})}};')();
 const stock=bind(html),fix=bind(stage(html));
 const rows=(a,h=fix,status={})=>h.strideRestProgramCandidates(a,h.now,status);
 const actual=(x)=>JSON.stringify(x), eq=(a,b)=>A(actual(a)===actual(b),actual(a)+' != '+actual(b));
 stock.set({confirmed:new Set(['abduct','kick']),home:false});
 const before=stock.active(29);
 eq(rows(before,stock),[]);stock.strideOpenRestInsert(stock.trigger);A(stock.calls[0].includes('Aucun complément recommandé'));
 fix.set({confirmed:new Set(['abduct','kick'])});
 let a=fix.active(29), snapshot=actual(a);
 eq(rows(a).map(x=>[x.k,x.sets,x.minutes]),[['abduct',1,4],['kick',1,4]]);
 fix.strideOpenRestInsert(fix.trigger);A(fix.calls.at(-1).includes('Ajoute ~4 min'));eq(actual(a),snapshot);
 fix.buttons['[data-rest-preview]'][0].onclick();eq(fix.calls.at(-1),'preview:abduct');eq(actual(a),snapshot);
 const until=a.rest;fix.buttons['[data-rest-choice]'][0].onclick();
 eq(a.plan,['hip','abduct','press','cool']);eq(a.rest,until);eq(a.prescription.abduct.sets,1);
 a=fix.active(35);eq(rows(a).map(r=>r.sets),[2,2]);
 a=fix.active(33);eq(rows(a).map(r=>r.sets),[1,1]);
 a=fix.active(60);const inTime=rows(a)[0];A(inTime.sets===2);a.mins=29;
 A(fix.strideApplyRestInsert(a,inTime.k,inTime)===false);eq(a.plan,['hip','press','cool']);
 // Chest anchor in mixed work: allowed if the programme focus is balanced; no unconfirmed station.
 fix.p.focus='balanced';a=fix.active(29,2);fix.set({confirmed:new Set()});eq(rows(a).map(x=>x.k),['push']);
 fix.set({confirmed:new Set(['pec'])});eq(rows(a).map(x=>x.k),['pec','push']);
 fix.p.focus='glutes';a=fix.active(29,0);a.s=1;fix.set({confirmed:new Set(['abduct'])});
 const during=rows(a)[0];A(during?.k==='abduct'&&during.sets===1);A(fix.strideApplyRestInsert(a,during.k,during));eq(a.plan,['hip','abduct','press','cool']);eq(a.i,0);eq(a.s,1);
 // Aliases and another saved programme route do not become duplicates.
 fix.p.focus='glutes';a=fix.active(29);fix.p.sessions=[{plan:['kick']}];fix.d.strideSessionOrders={'["program","fake",1]':['abduct']};
 fix.set({confirmed:new Set(['abduct','kick','cablekick'])});let why={};eq(rows(a,fix,why),[]);eq(why.reason,'already');
 fix.strideOpenRestInsert(fix.trigger);A(fix.note().textContent.includes('déjà prévus'));A(!fix.calls.at(-1).includes('Aucun complément recommandé'));
 fix.p.sessions=[];fix.d.strideSessionOrders={};fix.set({confirmed:new Set()});why={};eq(rows(a,fix,why),[]);eq(why.reason,'equipment');
 fix.set({confirmed:new Set(['abduct']),deny:new Set(['abduct'])});why={};eq(rows(a,fix,why),[]);eq(why.reason,'unavailable');
 fix.set({deny:new Set(),counts:{glutes:7}});why={};eq(rows(a,fix,why),[]);eq(why.reason,'dose');
 fix.set({counts:{glutes:6}});eq(rows(a).map(x=>x.sets),[1]);
 fix.set({counts:{},recent:new Set(['glutes']),protect:true});eq(rows(a),[]);
 fix.set({protect:false,recent:new Set(),factor:0});eq(rows(a),[]);
 fix.set({factor:1,home:true,deny:new Set(['abduct','kick','cablekick'])});why={};eq(rows(a,fix,why),[]);eq(why.reason,'home');
 eq(rows({},fix,why),[]);eq(why.reason,'context');
};

return module.exports;})();
const assert=require('node:assert/strict'),fs=require('node:fs'),crypto=require('node:crypto'),path=require('node:path');
const [opt,supplied]=process.argv.slice(2);
if(opt==='--emit-css'){process.stdout.write(`
body.training .stride-rest-action-tiles>.stride-rest-no-complement{
 grid-column:1/-1;margin:0;font-size:.75rem;line-height:1.15;text-align:center;text-wrap:pretty;
}
#strideRestInsert .stride-rest-added-time{display:block;font-size:.8rem;margin:.15rem 0;}
`);}
else {
 const bytes=fs.readFileSync(supplied||path.join(__dirname,'..','..','index.html'));
 const hash=crypto.createHash('sha1').update('blob '+bytes.length+'\0').update(bytes).digest('hex');
 assert.equal(hash,'3550dca9dbb52e39fa6287d6c905d481f4aa0dc5','Use exact r243 index.html');
 const html=bytes.toString('utf8');
 if(opt==='--emit-html')process.stdout.write(stage(html));
 else {let n=0;run(html,stage,(ok,why)=>assert.ok((++n,ok),'Assertion '+n+(why?': '+why:'')));console.log(n+' native assertions passed');}
}
