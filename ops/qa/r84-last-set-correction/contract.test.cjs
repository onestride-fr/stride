'use strict';
const {open,amend}=require('./contract.cjs');
const assert=require('node:assert/strict');
const clone=v=>JSON.parse(JSON.stringify(v));
let checks=0;
function test(name,fn){fn();checks++;console.log('PASS',name);}
const row={setId:'set-2',k:'press',kg:42.5,reps:9,loadKind:'external_load_kg',status:'complete',reason:null,feel:'normal',setNumber:2,date:100,gym:'A',stationId:'A.press',metadata:{origin:'planned'}};
const rest=(fields={})=>({screen:'rest',now:110,ownerId:'adult-fixture',revision:'rev-44',active:{attemptId:'attempt-2',i:0,s:2,restUntil:10000,plan:['press','row'],prescription:{press:{sets:3},row:{sets:3}},currentDraft:{kg:25,reps:11},logs:[{...row,setId:'set-1',kg:40,setNumber:1,date:90},{...row}],...fields},program:{id:'prog',completed:2},history:[{id:'closed-1',logs:[{...row,kg:35}]}],profiles:{another:{settings:{x:1}}},counters:{rest:4}});
const expectRefusal=(v,t,change,reason)=>{const before=clone(v);assert.deepEqual(amend(v,t,change),{ok:false,reason});assert.deepEqual(v,before);};
test('inter-série : charge seulement, autres octets et références logiques intacts',()=>{
 const v=rest(),before=clone(v),p=open(v);assert.equal(p.ok,true);
 const next=amend(v,p.ticket,{kg:47.5});assert.equal(next.ok,true);assert.equal(next.expectedRevision,'rev-44');assert.equal(next.view.revision,'rev-44');
 const expected=clone(v);expected.active.logs[1].kg=47.5;assert.deepEqual(next.view,expected);assert.deepEqual(v,before);assert.equal(next.view.active.logs.length,2);
});
test('inter-exercice : cible le précédent et non la première série du suivant',()=>{
 const v=rest({i:1,s:0});const p=open(v);assert.equal(p.form.exercise,'press');
 const r=amend(v,p.ticket,{reps:12});assert.equal(r.view.active.logs.at(-1).reps,12);assert.deepEqual(r.view.active.currentDraft,{kg:25,reps:11});assert.equal(r.view.active.i,1);
});
test('même mouvement répété plus tard et timestamp égal : l’ID cible le seul dernier',()=>{
 const v=rest({i:2,s:1,plan:['press','row','press']});v.active.logs[0].date=100;v.active.logs[0].setNumber=2;
 const r=amend(v,open(v).ticket,{reps:10});assert.deepEqual(r.view.active.logs.map(z=>[z.setId,z.reps]),[['set-1',9],['set-2',10]]);
});
test('assistance reste une assistance et le poste historique ne change pas',()=>{
 const v=rest();Object.assign(v.active.logs[1],{k:'assistdip',loadKind:'assistance_kg',stationId:'A.dip'});const p=open(v);
 assert.equal(p.form.loadKind,'assistance_kg');const e=amend(v,p.ticket,{kg:35}).view.active.logs[1];
 assert.deepEqual([e.kg,e.loadKind,e.stationId,e.date,e.setId],[35,'assistance_kg','A.dip',100,'set-2']);
});
test('type de charge inconnu et entrée r84 historique sans ID : refus',()=>{
 let v=rest();delete v.active.logs[1].loadKind;assert.equal(open(v).reason,'unknown_or_invalid_logged_load');
 v=rest();delete v.active.logs[1].setId;assert.equal(open(v).reason,'missing_or_ambiguous_series_identity');
 v=rest();v.active.logs[0].setId=v.active.logs[1].setId;assert.equal(open(v).reason,'missing_or_ambiguous_series_identity');
});
test('ancienne tentative avec mêmes programme, mouvement, nombre et date : refus',()=>{
 const v=rest(),t=open(v).ticket,n=clone(v);n.active.attemptId='another-attempt';expectRefusal(n,t,{reps:10},'stale');
});
test('profil différent, révision avancée, nouveau mouvement ou reprise : refus',()=>{
 const v=rest(),t=open(v).ticket;
 for(const n of [{...v,ownerId:'other'},{...v,revision:'rev-45'},{...v,active:{...v.active,i:1}},{...v,active:{...v.active,restUntil:0}}])expectRefusal(n,t,{reps:10},'stale');
});
test('nouveau log ou changement de valeur sans révision : refus additionnel',()=>{
 const v=rest(),t=open(v).ticket,n=clone(v);n.active.logs.push({...row,setId:'set-3'});expectRefusal(n,t,{reps:10},'stale');n.active.logs.pop();n.active.logs[1].kg=20;expectRefusal(n,t,{reps:10},'stale');
});
test('expiration passive sans transition : éditable, le chrono n’est pas écrit',()=>{
 const v=rest(),t=open(v).ticket,n={...v,now:20000};const r=amend(n,t,{reps:11});
 assert.equal(r.ok,true);assert.equal(r.view.active.restUntil,10000);assert.equal(r.view.now,20000);
});
test('après fermeture, interruption, minuteur ou douleur : aucune correction',()=>{
 for(const a of [{closed:true},{partial:true},{restUntil:0}])assert.equal(open(rest(a)).reason,'not_in_rest');
 const v=rest();v.active.logs[1].durationSeconds=10;assert.equal(open(v).reason,'series_not_editable');delete v.active.logs[1].durationSeconds;
 v.active.logs[1].feel='pain';assert.equal(open(v).reason,'series_not_editable');
});
test('annulation, zéro charge, valeurs invalides et no-op',()=>{
 const v=rest(),t=open(v).ticket;
 assert.deepEqual(amend(v,t,{cancel:true}),{ok:true,mutated:false,view:v});
 assert.equal(amend(v,t,{kg:0}).view.active.logs[1].kg,0);
 assert.deepEqual(amend(v,t,{kg:42.5,reps:9}),{ok:true,mutated:false,view:v});
 for(const c of [{kg:Infinity},{kg:-1},{kg:'30'},{reps:0},{reps:51},{reps:2.5}])expectRefusal(v,t,c,'invalid_dose');
 expectRefusal(v,t,{setId:'x'},'invalid_fields');
});
test('ticket invalide et séance archivée : refus sans exception',()=>{
 const v=rest();assert.deepEqual(amend({...v,active:null},{ownerId:v.ownerId},{reps:8}),{ok:false,reason:'stale'});
});
test('reprise depuis le Journal et tentative partagée : hors premier périmètre',()=>{
 for(const a of [{resumedFrom:'closed-1'},{stoppedAt:100},{sharedInviteId:'invite'}])assert.equal(open(rest(a)).reason,'archived_or_shared_origin');
});
test('poids du corps ne peut pas devenir une charge implicite',()=>{
 const v=rest();Object.assign(v.active.logs[1],{kg:0,loadKind:'bodyweight'});const t=open(v).ticket;expectRefusal(v,t,{kg:1},'invalid_dose');assert.equal(amend(v,t,{reps:13}).view.active.logs[1].kg,0);
});
test('RESET-001 r84 : le hash de contenu ne reconnaît plus l’export antérieur à la correction',()=>{
 const {createHash}=require('node:crypto');
 const hash=x=>createHash('sha256').update(JSON.stringify(x)).digest('hex');
 const old=rest(), corrected=amend(old,open(old).ticket,{kg:40}).view;
 const oldPrefix=old.active.logs.map(hash), restartMarker=corrected.active.logs.map(hash);
 assert.equal(oldPrefix[0],restartMarker[0]);assert.notEqual(oldPrefix[1],restartMarker[1]);
 assert.equal(oldPrefix.every((x,i)=>x===restartMarker[i]),false);
 // Expected incompatibility, not an implementation of a RESET fix.
});
console.log(checks+' QA contract scenarios green (no application integration)');
