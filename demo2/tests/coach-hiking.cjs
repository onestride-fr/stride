'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=process.argv[2]||path.resolve(__dirname,'..'),s=fs.readFileSync(path.resolve(root,'index.html'),'utf8');
const read=(a,b)=>{const lo=s.indexOf(a),hi=s.indexOf(b,lo);assert(lo>0&&hi>lo);return s.slice(lo,hi);};
const d={sportPriority:'auto',sports:'randonnée'},catalogue=new Set(['walkmill','stepup']);
let youth=false,home=false,fatigue=false,safe=true;
const app=vm.runInNewContext(read('function sportType','const externalSportNames')+read('function strideHikingPlan','function sportTemplate')+
 ';({sportType,strideHikingReady,strideHikingStrength})',{d,strideJunior:()=>youth,strideAtHome:()=>home,hardFatigue:()=>fatigue,
 exercisePresent:k=>catalogue.has(k),safeAvailable:()=>safe});
const p={focus:'sport',sports:'randonnée'},usual=[0,{stage:'none'},{factor:1},false];
for(const [phrase,expected] of [['randonnée','hiking'],['Randonnées','hiking'],['trek','hiking'],['randonnée et ski','ski'],['alpinisme','general'],['marathon','running'],['randonnée et ski et vélo','general']])
 assert.equal(app.sportType({sports:phrase}),expected,phrase);
assert.equal(app.sportType({sports:'randonnée',sportPriority:'general'}),'general');
assert(app.strideHikingReady(p,...usual));
assert.equal(app.strideHikingStrength(p,true)[0],'stepup');
catalogue.delete('stepup');assert.equal(app.strideHikingStrength(p,true)[0],'leg');
for(const [evt,ready,held] of [[{stage:'taper'},{factor:1},false],[{stage:'none'},{factor:.75},false],[{stage:'none'},{factor:1},true]])assert(!app.strideHikingReady(p,0,evt,ready,held));
d.coachRestrictions=['lower'];assert(!app.strideHikingReady(p,...usual));delete d.coachRestrictions;
fatigue=true;assert(!app.strideHikingReady(p,...usual));fatigue=false;
youth=true;assert(!app.strideHikingReady(p,...usual));youth=false;
home=true;assert(!app.strideHikingReady(p,...usual));home=false;
safe=false;assert(!app.strideHikingReady(p,...usual));safe=true;
catalogue.delete('walkmill');assert(!app.strideHikingReady(p,...usual));
assert.match(s,/strideKnownUnilateral\(k\)\?'8–10 par côté'/);
assert.match(s,/\['dbrow','cableone','stepup'\]\.includes\(k\)/);
console.log('Coach randonnée : 20 critères, appui confirmé et budget des deux côtés.');
