# Vérification exacte r237
`hipExt` corrigé avant le second essai ; le premier balayage 1 728 slots avec une mauvaise famille n'est pas une preuve de couverture et n'est pas agrégé aux résultats ci-dessous.

**VM exact, 6 profils / 42 séances** : Force principale, trois jours Lun-Mer-Ven, Regular/Advanced, 30/45/60, choix réel « familiar », salle équipée/confirmée et historique synthétique. 14 projections exigibles (3 avec retrait), 18 créneaux gardés faute de tous les repères du contrat (ne signifie pas échec sportif), 10 impossibilités budget. Zéro mutation pendant prévision ni violation de la suite contrôle. Trois témoins à 60 min : advanced slots 1 et 6, regular slot 0. Réserve seulement via dernier slot « without:curl », sans changer les deux précédents.

**Chromium** : après 16 séances passées fictives, 3 parcours Parcours → Accueil Démarrer → exercices → journal, écran 390×844, réseau extérieur bloqué, service worker r237 et SHA HTML `87300d44d52853863ae602f89bb4760333965ff3535f05f5bf07029ab40a003d`. Injection de lecture après navigation, intégrité exacte avant/après. 30 min : réserve refusée, programme normal 7 logs et termine 16→17. 45 min : réserve sans changement, 13 logs 16→17. 60 min : plan projeté `as-prescribed,without:curl,as-prescribed`, programme actuel inchangé, 16 logs 16→17. En déploiement réel aucune décision n'est branchée. La QA indépendante a montré qu'en rejouant réellement le prochain A 60 min du profil témoin, r237 choisit déjà Pallof au lieu du curl prévu ; donc ce changement ne prouve aucun gain incrémental. Aucun test téléphone physique.

**Décision : HOLD, pas de livraison.** Prochaine étape : générer les variantes (y compris les repères absents) sous un contexte de prescription futur passé en paramètre, sans remplacer/fabriquer d'historique ni toucher au profil courant. Tester un futur positif qui diffère de la sélection effective et améliore l'entraînement réel, pas seulement un plan statique. Archives : le patch VM et le patch Chromium ci-dessous s'appliquent au banc indépendant Force r237 quand disponible. `probe.js` concatène `reserve-horizon.cjs` sans `module.exports` puis `probe-r237.js`.

## Delta VM

