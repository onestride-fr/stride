from pathlib import Path
import sys
p=Path(sys.argv[1]); h=p.read_text()
def change(a,b):
 global h
 assert h.count(a)==1,a
 h=h.replace(a,b)
helper="""function strideProgramShortTrainingLabel(spec,target){
 if(!spec?.valid||spec.supplemental||strideAtHome()||strideJunior()||['recovery','endurance','mobility'].includes(spec.kind))return '';
 const count=(spec.plan||[]).filter(k=>!isTimed(k)).length,est=strideEstimateTarget(spec,target);
 const notes=spec.warnings||[];
 if(!est.planned||est.short<8||!count)return '';
 const adapted=notes.some(x=>x.startsWith('Tu as choisi le renforcement malgré')||x.includes('récupération prioritaire'));
 const basis=adapted?'Renforcement adapté · volume limité.':'Séance raccourcie : le volume recent et le matériel compatible priment.'.replace('recent','récent');
 return basis+' '+count+' exercice'+(count===1?'':'s')+' de renforcement.';
}
function strideActiveProgrammeNote(a){
 const notes=a.coachNotes||[],warm=notes.find(x=>x.startsWith('Avant le renforcement'));
 if(a.once)return warm||'Séance ponctuelle · hors programme.';
 if(a.supplemental)return 'Récupération douce · hors progression du programme.';
 if(a.sessionKind==='recovery')return 'Récupération prévue dans ton programme.';
 if(notes.some(x=>x.startsWith('Tu as choisi le renforcement malgré')))return 'Renforcement adapté · ≈ '+Math.round(a.plannedMinutes||0)+' min prévues.';
 if(notes.some(x=>x.startsWith('Séance plus courte que le créneau choisi')))return 'Séance raccourcie · ≈ '+Math.round(a.plannedMinutes||0)+' min prévues.';
 return warm||notes[0]||'Consignes du Coach.';
}
"""
anchor='function strideBindDurationPreview(){'
change(anchor,helper+anchor)
change(" const reduced=spec.valid&&spec.plan.find(k=>spec.details[k]?.strideLocalConsolidation);"," const shortSummary=strideProgramShortTrainingLabel(spec,target);\n const reduced=spec.valid&&spec.plan.find(k=>spec.details[k]?.strideLocalConsolidation);")
change("strideSessionIntent(p,spec)+consolidationNote+(!future?", "strideSessionIntent(p,spec)+(shortSummary?'<p data-stride-short-program>'+esc(shortSummary)+'</p>':'')+consolidationNote+(!future?")
change("(spec.kind==='recovery'||readinessState().factor<1||spec.warnings?.some(w=>/récupération|épreuve/i.test(w)))?'Séance adaptée à ta récupération.':'Volume ou matériel limité ce jour.'", "(spec.kind==='recovery')?'Récupération prévue.':strideProgramShortTrainingLabel(spec,target)||'Volume ou matériel limité ce jour.'")
change("esc(a.coachNotes.find(x=>x.startsWith('Avant le renforcement'))||(a.once?'Séance ponctuelle · hors programme.':a.supplemental?'Récupération douce · hors progression du programme.':'Séance adaptée à ta récupération.'))","esc(strideActiveProgrammeNote(a))")
change("+(choice?'<p>Si tu te sens bien, sans douleur ni symptôme inhabituel, tu peux choisir une séance adaptée à volume limité.</p>'+btn('Je me sens bien · Continuer ma séance',", "+(choice?'<p>Si tu te sens bien, sans douleur ni symptôme inhabituel, cette option propose un renforcement à volume limité, pas la séance habituelle en entier.</p>'+btn('Démarrer le renforcement adapté · ≈ '+Math.round(strideEstimateTarget(choice,strideRouteTarget()).planned)+' min',")
p.write_text(h)
