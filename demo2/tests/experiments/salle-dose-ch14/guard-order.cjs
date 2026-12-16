const vm=require('node:vm'),fs=require('node:fs'),a=require('node:assert/strict');
const s=fs.readFileSync(process.argv[2],'utf8'), start=s.indexOf('function strideDoseContext'),end=s.indexOf('function strideDoseWeeklyTarget',start);
let calls=0;
const g={d:{strideResistanceExperience:'new',strideGymConfirmed:true},gyms:{},strideAge:()=>42,gymName:()=>'fiction',
 strideAtHome:()=>false,coachScreenAllows:()=>true,strideRecentHealthSignal:()=>false,hardFatigue:()=>false,
 readinessState:()=>({factor:1}),eventContext:()=>({stage:'none'}),externalExposure:()=>({hard:false}),
 strideIntroWeek:()=>null,weekKinds:()=>{calls++;return ['lowerA','upperA','recovery','lowerB','recovery','recovery']}};
const box=vm.createContext(g);
vm.runInContext(s.slice(start,end),box);
const p={id:'p',frequency:5,completed:0,focus:'glutes',secondary:['upper']};
a.equal(box.strideDoseContext(null,0,{},1),null);
for(const [field,value] of [['id',null],['completed',-1],['closed',true],['onceKind','single'],['trial',true]]){
 a.equal(box.strideDoseContext({...p,[field]:value},0,{},1),null);
}
for(const [key,val] of [['active',{}],['coachRestrictions',['lower']],['movementRestrictions',['knee']],['painExcluded',['leg']],['strideGymConfirmed',false]]){
 const old=g.d[key];g.d[key]=val;a.equal(box.strideDoseContext(p,0,{},1),null);g.d[key]=old;
}
a.equal(box.strideDoseContext(p,0,{chooseTraining:true},1),null);
a.equal(box.strideDoseContext(p,0,{},0.6),null);
for(const secondary of [null,{},[],['upper','strength'],['chest']])a.equal(box.strideDoseContext({...p,secondary},0,{},1),null);
a.equal(calls,0,'No week reading before safety and precise goal pairing admission');
for(const frequency of [5,6]){
 a.equal(box.strideDoseContext({...p,frequency},0,{},1).learning,true);
 a.equal(box.strideDoseContext({...p,frequency,completed:1},0,{},1),null);
}
a.equal(calls,4);
console.log('COMMON_GUARDS before week-read: positive lower / negative upper, recovery, restrictions and invalid programme.');
