'use strict';
const fs=require('node:fs'),path=require('node:path');
const root=process.argv[2]||path.resolve(__dirname,'..');
const raw=['index.html','stride-session-ui.js'].map(x=>fs.readFileSync(path.join(root,x),'utf8')).join('\n');
const functions=["strideCommitRecoveryEdit","strideOfficialRestHealthBlocked","strideRestProgramContext","strideRestProgramCandidates","strideApplyRestInsert","strideActiveRestSlots","strideActiveRestRows","strideRestCanWait","strideRestExtraSetContext","strideSelectedRestExtra","strideFinishExerciseRest","strideFinalExtraContext","strideAddFinalExtraSet","strideWorkoutProgress","strideRestWithinExercise"].map(name=>{
 const match=raw.match(new RegExp('function '+name+'\\([^\\n]*?\\)\\{[\\s\\S]*?\\n\\}'));
 if(!match)throw Error('Missing function: '+name);
 return match[0];
}).join('\n');
const tests=String.raw`
let count=0;
function eq(got,want,label){
 if(JSON.stringify(got)!==JSON.stringify(want))throw Error(label+': '+JSON.stringify(got)+' != '+JSON.stringify(want));count++;
}
const now=Date.now(),dose={sets:2,reps:'8–12',rest:80,minutes:5};
const E=Object.fromEntries(['press','row','leg','kick','absent','abandoned','noBudget','cool'].map(k=>[k,[k]])),equipmentDeps={absent:['machine']};
let a,d,profiles,page='train',saved=null,fail=false,blocked=false,renderCount=0,mode='classic',backupThrows=false,queues=[];
const window={StrideBackupPilot:{queue(){queues.push(['backup',a.plan.includes('kick'),saved.items[profiles.current].data.active.plan.includes('kick')]);if(backupThrows)throw Error('offline');}},StrideGooglePilot:{queue(){queues.push(['google',a.plan.includes('kick'),saved.items[profiles.current].data.active.plan.includes('kick')]);}},OneStrideAccount:{queue(){queues.push(['account',a.plan.includes('kick'),saved.items[profiles.current].data.active.plan.includes('kick')]);}}};
const localStorage={setItem(key,value){if(fail)throw Error('quota');saved=JSON.parse(value);}},profileKey='fixtures';
const recordedSessions=()=>d.history;
const document={querySelector:()=>null},strideCoachRevision='x',strideJunior=()=>mode==='minor',isTimed=k=>k==='cool',strideTimedSeries=()=>false,
 strideSeriesLogged=l=>l.reps>0,exerciseDose=k=>a.prescription[k],strideRestExtraAdvice=()=>({blocked,warnings:[]}),
 strideRecordSetAdjustment=(active,k,prior,n)=>{active.prescription[k]={...prior,sets:n};},
 render=()=>{renderCount++;},save=()=>{localStorage.setItem(profileKey,JSON.stringify(profiles));},
 strideRouteFixed=isTimed,strideAtHome=()=>false,gymName=()=>'Fictif',coachScreenAllows=()=>true,
 readinessState=()=>({level:'ready',factor:1}),strideRecentHealthSignal=()=>false,strideInterruptedForHealth=()=>false,
 muscleFor=()=>true,safeAvailable=()=>true,exercisePresent=k=>k!=='absent',
 strideRouteProgramAt=(p,i)=>({valid:true,plan:i===0?['press','row']:['kick','absent','abandoned','noBudget']}),
 strideSeriesBudget=(p,pool)=>pool.filter(k=>k!=='noBudget').map(k=>({k,...dose})),
 weeklyCounts=()=>({}),recentMuscles=()=>new Set(),externalExposure=()=>({muscles:[],hard:false}),hardFatigue=()=>false,
 eventContext=()=>({factor:1}),muscleCredits=()=>({legs:1}),esc=x=>x,strideExerciseTitle=k=>k,
 stridePreviewExercise=k=>'@'+k+'@',strideRouteDose=()=>'',journalExercises=()=>[{k:'press',status:'complete'},{k:'abandoned',status:'partial'}];
function init({i=0,n=1,plan=['press','row','leg'],logsKey='press',completed=n,ready=now+80000}={}){
 a={programId:'fictif',coachRevision:'x',start:now-60000,plannedMinutes:45,i,s:n,plan:[...plan],originalPlan:[...plan],rest:ready,skips:['abandoned'],
    logs:Array.from({length:completed},()=>({k:logsKey,status:'complete',reps:9})),
    prescription:Object.fromEntries(plan.map(k=>[k,{...dose}])),
    originalPrescription:Object.fromEntries(plan.map(k=>[k,{...dose}]))};
 d={active:a,program:{id:'fictif',frequency:2,completed:0,total:10},history:[{unchanged:true}]};
 profiles={current:'test',items:{test:{data:d},other:{data:{keep:true}}}};
 blocked=fail=backupThrows=false;queues=[];mode='classic';page='train';
 return a;
}
const keep=()=>[d.program,d.history,a.originalPlan,a.logs], snapshot=()=>JSON.stringify(keep());
init();let c=strideRestExtraSetContext(a,now);
eq([c.within,c.completed,c.target],[true,1,3],'série en cours');
a.restSetChoice={...c,a:undefined};const dl=a.rest;
eq(a.rest,dl,'choix conserve chrono');
strideFinishExerciseRest(a);
eq([a.i,a.s,a.prescription.press.sets,a.logs.length,a.rest],[0,1,3,1,0],'reprise intra sans log');
init({i:1,n:0,completed:2});c=strideRestExtraSetContext(a,now);a.restSetChoice={...c,a:undefined};
eq([c.within,c.i,c.target],[false,0,3],'repos inter-exercices');
strideFinishExerciseRest(a);
eq([a.i,a.s,a.prescription.press.sets,a.logs.length],[0,2,3,2],'reprise inter sans log');
init({i:1,n:0,completed:2});c=strideRestExtraSetContext(a,now);a.restSetChoice={...c,a:undefined};const before=snapshot(),until=a.rest;
eq(strideRestProgramCandidates(a).map(x=>x.k),['kick'],'mouvement prescrit, disponible, pas passé, budget');
eq(strideApplyRestInsert(a,'kick'),true,'insère sur repos inter');
eq([a.plan,a.i,a.rest,a.restSetChoice.next],[['press','kick','row','leg'],1,until,'kick'],'position et chrono');
eq(snapshot(),before,'aucune modification programme, historique, plan d’origine ou séries');
eq(strideApplyRestInsert(a,'kick'),false,'doublon interdit');
eq(saved.items.other.data.keep,true,'autre profil préservé');
eq(queues,[['backup',true,true],['google',true,true],['account',true,true]],'queues auxiliaires après écriture et publication');
eq(strideActiveRestSlots(a),[1,2,3],'seuls les exercices futurs sont éditables entre deux exercices');
eq(strideActiveRestRows(a,{plan:a.plan}).includes('✓ Passé · partiel'),true,'passé différent de terminé');
init();eq(strideActiveRestSlots(a),[1,2],'exercice courant verrouillé');
eq(strideApplyRestInsert(a,'kick'),true,'insère pendant repos intra');
eq(a.plan,['press','kick','row','leg'],'immédiatement après exo courant');
init();fail=true;const pre=JSON.stringify(a);
eq(strideApplyRestInsert(a,'kick'),false,'quota local');
eq(JSON.stringify(a),pre,'aucune mutation RAM sur échec');
eq(queues,[],'aucune queue si stockage canonique refusé');
init();backupThrows=true;eq(strideApplyRestInsert(a,'kick'),true,'échec auxiliaire sans annulation du local');
eq(queues,[['backup',true,true],['google',true,true],['account',true,true]],'queues indépendantes');
init();a.once={shared:true};eq(strideRestProgramCandidates(a),[],'partagée/hors programme sans suggestions de programme');
init();d.history=[{end:now-60000,feedback:{stopReason:'pain'},logs:[]}];eq(strideRestProgramCandidates(a),[],'douleur récente selon la règle Officielle');
init();a.skipEvents=[{k:'row',reason:'restriction'}];eq(strideRestProgramCandidates(a),[],'restriction pendant la séance exclut un exercice supplémentaire');
init();a.programId='ancien';eq(strideRestProgramCandidates(a),[],'programme incompatible');
init({plan:['press'],i:1,n:0,completed:2});eq(strideFinalExtraContext(a).target,3,'dernière série ouverte');
const beforeFinal=snapshot();strideAddFinalExtraSet();
eq(snapshot(),beforeFinal,'fin : aucun log ni avancement au clic');
eq([a.i,a.s,a.rest,a.prescription.press.sets],[0,2,0,3],'fin : revient à la vraie série supplémentaire');
strideAddFinalExtraSet();eq(a.prescription.press.sets,3,'appel répété sans double ajout');
init({plan:['press'],i:1,n:0,completed:2});blocked=true;strideAddFinalExtraSet();eq(a.i,1,'garde-fou santé à la fin');
init({plan:['press'],i:1,n:0,completed:1});eq(strideFinalExtraContext(a),null,'dernier mouvement non terminé');
init({plan:['press','cool'],i:1,n:0,completed:2});c=strideRestExtraSetContext(a,now);
eq([c.k,c.next,c.target],['press','cool',3],'dernière série musculaire encore ajoutable avant le retour au calme');
a.restSetChoice={...c,a:undefined};strideFinishExerciseRest(a);
eq([a.plan,a.i,a.s,a.logs.length],[['press','cool'],0,2,2],'retour au calme préservé sans l’avancer');
init({plan:['press','cool'],i:2,n:0,completed:2});
a.logs.push({k:'cool',status:'complete',durationSeconds:120});
eq(strideFinalExtraContext(a),null,'pas de réouverture du retour au calme déjà réalisé');
init();eq(strideWorkoutProgress(a).includes('Exercice 1 sur 3'),true,'progression même gabarit');
return count;
`;
const checks=new Function('structuredClone',functions+'\n'+tests)(structuredClone);
console.log('Coach recovery session actions: '+checks+' assertions passed with fictional active sessions.');