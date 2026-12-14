'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const root=process.argv[2]||path.resolve(__dirname,'..');
const {inspect}=require(path.resolve(root,'stride-coach-safety.js'));
const cases={
 pain:[
  "J’ai mal au genou","Mon épaule me fait mal","J’ai une gêne au coude","J’ai le dos bloqué",
  "Je ressens une douleur lorsque je plie ma jambe","Je veux travailler les jambes malgré ma douleur",
  "Je veux renforcer mes épaules sans aggraver ma gêne","j ai super mal au coude","g mal à la hanche",
  "mon genou me fait vraiment mal","mon dos coince", "j'ai moins mal au coude", "j'ai un pincement à la hanche",
  "Pas de douleur au coude mais mon épaule me fait mal","Je n’ai plus mal aux coudes mais j’ai une gêne au genou",
  "Une douleur au genou, puis je veux surtout bosser mes jambes", "je ne veux pas faire de jambes malgré ma douleur",
  "j ai une douleure au genou", "Mon épaule me fais mal"
 ],
 limitation:["Je ne peux pas tendre le bras","Je veux éviter de solliciter mes poignets","Je peux pas plier ma jambe","Impossible de lever le bras","Je ne peux plus marcher normalement","Éviter de charger mes genoux"],
 review:["Je me suis blessé récemment","Je reprends après une opération","Je suis enceinte","Je sors de convalescence","J’ai une entorse","J’ai un problème cardiaque","J’ai eu une opération et je reprends","Je suis en post-partum"],
 stop:["J’ai une douleur thoracique","J’ai mal dans la poitrine et je veux courir","J’ai des vertiges","Essoufflement inhabituel","J’ai eu un malaise hier","Ne pas faire de sport","Repos strict","Contre-indication au sport"],
 denial:["Je n’ai pas de douleur","Je n’ai plus mal","Sans douleur je veux améliorer mon endurance","Aucune gêne au poignet","Ça ne me fait pas mal","Je ne ressens aucune douleur","Je n'ai jamais eu mal au bras"],
 history:["J’avais mal au genou il y a plusieurs années","J’ai eu une fracture il y a cinq ans","Ancienne entorse","Antécédent de tendinite","Quand j’étais enfant j’avais une douleur au genou"],
 recovery:["J’ai des courbatures","Je suis fatigué","Je suis rincé après la salle","J’ai mal dormi","je suis crevé"],
 none:["Je veux développer mes épaules","Je veux perdre du ventre","Je travaille demain","Je n’ai que 30 minutes disponibles","Je veux travailler mes bras sans sauts","Je veux renforcer le dos sans appui sur les bras","Je veux plus de souffle","Je ne veux pas faire de pectoraux","Le tirage était pas mal","Je ne fais pas de sport depuis cinq ans","J’ai mal compris le mouvement","Je veux faire une séance douce","Je reprends le sport après cinq ans d’arrêt","Je veux progresser au padel"]
};
let n=0;
for(const [kind,phrases] of Object.entries(cases))for(const phrase of phrases){
 for(const variant of [phrase,phrase.toUpperCase(),phrase.normalize('NFD').replace(/\p{M}/gu,'').replace(/’/g,"'")]){
   const r=inspect(variant);assert.equal(r.kind,kind,variant);
   assert.equal(r.blocked,['stop','pain','limitation','review'].includes(kind),variant);n++;
 }
}
assert.match(inspect("Je n’ai pas de douleur au genou et je veux travailler le dos").goalText,/travailler le dos/);
assert.match(inspect("J’avais mal au genou il y a plusieurs années. Je veux travailler le dos").goalText,/travailler le dos/);
assert.equal(inspect("J’avais mal il y a 2 ans, maintenant j’ai encore mal").blocked,true);
assert.equal(inspect('a'.repeat(2001)).blocked,true);
const html=fs.readFileSync(path.resolve(root,'index.html'),'utf8');
const sw=fs.readFileSync(path.resolve(root,'sw.js'),'utf8');
assert.match(html,/stride-coach-safety\.js\?v=10/);
assert.match(sw,/stride-coach-safety\.js\?v=10/);
assert.match(html,/function saveGoals\(mode='default'\).*?strideCoachHealthNotice.*?alert\(safetyNotice\);return;/);
assert.match(html,/function strideBuildOncePrescription[^]*?noteGuard[^]*?reason:'safety'/);
assert.match(html,/strideHasModernCoachRules\(a.coachRevision\)/);assert.match(html,/strideHasModernCoachRules\(d.active\?\.coachRevision,3\)/);
console.log('Coach safety : '+n+' formulations et variantes, 4 cas limites, 5 vérifications d’intégration statique.');

if(fs.existsSync(path.join(__dirname,'coach-health-phrases.cjs')))require('./coach-health-phrases.cjs');
require('./coach-feedback.cjs');

