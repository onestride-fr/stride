from pathlib import Path
import sys
p=Path(sys.argv[1]);text=p.read_text()
left='function strideEquipmentPreviewNote(spec){'
right='function strideUpcomingSession(i=d.program?.completed){'
assert text.count(left)==text.count(right)==1
i,j=text.index(left),text.index(right)
assert i<j
delta="""// Display-only inventory state: a confirmed exercise key doesn't confirm each detachable item.
function stridePreviewGear(k){
 const inv=gyms[gymName()]||{}, known=Array.isArray(inv.present)?inv.present:[],
  absent=Array.isArray(inv.absent)?inv.absent:[], req=equipmentDeps[k]||[];
 const names=keys=>keys.map(x=>equipmentCatalog.find(y=>y[0]===x)?.[1]||x);
 if(absent.includes(k))return {state:'absent',items:[]};
 const missing=req.filter(x=>!equipmentAvailable(x));
 if(missing.length)return {state:'absent',items:names(missing)};
 const confirmed=x=>known.includes('eq_'+x)||['singlepulley','highpulley','lowpulley'].includes(x)&&
  known.includes('eq_doublepulley')&&!absent.includes('eq_doublepulley');
 const unknown=req.filter(x=>!confirmed(x));
 if(unknown.length)return {state:'presumed',items:names(unknown)};
 const usesGear=req.length||Object.hasOwn(machinePhotos,k)||['bike','cardio','assistpull','assistdip','ham','kick','hip','belt','hack','legext','abduct','adduct'].includes(k);
 if(!usesGear)return null;
 return {state:(k==='lat'&&!known.includes(k))||!req.length&&!known.includes(k)?'presumed':'confirmed',items:[]};
}
function strideEquipmentPreviewNote(spec,p,future){
 if(!spec?.valid||strideAtHome()||strideJunior())return '';
 const venue=gymName(),planned=spec.plan.map(k=>[k,stridePreviewGear(k)]).filter(x=>x[1]);
 const previous=!future&&p?.id&&(d.history||[]).findLast(h=>h?.programId===p.id&&h.sessionKind===spec.kind&&
  h.closureKind==='finished'&&!h.once&&!h.partial&&!h.shortened&&!h.supplemental&&!h.isSharedWorkout&&
  !h.feedback?.stopReason&&!strideHistoryHealthSignal(h)&&Array.isArray(h.originalPlan)&&
  Array.isArray(h.logs)&&Number.isSafeInteger(h.sessionNumber)&&h.sessionNumber<=p.completed&&h.gym);
 const omitted=(previous?.originalPlan||[]).filter(k=>{
  if(!E[k]||spec.plan.includes(k)||stridePreviewGear(k)?.state!=='absent')return false;
  const proof=previous.logs.filter(z=>z?.k===k&&z.status==='complete'&&strideSeriesLogged(z)&&
    (z.gym||previous.gym)===previous.gym&&!['hard','pain'].includes(z.feel)&&Number.isSafeInteger(z.setNumber)&&z.setNumber>0);
  return new Set(proof.map(z=>z.setNumber)).size>=2;
 });
 if(!planned.some(([,s])=>s.state!=='confirmed')&&!omitted.length)return '';
 const state={absent:'Déclaré absent',presumed:'Présumé disponible',confirmed:'Confirmé dans l’inventaire'};
 const row=(k,s,extra='')=>'<li data-stride-venue-equipment="'+s.state+'" data-equipment-key="'+esc(k)+'"><strong>'+esc(strideExerciseTitle(k))+
  '</strong> · '+state[s.state]+(s.items.length?' ('+esc(s.items.join(', '))+')':'')+extra+'</li>';
 const rows=[...planned.filter(([,s])=>s.state!=='confirmed'),...planned.filter(([,s])=>s.state==='confirmed')]
  .map(([k,s])=>row(k,s)).join('');
 const notHere=omitted.map(k=>{
  const pattern=movementPatterns[k];
  const other=pattern&&planned.find(([x,s])=>s.state==='confirmed'&&movementPatterns[x]===pattern&&muscleFor(x)===muscleFor(k)&&
   JSON.stringify(muscleCredits(x))===JSON.stringify(muscleCredits(k)));
  return row(k,stridePreviewGear(k),other?' · Dans cet aperçu : '+esc(strideExerciseTitle(other[0]))+' (charge propre à ce mouvement).':' · Hors de cet aperçu.');
 }).join('');
 return '<details data-stride-equipment-note'+(notHere?' open':'')+'><summary>Matériel à vérifier · '+esc(strideGymLabel(venue))+
  '</summary><ul>'+notHere+rows+'</ul><p>Le matériel présumé n’est pas confirmé. Tu peux vérifier l’inventaire de ce lieu ou demander un remplacement pendant la séance.</p></details>';
}
"""
text=text[:i]+delta+text[j:]
call='+strideEquipmentPreviewNote(spec)+'
assert text.count(call)==1
text=text.replace(call,'+strideEquipmentPreviewNote(spec,p,future)+',1)
p.write_text(text)
