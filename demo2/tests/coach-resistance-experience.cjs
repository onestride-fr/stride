'use strict';
const {test}=require('node:test'),a=require('node:assert/strict'),{needsTechnique}=require('../stride-coach-resistance-experience.js');
const build=()=>({declaration:'new',station:'Salle témoin',attempts:[1,2].map(()=>({gym:'Salle témoin',target:{reps:'8–10',sets:3},difficulty:'normal',
 logs:[1,2,3].map(setNumber=>({gym:'Salle témoin',reps:9,kg:15,setNumber,status:'complete',feel:'normal'}))}))});
test('deux réalisations comparables ouvrent la prescription habituelle sans changer le niveau',()=>a.equal(needsTechnique(build()),false));
test('le silence ne déduit rien',()=>a.equal(needsTechnique({attempts:[]}),false));
for(const [title,mutate] of Object.entries({
 pas_historique:x=>x.attempts=[],
 une_exposition:x=>x.attempts.pop(),
 lieu_non_confirme:x=>delete x.station,
 lieu_different:x=>x.attempts[0].logs[0].gym='Autre',
 ancienne_seance_interrompue:x=>x.attempts[0].interrupted=true,
 ressenti_difficile:x=>x.attempts[0].hard=true,
 sous_la_cible:x=>x.attempts[0].logs[0].reps=7,
 cible_non_connue:x=>delete x.attempts[0].target,
 retour_apres_pause:x=>{x.declaration='returning';x.attempts=[];},
 exercice_remplace:x=>x.attempts[1].replaced=true,
 serie_non_comparable:x=>x.attempts[0].logs[0].setNumber=3,
 série_non_validée:x=>x.attempts[1].logs[1].status='partial'
}))test(title,()=>{const x=build();mutate(x);const before=JSON.stringify(x);a(needsTechnique(x));a.equal(JSON.stringify(x),before);});
test('des séries courtes déjà prescrites et maîtrisées ne renvoient pas en introduction technique',()=>{
 const x=build();x.attempts[1].target.reps='5–7';x.attempts[1].logs.forEach(z=>z.reps=7);
 a.equal(needsTechnique(x),false);
});
