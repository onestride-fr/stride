from pathlib import Path
import sys
p=Path(sys.argv[1]);a=p.read_text()
def replace(old,new):
 global a
 assert a.count(old)==1,old
 a=a.replace(old,new,1)
replace(""" const venue=gymName(),firstOfPair=p.completed-1;
 if(kind!=='lowerB'||p.completed%4!==3||p.frequency!==4||methodFor(p)!=='upperlower'||
    !['balanced','muscle'].includes(p.focus)||(p.secondary||[]).some(g=>!['balanced','muscle','maintenance'].includes(g))||""",
""" const venue=gymName(),firstOfPair=p.completed-1;
 const curlEquipmentGap=p.frequency===3&&p.completed%3===2&&methodFor(p)==='lowerpriority'&&p.focus==='glutes'&&
   (p.secondary||[]).every(g=>['upper','balanced','muscle','maintenance'].includes(g))&&
   Array.isArray(gyms[venue]?.absent)&&Array.isArray(gyms[venue]?.present)&&
   ['ham','lyingham','standingham'].every(x=>gyms[venue].absent.includes(x)&&!safeAvailable(x))&&
   gyms[venue].present.includes('eq_kettlebell');
 const regularPair=p.completed%4===3&&p.frequency===4&&methodFor(p)==='upperlower'&&
   ['balanced','muscle'].includes(p.focus)&&(p.secondary||[]).every(g=>['balanced','muscle','maintenance'].includes(g));
 if(kind!=='lowerB'||(!regularPair&&!curlEquipmentGap)||""")
replace("""    plan.some(x=>movementPatterns[x]==='hinge')||!plan.some(x=>movementPatterns[x]==='kneeFlex')||
    !plan.some(x=>movementPatterns[x]==='squat')||!plan.some(x=>movementPatterns[x]==='hipExt'))return null;""",
"""    plan.some(x=>movementPatterns[x]==='hinge')||(!curlEquipmentGap&&!plan.some(x=>movementPatterns[x]==='kneeFlex'))||
    !plan.some(x=>movementPatterns[x]==='squat')||!plan.some(x=>movementPatterns[x]==='hipExt'))return null;""")
replace("    !first[0].logs?.some(z=>movementPatterns[z?.k]==='kneeFlex'&&valid(z,z.k))||",
        "    !first[0].logs?.some(z=>movementPatterns[z?.k]===(curlEquipmentGap?'hipExt':'kneeFlex')&&valid(z,z.k))||")
replace(" return {k,sets,rest,reps,minutes};\n}\nfunction strideLowerDayTemplate",
        " return {k,sets,rest,reps,minutes,...(curlEquipmentGap?{curlEquipmentGap:true}:{})};\n}\nfunction strideLowerDayTemplate")
replace(""" warnings.push('La flexion de genou reste prévue. Le soulevé de terre kettlebell ajoute une charnière complémentaire déjà pratiquée dans cette salle, sans modifier tes repères.');""",
""" warnings.push(hinge.curlEquipmentGap?
   'Aucun leg curl utilisable n’est renseigné dans cette salle. Le soulevé de terre kettlebell, déjà pratiqué ici, travaille la chaîne postérieure par la hanche ; il ne remplace pas la flexion du genou.':
   'La flexion de genou reste prévue. Le soulevé de terre kettlebell ajoute une charnière complémentaire déjà pratiquée dans cette salle, sans modifier tes repères.');""")
key="w.startsWith('Tu as déjà pratiqué la poussée double poulie dans ce lieu.'))"
replace(key,key[:-1]+"||w.startsWith('Aucun leg curl utilisable'))")
p.write_text(a)
