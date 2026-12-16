from pathlib import Path
import sys
p=Path(sys.argv[1]); h=p.read_text()
def change(a,b):
 global h
 assert h.count(a)==1,a
 h=h.replace(a,b)
token='const strideQaOrdinaryVolumeToken={};\n'
helper="""function strideQaOrdinaryEligible(p,now){
 return !!(p?.id&&p.id===d.program?.id&&!d.active&&!strideAtHome()&&!strideJunior()&&strideAge()>=18&&
   d.strideGymConfirmed&&!gyms[d.gym]?.archived&&!p.onceKind&&!p.trial&&!p.closed&&
   coachScreenAllows(d.coachScreen)&&!strideRecentHealthSignal(now)&&readinessState(now).level!=='stop'&&
   !d.coachRestrictions?.length&&!d.movementRestrictions?.length&&!d.painExcluded?.length&&
   eventContext(p,now).stage==='none');
}
function strideQaOrdinaryChoice(spec,mins,p,now=Date.now()){
 if(!strideQaOrdinaryEligible(p,now)||!spec||spec.supplemental||spec.priorityAdvisory||
  ['recovery','endurance','mobility','combined'].includes(spec.kind)||
  !spec.valid&&!['volume_or_time','recovery'].includes(spec.reason))return null;
 if(spec.valid&&((spec.plan||[]).filter(k=>!isTimed(k)).length>1||strideEstimateTarget(spec,mins).short<8))return null;
 const x=coachPrescription(mins,p,now,{strideOrdinaryVolume:strideQaOrdinaryVolumeToken});
 if(!x.valid||x.supplemental||x.kind!==spec.kind||x.priorityAdvisory)return null;
 const strength=(s)=>(s.plan||[]).filter(k=>!isTimed(k)).reduce((n,k)=>n+(s.details[k]?.sets||0),0);
 if(strength(x)<=strength(spec)||!x.plan.filter(k=>!isTimed(k)).every(k=>exercisePresent(k)||!(equipmentDeps[k]||[]).length))return null;
 return {...x,warnings:[...(x.warnings||[]),'Tu as choisi la séance du programme sans l’ajustement consultatif. Garde une charge maîtrisée et arrête en cas de douleur, de malaise ou de fatigue inhabituelle.']};
}
function strideQaOrdinaryStamp(spec,p,mins,now=Date.now()){
 return JSON.stringify([profiles.current,gymName(),p.id,p.completed,localDay(now),mins,
  spec.plan,spec.details,spec.remaining]);
}
"""
change('function strideTrainingChoice(spec,mins,p,now=Date.now()){',token+helper+'function strideTrainingChoice(spec,mins,p,now=Date.now()){')
change("Math.min(opts.chooseTraining?Math.max(1,Math.min(16,goalCap(p,m)+2)-(counts[m]||0)):goalCap(p,m)-(counts[m]||0),Math.ceil", "Math.min(opts.strideOrdinaryVolume===strideQaOrdinaryVolumeToken?Infinity:opts.chooseTraining?Math.max(1,Math.min(16,goalCap(p,m)+2)-(counts[m]||0)):goalCap(p,m)-(counts[m]||0),Math.ceil")
change("let protectRecent=event.stage==='post'||ext.hard&&!separate;tired=protectRecent;", "const ordinaryVolume=opts.strideOrdinaryVolume===strideQaOrdinaryVolumeToken&&strideQaOrdinaryEligible(p,now);let protectRecent=!ordinaryVolume&&(event.stage==='post'||ext.hard&&!separate);tired=protectRecent;")
change("const strideLowerOptions={qaColdCeil,", "const strideLowerOptions={strideOrdinaryVolume:ordinaryVolume?strideQaOrdinaryVolumeToken:null,qaColdCeil,")
change(" const shortSummary=strideProgramShortTrainingLabel(spec,target);"," const shortSummary=strideProgramShortTrainingLabel(spec,target);\n const normalOption=!future&&strideQaOrdinaryChoice(spec,target,p);")
change("+consolidationNote+(!future?strideNextProgression(p,spec):'')", "+(normalOption?'<p data-stride-normal-program-choice>Avant de démarrer, tu peux choisir la séance du programme · ≈ '+Math.round(strideEstimateTarget(normalOption,target).planned)+' min.</p>':'')+consolidationNote+(!future?strideNextProgression(p,spec):'')")
change("const choice=spec.trainingChoice,rec=", "const ordinary=spec.strideNormalChoice,choice=spec.trainingChoice,rec=")
change("+(spec.reason==='restriction'&&!strideJunior()", "+(ordinary?.shortStamp?'<button type=\"button\" data-stride-ordinary-short>Faire la version courte · ≈ '+ordinary.shortMinutes+' min</button>':'')+(ordinary?'<p data-stride-ordinary-option>Le volume récent ou la récupération donnent un conseil, pas un délai d’attente.</p><button type=\"button\" data-stride-ordinary-launch>Faire la séance du programme · ≈ '+ordinary.minutes+' min</button>':'')+(spec.reason==='restriction'&&!strideJunior()")
change(" if(spec.confirmedRollingVolume&&d.program)strideRecheckVolumeBinding", " if(ordinary){const apply=dlg.querySelector('[data-stride-ordinary-launch]');apply.onclick=()=>{dlg.remove();start('ordinary',partialChoice,ordinary.stamp);};const short=dlg.querySelector('[data-stride-ordinary-short]');if(short)short.onclick=()=>{dlg.remove();start('ordinary-short',partialChoice,ordinary.shortStamp);};}\n if(spec.confirmedRollingVolume&&d.program)strideRecheckVolumeBinding")
change("const choice=allowRecovery==='priority_independent'?null:strideTrainingChoice(prescription,mins,planning);", """const ordinary=allowRecovery==='priority_independent'?null:strideQaOrdinaryChoice(prescription,mins,planning);
const choice=allowRecovery==='priority_independent'?null:strideTrainingChoice(prescription,mins,planning);
if(ordinary&&(!allowRecovery||['ordinary','ordinary-short'].includes(allowRecovery))){
 const stamp=strideQaOrdinaryStamp(ordinary,planning,mins),menu={...prescription,trainingChoice:choice,strideNormalChoice:{stamp,minutes:Math.round(strideEstimateTarget(ordinary,mins).planned),shortStamp:prescription.valid?strideQaOrdinaryStamp(prescription,planning,mins):null,shortMinutes:prescription.valid?Math.round(strideEstimateTarget(prescription,mins).planned):0}};
 if(allowRecovery==='ordinary-short'&&menu.strideNormalChoice.shortStamp===priorityExpectation){allowRecovery='ordinary-accepted';}
 else if(allowRecovery==='ordinary'&&priorityExpectation===stamp){prescription=ordinary;allowRecovery='ordinary-accepted';}
 else return showLaunchAdvice(menu,decision);
}else if(['ordinary','ordinary-short'].includes(allowRecovery))return showLaunchAdvice(prescription,decision);
""")
# The stock advice condition must not open the same modal again after acceptance.
change("}else if(choice){showLaunchAdvice({...prescription,trainingChoice:choice},decision);return}","}else if(choice&&allowRecovery!=='ordinary-accepted'){showLaunchAdvice({...prescription,trainingChoice:choice},decision);return}")
change("(choice||rec?'Ton coach conseille une récupération':'Séance non disponible')","(ordinary?'Choisis ta séance':choice||rec?'Ton coach conseille une récupération':'Séance non disponible')")
change(":'Le coach vérifiera les conditions avant de lancer.';\n }\n choice.addEventListener",":'Le coach vérifiera les conditions avant de lancer.';\n  const ordinary=advance?null:strideQaOrdinaryChoice(spec,target,program);\n  if(ordinary)label.textContent+=' · Tu peux choisir la séance du programme : ≈ '+Math.round(strideEstimateTarget(ordinary,target).planned)+' min.';\n }\n choice.addEventListener")
p.write_text(h)
