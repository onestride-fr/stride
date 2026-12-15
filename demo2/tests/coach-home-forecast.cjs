'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=process.argv[2]||path.resolve(__dirname,'..'),html=fs.readFileSync(path.resolve(root,'index.html'),'utf8');
const a=html.indexOf('function strideProjectedSessionDate('),b=html.indexOf('function strideRouteProgramAt(',a);
assert(a>0&&b>a);
let home=true,age=36,level='normal',health=false;
const d={coachScreen:'none'},now=+new Date(2026,11,14,12),day=d=>new Date(2026,11,d,12).getTime();
const {forecast,estimate}=vm.runInNewContext(html.slice(a,b)+'\n({forecast:strideHomeForecastDate,estimate:strideProjectedSessionDate})',{
 Date,d,window:{OneStrideWorkoutDays:require(path.resolve(root,'stride-coach-weekdays.js'))},
 strideCheckedWeekdays:(days,n)=>Array.isArray(days)&&days.length===n?days:[],strideAtHome:()=>home,strideAge:()=>age,
 coachScreenAllows:s=>s==='none',readinessState:()=>({level}),strideRecentHealthSignal:()=>health,
});
const p={frequency:3,completed:0,strideWeekdays:[1,3,5]};
assert.equal(estimate(p,1,now),day(16));assert.equal(estimate(p,2,now),day(18));assert.equal(estimate(p,3,now),day(21));
assert.equal(estimate(p,0,now),null);assert.equal(estimate(p,1.9,now),null);assert.equal(estimate(p,1,NaN),null);
assert.equal(estimate({...p,strideWeekdays:[]},1,now),day(16));
assert.equal(forecast(p,1,now),day(16));
level='low';assert.equal(forecast(p,1,now),day(16));level='stop';assert.equal(forecast(p,1,now),null);level='normal';
health=true;assert.equal(forecast(p,1,now),null);health=false;d.coachScreen='review';assert.equal(forecast(p,1,now),null);d.coachScreen='none';
home=false;assert.equal(forecast(p,1,now),null);home=true;age=16;assert.equal(forecast(p,1,now),null);age=null;assert.equal(forecast(p,1,now),null);age=36;
assert.equal(forecast({...p,onceKind:'fullA'},1,now),null);assert.equal(forecast({...p,trial:true},1,now),null);
console.log('Prévision Maison : 17 contrôles du calendrier, bilans et restrictions.');
