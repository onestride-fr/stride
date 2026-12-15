'use strict';
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const {SOURCE,assessVariant}=require('./variant-policy.cjs');
const source=fs.readFileSync(process.argv[2],'utf8'),sha=crypto.createHash('sha256').update(source).digest('hex');
assert.equal(sha,'64ece3a462dbc27b19d5561b80fe63d16c7920780745e65ff4bd871aeed85023','Input is the audited r233 HTML');
const match=/const movementPatterns=(\{[^;]+\});/.exec(source);
assert(match);const movements=vm.runInNewContext('('+match[1]+')');
for(const x of source.matchAll(/Object\.assign\(movementPatterns,(\{[^}]+\})\)/g))Object.assign(movements,vm.runInNewContext('('+x[1]+')'));
const patterns=[...new Set(Object.values(movements))].sort();
const now=Date.parse('2026-12-15T10:00:00Z');
const ledger=({pattern='pushH',env='gym',unit='reps',level='regular'}={})=>{
 const series=[1,2].map(()=>({complete:true,unit,target:10,achieved:10,rir:2,tempo:'controlled-v1',loadContext:'stable-height-v1'}));
 const dose={targetSets:2,targetTempo:'controlled-v1',series};
 const context={environment:env,exercise:'from',venue:'fictional:'+env,setting:'same-apparatus',programId:'cycle',goalRevision:'focus1',
  optIn:true,ageKnownAdult:true,safetyClear:true,recoveryClear:true,active:false,remainingMinutes:2,level,dose:structuredClone(dose)};
 const complete={...context,complete:true,planned:true,pain:false,technique:'controlled-self-report',tempoConfirmed:true,...dose};
 const history=['12','14'].map(day=>({...structuredClone(complete),day:'2026-12-'+day,at:Date.parse('2026-12-'+day+'T15:00:00Z')}));
 const base={pattern,unit,subtype:'exact-intent-placeholder',reviewed:true,active:true};
 const items={from:{...base,rank:1},to:{...base,rank:2,mediaVerified:true,allowed:true,available:true,environments:['gym','home']}};
 const edges=[{from:'from',to:'to',reviewed:true,kind:'one-step-hard',source:SOURCE.acsm,explain:'Synthetic reviewed edge',deltaMinutes:0.5}];
 return {context,history,items,edges,now};
};
const negatives=[
 ['active',x=>x.context.active=true],['unreleased',x=>x.items.to.active=false],['unreviewed',x=>x.items.to.reviewed=false],
 ['unreviewed-edge',x=>x.edges[0].reviewed=false],['no asset',x=>x.items.to.mediaVerified=false],
 ['no hardware',x=>x.items.to.available=false],['unsafe hardware',x=>x.items.to.allowed=false],
 ['wrong location',x=>x.items.to.environments=[]],['wrong family',x=>x.items.to.pattern='other'],
 ['wrong intent',x=>x.items.to.subtype='different'],['mixed units',x=>x.items.to.unit='timed'],
 ['unreviewed jump',x=>x.items.to.rank=4],['time overshoot',x=>x.edges[0].deltaMinutes=3],
 ['routine anchor',x=>{x.context.anchor=true;x.context.allowAnchorChange=false;}],['different goal',x=>x.context.goalRevision='new-focus'],
 ['opts absent',x=>delete x.context.optIn],['no age',x=>delete x.context.ageKnownAdult],['needs caution',x=>x.context.recoveryClear=false],
 ['safety unknown',x=>delete x.context.safetyClear],['pain',x=>x.history[1].pain=true],
 ['no technique',x=>delete x.history[1].technique],['different tempo',x=>x.history[1].series[1].tempo='fast'],
 ['not complete',x=>x.history[1].complete=false],['too difficult',x=>x.history[1].series[1].rir=0],
 ['under-target',x=>x.history[1].series[0].achieved=5],['not distinct',x=>x.history[0].day=x.history[1].day],
 ['wrong apparatus',x=>x.history[1].setting='second-station'],['extra adapt volume',x=>x.history[1].series.pop()],
 ['not this cycle',x=>x.history[1].programId='old'],['not planned',x=>x.history[1].planned=false],
 ['expired',x=>x.history[1].at=now-80*86400000],['future',x=>x.history[1].at=now+1000],
 ['better session does not hide worst day',x=>{let h=structuredClone(x.history[1]);h.pain=true;h.at+=100;x.history.push(h);}],
 ['new load',x=>x.history[1].series[0].loadContext='new load'],['current target changed',x=>x.context.dose.series[0].target=11],
 ['two defensible variants',x=>{x.items.third={...x.items.to};x.edges.push({...x.edges[0],to:'third'});}],
 ['zero real evidence',x=>x.history=[]],['form reported but issue present',x=>x.context.lastRelevantIssue=true]
];
let synthetic=0,guards=0;
for(const pattern of patterns)for(const env of ['gym','home'])for(const level of ['beginner','regular','advanced']){
 const valid=ledger({pattern,env,level});const snapshot=JSON.stringify(valid);
 assert.equal(assessVariant(valid).kind,'offer-only');assert.equal(assessVariant(valid).loadTransfer,false);
 assert.equal(assessVariant(valid).autoApply,false);assert.equal(JSON.stringify(valid),snapshot);synthetic++;
 for(const [name,alter] of negatives){const x=ledger({pattern,env,level});alter(x);assert.equal(assessVariant(x).kind,'stay',name);guards++}
}
for(const from of ['hands-elevated-30cm','hands-elevated-60cm','kneeling']){
 const item=ledger({env:'home'});item.context.exercise=from;item.history.forEach(h=>h.exercise=from);
 item.items[from]=item.items.from;item.items['floor-standard']={...item.items.to,active:false};
 item.edges=[{...item.edges[0],from,to:'floor-standard',source:SOURCE.pushup,explain:'Controlled attempts on a separate occasion, not a carried-over load.'}];
 assert.equal(assessVariant(item).kind,'stay','no illustrative asset or activation implied');
 item.items['floor-standard'].active=true;
 assert.equal(assessVariant(item).kind,'offer-only','synthetic activation to test evidence flow only');
}
console.log(JSON.stringify({sha,patterns,patternCount:patterns.length,scopes:['Salle','Maison'],levelsRepresented:['Débutant','Régulier','Expérimenté'],syntheticOffers:synthetic,guardCases:guards,pushupFixtures:6,clinicalOutcomesTested:0,activation:false},null,2));
