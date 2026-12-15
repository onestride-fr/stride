'use strict';
const {localRecovery}=require('../stride-coach-consolidation.js'), assert=require('node:assert/strict'),test=require('node:test');
const day=86400000,now=200*day;
function fixture(){
 const common={sets:3,rest:75,reps:'10–15',gym:'station',now,programId:'cycle',kind:'upperB',goalSince:160*day};
 const attempt=(at)=>({gym:'station',at,programId:'cycle',kind:'upperB',fatigue:'high',
  baseline:{sets:3,reps:'10-15',rest:75},
  logs:[11,9,8].map((reps,i)=>({kg:18,reps,feel:i?'hard':'normal',setNumber:i+1,status:'complete',gym:'station'}))});
 return {...common,attempts:[attempt(now-10*day),attempt(now-3*day)]};
}
test('real change: one fewer set, no changed inputs',()=>{
 const a=fixture(),before=JSON.stringify(a);
 assert.deepEqual(localRecovery(a),{sets:2,reason:'repeated-dose-miss'});
 assert.equal(JSON.stringify(a),before);
});
const cases={
 fatigueSeule:a=>a.attempts.forEach(x=>x.logs.forEach(z=>z.reps=10)),
 effortSeul:a=>a.attempts[0].fatigue='normal',
 reglageDifferent:a=>a.attempts[0].baseline.rest=60,
 lieuDifferent:a=>a.attempts[0].logs[0].gym='ailleurs',
 chargeDifferent:a=>a.attempts[1].logs.forEach(z=>z.kg=20),
 tentativePartielle:a=>a.attempts[0].interrupted=true,
 douleur:a=>a.attempts[1].health=true,
 douleurSerie:a=>a.attempts[1].logs[1].feel='pain',
 historiqueAncien:a=>a.attempts[0].at=now-24*day,
 memeJour:a=>a.attempts[0].at=a.attempts[1].at-60000,
 autreRole:a=>a.attempts[0].kind='upperA',
 cycleDifferent:a=>a.attempts[0].programId='ancien',
 objectifModifie:a=>a.goalSince=now-7*day,
 seriesDejaAllegees:a=>a.attempts[1].adjusted=true,
 deuxSeries:a=>a.sets=2,
 unilaterale:a=>a.reps='10–15 par côté',
 chargeAssistee:a=>a.attempts[1].logs[1].loadKind='assistance',
 serieIncomplete:a=>a.attempts[0].logs[2].status='partial',
 noFeedback:a=>delete a.attempts[0].fatigue
};
for(const [k,alter] of Object.entries(cases)) test(k,()=>{const a=fixture();alter(a);assert.equal(localRecovery(a),null)});
test('the Coach rule is loaded in the page and kept by the offline worker',()=>{
 const fs=require('node:fs'),path=require('node:path');
 const read=n=>fs.readFileSync(path.resolve(__dirname,'..',n),'utf8');
 const html=read('index.html'),sw=read('sw.js');
 assert.match(html,/<script src="\.\/stride-coach-consolidation\.js\?v=1"><\/script>/);
 assert.match(html,/OneStrideCoachConsolidation\?\.localRecovery\(/);
 assert.match(sw,/['"]\.\/stride-coach-consolidation\.js\?v=1['"]/);
});
