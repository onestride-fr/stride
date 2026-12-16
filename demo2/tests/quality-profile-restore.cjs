const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const {test} = require('node:test');
const src = fs.readFileSync(process.argv[2] || __dirname + '/../index.html','utf8');
const read = (a,b) => {
  const i=src.indexOf(a), j=src.indexOf(b,i+a.length);
  assert.ok(i>=0 && j>i); return src.slice(i,j);
};
const code=['strideFilterRestoredStarts','strideFilterDismissedStarts','strideKeepDismissedStarts','strideRestartMarks','strideUnstartedProgramSession','strideUnstartedSessionId'].map(n=>{
 const start=src.indexOf('function '+n+'(');
 assert(start>=0);
 return (n==='strideFilterRestoredStarts'?'async ':'')+src.slice(start,src.indexOf('\n}',start)+2);
}).join('\n')+'\n'+read('function strideBackupData','function strideRestoreMarkup')
  + '\n' + read('function save()','function esc(')
  + '\n' + src.split('\n').find(x=>x.startsWith('function persistProfiles()'));
function setup({fail=false, active=false, switchDuringRead=false, inputData}={}){
  const original={current:'a',items:{a:{name:'A',data:{active:active?{id:'active'}:null,history:[{key:'old',logs:[]}],health:[]}},b:{name:'B',data:{history:[],health:[]}}}};
  const restored=inputData??{active:null,history:[{key:'new',logs:[]}],health:[{weight:80}],program:{completed:2}};
  const disk=new Map([['profiles',JSON.stringify(original)]]);
  const alerts=[], writes=[];
  const quota=Object.assign(new Error('fixture quota'),{name:'QuotaExceededError'});
  const c=vm.createContext({profiles:original,d:original.items.a.data,alerts,renders:0, strideAllBackupKind:'all',profileKey:'profiles',gymKey:'gyms',gyms:{},window:{}, strideBackupKindAllowed:x=>x==='fixture',confirm:()=>true,render:()=>c.renders++,alert:x=>alerts.push(x),localStorage:{setItem(key,value){writes.push(key);if(fail)throw quota;disk.set(key,value)}}});
  vm.runInContext(code,c);
  const input={value:'file',files:[{async text(){if(switchDuringRead){c.profiles.current='b';c.d=original.items.b.data;}return JSON.stringify({kind:'fixture',data:restored});}}]};
  return {c,disk,alerts,writes,input,original,restored,run:()=>c.restore(input)};
}
test('successful import persists once, survives reload and leaves the other profile intact',async()=>{
 const x=setup(); await x.run();
 assert.deepEqual(x.writes,['profiles']);
 const reloaded=JSON.parse(x.disk.get('profiles'));
 assert.deepEqual(reloaded.items.a.data,x.restored);
 assert.deepEqual(reloaded.items.b,x.original.items.b);
 assert.equal(reloaded.items.a.name,'A');
 assert.equal(x.c.d.history[0].key,'new');
 assert.equal(x.c.renders,1); assert.equal(x.input.value,'');
});
test('quota failure leaves disk, in-memory state and rendered view unchanged',async()=>{
 const x=setup({fail:true}); const before=x.disk.get('profiles'); await x.run();
 assert.deepEqual(x.writes,['profiles']); assert.equal(x.disk.get('profiles'),before);
 assert.equal(x.c.profiles,x.original); assert.equal(x.c.d,x.original.items.a.data);
 assert.equal(x.c.d.history[0].key,'old'); assert.equal(x.c.renders,0);
 assert.match(x.alerts[0],/Restauration impossible/); assert.equal(x.input.value,'');
});
for(const flags of [{active:true},{switchDuringRead:true},{inputData:{history:[],health:null}}]){
 test('restore guard '+Object.keys(flags)[0],async()=>{
  const x=setup(flags);const before=x.disk.get('profiles'); await x.run();
  assert.deepEqual(x.writes,[]); assert.equal(x.disk.get('profiles'),before);
  assert.equal(x.c.renders,0); assert.equal(x.original.items.a.data.history[0].key,'old');
 });
}

for (const inputData of [
 {history:[{logs:[null]}],health:[]},
 {history:[],health:[],active:{plan:['press'],i:2,s:0,logs:[]}},
]) test('invalid nested state is rejected before profile storage',async()=>{
 const x=setup({inputData}),before=x.disk.get('profiles');await x.run();
 assert.deepEqual(x.writes,[]);assert.equal(x.disk.get('profiles'),before);
 assert.equal(x.c.d,x.original.items.a.data);assert.equal(x.c.renders,0);
 assert.match(x.alerts[0],/Sauvegarde incompatible/);
});
