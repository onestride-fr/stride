const assert=require('node:assert/strict');
const E={row:['Row'],lowrow:['Low Row'],lat:['Lat Pulldown'],cablelatbar:['Tirage vertical poulie'],pullover:['Pullover'],bike:['Vélo'],shoulder:['Shoulder Press']};
const movementPatterns={row:'pullH',lowrow:'pullH',lat:'pullV',cablelatbar:'pullV',pullover:'pullover',shoulder:'pushV'};
const equipmentDeps={cablelatbar:['highpulley','latbar']};
const d={strideGymConfirmed:true},gyms={test:{present:[],absent:[]}};
let h=false,j=false,restr=[];
const strideAtHome=()=>h,strideJunior=()=>j,gymName=()=>'test',exercisePresent=k=>gyms.test.present.includes(k);
const equipmentAvailable=x=>!gyms.test.absent.includes('eq_'+x),isTimed=k=>k==='bike',muscleFor=k=>k==='shoulder'?'shoulders':Object.hasOwn(movementPatterns,k)?'back':null;
const safeAvailable=k=>!gyms.test.absent.includes(k)&&!(equipmentDeps[k]||[]).some(dep=>!equipmentAvailable(dep))&&!restr.includes(k);
const strideExerciseTitle=k=>E[k][0],esc=x=>x.replace(/</g,'&lt;');
function strideBackCoveragePreview(p,spec){
 if(!p||p.onceKind||p.trial||d.active||strideAtHome()||strideJunior()||
    !spec?.valid||spec.supplemental||!Array.isArray(spec.plan)||
    !['upperA','upperB','fullA','fullB','lowerFocus','pull'].includes(spec.kind)||
    ![p.focus,...(p.secondary||[])].includes('back'))return '';
 const direct=k=>!isTimed(k)&&muscleFor(k)==='back';
 const actual=spec.plan.filter(k=>direct(k)&&Number(spec.details?.[k]?.sets)>0);
 const suspected=actual.filter(k=>!exercisePresent(k));
 const render=(state,notice)=>'<p data-stride-back-evidence="'+state+'">'+esc(notice)+'</p>';
 // Existing CH15/CH23 material notices and strict 2-day advisory carry their own detail.
 if(!actual.length&&((spec.warnings||[]).some(w=>w.startsWith('Matériel déclaré : ')&&/dos/.test(w))||
    spec.priorityAdvisory?.notice?.includes('(dos)')))return '';
 if(suspected.length){
  const names=new Intl.ListFormat('fr',{style:'long',type:'conjunction'}).format(suspected.map(strideExerciseTitle));
  return render('presumed','Pour le dos, à vérifier sur place : '+names+'. '+(suspected.length===actual.length
    ?'Le travail direct prévu dépend de ce matériel.':'Le reste du travail direct prévu ne dépend pas de ces postes.'));
 }
 if(actual.length){
  return actual.every(k=>movementPatterns[k]==='pullover')
    ?render('extension','Le dos travaille ici par extension d’épaule, sans tirage horizontal ni vertical prévu.')
    :'';
 }
 const inventory=gyms[gymName()],confirmedRoom=d.strideGymConfirmed===true&&inventory&&!inventory.archived;
 const keys=Object.keys(E).filter(k=>direct(k)&&!k.startsWith('stride'));
 const declared=confirmedRoom&&keys.length&&keys.every(k=>(inventory.absent||[]).includes(k)||
   (equipmentDeps[k]||[]).some(dep=>!equipmentAvailable(dep)));
 const candidate=confirmedRoom&&keys.some(k=>exercisePresent(k)&&safeAvailable(k));
 const reason=declared?'Le matériel enregistré pour ce travail est déclaré absent dans cette salle. ':
   candidate?'Il existe du matériel confirmé et compatible, mais aucun exercice ciblé n’est prévu sur ce créneau. ':
   'Aucun poste compatible n’est confirmé pour ce travail dans l’inventaire actuel. ';
 return render(declared?'absent':candidate?'not-planned':'not-confirmed',
   'Pas de travail direct du dos prévu sur ce créneau. '+reason+'Les exercices proposés restent accessibles.');
}

const p={focus:'back',secondary:[]},arms={focus:'arms',secondary:[]};
const base=(...plan)=>({valid:true,kind:'upperA',plan,details:Object.fromEntries(plan.map(k=>[k,{sets:2}]))});
const c=(p,s)=>strideBackCoveragePreview(p,s);let n=0;
function has(text,includes){assert.ok(text.includes(includes),{text,includes});n++;}
function none(text){assert.strictEqual(text,'');n++;}
none(c(arms,base('shoulder')));none(c(p,{...base('bike'),kind:'lowerA'}));none(c(p,{...base('bike'),supplemental:true}));
h=true;none(c(p,base('shoulder')));h=false;j=true;none(c(p,base('shoulder')));j=false;
d.active={};none(c(p,base('shoulder')));d.active=null;
gyms.test.present=['row'];none(c(p,base('row')));
has(c(p,base('cablelatbar')),'Le travail direct prévu dépend de ce matériel');
has(c(p,base('row','cablelatbar')),'Le reste du travail direct prévu');
gyms.test.present=['pullover'];has(c(p,base('pullover')),'sans tirage horizontal ni vertical prévu');
gyms.test.present=['row'];has(c(p,base('shoulder')),'data-stride-back-evidence="not-planned"');
restr=['row'];has(c(p,base('shoulder')),'data-stride-back-evidence="not-confirmed"');restr=[];
gyms.test.present=[];gyms.test.absent=['row','lowrow','lat','pullover','eq_highpulley'];
has(c(p,base('shoulder')),'data-stride-back-evidence="absent"');d.strideGymConfirmed=false;
has(c(p,base('shoulder')),'data-stride-back-evidence="not-confirmed"');d.strideGymConfirmed=true;
none(c(p,{...base('shoulder'),warnings:['Matériel déclaré : pas de travail direct pour le dos']}));
none(c(p,{...base('shoulder'),priorityAdvisory:{notice:'Pas de travail direct pour ta priorité (dos)'}}));
console.log(n+' back notice contract checks, fixtures only');
