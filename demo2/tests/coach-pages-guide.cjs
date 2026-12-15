'use strict';
// A deployment-package gate, not a browser test. The actual generated worker
// runs against an in-memory CacheStorage and the exact staged Demo bytes over
// local HTTP. No source helper, third-party URL, package, or profile is used.
const a=require('node:assert/strict'),fs=require('node:fs/promises'),http=require('node:http'),path=require('node:path'),vm=require('node:vm');

function guideFromCachedPage(html,helper){
 const scripts=[...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script\s*>/gi)];
 const inline=scripts.find(x=>x[2].includes('function strideSeriesBudget('));
 a(inline,'Cached HTML is missing the Coach planner');
 const code=inline[2];
 const read=name=>{
  const m=code.match(new RegExp('function '+name+'\\([\\s\\S]*?\\n\\}'));
  a(m,'Cached HTML is missing '+name);
  return m[0];
 };
 const advice=code.match(/function advice\(k\)\{[\s\S]*?\}\s*(?=const settingLabels)/);
 a(advice,'Cached HTML is missing Guide advice');
 a(/class="techcoach"[\s\S]{0,180}advice\(k\)/.test(code),'Guide card is not wired to Coach advice');
 const gym='Salle fictive',d={level:'regular',strideGymConfirmed:true,history:[]};
 const p={id:'cycle-fictif',frequency:2,focus:'back',secondary:[],sportFrequency:2};
 const E={row:['Tirage horizontal','Dos','8–12'],lat:['Tirage vertical','Dos','8–12'],dbrow:['Tirage unilatéral','Dos','8–12 par côté'],curl:['Curl','Bras','10–15']};
 const patterns={row:'pullH',lat:'pullV',dbrow:'pullH',curl:'curl'};
 const ctx={d,E,movementPatterns:patterns,structuredClone,coachScreenAllows:()=>true,strideRecentHealthSignal:()=>health,
  strideStrengthPhaseAnchors:new Set(),strideAge:()=>42,strideAtHome:()=>false,strideJunior:()=>false,gymName:()=>gym,
  exercisePresent:k=>k!==unconfirmed,strideRecentAttemptDays:()=>[],weeklyCounts:()=>({}),recentMuscles:()=>new Set(),
  weekKinds:()=>[],strideEligiblePPL:()=>false,stridePrefersThreeSets:()=>false,goalCap:()=>14,strideWeeklyTarget:()=>15,
  safeAvailable:k=>k!==unavailable,isTimed:()=>false,muscleFor:k=>E[k][1],muscleCredits:k=>({[E[k][1]]:1}),
  strideCompound:k=>k!=='curl',strideKnownUnilateral:k=>k==='dbrow',strideGymSeriesPreference:()=>'',strideCoachRestFor:()=>90,
  strideSetPriority:()=>1,doseCost:(n,r)=>Math.ceil(1.5+n*.75+n*r/60),readinessState:()=>({factor:1,level:'normal'}),
  performanceTrend:()=>({state:'new'}),cyclePhase:()=>({phase:'base'}),hardFatigue:()=>false,performanceHistory:()=>[],
  strideGrowthGoal:()=>true,eventContext:()=>({factor:1}),recentPainPatterns:()=>new Set(),externalExposure:()=>({hard:false}),
  strideVolumeEvidence:()=>0,strideForceLabPick:()=>null,last:()=>[],exerciseDose:k=>d.active.prescription[k],
  repTarget:k=>d.active.prescription[k].reps};
 let health=false,unconfirmed='',unavailable='';
 ctx.window=ctx;
 vm.createContext(ctx);
 vm.runInContext(helper,ctx,{filename:'cached/stride-coach-resistance-experience.js',timeout:1000});
 const api=ctx.OneStrideCoachResistanceExperience;
 a.equal(typeof api?.needsTechnique,'function','Cached helper does not register its browser API');
 a.equal(api.needsTechnique({declaration:'new',station:gym,attempts:[]}),true,'Cached helper lost the explicit novice rule');
 a.equal(api.needsTechnique({declaration:'returning',station:gym,attempts:[]}),true,'Cached helper lost the explicit return rule');
 a.equal(api.needsTechnique({station:gym,attempts:[]}),false,'Cached helper inferred experience');
 const names=['plannedSets','externalSportFrequency','strideSeriesMinutes','strideNormalTechniqueCue','strideNormalTechniqueHistory',
  'strideResistanceGuidanceSafe','strideTechniqueWasSubstituted','strideLiftTechniqueState','strideSeriesBudget',
  'strideCurrentGuideDifficultyHold'];
 const f=vm.runInContext(names.map(read).join('\n')+'\n'+advice[0]+'\n;({strideSeriesBudget,strideNormalTechniqueCue,advice,strideCurrentGuideDifficultyHold})',ctx,{timeout:1000});
 const target=Date.UTC(2026,11,15,12);
 const select=declaration=>{
  d.active=null;d.program=p;
  if(declaration===undefined)delete d.strideResistanceExperience;else d.strideResistanceExperience=declaration;
  const before=JSON.stringify(d),rows=JSON.parse(JSON.stringify(f.strideSeriesBudget(p,Object.keys(E),target,{budget:60})));
  a.equal(JSON.stringify(d),before,'Guide allocation mutated its fictional profile');
  return rows;
 };
 const dose=rows=>rows.map(x=>[x.k,x.sets,x.reps,x.rest,x.minutes]);
 const marks=rows=>rows.filter(x=>x.techniqueGuidance).map(x=>x.k);
 const unspecified=select(undefined);
 a.equal(unspecified.length,4,'The non-eligible control exercises were not allocated');
 a.deepEqual(marks(unspecified),[],'Régulier plus sports is not an experience declaration');
 // The exact staged planner decides whether to attach the guidance marker.
 const newRows=select('new'),returning=select('returning');
 for(const rows of [newRows,returning]){
  a.deepEqual(dose(rows),dose(unspecified),'Introductory cue changed a numerical dose');
  a.deepEqual(marks(rows),['row','lat'],'Guide leaked beyond the eligible bilateral compound movements');
 }
 unconfirmed='row';
 a.deepEqual(marks(select('new')),['lat'],'Unconfirmed station received the reminder');
 unconfirmed='';unavailable='lat';
 a(!marks(select('returning')).includes('lat'),'Unavailable exercise received the reminder');
 unavailable='';health=true;
 a.deepEqual(marks(select('new')),[],'Health signal did not suppress the reminder');
 health=false;
 d.active={i:0,programId:p.id,gym,plan:['row','lat','dbrow','curl'],prescription:Object.fromEntries(newRows.map(x=>[
  x.k,{...x,intensity:x.techniqueGuidance?f.strideNormalTechniqueCue(x.k):'Sans consigne d’introduction.'}
 ])),logs:[]};
 const before=JSON.stringify(d.active);
 a.match(f.advice('row'),/Technique d’abord.*poitrine/);
 a.match(f.advice('lat'),/Technique d’abord.*côtes/);
 for(const k of ['dbrow','curl'])a.doesNotMatch(f.advice(k),/Technique d’abord/);
 health=true;
 a.doesNotMatch(f.advice('row'),/Technique d’abord.*poitrine/,'Stored Guide cue survived a delayed health signal');
 a.equal(JSON.stringify(d.active),before,'Reading Guide mutated an active session');
 health=false;
 // A separate text-only guard for an actually difficult completed set.
 const aRow=d.active.prescription.row;
 delete aRow.techniqueGuidance;
 d.active.logs=[{k:'row',gym,feel:'hard',status:'complete',setNumber:1}];
 const protectedBefore=JSON.stringify(d.active);
 a(f.strideCurrentGuideDifficultyHold(p,'row',aRow,{state:'reps'}));
 a(!f.strideCurrentGuideDifficultyHold(p,'lat',{...d.active.prescription.lat,techniqueGuidance:false},{state:'reps'}));
 d.active.i=1;
 a(!f.strideCurrentGuideDifficultyHold(p,'row',aRow,{state:'reps'}),'A completed set on another movement changed the Guide');
 d.active.i=0;d.active.gym='Autre salle';
 a(!f.strideCurrentGuideDifficultyHold(p,'row',aRow,{state:'reps'}),'A training load from another location changed the Guide');
 d.active.gym=gym;
 a.equal(JSON.stringify(d.active),protectedBefore);
}

