'use strict';
const fs=require('node:fs'),path=require('node:path');
const html=fs.readFileSync(process.argv[2],'utf8');
const chunks=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(x=>x[1]);
for(const inline of chunks)new Function(inline);
const script=chunks.join('\n');
const checks=(function(script){

const journal=script.slice(script.indexOf("function journalDuration("),script.indexOf("function sessionDetail("));
const holds=script.slice(script.indexOf("function strideTimedSeries("),script.indexOf("function strideHoldSeconds("));
const h=new Function("const E={bike:['Vélo'],press:['Chest Press'],row:['Row'],lat:['Lat'],cardio:['Cardio']};function isTimed(k){return ['bike','cardio'].includes(k)}\n"+holds+journal+"\nreturn {journalExercises,journalDuration}")();
let checks=0;function ok(x,m){if(!x)throw Error(m);checks++}
const x={plan:['bike','press','row'],prescription:{bike:{minutes:6},press:{sets:2},row:{sets:3}},logs:[{k:'bike',durationSeconds:60,feel:'normal'},{k:'press',reps:8,kg:0,feel:'normal'},{k:'press',reps:10,kg:3,feel:'normal'}],partial:true,shortened:true,feedback:{stopReason:'time'}};
let j=h.journalExercises(x);ok(j[0].status==='partial'&&j[0].actual===60&&j[0].target===360&&j[0].reasons.some(r=>r.includes('Chronomètre')),'old screenshot');ok(j[1].status==='complete','completed strength');ok(j[2].status==='skipped'&&j[2].reasons.includes('Manque de temps / imprévu'),'remaining exercises');
let y={...x,logs:[{k:'bike',durationSeconds:360,plannedSeconds:360,status:'complete'},{k:'press',reps:10,kg:3,status:'complete'}],skips:['press'],skipEvents:[{k:'press',reason:'abandon',note:'Manque de temps'}]};
j=h.journalExercises(y);ok(j[0].status==='complete','finished timer');ok(j[1].status==='partial'&&j[1].reasons.includes('Manque de temps'),'partial abandon');
j=h.journalExercises({plan:['row'],originalPlan:['press'],prescription:{press:{sets:2},row:{sets:2}},logs:[{k:'row',reps:10},{k:'row',reps:10}],skipEvents:[{k:'press',reason:'replacement',replacement:'row'}]});ok(j[0].status==='skipped'&&j[0].reasons.includes('Remplacé par Row'),'replacement logged');ok(j[1].status==='complete','replacement finished');
j=h.journalExercises({plan:['bike'],prescription:{bike:{minutes:6}},logs:[{k:'bike',feel:'normal'}]});ok(j[0].status==='unknown','legacy unknown duration');
j=h.journalExercises({plan:['bike'],prescription:{bike:{minutes:6}},logs:[{k:'bike',durationSeconds:10,status:'partial',reason:'session_stopped'}],feedback:{stopReason:'fatigue'}});ok(j[0].status==='partial'&&j[0].reasons.includes('Fatigue'),'stopped cardio');
j=h.journalExercises({originalPlan:['press','lat'],plan:['press'],prescription:{press:{sets:1},lat:{sets:1}},logs:[{k:'press',reps:10}],skipEvents:[{k:'lat',reason:'duration_reduced'}]});ok(j[1].status==='skipped'&&j[1].reasons.includes('Durée de séance réduite'),'trimmed plan');
j=h.journalExercises({plan:['press'],prescription:{press:{sets:1}},logs:[{k:'press',reps:10,feel:'pain',status:'partial',reason:'pain'}]});ok(j[0].status==='partial'&&j[0].reasons.includes('Douleur / inconfort'),'pain not green');
j=h.journalExercises({plan:['press'],prescription:{press:{sets:1}},logs:[{k:'press',reps:10}],skipEvents:[{k:'press',reason:'occupied'}]});ok(j[0].status==='complete','deferred completed');
j=h.journalExercises({plan:['bike'],prescription:{bike:{minutes:6}},logs:[{k:'bike',durationSeconds:0,reason:'pain',feel:'pain'}]});ok(j[0].status==='skipped'&&j[0].reasons.includes('Douleur / inconfort'),'no work cancelled with reason');
j=h.journalExercises({plan:['plank','bike'],prescription:{plank:{sets:2},bike:{minutes:6}},logs:[{k:'plank',status:'complete',durationSeconds:29},{k:'plank',status:'complete',durationSeconds:21},{k:'bike',status:'complete',durationSeconds:395}]});ok(j[0].actual===2&&j[0].status==='complete','planche à la durée par série');ok(j[1].actual===395&&j[1].target===360&&j[1].status==='complete','surtemps vélo conservé');
return checks;

})(script);
console.log(checks+' journal checks passed');
