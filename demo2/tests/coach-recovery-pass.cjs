'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=process.argv[2]||path.resolve(__dirname,'..'),s=fs.readFileSync(path.resolve(root,'index.html'),'utf8');
const src=s.slice(s.indexOf('function strideRecoveryPasses('),s.indexOf('function sessionName('));
assert(src.includes('function stridePassRecovery'));
const h=[{original:true}],active={logs:[{reps:8}]};let wanted=true,ready='normal',young=false,home=false,saved=0;
const ctx={d:{history:h,active:null,program:{id:'p',total:6,completed:1,sessions:[],changes:[]}},profiles:{current:'me'},launchingSession:false,
 strideJunior:()=>young,strideAtHome:()=>home,coachScreenAllows:x=>x!=='review',readinessState:()=>({level:ready}),
 strideSharedChoice:x=>x[0],strideDemoShares:()=>[],stridePlannedRecovery:()=>wanted&&!home,save:()=>saved++,document:{getElementById:()=>null},show:()=>{}};
const read=name=>s.match(new RegExp('function '+name+'\\([\\s\\S]*?\\n\\}'))[0];
vm.createContext(ctx);vm.runInContext(['strideUntouchedProgram','strideGymJournalIssue'].map(read).join('\n')+'\n'+src,ctx);
const e=x=>vm.runInContext(x,ctx);
assert(e('stridePassRecovery(d.program,1,"me")'));
assert.equal(ctx.d.program.completed,2);assert.equal(JSON.stringify(ctx.d.program.stridePassedRecovery),'[1]');
assert.equal(e('strideCompletionSummary(d.program)'), '1 séance réalisée · 1 récupération passée');
assert.equal(ctx.d.history,h);assert.equal(JSON.stringify(h),'[{"original":true}]');assert.equal(saved,1);
assert(!e('stridePassRecovery(d.program,1,"me")'));assert(!e('stridePassRecovery(d.program,2,"them")'));
ctx.d.active=active;assert(!e('stridePassRecovery(d.program,2,"me")'));assert.equal(ctx.d.active,active);ctx.d.active=null;
for(const check of [()=>{wanted=false},()=>{wanted=true;ready='stop'},()=>{ready='normal';young=true},()=>{young=false;home=true},
 ()=>{home=false;ctx.d.coachScreen='review'},()=>{ctx.d.coachScreen='none';ctx.d.strideOnce={done:false}},()=>{delete ctx.d.strideOnce;ctx.launchingSession=true}]){
 check();assert(!e('stridePassRecovery(d.program,2,"me")'));assert.equal(saved,1);
}
ctx.launchingSession=false;
ctx.d.program.partialSessions='illisible';
const malformed=JSON.stringify(ctx.d.program);
assert(!e('strideCanPassRecovery(d.program,2)'));assert(!e('stridePassRecovery(d.program,2,"me")'));
assert.equal(JSON.stringify(ctx.d.program),malformed);assert.equal(saved,1);
delete ctx.d.program.partialSessions;
assert(e('strideCanPassRecovery(d.program,2)'),'valid empty arrays remain admissible');
ctx.d.program.stridePassedRecovery=[1,1,-1,'0',6,2,null];
assert.equal(e('JSON.stringify(strideRecoveryPasses(d.program))'),'[1]');
console.log('Coach récupération passée : éligibilité, écriture limitée et compteur sans faux journal.');