```diff
--- /tmp/force-horizon-r237/matrix.cjs	2026-12-15 14:54:21.015097369 +0100
+++ /tmp/stride-salle-probe/smoke.cjs	2026-12-15 14:53:07.198049687 +0100
@@ -1,6 +1,6 @@
 'use strict';
 const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict'),crypto=require('node:crypto');
-const [htmlPath,assetRoot,product='candidate']=process.argv.slice(2);
+const [htmlPath,assetRoot,product='baseline']=process.argv.slice(2);
 const expected='87300d44d52853863ae602f89bb4760333965ff3535f05f5bf07029ab40a003d';
 const html=fs.readFileSync(htmlPath,'utf8'), core=[...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script\s*>/gi)].find(x=>x[2].length>100000)[2];
 const startup='strideInstallExerciseGallery();if';
@@ -30,7 +30,7 @@
  const range=x=>String(x??'').match(/^\s*(\d+)(?:\s*[-–]\s*(\d+))?(?:\s+par c[oô]t[eé])?\s*$/);
  const upper=['chest','back','shoulders'];
  const snap=()=>JSON.stringify([d.program,d.history,d.active]);
- const occurrences=(days)=>Array.from({length:8},(_,w)=>days.map(d=>w*7+(d+6)%7).sort((a,b)=>a-b)).flat();
+ const occurrences=(days)=>Array.from({length:8},(_,w)=>days.map(d=>w*7+(d+6)%7)).flat();
  const present=['bike','press','row','leg','hip','lat','shoulder','ham','calf','pec','legext','curl','tri','pal','rear','abduct','incline','kick','dead','eq_bench','eq_mat','kbgoblet','eq_kettlebell','dbpress','dbrow'];
  const restrictions={none:[],noPress:['press','incline','dbpress','pec','cablepress','shoulder','dbshoulder'],noRow:['row','dbrow','lowrow','lat','pulley','pullup','assistpull']};
  const identity=s=>JSON.stringify([s.kind,s.plan,s.details,s.supplemental,s.priorityAdvisory]);
@@ -66,7 +66,7 @@
   }
   const record={programId:p.id,sessionNumber:old+1,start:t,end:t+Math.max(30,spec.plan.reduce((n,k)=>n+spec.details[k].minutes,0))*60000,
    gym:venue,originalGym:venue,sessionKind:kin,originalPrescription:structuredClone(spec.details),originalPlan:spec.plan.slice(),feedback:rested,closureKind:'finished',logs};
-  if(mode==='part'&&old===15&&!d.history.some(h=>h.partial&&h.sessionNumber===old+1)){record.partial=true;record.closureKind='interrupted';record.logs=record.logs.slice(0,3);}
+  if(mode==='part'&&old===15){record.partial=true;record.closureKind='interrupted';record.logs=record.logs.slice(0,3);}
   d.history.push(record);p.sessions.push(record);
   if(!record.partial)p.completed++;
   return !record.partial;
@@ -82,21 +82,21 @@
   return p;
  }
  const anyFailure=[];
- for(const days of [[1,3,5],[1,2,5],[0,2,5]])
+ for(const days of [[1,3,5]])
  for(const mins of [30,45,60])
  for(const level of ['advanced','regular'])
- for(const secondary of [[],['upper'],['glutes']])
- for(const drift of ['none','later','compressed','missing','pain','part','fatigue']){
+ for(const secondary of [[]])
+ for(const drift of ['none']){
   const f={id:results.length,days,mins,level,secondary,drift,excluded:drift==='missing'?restrictions.noRow:[]};
   const p=init(f),start=occurrences(days),rows=[],safety=[];
-  for(let n=0;n<start.length;n++){
+  for(let n=0;n<7;n++){
    const i=p.completed, perturb=n===16;
    now=t0+(start[n]+(perturb?(drift==='later'?1:drift==='compressed'?-1:0):0))*day;
-   if(perturb&&drift==='compressed'&&d.history.at(-1)?.end>=now)now=d.history.at(-1).end+2*3600000;
    if(perturb&&drift==='pain')d.painExcluded=[...restrictions.noPress];
    if(perturb&&drift==='fatigue'&&d.history.length){d.history.at(-1).feedback={difficulty:'normal',fatigue:'high'};}
    const prior=snap(), preview=strideRouteProgramAt(p,i,mins), again=strideRouteProgramAt(p,i,mins), launch=coachPrescription(mins,p,now);
-   const rollAhead=[15,16].includes(n)&&preview.valid?Array.from({length:3},(_,j)=>{
+   globalThis.__onestrideIsolatedReserveProbe=true; const check=probeR237Horizon(p,mins,now,launch);
+   const rollAhead=n>=12&&n<=18&&preview.valid?Array.from({length:3},(_,j)=>{
     const x=strideRouteProgramAt(p,i+j+1,mins);return summarize(x,mins,now,secondary[0]==='glutes'?'lower':secondary[0]??null);
    }):[];
    const summary=summarize(preview,mins,now,secondary[0]==='glutes'?'lower':secondary[0]??null);
@@ -109,7 +109,7 @@
    if(!summary.allowed||!summary.unique)violations.push([f.id,n,'movementEligibility']);
    if(summary.minutes>mins+.001)violations.push([f.id,n,'budget']);
    if(perturb&&drift==='pain'&&summary.keys.some(k=>restrictions.noPress.includes(k)))violations.push([f.id,n,'restrictionIgnored']);
-   rows.push({at:new Date(now).toISOString(),n,i,week,parity,perturb,summary,rollAhead,
+   rows.push({at:new Date(now).toISOString(),n,i,week,parity,perturb,summary,rollAhead,check,
     held:!append(p,launch,now,drift)});
    if(perturb&&drift==='pain')d.painExcluded=[];
   }
@@ -119,6 +119,6 @@
 }
 const digest=crypto.createHash('sha256').update(html).digest('hex');
 if(product==='baseline')assert.equal(digest,expected);
-const report=vm.runInNewContext(stubs+mods+'\n'+core.split(startup)[0]+';('+run.toString()+')();',{structuredClone,console});
+const report=vm.runInNewContext(stubs+mods+'\n'+core.split(startup)[0]+'\n'+fs.readFileSync('/tmp/stride-salle-probe/probe.js','utf8')+';('+run.toString()+')();',{structuredClone,console});
 console.log(JSON.stringify({version:digest,product,count:report.results.length,...report}));
 

```
## Delta Chromium

