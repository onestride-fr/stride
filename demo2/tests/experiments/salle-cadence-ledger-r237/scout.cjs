const fs=require('fs'),path=require('path'),http=require('http'),assert=require('assert/strict'),{chromium}=require('playwright');
const real=path.resolve(process.argv[2]); const m={'.html':'text/html','.js':'application/javascript','.css':'text/css','.json':'application/json'};
const srv=http.createServer((q,s)=>{let p=path.join(real,new URL(q.url,'http://127.0.0.1').pathname);if(p.endsWith('/'))p+='index.html';try{s.setHeader('content-type',m[path.extname(p)]||'application/octet-stream');fs.createReadStream(p).on('error',()=>s.end()).pipe(s)}catch{s.end()}});
(async()=>{await new Promise(r=>srv.listen(0,'127.0.0.1',r));const b=await chromium.launch({executablePath:process.env.STRIDE_CHROMIUM,args:['--no-sandbox','--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1']});
try{const c=await b.newContext({serviceWorkers:'block'}),p=await c.newPage();
await p.goto('http://127.0.0.1:'+srv.address().port);
const out=await p.evaluate(()=>{
 const now=Date.now(),venue='Salle test', out=[];
 const basic=['press','pec','incline','leg','hip','ham','lyingham','calf','row','lat','rear','lateral','curl','tri','shoulder','dead','pal','bike','abduct','kick','legext','eq_bench','eq_mat'];
 const all=[...Object.keys(E),...equipmentCatalog.map(x=>'eq_'+x[0])];
 for(const focus of ['chest','glutes','legs','back','shoulders','muscle'])for(const level of ['beginner','regular','advanced'])for(const frequency of [2,3])for(const min of [15,30,45,60,75,90,120])for(const week of [1,3,6])for(const stock of ['all','basic','limited']){
  const p={id:'fake',name:'Cycle',focus,secondary:['balanced'],frequency,weeks:8,completed:(week-1)*frequency,total:frequency*8,created:now-30*864e5,started:now-30*864e5,sessions:[],changes:[]};
  gyms[venue]={present:stock==='all'?all:stock==='basic'?basic:basic.filter(k=>!['incline','pec','abduct','kick','lyingham'].includes(k)),absent:stock==='limited'?['incline','pec','abduct','kick','lyingham']:[]};
  d={name:'Fiction',gym:venue,history:[],active:null,focus,level,settings:{},preferredFrequency:frequency,birthDate:'1988-10-10',coachScreen:'none',readiness:[],strideGymConfirmed:true,strideGoalsConfirmed:true,strideResistanceExperience:level==='beginner'?'new':'practiced',program:p};
  const plans=Array.from({length:frequency},(_,j)=>strideRouteProgramAt(p,p.completed+j,min)).map(s=>({k:s.kind,valid:s.valid,rows:s.plan.map(x=>[x,s.details[x].sets,s.details[x].minutes]),warnings:s.warnings}));
  out.push({focus,level,frequency,min,week,stock,plans});}
 return out;});
assert.equal(out.length,2268);console.log(JSON.stringify(out));
}finally{await b.close();srv.close();}})().catch(e=>{console.error(e);process.exitCode=1});
