'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=process.argv[2]||path.resolve(__dirname,'..'),html=fs.readFileSync(path.resolve(root,'index.html'),'utf8');
const range=html.slice(html.indexOf('function strideIsMemorySet('),html.indexOf('function stridePrefillLastSet('));
const start=html.indexOf('const strideCoachRevision='),end=html.indexOf('function strideCoachRestFor(',start);
assert(range.includes('function strideOtherStationRecallMarkup'));
const d={history:[]};
const c={d,strideOnceEffort:()=>null,exerciseDose:()=>({}),esc:String,gymName:()=> 'Salle A'};
vm.createContext(c);vm.runInContext(html.slice(start,end)+'\n'+range,c);
const log=(k,kg,n,where,patch={})=>({k,kg,reps:9,setNumber:n,...where?{gym:where}:{},status:'complete',feel:'normal',...patch});
const h=(gym,end,logs,k='press',reps='8–12')=>({gym,end,logs,originalPrescription:{[k]:{reps}}});
const A='Salle A',B='Salle B';
const a=(k='press',slot=1,patch={})=>({gym:A,coachRevision:'0.3.82',s:slot-1,logs:[],prescription:{[k]:{reps:'8–12'}},...patch});
const cases=[
 ['local older beats foreign',a(),'press',[h(A,10,[log('press',35,1,A)]),h(B,20,[log('press',80,1,B)])],35,''],
 ['foreign only',a(),'press',[h(B,20,[log('press',80,1,B)])],null,/80 kg.*non reprise/],
 ['mixed own ledger',a('press',2),'press',[h(B,10,[log('press',80,1,B),log('press',32,2,A)])],32,''],
 ['legacy location unknown',a(),'press',[h('',10,[log('press',40,1)])],null,''],
 ['legacy session venue suffices',a(),'press',[h(A,10,[log('press',31,1)])],31,''],
 ['own session fallback',a('press',2,{logs:[log('press',23,1,A)]}),'press',[h(B,20,[log('press',80,2,B)])],23,''],
 ['own active from older version',a('press',1,{coachRevision:'0.3.81'}),'press',[h(B,20,[log('press',80,1,B)])],80,''],
 ['unversioned active',a('press',1,{coachRevision:undefined}),'press',[h(B,20,[log('press',80,1,B)])],80,''],
 ['free dumbbell',a('dbpress'),'dbpress',[h(B,20,[log('dbpress',16,1,B)],'dbpress')],16,''],
 ['free barbell hinge',a('rdl'),'rdl',[h(B,20,[log('rdl',25,1,B)],'rdl')],25,''],
 ['pulley scope',a('cableone'),'cableone',[h(B,20,[log('cableone',12.5,1,B)],'cableone')],null,/12,5 kg/],
 ['no implicit foreign selection',a('press',3),'press',[h(B,20,[log('press',80,2,B)])],null,''],
 ['foreign zero',a(),'press',[h(B,20,[log('press',0,1,B)])],null,''],
 ['pain entry not recalled',a(),'press',[h(A,20,[log('press',80,1,A,{feel:'pain'})])],null,''],
 ['partial set not recalled',a(),'press',[h(A,20,[log('press',80,1,A,{status:'partial'})])],null,''],
 ['unknown revision never changes',a('press',1,{coachRevision:'0.4.0'}),'press',[h(B,20,[log('press',80,1,B)])],80,'']
];
for(const [name,active,k,ledger,want,hint] of cases){
 d.history=ledger; const before=JSON.stringify({d,active});
 const entry=c.stridePrefillWorkSet(active,k);
 assert.equal(entry?.kg??null,want,name);
 const actual=c.strideOtherStationRecallMarkup(active,k,entry);
 if(hint instanceof RegExp)assert.match(actual,hint,name);else assert.equal(actual,hint,name);
 assert.equal(JSON.stringify({d,active}),before,name);
}
console.log('Coach mémoire de salle : 16 cas de repère local, autre salle, machine et séance déjà commencée.');
const day=86400000,t=Date.now();
const newA=(k='press',slot=1,patch={})=>a(k,slot,{coachRevision:'0.3.97',...patch});
const sample=(when,k='press',kg=35,where=A,extras={})=>h(where,when,[log(k,kg,1,where,extras)],k);
for(const [tag,data,want,stale,key,active] of [
 ['42 days',sample(t-42*day+60000),35,null],['43 days',sample(t-43*day),null,35],['future',sample(t+day),null,35],
 ['undated',sample(undefined),null,35],['old unweighted',sample(t-80*day,'press',0),0,null],
 ['free weights old',sample(t-80*day,'dbpress',12,B),null,12,'dbpress'],
 ['different gym',sample(t-80*day,'press',55,B),null,null],
 ['old active unaffected',sample(t-80*day),35,null,'press',a('press',1,{coachRevision:'0.3.96'})],
 ['stale and actual current zero',sample(t-80*day),0,null,'press',newA('press',1,{logs:[log('press',0,1,A)]})],
 ['stale and actual current 15',sample(t-80*day),15,null,'press',newA('press',1,{logs:[log('press',15,1,A)]})],
 ['new validated assistance',sample(t-2*day,'assistpull',35,A,{loadKind:'assistance'}),35,null,'assistpull'],
 ['old assistance',sample(t-80*day,'assistpull',35,A,{loadKind:'assistance'}),null,35,'assistpull'],
 ['ordinary recalled old one-off',sample(t-80*day),35,null,'press',newA('press',1,{once:{effort:'normal'}})],
 ['shared keeps previous behavior',sample(t-80*day),35,null,'press',newA('press',1,{isSharedWorkout:true})],
]){
 d.history=[data];const start=JSON.stringify(d),x=c.stridePrefillWorkSet(active||newA(key),key||'press');
 assert.equal(x?.kg??null,want,tag);assert.equal(x?.staleLoad??null,stale,tag);assert.equal(JSON.stringify(d),start,tag);
}
console.log('Coach retour après interruption : 14 cas comparés sans réécriture, y compris le seuil, 0 kg et l’assistance.');
