'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const h=fs.readFileSync(path.resolve(process.argv[2]||path.resolve(__dirname,'..'),'index.html'),'utf8');
const read=name=>h.match(new RegExp('function '+name+'\\([\\s\\S]*?\\n\\}'))[0];
let age=29,home=false,layout='',room=new Set(['press','row','leg','ham','hip','bike']),blocked=new Set();
let env={d:{level:'advanced',coachScreen:'none'},strideAge:()=>age,strideAtHome:()=>home,strideProgramLayout:()=>layout,
  coachScreenAllows:x=>x==='none',exercisePresent:k=>room.has(k),safeAvailable:k=>!blocked.has(k)};
let [recommend,use]=vm.runInNewContext(read('strideRecommendBalancedFive')+'\n'+read('strideUsesBalancedFive')+'\n;[strideRecommendBalancedFive,strideUsesBalancedFive]',env);
const base={focus:'muscle',secondary:[],frequency:5};
assert(recommend(base));assert(recommend({...base,focus:'balanced',secondary:['maintenance']}));
for(const over of [{focus:'strength'},{secondary:['glutes']},{secondary:['endurance']},{secondary:['sport']},{frequency:4},{frequency:6},
 {sports:'Padel'},{sportFrequency:2},{sportPriority:'running'},{eventName:'Trail'},{eventDate:'2027-01-01'},
 {trial:true},{onceKind:'lowerA'}])assert(!recommend({...base,...over}),JSON.stringify(over));
for(const [k,v] of [['active',{id:'already-running'}],['level','regular'],['coachScreen','hold'],['movementRestrictions',['knee']],['coachRestrictions',['lower']]]){
 const old=env.d;env.d={...old,[k]:v};assert(!recommend(base),k);env.d=old;
}
home=true;assert(!recommend(base));home=false;age=17;assert(!recommend(base));age=29;layout='ppl';assert(!recommend(base));layout='';
room.delete('leg');assert(!recommend(base));room.add('hack');assert(recommend(base));blocked.add('hack');assert(!recommend(base));blocked.clear();
assert(!use(base));assert(use({...base,strideWeekStrategy:'balanced-five'}));assert(!use({...base,strideWeekStrategy:'balanced-five',focus:'upper'}));
assert(h.includes("if(m==='balancedfive')return ['upperA','lowerA','recovery','upperB','lowerB']"));
console.log('Coach 5 créneaux : 30 vérifications de périmètre, équipement, état et structure enregistrée.');
