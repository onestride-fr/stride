from pathlib import Path
import sys
s=Path(sys.argv[1]).read_text()
s=s.replace("layout=''","layout='lowerfocus' if focus=='glutes' and freq==3 else ''")
s=s.replace("'eq_kettlebell','eq_box'","'eq_kettlebell','eq_box','eq_dumbbell','eq_barbell','eq_rack','eq_bench','eq_doublepulley','eq_handle','backext','kbgoblet','hack','belt','cablepress','barbench','rdl','glutebridge','stepup','legext','cablekick','ham','incline','decline'")
# The same optional preferences and actual receipt of the same devices in both profiles.
s=s.replace("details:s.details,duration:s.duration", "details:s.details,duration:s.duration,warnings:s.warnings")
s=s.replace("if focus=='glutes' and j==9:", "if focus=='glutes' and j==9 and page.evaluate(\"typeof strideDosePlannedEvidence==='function'\"):")
s=s.replace(" if(variant==='running-unconfirmed')", """ if(variant==='missing-bench'){gyms[gym].present=gyms[gym].present.filter(k=>k!=='backext');gyms[gym].absent.push('backext')}
 if(variant==='prior-hinge')d.history.push({programId:'ancien-cycle',sessionNumber:1,start:Date.now()-10*86400000,end:Date.now()-10*86400000+60000,gym,originalPlan:['kbdead'],originalPrescription:{kbdead:{sets:1,reps:'8–10',rest:120}},logs:[{k:'kbdead',status:'complete',reps:8,kg:15,feel:'normal',gym,setNumber:1}],skips:[],skipEvents:[]});
 if(variant==='running-unconfirmed')""")
s=s.replace(" && !d.history.length", " && d.history.length===(d.history.some(h=>h.programId==='ancien-cycle')?1:0)")
s=s.replace("len(json.loads(after['history']))==j+1","len(json.loads(after['history']))==j+1+(variant=='prior-hinge')")
s=s.replace(" print(json.dumps({'trial':j,", """ if j==0 and variant not in ('missing-bench','prior-hinge') and 'backext' in before['plan']:
   assert any('L’appui au banc' in w for w in before['warnings'])
  print(json.dumps({'trial':j,""")
# Preserve the native loop indentation for generated checkpoint.
s=s.replace("\\n print(json.dumps({'trial':j,", "\\n  print(json.dumps({'trial':j,")
s=s.replace("   kg.fill('20')", """   if j==0 and st['k']=='backext' and page.evaluate('d.active.s===0'):
    assert kg.input_value() in ('','0')
    assert page.evaluate("!Object.hasOwn(d.active.originalPrescription.backext,'onceKg')")
   kg.fill('20')""")
Path(sys.argv[2]).write_text(s)
