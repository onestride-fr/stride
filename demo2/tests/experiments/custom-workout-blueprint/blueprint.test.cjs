'use strict';
const assert=require('node:assert/strict'),{test}=require('node:test');
const {validateDraft,nativeReadiness}=require('./blueprint.cjs');
const catalog={press:{mode:'reps'},plank:{mode:'timed'},video:{mode:'video'}};
const availability=(k,v)=>v==='home'?k==='plank':v==='gym';
const row=(occurrence,exercise,series)=>({occurrence,exercise,series,restAfter:60});
const press=row('first','press',[{rest:60,reps:9,kg:18}]);
const draft=(exercises,venueId='gym')=>({version:1,title:'Retour en salle',venueId,exercises,secret:'ignore'});
test('catalogue et inventaire communs, minuteur Maison',()=>{
 assert.throws(()=>validateDraft(draft([press],'home'),catalog,availability),/Exercice/);
 const x=validateDraft(draft([row('core','plank',[{rest:35,seconds:42}])],'home'),catalog,availability);
 assert.deepEqual(x.exercises[0].series,[{rest:35,seconds:42}]);
 assert(!Object.hasOwn(x,'secret'));
});
test('deux occurrences valides mais jamais écrasées par le lecteur actuel',()=>{
 const b=draft([press,row('second','press',[{rest:70,reps:6,kg:24}])]);
 const before=JSON.stringify(b);const x=validateDraft(b,catalog,availability);
 assert.deepEqual(x.exercises.map(z=>z.series[0].kg),[18,24]);
 assert.deepEqual(nativeReadiness(x),{launchable:false,reason:'occurrence_ids_required'});
 assert.equal(JSON.stringify(b),before);
});
test('séries distinctes ou version non intégrée restent en édition',()=>{
 const a=validateDraft(draft([press]),catalog,availability);
 assert.equal(nativeReadiness(a).reason,'adapter_not_integrated');
 const b=validateDraft(draft([row('first','press',[{rest:60,reps:9,kg:18},{rest:60,reps:8,kg:17}])]),catalog,availability);
 assert.equal(nativeReadiness(b).reason,'per_set_dose_required');
 assert.throws(()=>validateDraft(draft([press,press]),catalog,availability),/occurrence/);
 assert.throws(()=>validateDraft(draft([row('v','video',[{rest:10,reps:8}])]),catalog,availability),/Type/);
});