async function main(){
 const root=path.resolve(process.argv[2]||'site/demo2');
 const [version,revision]=await Promise.all(['VERSION','BUILD_REVISION'].map(name=>fs.readFile(path.join(root,name),'utf8')));
 a.match(version.trim(),/^\d+\.\d+\.\d+$/);a.match(revision.trim(),/^r\d+$/);
 const expected='stride-demo-current-v'+version.trim()+'-'+revision.trim()+'-catalogue-5';
 const served=[];
 const server=http.createServer(async(req,res)=>{
  try{
   const url=new URL(req.url,'http://127.0.0.1');
   const file=decodeURIComponent(url.pathname.slice('/demo2/'.length))||'index.html';
   if(req.method!=='GET'||!url.pathname.startsWith('/demo2/')||file.split('/').some(s=>s==='..')||file.includes('\\')||path.isAbsolute(file)){
    res.writeHead(404).end();return;
   }
   const bytes=await fs.readFile(path.join(root,file));
   served.push(url.pathname+url.search);
   res.writeHead(200,{'Cache-Control':'no-store','Content-Type':file.endsWith('.html')?'text/html':file.endsWith('.js')?'application/javascript':'application/octet-stream'}).end(bytes);
  }catch{res.writeHead(404).end();}
 });
 await new Promise((ok,bad)=>{server.once('error',bad);server.listen(0,'127.0.0.1',ok);});
 try{
  const url=new URL('http://127.0.0.1:'+server.address().port+'/demo2/');
  const absolute=input=>new URL(typeof input==='string'?input:input.url,url).href;
  let online=true,claimed=false,skipped=false;
  async function network(input){
   const u=absolute(input);
   a.equal(new URL(u).origin,url.origin,'External requests are not allowed by the gate');
   if(!online)throw Error('Local HTTP intentionally offline');
   return fetch(u);
  }
  async function get(input){
   const response=await network(input);
   a(response.ok,'Missing Pages resource: '+absolute(input));
   return response;
  }
  const generations=new Map([['stride-demo-current-test-previous',new Map()]]);
  const caches={
   open:async name=>{
    if(!generations.has(name))generations.set(name,new Map());
    const cache=generations.get(name);
    const add=async input=>cache.set(absolute(input),await get(input));
    return {add,addAll:async inputs=>Promise.all(inputs.map(add)),
      match:async input=>cache.get(absolute(input))?.clone(),
      put:async(input,response)=>cache.set(absolute(input),response.clone())};
   },
   keys:async()=>[...generations.keys()],delete:async name=>generations.delete(name)
  };
  const handlers={};
  const self={location:url,addEventListener:(event,fn)=>{handlers[event]=fn;},
   skipWaiting:async()=>{skipped=true;},clients:{claim:async()=>{claimed=true;}}};
  const worker=await (await get('./sw.js')).text();
  vm.runInNewContext(worker,{URL,Response,self,location:url,caches,fetch:network},{filename:'served/sw.js',timeout:1000});
  for(const name of ['install','activate','fetch'])a.equal(typeof handlers[name],'function','Missing staged worker event: '+name);
  for(const name of ['install','activate']){
   let pending;
   handlers[name]({waitUntil:value=>{pending=value;}});
   a(pending,'Staged worker did not handle '+name);
   await pending;
  }
  a(skipped&&claimed,'Built worker did not activate and claim');
  a.deepEqual(await caches.keys(),[expected],'Wrong published cache version or old core cache retained');
  const htmlNetwork=await (await get('./')).text();
  function fromWorker(input,mode){
   let pending;
   handlers.fetch({request:{url:absolute(input),method:'GET',mode},respondWith:value=>{pending=value;}});
   a(pending,'Staged worker ignored '+input);
   return pending;
  }
  online=false;
  const shell=await fromWorker('./','navigate');
  a(shell.ok,'Offline demo navigation has no cached HTML');
  const html=await shell.text();
  a.equal(html,htmlNetwork,'Cached HTML differs from the served Pages entry');
  a(html.includes('content="'+version.trim()+'"'),'Cached HTML has stale release metadata');
  const tags=[...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script\s*>/gi)];
  const helperTag=tags.filter(x=>/\b(?:src)\s*=\s*["'][^"']*stride-coach-resistance-experience\.js(?:\?[^"']*)?["']/i.test(x[1]));
  a.equal(helperTag.length,1,'Cached HTML must reference one resistance-experience helper');
  const attrs=helperTag[0][1],src=attrs.match(/\bsrc\s*=\s*["']([^"']+)["']/i)[1];
  a(!/\b(?:async|defer)\b/.test(attrs)&&!/type\s*=\s*["']module["']/i.test(attrs),'Resistance helper must initialize before the inline planner');
  a(tags.indexOf(helperTag[0])<tags.findIndex(x=>x[2].includes('function strideSeriesBudget(')),'Helper appears after the planner');
  const helperUrl=new URL(src,url);
  a.equal(helperUrl.origin,url.origin);a.equal(helperUrl.pathname,'/demo2/stride-coach-resistance-experience.js');
  const cached=await fromWorker(src,'same-origin');
  a(cached.ok,'Exact resistance helper URL from HTML is missing from the offline cache: '+src);
  a(served.includes(helperUrl.pathname+helperUrl.search),'The staged worker never fetched the HTML helper URL');
  const helper=await cached.text();
  online=true;
  a.equal(helper,await (await get(src)).text(),'Cached helper differs from the served Pages artifact');
  guideFromCachedPage(html,helper);
  console.log('PASS Pages Coach: HTTP artifact, current worker offline cache, Régulier declarations, eligible Guide cues and preserved doses.');
 }finally{server.closeAllConnections();await new Promise(ok=>server.close(ok));}
}
main().catch(e=>{console.error(e);process.exitCode=1;});
