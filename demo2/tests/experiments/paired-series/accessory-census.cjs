'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),http=require('node:http'),{spawn}=require('node:child_process');
const root=path.resolve(process.argv[2]);
const crypto=require('node:crypto');
for(const [file,sha] of Object.entries({'index.html':'f57c57fad117f54cbd6b2d935d08b5101206517976356bae446f90e33fc79650','sw.js':'45fed269c0acd657e27649b1692a5d1eb32c3dd7d93a91aabed884fa845fff1b'})){
 assert.equal(crypto.createHash('sha256').update(fs.readFileSync(path.join(root,file))).digest('hex'),sha,file+' baseline');
}

const mime={'.html':'text/html','.js':'application/javascript','.mjs':'application/javascript','.css':'text/css','.json':'application/json','.webmanifest':'application/manifest+json','.svg':'image/svg+xml','.webp':'image/webp','.png':'image/png'};
const srv=http.createServer((q,s)=>{let p=path.join(root,new URL(q.url,'http://127.0.0.1').pathname);if(p.endsWith('/'))p+='index.html';if(!p.startsWith(root+'/')||!fs.existsSync(p)||!fs.statSync(p).isFile()){s.writeHead(404).end();return} s.setHeader('content-type',mime[path.extname(p)]||'application/octet-stream');fs.createReadStream(p).pipe(s)});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
 await new Promise(r=>srv.listen(0,'127.0.0.1',r));
 const testProfile=fs.mkdtempSync('/tmp/onestride-connected-isolated-');
 const child=spawn(path.resolve('local-browser/chrome-headless-shell-linux64/chrome-headless-shell'),['--no-sandbox','--disable-dev-shm-usage','--remote-debugging-port=9953','--user-data-dir='+testProfile,'about:blank'],{stdio:'ignore'});
 try{
 let tab;
 for(let i=0;i<60;i++){try{tab=(await(await fetch('http://127.0.0.1:9953/json/list')).json()).find(x=>x.type==='page');if(tab)break;}catch{}await sleep(100)}assert(tab);
 const ws=new WebSocket(tab.webSocketDebuggerUrl);require('node:events').setMaxListeners(0,ws);await new Promise(r=>ws.onopen=r);
 let idx=0;const ask=(method,params={})=>new Promise((resolve,reject)=>{const id=++idx;const f=e=>{const m=JSON.parse(e.data);if(m.id!==id)return;ws.removeEventListener('message',f);m.error?reject(m.error):resolve(m.result)};ws.addEventListener('message',f);ws.send(JSON.stringify({id,method,params}));});
 const ev=async expression=>{let e=await ask('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true});if(e.exceptionDetails)throw new Error(JSON.stringify(e.exceptionDetails));return e.result.value};
 await ask('Page.enable');await ask('Runtime.enable');
 const failures=[];ws.onmessage=(e)=>{const m=JSON.parse(e.data);if(m.method==='Runtime.exceptionThrown')failures.push(m.params.exceptionDetails.exception?.description||m.params.exceptionDetails.text);};


 await ask('Fetch.enable',{patterns:[{urlPattern:'*',requestStage:'Request'}]});
 ws.addEventListener('message',async evt=>{
  const m=JSON.parse(evt.data);if(m.method!=='Fetch.requestPaused')return;
  const {requestId,request}=m.params,u=new URL(request.url);
  await ask(u.hostname==='127.0.0.1'?'Fetch.continueRequest':'Fetch.failRequest',u.hostname==='127.0.0.1'?{requestId}:{requestId,errorReason:'BlockedByClient'}).catch(()=>{});
 });
 await ask('Page.addScriptToEvaluateOnNewDocument',{source:"if('serviceWorker' in navigator)navigator.serviceWorker.register=()=>Promise.resolve();"});
 await ask('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});
 await ask('Page.navigate',{url:'http://127.0.0.1:'+srv.address().port});
 for(let i=0;i<80;i++){if(await ev("typeof strideRouteProgramAt==='function' && typeof strideHomePreview==='function'"))break;await sleep(100)}
 const rows=await ev(`(()=>{
  const t0=Date.UTC(2026,7,3,14),day=86400000, rows=[];
  const base=['bike','treadmill','dbpress','dbrow','incline','shoulder','lateral','dblateral','hammercurl','pec','tri','curl','squat','rdl','split-squat','stepup','pal','plank','face','pull','row','leg','legcurl','legext','press','lat','barbench','low','hip','hipglute','hack','smithbench','smithsquat','rear','calf','adductor','abductor'];
  const keys=Object.keys(E), many=keys.filter(k=>!k.startsWith('strideVid_')&&!k.startsWith('strideWarm'));
  const venues={all:many,partial:base,dumbbells:['bike','dbpress','dbrow','rdl','split-squat','lateral','dblateral','hammercurl','stepup','plank','curl'],
   dumbbellsAndCable:['bike','dbpress','dbrow','rdl','split-squat','lateral','dblateral','hammercurl','stepup','plank','curl','tri','pull','pal','face','row','low'],
   noChestMachine:many.filter(k=>!['press','barbench','smithbench','pec','incline'].includes(k)),
   noRows:many.filter(k=>!['row','low','face'].includes(k)),
   noAlternatives:many.filter(k=>!['press','barbench','smithbench','pec','incline','row','low','face'].includes(k))};
  const schedules={2:[0,3],3:[0,2,4],4:[0,1,3,5],5:[0,1,2,4,5],6:[0,1,2,3,4,6]};
  for(const [inventory,present] of Object.entries(venues))for(const f of [2,3,4,5,6])for(const focus of ['muscle','upper','balanced'])for(const duration of [35,45,60,90]){
   const venue='Salle fictive',weeks=4,p={id:inventory+'-'+focus+'-'+f,focus,secondary:[],frequency:f,weeks,completed:0,total:weeks*f,started:t0-day,sessions:[],changes:[]};
   d={name:'Profil fictif',history:[],programHistory:[],health:[],photos:[],settings:{},active:null,focus,secondary:[],level:'advanced',preferredFrequency:f,birthDate:'1990-01-01',gym:venue,coachScreen:'none',lastDuration:duration,readiness:[],externalSports:[],strideGymConfirmed:true,strideGoalsConfirmed:true,program:p};
   gyms[venue]={present:present.filter(k=>keys.includes(k)),absent:inventory==='all'?[]:keys.filter(k=>!present.includes(k))};profiles.items={fixture:{name:d.name,data:d}};profiles.current='fixture';
   let slots=0,valid=0,press=0,row=0,both=0,adjacent=0,example=null,accessories=0,accessoryAdjacent=0,accessorySameDose=0;
   for(let i=0;i<weeks*f;i++){
    const now=t0+(Math.floor(i/f)*7+schedules[f][i%f])*day;
    const c=(()=>{const x=coachPrescription(duration,p,now);return strideRouteOrdered(x,strideRouteProgramKey(p,duration),strideRouteFull(x))})();slots++;
    if(c.valid&&!c.supplemental){
     const ia=c.plan.indexOf('dblateral'),ib=c.plan.indexOf('hammercurl');
     if(ia>=0&&ib>=0){accessories++;if(Math.abs(ia-ib)===1){accessoryAdjacent++;
      if(c.details.dblateral.sets===c.details.hammercurl.sets&&[2,3].includes(c.details.dblateral.sets))accessorySameDose++;
     }}
     valid++;if(c.plan.includes('dbpress'))press++;if(c.plan.includes('dbrow'))row++;
     if(c.plan.includes('dbpress')&&c.plan.includes('dbrow')){
      both++;if(!example)example={i,kind:c.kind,plan:c.plan,press:c.details.dbpress,row:c.details.dbrow};
      if(c.plan.indexOf('dbpress')+1===c.plan.indexOf('dbrow'))adjacent++;
     }
     p.completed++;
    }
   }
   rows.push({inventory,f,focus,duration,slots,valid,press,row,both,adjacent,accessories,accessoryAdjacent,accessorySameDose,example});
  }
  return rows;
 })()`);
 assert.equal(rows.length,420);assert.deepEqual(failures,[]);console.log(JSON.stringify(rows));
 }finally{child.kill();srv.close()}
})().catch(err=>{console.error(err);process.exitCode=1});
