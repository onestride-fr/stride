'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {needsTechnique}=require('../stride-coach-resistance-experience.js');
const html=fs.readFileSync(path.join(__dirname,'..','index.html'),'utf8'),start=html.indexOf('function strideBilateralReturnReview('),end=html.indexOf('function strideNormalTechniqueHistory(',start);
assert(start>0&&end>start);
const qualifies=vm.runInNewContext(html.slice(start,end)+'\nstrideBilateralReturnReview');
const day=86400000,now=10000*day,station='Salle témoin';
const item=(age,extra={})=>({at:now-age*day,gym:station,target:{sets:2,reps:'8–10'},difficulty:'normal',
 logs:[1,2].map(setNumber=>({gym:station,sets:2,setNumber,feel:'normal',kg:12,reps:9,status:'complete'})),...extra});
const input=(attempts,other={})=>({attempts,station,declaration:'returning',needsTechnique,now,...other});
test('explicit return with a same-station recorded gap and clean old pair',()=>{
 assert(qualifies(input([item(98),item(84)])));assert(qualifies(input([item(70),item(56)])));
 assert(!qualifies(input([item(70),item(55)])));assert(!qualifies(input([item(99),item(56)])));
});
test('one exposure or two noncomparable exposures do not disarm the reminder',()=>{
 assert(qualifies(input([item(98),item(84),item(4)])));assert(qualifies(input([item(98),item(84),item(10),item(4,{interrupted:true})])));
 assert(!qualifies(input([item(98),item(84),item(10),item(4)])));
});
test('declared familiarity, old ambiguous data, venue or units never infer return',()=>{
 const old=[item(98),item(84)];for(const patch of [{declaration:'familiar'},{declaration:'new'},{ambiguous:true},{station:'Autre'},{now:NaN}])assert(!qualifies(input(old,patch)));
 assert(!qualifies(input([item(98),item(84,{target:{sets:2,reps:'8–10 par côté'}})])));assert(!qualifies(input([item(84),item(84)])));
});