```diff
--- /tmp/force-horizon-r237/native.cjs	2026-12-15 14:54:21.015205312 +0100
+++ /tmp/stride-salle-probe/native.cjs	2026-12-15 14:54:46.043349313 +0100
@@ -8,10 +8,10 @@
 (async()=>{
  await new Promise(r=>srv.listen(0,'127.0.0.1',r));
  const testProfile=fs.mkdtempSync('/tmp/onestride-connected-isolated-');
- const child=spawn((process.env.STRIDE_CHROMIUM || 'chromium'),['--no-sandbox','--disable-dev-shm-usage','--remote-debugging-port=19427','--user-data-dir='+testProfile,'about:blank'],{stdio:'ignore'});
+ const child=spawn((process.env.STRIDE_CHROMIUM || 'chromium'),['--headless=new','--no-sandbox','--disable-dev-shm-usage','--remote-debugging-port=19428','--user-data-dir='+testProfile,'about:blank'],{stdio:'ignore'});
  try{
  let tab;
- for(let i=0;i<60;i++){try{tab=(await(await fetch('http://127.0.0.1:19427/json/list')).json()).find(x=>x.type==='page');if(tab)break;}catch{}await sleep(100)}assert(tab);
+ for(let i=0;i<60;i++){try{tab=(await(await fetch('http://127.0.0.1:19428/json/list')).json()).find(x=>x.type==='page');if(tab)break;}catch{}await sleep(100)}assert(tab);
  const ws=new WebSocket(tab.webSocketDebuggerUrl);require('node:events').setMaxListeners(0,ws);await new Promise(r=>ws.onopen=r);
  let idx=0;const ask=(method,params={})=>new Promise((resolve,reject)=>{const id=++idx;const f=e=>{const m=JSON.parse(e.data);if(m.id!==id)return;ws.removeEventListener('message',f);m.error?reject(m.error):resolve(m.result)};ws.addEventListener('message',f);ws.send(JSON.stringify({id,method,params}));});
  const ev=async expression=>{let e=await ask('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(e.exceptionDetails)throw new Error(JSON.stringify(e.exceptionDetails));return e.result.value};
@@ -34,6 +34,7 @@
  let verified;
  for(let i=0;i<120;i++){verified=await ev("navigator.serviceWorker?.controller && caches.keys()");if(verified?.length)break;await sleep(100);}
  assert(verified.some(v=>v.includes('1.0.184-r237')),'Pinned SW not controlling loopback Demo');
+ await ev(fs.readFileSync("/tmp/stride-salle-probe/probe.js","utf8")+";globalThis.__onestrideIsolatedReserveProbe=true");
  const digest=await ev("(async()=>{const r=await caches.match('./index.html');const b=await crypto.subtle.digest('SHA-256',await r.arrayBuffer());return [...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('')})()");
  assert.equal(digest,require('node:crypto').createHash('sha256').update(fs.readFileSync(path.join(root,'index.html'))).digest('hex'));
  const rows=await ev('('+ (async function(fixtures){
@@ -50,7 +51,7 @@
  const insist=(x,m)=>{if(!x)throw Error(m)};
  const wait=ms=>new Promise(r=>setTimeout(r,ms));
  const click=sel=>{const b=document.querySelector(sel);insist(b,'Missing '+sel+' for '+page+' '+d.active?.i);b.click();return b;};
- const rounds=(days)=>Array.from({length:8},(_,w)=>days.map(d=>w*7+(d+6)%7).sort((a,b)=>a-b)).flat();
+ const rounds=(days)=>Array.from({length:8},(_,w)=>days.map(d=>w*7+(d+6)%7)).flat();
  const snapshot=()=>JSON.stringify([d.program,d.history,d.active]);
  const sideproof={};
  for(const f of fixtures){
@@ -65,7 +66,6 @@
   const dates=rounds(f.days);
   function stagePosition(n){
    now=t0+(dates[n]+(n===16?(f.drift==='later'?1:f.drift==='compressed'?-1:0):0))*day;
-   if(n===16&&f.drift==='compressed'&&d.history.at(-1)?.end>=now)now=d.history.at(-1).end+2*3600000;
    d.painExcluded=n===16&&f.drift==='pain'?upper:[];
    if(n===16&&f.drift==='fatigue'&&d.history.length)d.history.at(-1).feedback={difficulty:'normal',fatigue:'high'};
   }
@@ -79,7 +79,7 @@
     const h=String(dose.reps??'').match(/^\s*(\d+)/);
     for(let j=1;j<=dose.sets;j++)logs.push({k,gym:venue,date:now+20*60000,setNumber:j,status:'complete',feel:'normal',kg:k==='press'?30:k==='row'?25:20,reps:h?+h[1]:8});
    }
-   const part=f.drift==='part'&&p.completed===15&&!d.history.some(h=>h.partial&&h.sessionNumber===p.completed+1);
+   const part=f.drift==='part'&&p.completed===15;
    const end=now+Math.max(30,spec.plan.reduce((n,k)=>n+spec.details[k].minutes,0))*60000;
    const record={programId:p.id,sessionNumber:p.completed+1,start:now,end,gym:venue,originalGym:venue,
     sessionKind:spec.kind,originalPrescription:structuredClone(spec.details),originalPlan:spec.plan.slice(),feedback:{difficulty:'normal',fatigue:'normal'},
@@ -98,6 +98,7 @@
   }
   const old=snapshot(),i=p.completed,expected=strideRouteProgramAt(p,i,f.mins);
   if(f.i!==undefined)insist(i===f.i,'Fixture differs from matrix; program count '+i+' vs '+f.i);
+  const projected=probeR237Horizon(p,f.mins,now,expected); insist(old===snapshot(),'Probe mutated programme');
   const recent=d.history.length;
   show('journey');const menu=document.querySelector('#duration');if(menu)menu.value=String(f.mins);
   click('button[onclick="strideUpcomingSession()"]');
@@ -133,7 +134,7 @@
   const h=d.history.at(-1);
   insist(d.history.length===recent+1&&!d.active,'Journal not advanced once');
   insist(p.completed===i+(expected.supplemental?0:1),'Workout advanced the programme incorrectly');
-  results.push({f,i,expected,shown:shown.slice(0,380),nativeRows,finished:{kind:h?.sessionKind,closure:h?.closureKind,sets:h?.logs.length,slot:p.completed}});
+  results.push({f,i,expected,projected,shown:shown.slice(0,380),nativeRows,finished:{kind:h?.sessionKind,closure:h?.closureKind,sets:h?.logs.length,slot:p.completed}});
  }
  return {sideproof,results};
 }).toString()+')('+JSON.stringify(fixture)+')');

```
