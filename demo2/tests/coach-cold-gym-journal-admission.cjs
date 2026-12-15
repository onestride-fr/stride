'use strict';
const fs=require('node:fs'),vm=require('node:vm'),a=require('node:assert/strict');
const backup=require('../backup-core.js');
const h=fs.readFileSync(process.argv[2]||require.resolve('../index.html'),'utf8');
const read=name=>h.match(new RegExp('function '+name+'\\([\\s\\S]*?\\n\\}'))[0];
let home=false,junior=false;
const d={history:[]};
const ctx={d,strideAtHome:()=>home,strideJunior:()=>junior,strideBackupKindAllowed:()=>true};
const strip=(a,b)=>h.slice(h.indexOf('function '+a+'('),h.indexOf('function '+b+'('));
const native=[strip('journalSessionNumber','journalProgramLabel'),strip('sessionStatus','sessionStatusLabel')].join('\n');
const {admit,rawImport}=vm.runInNewContext(native+'\n'+['strideUntouchedProgram','strideGymJournalIssue','strideBackupData'].map(read).join('\n')+'\n;({admit:strideGymJournalIssue,rawImport:strideBackupData})',ctx);
const base={id:'cycle',completed:0,started:1,total:10};
const mature={...base,completed:1,sessions:[{start:1,end:3}],changes:['note ancienne']};
for(const key of ['sessions','changes','partialSessions']){
 for(const v of [null,'non-array',{'old':'object'},42,false,undefined]){
  for(const p of [base,mature]){
   const fixture={...p,[key]:v},snapshot=JSON.stringify(fixture);
   a.equal(admit(fixture),'malformed',key+':'+String(v));
   a.equal(JSON.stringify(fixture),snapshot);
  }
 }
 for(const v of [null,[]]){
  a.equal(admit({...mature,[key]:[v]}),'malformed');
 }
}
a.equal(admit({...mature,sessions:['ancien scalaire']}),'malformed');
a.equal(admit({...mature,sessions:[{start:5,end:2}]}),'malformed');
a.equal(admit({...mature,sessions:[{end:'illisible'}]}),'malformed');
a.equal(admit(base),'');
a.equal(admit(mature),'');
a.equal(admit({...base,completed:1}),'missing-memory');
a.equal(admit({...base,completed:1,sessions:[]}),'missing-memory');
a.equal(admit({...base,completed:1,changes:[]}),'missing-memory');
a.equal(admit({...mature,partialSessions:[]}),'','partial list may be omitted');
d.history=[{programId:base.id,start:3,logs:[]}];a.equal(admit(base),'missing-memory');d.history=[];
d.active={programId:base.id};a.equal(admit(base),'missing-memory');a.equal(admit(base,true),'');
a.equal(admit({...base,completed:1},true),'missing-memory');delete d.active;
const interrupted={programId:base.id,sessionNumber:1,partial:true,start:3,end:9,logs:[{k:'row'}]};
const early={...base,partialSessions:[{start:3,end:9}]};
d.history=[interrupted];
a.equal(admit(early),'missing-memory');a.equal(admit(early,false,interrupted),'');
a.equal(admit({...early,partialSessions:'invalid'},false,interrupted),'malformed');
a.equal(admit({...early,completed:1},false,interrupted),'missing-memory');
a.equal(admit({...early,partialSessions:[{start:2,end:6},{start:3,end:9}]},false,interrupted),'missing-memory');
const legacy={...interrupted};delete legacy.sessionNumber;
d.history=[legacy];
a.equal(admit(early,false,legacy),'','exact legacy ordinal via native Journal');
a.equal(admit(early,false,{...legacy}),'missing-memory','reject a copy of the same record');
a.equal(admit({...early,id:'other'},false,legacy),'missing-memory','not the same programme');
legacy.start=0;a.equal(admit(early,false,legacy),'missing-memory','no inferred chronology');
legacy.start=3;legacy.sessionNumber='1';a.equal(admit(early,false,legacy),'missing-memory','known malformed ordinal');
delete legacy.sessionNumber;legacy.progressionAdvanced=true;a.equal(admit(early,false,legacy),'missing-memory');
delete legacy.progressionAdvanced;
d.history=[{programId:base.id,start:2,end:3,logs:[{k:'row',reps:8}]},legacy];
a.equal(admit(early,false,legacy),'missing-memory','ordinal is now 2');
d.history=[];
const raw={...mature,sessions:null,changes:[{text:'unknown'}]};
const imported=rawImport({program:raw,history:[],health:[]});
a.equal(imported.program,raw,'actual raw file validator preserves opaque program fields');
a.equal(admit(imported.program),'malformed','refuse at admission, without rewriting imported values');
const packed=backup.restore({format:'stride-demo-1',name:'test',data:{program:{...mature,sessions:[{date:'2026-12-10',start:null}],partialSessions:[{date:'2026-12-11'}]},history:[]}});
a.equal(admit(packed.data.program),'','supported date-only records survive genuine backup codec');
a.equal(packed.data.program.sessions[0].date,'2026-12-10');
a.equal(packed.data.program.sessions[0].start,null);
a.equal(admit({...mature,changes:['plusieurs textes','']}),'','change strings are genuine scalar records');
home=true;a.equal(admit({...base,sessions:'bad'}),'');home=false;junior=true;a.equal(admit({...base,sessions:'bad'}),'');
console.log('PASS 6 malformed types × 3 lists × cold/advanced; invalid entries/chronology; required memory for advanced; exact legacy file validator/cloud codec and recovery-safe admission.');
