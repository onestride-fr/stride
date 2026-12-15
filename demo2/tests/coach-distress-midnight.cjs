'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=process.argv[2]||path.resolve(__dirname,'..'),html=fs.readFileSync(path.resolve(root,'index.html'),'utf8');
const a=html.indexOf('function strideSessionDistress('),b=html.indexOf('function strideDistressNotice(',a);
assert(a>0&&b>a);
const d={history:[],active:null},hour=3600000,t=+new Date(2026,11,14,0,20);
const {inspect}=require(path.resolve(root,'stride-coach-safety.js'));
const checks=vm.runInNewContext(html.slice(a,b)+'\n({inHistory:strideRecentDistress,forResume:strideSessionDistress})',{d,strideCoachHealth:inspect,localDay:x=>new Date(x).toDateString()});
const note='J’ai le thorax oppressé',e=t-25*60000;
for(const [h,want] of [
 [{end:e,feedback:{note}},true],[{end:t-5*60000,feedback:{note}},true],
 [{end:t-24*hour+1,feedback:{note}},true],[{end:t-24*hour,feedback:{note}},false],[{end:t-48*hour,feedback:{note}},false],
 [{end:t+60000,feedback:{note}},false],[{feedback:{note}},false],
 [{end:e,feedback:{note:'J’avais le thorax oppressé il y a cinq ans'}},false],
 [{end:e,feedback:{note:'Mon thorax n’est pas oppressé'}},false],
 [{end:e,skipEvents:[{date:e,healthReview:'chest'}]},true],
 [{end:e,skipEvents:[{date:t+60000,healthReview:'chest'}]},false],
 [{end:t-48*hour,skipEvents:[{date:e,healthReview:'chest'}]},true],
 [{end:e,skipEvents:[{date:e,reason:'pain',note:'J’ai mal au genou'}]},false],
]){
 d.history=[h];const before=JSON.stringify(d);assert.equal(checks.inHistory(t),want,JSON.stringify(h));assert.equal(JSON.stringify(d),before);
 d.history=[];
}
d.active={start:t-48*hour,skipEvents:[{date:t-47*hour,healthReview:'breathing'}]};
assert.equal(checks.inHistory(t),false);assert.equal(checks.forResume(d.active),'breathing');
d.active={start:t-3*hour,skipEvents:[{date:e,healthReview:'breathing'}]};assert.equal(checks.inHistory(t),true);
console.log('Vigilance autour de minuit : 16 contrôles, y compris reprise de la même séance.');
