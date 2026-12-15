'use strict';
const assert=require('node:assert/strict');
const {parseWorkoutDays,estimateLocalDay}=require(require('node:path').resolve(process.argv[2]||require('node:path').resolve(__dirname,'..'),'stride-coach-weekdays.js'));
const inputs=[
 ["Je peux m’entraîner le mardi et le jeudi", 'explicit',[2,4]],
 ["Je suis disponible les lundis, les mercredis et les vendredis",'explicit',[1,3,5]],
 ["Je m'entraîne samedi et dimanche.",'explicit',[6,0]],
 ["Je veux travailler les jambes. Je peux m’entraîner en salle mardi / jeudi.",'explicit',[2,4]],
 ["Je suis disponible uniquement le dimanche",'explicit',[0]],
 ["Mes jours d'entraînement sont lundi et mercredi.",'explicit',[1,3]],
 ["Je joue au foot le mardi et le jeudi",'not_stated',[]],
 ["Je ne peux pas m'entraîner le mardi",'not_stated',[]],
 ["Mardi ou jeudi selon les semaines",'not_stated',[]],
 ["Je peux m’entraîner le mardi ou le jeudi",'clarify',[]],
 ["Je peux m’entraîner mardi et jeudi, pas le mercredi",'clarify',[]],
 ["Je suis disponible mardi. Je suis disponible jeudi.",'clarify',[]],
 ["Je suis disponible mardi et jeudi. Je suis disponible jeudi et mardi.",'explicit',[2,4]],
 ["Je m’entraîne demain",'not_stated',[]],
 ["Je peux m’entraîner lundi prochain",'clarify',[]],
 ["Je suis disponible jeudi vers 20 heures",'clarify',[]],
 ["Je veux préparer le marathon de dimanche",'not_stated',[]],
 ["Je voudrais m'entraîner par exemple mardi",'not_stated',[]],
];
for(const [phrase,status,days] of inputs)assert.deepEqual(parseWorkoutDays(phrase),{status,days},phrase);
const ask=(d,n,days)=>estimateLocalDay(new Date(d),n,days);
assert.equal(ask('2026-03-28T15:00:00',1,[0,2]).getDate(),29);
assert.equal(ask('2026-03-28T15:00:00',1,[0,2]).getHours(),15);
assert.equal(ask('2026-03-28T15:00:00',2,[0,2]).getDate(),31);
assert.equal(ask('2026-12-31T12:00:00',1,[1]).getMonth(),0);
assert.equal(ask('2026-12-31T12:00:00',0,[1]).getDate(),31);
assert.equal(ask('2026-12-31T12:00:00',1,[1,1]),null);
assert.equal(ask('2026-12-31T12:00:00',1,[]),null);
const dates=[];
for(let day=1;day<=7;day++)for(const slots of [[1],[2,4],[1,3,5],[6,0],[1,2,3,4,5,6,0]])for(let offset=0;offset<=12;offset++){
 const base=new Date(2026,11,day,18),at=estimateLocalDay(base,offset,slots);assert(at);
 if(offset){assert(+at>+base);assert(slots.includes(at.getDay()));assert.equal(at.getHours(),18);}
 dates.push(at);
}
console.log(inputs.length+' formulations et '+dates.length+' dates synthétiques, zone '+Intl.DateTimeFormat().resolvedOptions().timeZone);
