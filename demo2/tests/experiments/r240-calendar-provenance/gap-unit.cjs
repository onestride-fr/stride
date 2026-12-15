
'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const html=fs.readFileSync(process.argv[2],'utf8');
const read=(start,end)=>{
 const i=html.indexOf(start),j=html.indexOf(end,i+start.length);
 assert(i>=0&&j>i);
 return html.slice(i,j);
};
const old=process.argv.includes('--old');
const source=read(old?'function strideQaColdFullBodyGap(':'function strideColdCalendarStamp(', 'function coachPrescription(')
 +'\n'+read('function localDay(', 'function eventContext(')
 +'\n'+read('function strideCheckedWeekdays(', 'function strideWeekdaysFromDraft(');
const when=(y,m,d,h,mi)=>+new Date(y,m-1,d,h,mi||0);
const p={id:'clone',completed:7,frequency:3,strideWeekdays:[1,3,5],strideColdFullBodyV1:'origin-only'};
const gym='Salle fictive',past={programId:p.id,sessionNumber:7,closureKind:'finished',gym,start:when(2026,3,30,19),end:when(2026,3,30,19,45),strideColdScheduleWitnessV1:{zone:'Europe/Paris',day:'2026-03-30',days:'1,3,5',finished:true}};
const friday=when(2026,4,3,19);
const stamp=(day,zone='Europe/Paris',days='1,3,5',finished=true)=>({zone,day,days,finished});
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
 ['legacy without origin',friday,[past],{strideColdFullBodyV1:undefined},false],
 ['Wednesday moved Tuesday, no certain skipped Wednesday',friday,[{...past,start:when(2026,3,31,19),end:when(2026,3,31,19,45),strideColdScheduleWitnessV1:stamp('2026-03-31')}],{},false,true],
 ['Wednesday moved Thursday, keep ordinary',friday,[{...past,start:when(2026,4,2,19),end:when(2026,4,2,19,45),strideColdScheduleWitnessV1:stamp('2026-04-02')}],{},false,false],
 ['last day Sunday in previous week was off the calendar',friday,[{...past,start:when(2026,3,29,19),end:when(2026,3,29,19,45),strideColdScheduleWitnessV1:stamp('2026-03-29')}],{},false,true],
 ['Friday to Monday across summer-time switch, no scheduled day in between',when(2026,3,30,19),[{...past,start:when(2026,3,27,19),end:when(2026,3,27,19,45),strideColdScheduleWitnessV1:stamp('2026-03-27')}],{},false,false],
 ['Friday to Wednesday across summer-time switch, Monday elapsed',when(2026,4,1,19),[{...past,start:when(2026,3,27,19),end:when(2026,3,27,19,45),strideColdScheduleWitnessV1:stamp('2026-03-27')}],{},true,true],
 ['timezone recorded at opening differs from present zone',friday,[{...past,strideColdScheduleWitnessV1:stamp('2026-03-30','America/New_York')}],{},false,true],
 ['timezone changed now even with same local day',friday,[past],{},false,true,'America/New_York'],
 ['finished witness absent after r239 close or restoration',friday,[{...past,strideColdScheduleWitnessV1:undefined}],{},false,true],
 ['start-only witness, finish zone not proven',friday,[{...past,strideColdScheduleWitnessV1:stamp('2026-03-30','Europe/Paris','1,3,5',false)}],{},false,true],
 ['weekdays proof was different at closure',friday,[{...past,strideColdScheduleWitnessV1:stamp('2026-03-30','Europe/Paris','1,2,5')}],{},false,true],
 ['only old record',friday+21*86400000,[past],{},false],
 ['future diary entry, unsupported',friday,[{...past,start:friday+3600000,end:friday+7200000}],{},false]
];
for(const [id,t,history,replace,want,oldWant,fakeZone] of cases){
 const RealIntl=Intl;
 const StubIntl=fakeZone?{DateTimeFormat:()=>({resolvedOptions:()=>({timeZone:fakeZone})})}:RealIntl;
 const ctx={Date,Intl:StubIntl,location:{hostname:'127.0.0.1'},gymName:()=>gym,recordedSessions:()=>history,p:{...p,...replace},t};
 const actual=vm.runInNewContext(source+'\nstrideQaColdFullBodyGap(p,t)',ctx);
 assert.equal(actual,old?(oldWant??want):want,id);
}
console.log(JSON.stringify({scenarios:cases.length,results:cases.map(x=>[x[0],old?(x[5]??x[4]):x[4]]),timezone:Intl.DateTimeFormat().resolvedOptions().timeZone}));
