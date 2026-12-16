'use strict';
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const html = fs.readFileSync(path.resolve(process.argv[2] || path.join(__dirname,'../../..'),'index.html'),'utf8');
const source = html.slice(html.indexOf('function strideCycleLiveTarget('),html.indexOf('function strideCycleTargetText('));
const original = {action:'reps',slot:2,target:11,kg:20};
const registry = {d:{},safeAvailable:()=>true,exercisePresent:()=>true,coachScreenAllows:()=>true,
  strideRecentHealthSignal:()=>false,eventContext:()=>({stage:'none'}),gymName:()=>'Fictive',
  strideCycleTargetForRow:()=>({...original})};
const target = vm.runInNewContext(source+'\nstrideCycleLiveTarget',registry);
const program = {id:'programme'};
for(const [name,patch] of Object.entries({
  matching:{}, differentProgram:{programId:'Autre'}, changedVenue:{gym:'Autre'},
  interrupted:{partial:true}, shortened:{shortened:true}, shared:{isSharedWorkout:true},
  visitedOtherStation:{resumeEvents:[{fromGym:'Autre',toGym:'Fictive'}]},
  difficult:{logs:[{k:'row',feel:'hard',kg:20}]}, pain:{logs:[{k:'row',feel:'pain',kg:20}]},
  selfReducedLoad:{logs:[{k:'row',feel:'normal',kg:15}]},
  distinctExercise:{logs:[{k:'press',feel:'hard',kg:30}]}
})){
  const active={programId:program.id,gym:'Fictive',...patch};
  const dose={cycleTarget:original};
  const snapshot=JSON.stringify([active,dose]);
  assert.equal(target(active,program,'row',dose,0).action,
    ['matching','distinctExercise'].includes(name)?'reps':'hold',name);
  assert.equal(JSON.stringify([active,dose]),snapshot);
}
registry.d.coachRestrictions=['restriction'];
assert.equal(target(null,program,'row',{cycleTarget:original},0).action,'hold');
registry.d.coachRestrictions=[];
registry.strideCycleTargetForRow=()=>({...original,target:10});
assert.equal(target(null,program,'row',{cycleTarget:original},0).action,'hold');
console.log('13 live-context checks passed, including same-exercise hard/pain, changed load and changed dose.');