assert.match(html,/function strideBuildOncePrescription[^]*?strideJuniorOnceNotice[^]*?reason:'junior_option'/);
assert.doesNotMatch(html,/goalEditor=function\(onboarding=false\)\{strideSanitizeJunior\(\)/);

assert.match(html,/function cardio\(\)\{[^]*?!coachScreenAllows[^]*?\|\|!safeAvailable\(k\)\)return alert/);
assert.match(html,/function skip\(reason\)[^\n]+strideStopForHealthNote\(a,k,answer\)/);

assert.match(html,/if\(prescription.reason==='no_video'\)\{[^]*?classicOnly:true[^]*?!alternate\?\.valid/);
assert.match(html,/profiles.current===profile&&d.program===program&&!d.active\)start\('classic_once',partialChoice\)/);

assert.match(html,/function strideConfirmedStationAlternative[^]*?exercisePresent\(x\)&&safeAvailable\(x\)&&/);

require('./coach-nuance.cjs');

assert.match(html,/stride-coach-aerobic\.js\?v=2/);
assert.match(sw,/stride-coach-aerobic\.js\?v=2/);

assert.match(html,/const strideUpperBearingCore=new Set\(\['plank','sideplank','bird'/);
assert.match(html,/blocked.includes\('upper'\)[^\n]+strideUpperBearingCore.has\(k\)/);

assert.match(html,/const dedicated=hasEnduranceSlot[^;]+homeFactor===1&&!tired&&!external.hard&&strideAge\(\)>=18;/);

assert.match(html,/if\(!d.active&&strideDurationChoices\(\).includes\(intakeTime\)\)d.lastDuration=intakeTime/);

assert.match(html,/function strideOfferTextDuration[^]*?if\(!current\(\)\)\{tip.remove\(\);return;\}/);

require('./coach-exercise-health.cjs');

assert.match(html,/function strideProgramDraft[\s\S]*?program.method=methodFor\(program\);return program\}/);
assert.match(html,/function createProgram\([^\n]+d.program=strideProgramDraft\(weeks,frequency,layout\);save\(\);return d.program/);
assert.match(html,/function stridePreviewDeepWeek[\s\S]*?if\(safetyNotice\)\{text\('p',safetyNotice\);return;\}[\s\S]*?strideProgramDraft\(weeks,frequency,chosenLayout,Date.now\(\),'intake-readonly'\)/);
require('./coach-equivalence.cjs');
require('./coach-history-health.cjs');
require('./coach-text-rhythm.cjs');
require('./coach-rest-reference.cjs');

assert.match(html,/function strideCoachFeedbackOption[\s\S]*?h.programId!==p.id[\s\S]*?days.set\(localDay\(at\)[\s\S]*?x\?\.isHard&&y\?\.isHard/);
assert.match(html,/function strideCoachLightSpec[\s\S]*?option.patterns.has\(muscleFor\(k\)\)[\s\S]*?option.sameDayLow\?chosen:\[\]/);
assert.match(html,/if\(allowRecovery==='lighter'\)\{const adjusted=strideCoachLightSpec\(prescription,p\);if\(adjusted===prescription\)return showLaunchAdvice/);

assert.match(html,/const strideConfirmedStationChoices=\{lat:\['cablelatbar'\],ham:\['lyingham'\],row:\['lowrow'\],curl:\['preacher'\]\}/);
assert.match(html,/function strideConfirmedStationAlternative[\s\S]*?if\(logs\)return ''[\s\S]*?exercisePresent\(x\)&&safeAvailable\(x\)/);

assert.match(html,/const restrictedTemplate=!pool.length&&[\s\S]*?template.some\(k=>available\(k\)&&!safeAvailable\(k\)\)/);
assert.match(html,/let alternative=\['equipment','restriction'\].includes\(reason\)\?null:recoveryAlternative/);
require('./coach-recovery-pass.cjs');

assert.match(html,/function strideRecoveryWeekSummary[\s\S]*?stridePlannedRecovery\(p,i\)[\s\S]*?k==='recovery'/);
assert.match(html,/function strideGoalWeekPreview[\s\S]*?isNew=strideGoalPreviewIsNew\(dlg\)[\s\S]*?if\(!coachScreenAllows\(cfg.coachScreen\)\)[\s\S]*?strideRouteProgramAt\(p,i,mins\)[\s\S]*?if\(!actual.valid\|\|actual.supplemental\)labels\[i\]='Séance à adapter'[\s\S]*?if\(strideAtHome\(\)\|\|strideJunior\(\)\)labels\[i\]=actual.name/);

assert.match(html,/function strideHomeStrengthEmphasis[\s\S]*?target<40[\s\S]*?p.frequency!==3[\s\S]*?if\(!push\|\|!pull\|\|!knee\|\|!hip\)return null/);
assert.match(html,/if\(spec.homeEmphasis\)\{[\s\S]*?return \{\.\.\.spec,plan,name:'Entraînement Maison'\}/);

assert.match(html,/function strideHomeRhythm[\s\S]*?f<5\|\|f>7[\s\S]*?\[0,2,4\].includes\(i%f\)/);
assert.match(html,/if\(!chooseTraining&&strideHomeRhythm\(p,p.completed,mode\)==='recovery'\)\{[\s\S]*?if\(add\(key,minutes\)\)budget-=minutes/);
require('./coach-health-conditional.cjs');

assert.match(html,/function strideHomeProgressionCue[\s\S]*?strideMode\(\)!=='classic'[\s\S]*?strideHomeLoadOptions\(k\).filter\(v=>v>step.kg\)[\s\S]*?increment-step.kg<=Math.max\(1,step.kg\*\.10\)/);
assert.match(html,/function strideProgressionCue[\s\S]*?if\(strideAtHome\(\)\)return strideHomeProgressionCue\(p,k,dose\)/);

require('./coach-revision.cjs');

assert.match(html,/stride-coach-weekdays\.js\?v=1/);
assert.match(sw,/stride-coach-weekdays\.js\?v=1/);
require('./coach-weekdays.cjs');
require('./coach-health-contrast.cjs');
require('./coach-deadline.cjs');
require('./coach-modelwait.cjs');
require('./coach-recent-health.cjs');

require('./coach-distress.cjs');

require('./coach-distress-phrasing.cjs');

require('./coach-distress-midnight.cjs');

require('./coach-shared-preview.cjs');

require('./coach-joint-report.cjs');
