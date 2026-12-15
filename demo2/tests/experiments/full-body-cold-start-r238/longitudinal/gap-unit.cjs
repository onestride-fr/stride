
'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const html=fs.readFileSync(process.argv[2],'utf8');
const read=(start,end)=>{
 const i=html.indexOf(start),j=html.indexOf(end,i+start.length);
 assert(i>=0&&j>i);
 return html.slice(i,j);
};
const source=read('function strideQaColdFullBodyGap(', 'function coachPrescription(')
 +'\n'+read('function localDay(', 'function eventContext(')
 +'\n'+read('function strideCheckedWeekdays(', 'function strideWeekdaysFromDraft(');
const when=(y,m,d,h,mi)=>+new Date(y,m-1,d,h,mi||0);
const p={id:'clone',completed:7,frequency:3,strideWeekdays:[1,3,5],strideQaColdFullBodyV1:'origin-only'};
const gym='Salle fictive',past={programId:p.id,sessionNumber:7,closureKind:'finished',gym,start:when(2026,3,30,19),end:when(2026,3,30,19,45)};
const friday=when(2026,4,3,19);
let cases=[
 ['confirmed missing Wednesday after DST',friday,[past],{},true],
 ['no skipped day on regular Wednesday',when(2026,4,1,19),[past],{},false],
 ['moved one day earlier, unconfirmed Thursday',when(2026,4,2,19),[past],{},false],
 ['last workout moved to Thursday, no intervening scheduled day',friday,[{...past,start:when(2026,4,2,19),end:when(2026,4,2,19,45)}],{},false],
 ['tab before midnight',when(2026,4,2,23,59),[past],{},false],
 ['tab after midnight, exact new date',when(2026,4,3,0,1),[past],{},true],
 ['previous start ambiguous across midnight',friday,[{...past,start:when(2026,3,29,23,57),end:when(2026,3,30,0,10)}],{},false],
 ['previous end missing',friday,[{...past,end:undefined}],{},false],
 ['previous start missing',friday,[{...past,start:undefined}],{},false],
 ['schedule missing',friday,[past],{strideWeekdays:undefined},false],
 ['two matching Journal rows',friday,[past,{...past}],{},false],
 ['intervening partial workout, gap uncertain',friday,[past,{...past,sessionNumber:8,partial:true,start:when(2026,4,1,19),end:when(2026,4,1,20)}],{},false],
 ['prior station differs',friday,[{...past,gym:'Lieu distinct'}],{},false],
 ['legacy without origin',friday,[past],{strideQaColdFullBodyV1:undefined},false],
 ['only old record',friday+21*86400000,[past],{},false],
 ['future diary entry, unsupported',friday,[{...past,start:friday+3600000,end:friday+7200000}],{},false]
];
for(const [id,t,history,replace,want] of cases){
 const ctx={Date,location:{hostname:'127.0.0.1'},gymName:()=>gym,recordedSessions:()=>history,p:{...p,...replace},t};
 const actual=vm.runInNewContext(source+'\nstrideQaColdFullBodyGap(p,t)',ctx);
 assert.equal(actual,want,id);
}
console.log(JSON.stringify({scenarios:cases.length,results:cases.map(x=>[x[0],x[4]]),timezone:Intl.DateTimeFormat().resolvedOptions().timeZone}));
