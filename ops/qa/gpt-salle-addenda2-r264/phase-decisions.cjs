'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const html = fs.readFileSync(path.resolve(process.argv[2] || path.join(__dirname, '../../..'), 'index.html'), 'utf8');
const source = html.slice(html.indexOf('function strideCycleWorkTarget('), html.indexOf('function strideCycleTargetForRow('));
const decide = vm.runInNewContext(source + '\nstrideCycleWorkTarget');
const day = 86400000;
const now = Date.UTC(2026, 3, 10, 18);
function sample(daysAgo, counts) {
  const start = now - daysAgo * day;
  const h = {
    start, end: start + 3600000, programId: 'test', gym: 'Fictive', closureKind: 'finished',
    feedback: {difficulty: 'normal', fatigue: 'medium'},
    originalPlan: ['row'],
    originalPrescription: {row: {sets: 3, reps: '8–12', rest: 90}}
  };
  const logs = counts.map((reps, i) => ({
    reps, k: 'row', gym: h.gym, kg: 20, setNumber: i + 1, status: 'complete',
    date: start + (i + 1) * 100000, feel: 'easy'
  }));
  return {h, logs};
}
function input() {
  return {attempts: [sample(8,[10,9,10]), sample(3,[10,9,10])], key: 'row',
    gym: 'Fictive', program: {id:'test', started:now-30*day}, now, phase:'build',
    dose:{sets:3,reps:'8–12',rest:90}, decision:{state:'reps',target:10}};
}
const guards = {
  partial: x=>x.attempts[1].h.partial=true,
  missingClosure: x=>delete x.attempts[1].h.closureKind,
  unprovenOriginalPlan: x=>delete x.attempts[1].h.originalPlan,
  restAdditionNotBaseline: x=>x.attempts[1].h.strideRestInserted=['row'],
  short: x=>x.attempts[1].h.shortened=true,
  missed: x=>x.attempts[1].interrupted=true,
  cancelled: x=>x.attempts[1].h.closureKind='interrupted',
  skipped: x=>x.attempts[1].h.skipEvents=[{k:'row'}],
  pause: x=>x.now+=15*day,
  future: x=>x.attempts[1].h.end=x.now+day,
  staleSet: x=>x.attempts[0].logs[1].date=x.now,
  sameRecord: x=>x.attempts[1]=x.attempts[0],
  mixedVenue: x=>x.attempts[0].logs[1].gym='Autre',
  newVenue: x=>x.gym='Autre',
  newStation: x=>x.key='press',
  differentLoad: x=>x.attempts[1].logs[0].kg=25,
  regression: x=>x.attempts[1].logs[2].reps=9,
  newGoal: x=>x.program.strideVolumeGoalChangedAt=x.now-day,
  changedRest: x=>x.dose.rest=120,
  extraSet: x=>x.dose.sets++,
  assistance: x=>x.attempts[1].logs[2].loadKind='assistance',
  duplicate: x=>x.attempts[0].logs[2].setNumber=1,
  mixedBasis: x=>x.attempts[0].h.originalPrescription.row.reps+=' par côté',
  reportedPain: x=>x.attempts[1].logs[0].feel='pain',
  unknownFeel: x=>delete x.attempts[1].logs[0].feel,
  fatigue: x=>x.decision.state='recover',
  sport: x=>x.decision.state='hold_external',
  flat: x=>x.decision.state='stable_reps',
  recentRestriction: x=>x.decision.state='unavailable',
  base: x=>x.phase='base',
  consolidation: x=>x.phase='review'
};
for (const [name,change] of Object.entries(guards)){
  const x=input(); change(x);
  const snapshot=JSON.stringify(x);
  assert.equal(decide(x).action,'hold',name);
  assert.equal(JSON.stringify(x),snapshot,name);
}
const matched=input();
assert.deepEqual({...decide(matched)}, {action:'reps',slot:2,target:10,kg:20,reason:'comparable'});
const fatigued=input();
for(const a of fatigued.attempts){a.h.feedback.difficulty='hard';a.logs[0].feel='hard';a.hard=true}
fatigued.attempts[1].logs[0].reps=9;
fatigued.decision.state='recover';
assert.deepEqual({...decide(fatigued)},{action:'ease',slot:1,target:8,kg:20,reason:'repeated_effort'});
fatigued.attempts[0].h.feedback.difficulty='normal';
assert.equal(decide(fatigued).action,'hold');
const ceiling=input();
for(const a of ceiling.attempts)for(const row of a.logs)row.reps=12;
ceiling.decision.state='load';
assert.deepEqual({...decide(ceiling)}, {action:'load',kg:20,reason:'ceiling'});
const extra=input();
extra.extras=[sample(2,[10,9,10])];
delete extra.extras[0].h.programId;
assert.equal(decide(extra).action,'reps');
extra.extras[0].logs[0].feel='hard';
assert.equal(decide(extra).action,'hold');
extra.attempts.pop();
assert.equal(decide(extra).action,'hold');
for(const weeks of [4,8,12]){
  const x=input();
  const counts=[8,8,8];
  const outcomes={};
  x.attempts=[];
  for(let week=0;week<weeks;week++){
    for(let dayIndex=0;dayIndex<2;dayIndex++){
      x.now=now+(week*7+dayIndex*3)*day;
      x.phase=week===0?'base':week===weeks-1?'review':'progress';
      const min=Math.min(...counts);
      x.decision=min===12?{state:'load'}:{state:'reps',target:min+1};
      const result=decide(x);
      outcomes[result.action]=(outcomes[result.action]||0)+1;
      if(result.action==='reps')counts[result.slot-1]=result.target;
      const record=sample((now-x.now)/day,[...counts]);
      x.attempts=[...x.attempts,record].slice(-2);
    }
  }
  assert(outcomes.reps>0 && outcomes.hold>=4);
  assert.equal(!!outcomes.load,weeks===12);
  console.log(JSON.stringify({weeks,outcomes,finalReps:counts}));
}
console.log(Object.keys(guards).length+' vetoes, four independent decision examples passed.');
