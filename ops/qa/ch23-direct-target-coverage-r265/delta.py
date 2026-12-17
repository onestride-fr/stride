from pathlib import Path
import sys
p=Path(sys.argv[1]);s=p.read_text()
def one(old,new):
 global s
 assert s.count(old)==1,old
 s=s.replace(old,new,1)
one("function strideEquipmentPreviewNote(spec,p,future,trace=[]){","""// Only describe the current prescription. A confirmed replacement is already named in the station rows.
function stridePreviewChestCoverage(spec,p,omitted,planned){
 if(p?.focus!=='chest'||!['upperA','upperB','push','fullA','fullB'].includes(spec.kind)||
    !omitted.some(k=>movementPatterns[k]==='pushH'&&muscleFor(k)==='chest'))return '';
 const hits=spec.plan.filter(k=>muscleFor(k)==='chest'&&Number(spec.details[k]?.sets)>0);
 const status=k=>planned.find(r=>r[0]===k)?.[1]?.state||'confirmed';
 if(hits.some(k=>movementPatterns[k]==='pushH'&&status(k)==='confirmed'))return '';
 const line=(kind,txt)=>'<p data-stride-material-chest-coverage="'+kind+'">'+esc(txt)+'</p>';
 if(!hits.length)return line('not-covered','Cette séance ne travaille pas directement les pectoraux : le poste prévu est déclaré absent et aucune alternative directe ne figure dans cet aperçu.');
 const confirmed=hits.filter(k=>status(k)==='confirmed').map(strideExerciseTitle);
 const pending=hits.filter(k=>status(k)==='presumed').map(strideExerciseTitle);
 if(confirmed.length)return line('covered','Les pectoraux restent travaillés directement dans cette séance : '+confirmed.join(', ')+'.'+
  (pending.length?' Matériel encore à vérifier pour : '+pending.join(', ')+'.':''));
 if(pending.length)return line('presumed','Un travail direct des pectoraux est prévu : '+pending.join(', ')+'. Le matériel reste à vérifier.');
 return '';
}
function strideEquipmentPreviewNote(spec,p,future,trace=[]){""")
one(""" const rowsAbsent=[...new Set([...omitted,...proof.map(z=>z.missing)])];""",""" const rowsAbsent=[...new Set([...omitted,...proof.map(z=>z.missing)])];
 const chestCoverage=stridePreviewChestCoverage(spec,p,rowsAbsent,planned);""")
one("""'</summary>'+note+'<ul>'+notHere+rows+'</ul><p>Le matériel présumé n’est pas confirmé.""","""'</summary>'+note+chestCoverage+'<ul>'+notHere+rows+'</ul><p>Le matériel présumé n’est pas confirmé.""")
p.write_text(s)
