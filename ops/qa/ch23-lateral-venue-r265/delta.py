from pathlib import Path
import sys
p=Path(sys.argv[1]);s=p.read_text()
def replace(old,new):
 global s
 assert s.count(old)==1,old
 s=s.replace(old,new,1)
replace("""function resolveGymTemplate(template){
 const out=[];
 for(const k of template){
  const x=safeAvailable(k)?strideConfirmedStationAlternative(k,template,out)||k:equivalents(k,[...out,...template])[0];""","""function resolveGymTemplate(template,equipmentPreviewTrace=null){
 const out=[];
 for(const k of template){
  const eligible=safeAvailable(k);
  const x=eligible?strideConfirmedStationAlternative(k,template,out)||k:equivalents(k,[...out,...template])[0];""")
replace("""  if(x&&!out.includes(x))out.push(x);
 }
 return out;
}
// Prototype only""","""  if(x&&!out.includes(x)){
   out.push(x);
   if(equipmentPreviewTrace&&!eligible&&movementPatterns[k]==='pullH'&&movementPatterns[x]==='pullH'&&
      stridePreviewGear(k)?.state==='absent'&&stridePreviewGear(x)?.state==='confirmed')
    equipmentPreviewTrace.push({missing:k,chosen:x});
  }else if(equipmentPreviewTrace&&!eligible&&!x&&movementPatterns[k]==='pullH'&&
           stridePreviewGear(k)?.state==='absent'&&
           !equivalents(k).some(a=>movementPatterns[a]==='pullH'))
   equipmentPreviewTrace.push({missing:k,chosen:null});
 }
 return out;
}
// Prototype only""")
replace("let pool=resolveGymTemplate(template);","let pool=resolveGymTemplate(template,opts.equipmentPreviewTrace);")
replace("function strideRouteProgramAt(program,i,target){","function strideRouteProgramAt(program,i,target,equipmentPreviewTrace=null){")
replace("const opts={futurePreview:i>program.completed,...(projected?{eventNow:projected}:{})};","const opts={futurePreview:i>program.completed,...(projected?{eventNow:projected}:{}),...(equipmentPreviewTrace?{equipmentPreviewTrace}:{})};")
replace(" const advised=strideRouteProgramAt(current,i,target);"," const equipmentPreviewTrace=[];\n const advised=strideRouteProgramAt(current,i,target,equipmentPreviewTrace);")
replace("function strideEquipmentPreviewNote(spec,p,future){","function strideEquipmentPreviewNote(spec,p,future,trace=[]){")
replace("+strideEquipmentPreviewNote(spec,p,future)+","+strideEquipmentPreviewNote(spec,p,future,equipmentPreviewTrace)+")
replace(""" if(!planned.some(([,s])=>s.state!=='confirmed')&&!omitted.length)return '';
 const state=""",""" const proof=trace.filter(z=>spec.plan.includes(z.chosen)&&!spec.plan.includes(z.missing)&&
   muscleFor(z.chosen)===muscleFor(z.missing)&&
   JSON.stringify(muscleCredits(z.chosen))===JSON.stringify(muscleCredits(z.missing)));
 const missingHorizontal=!spec.plan.some(k=>movementPatterns[k]==='pullH')&&trace.some(z=>z.chosen===null)&&
  ['upperA','upperB','pull','fullA','fullB'].includes(spec.kind)&&
  [p?.focus,...(p?.secondary||[])].includes('back');
 const rowsAbsent=[...new Set([...omitted,...proof.map(z=>z.missing)])];
 if(!planned.some(([,s])=>s.state!=='confirmed')&&!rowsAbsent.length&&!missingHorizontal)return '';
 const state=""")
replace(""" const notHere=omitted.map(k=>{
  const pattern=movementPatterns[k];
  const other=pattern&&planned.find(([x,s])=>s.state==='confirmed'&&movementPatterns[x]===pattern&&muscleFor(x)===muscleFor(k)&&
   JSON.stringify(muscleCredits(x))===JSON.stringify(muscleCredits(k)));
  return row(k,stridePreviewGear(k),other?' · Dans cet aperçu : '+esc(strideExerciseTitle(other[0]))+' (charge propre à ce mouvement).':' · Hors de cet aperçu.');
 }).join('');
 return '<details data-stride-equipment-note'+(notHere?' open':'')+'><summary>Matériel à vérifier · '+esc(strideGymLabel(venue))+
  '</summary><ul>'+notHere+rows+'</ul><p>Le matériel présumé n’est pas confirmé.""",
""" const notHere=rowsAbsent.map(k=>{
  const pattern=movementPatterns[k],picked=proof.find(z=>z.missing===k)?.chosen;
  const other=picked||pattern&&planned.find(([x,s])=>s.state==='confirmed'&&movementPatterns[x]===pattern&&muscleFor(x)===muscleFor(k)&&
   JSON.stringify(muscleCredits(x))===JSON.stringify(muscleCredits(k)))?.[0];
  return row(k,stridePreviewGear(k),other?' · Dans cet aperçu : '+esc(strideExerciseTitle(other))+
   (strideDosePerSide(spec.details[other])?' · '+esc(strideRouteDose(other,spec)):'')+
   ' (charge propre à ce mouvement).':' · Hors de cet aperçu.');
 }).join('');
 const note=missingHorizontal?'<p data-stride-unavailable-pull>Aucun tirage horizontal compatible n’est disponible dans l’inventaire de ce lieu. Les autres exercices du dos prévus restent affichés.</p>':'';
 return '<details data-stride-equipment-note'+(notHere||note?' open':'')+'><summary>Matériel à vérifier · '+esc(strideGymLabel(venue))+
  '</summary>'+note+'<ul>'+notHere+rows+'</ul><p>Le matériel présumé n’est pas confirmé.""")
p.write_text(s)
