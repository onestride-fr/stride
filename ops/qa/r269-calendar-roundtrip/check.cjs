const af=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),crypto=require('node:crypto');
const [html,core]=process.argv.slice(2),src=fs.readFileSync(html,'utf8'), B=require(core);
const hash=crypto.createHash('sha256').update(src).digest('hex');
af.equal(hash,'c1847c59ceb805a35c49cf486daa70fa891bac6507084a435b7c99bb5828f0a8');
function fn(name){const start=src.indexOf('function '+name+'(');af.ok(start>0);const end=src.indexOf('\n}',start);af.ok(end>start);return src.slice(start,end+2);}
const c={strideRecoveryPasses:()=>[],stridePlannedRecovery:()=>false,strideParcoursRecords:()=>new Map(),sessionName:(p,i)=>'Repère '+i,strideParcoursTitle:x=>[x],esc:x=>x};
vm.createContext(c);vm.runInContext(fn('strideParcoursWeek')+'\n'+fn('strideParcoursWeekRows'),c);
const proofs=[];
for(const frequency of [5,6]){
 const days=[1,2,3,4,5,6].slice(0,frequency);
 const p={id:'QA',name:'QA',weeks:3,total:frequency*3,frequency,completed:frequency,method:'qa',sessions:[{id:'sample',session:0}],strideWeekdays:days,strideWeekOverrides:{1:{0:0}},changes:[{scope:'week',week:1}]};
 const d={history:[],program:p,stridePreferredWeekdays:days};
 const a={start:1,plan:['press','row'],i:1,s:0,programId:p.id,sessionNumber:frequency+1,sessionName:'Repère en cours',logs:[{k:'press',reps:10,kg:25}]};
 d.active=a;
 const profile={name:'Profil fictif',data:d};
 const round=B.restore(B.snapshot(profile,10)).data,park=B.unpackWorkout(round.strideBackupRecovery,20);
 af.deepEqual(park.logs,a.logs);
 af.equal(round.program.frequency,frequency);af.equal(round.program.completed,p.completed);af.equal(park.sessionNumber,a.sessionNumber);
 af.equal(round.program.strideWeekdays,undefined);af.equal(round.stridePreferredWeekdays,undefined);
 af.equal(round.program.strideWeekOverrides,undefined);af.deepEqual(round.program.changes,[]);
 af.deepEqual(B.restore(B.snapshot({name:profile.name,data:round},30)).data.program,round.program);
 af.equal(c.strideParcoursWeek(p,a),1);af.equal(c.strideParcoursWeek(round.program,park),1);
 const cards=(program,active,w)=>[...c.strideParcoursWeekRows(program,active,[],w).matchAll(/data-par-slot="(\d+)"/g)].map(m=>Number(m[1]));
 for(let w=0;w<3;w++){const expected=Array.from({length:frequency},(_,i)=>w*frequency+i);af.deepEqual(cards(p,a,w),expected);af.deepEqual(cards(round.program,park,w),expected);}
 proofs.push({frequency,kept:'ordinal slots, frequency, progress, logged effort, active ordinal',lost:'strideWeekdays, stridePreferredWeekdays, unknown week exception, changes',weeks:[0,1,2].map(w=>cards(round.program,park,w))});
}
console.log(JSON.stringify({exactPublicHtml:hash,scope:'native ordinal rendering functions (isolated); exact backup codec; no browser interaction',proofs},null,2));
