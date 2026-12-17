from pathlib import Path
import sys
s=Path(sys.argv[1]).read_text()
line=" 'lower-standing-only':('regular','legs',[],3,[1,3,5],60,''),"
s=s.replace(line,line+"\n 'lower-standing-only-novice':('beginner','legs',[],3,[1,3,5],60,''),\n 'lower-standing-only-legacy':('regular','legs',[],3,[1,3,5],60,''),\n 'lower-side-stepup':('regular','glutes',['upper'],3,[1,3,5],60,'lowerfocus'),")
s=s.replace("variant==='lower-standing-only'","variant.startsWith('lower-standing-only')")
s=s.replace("   kg=page.locator('#kg')","""   if st['k'] in ('standingham','stepup','ham','lyingham'):
    dose=page.evaluate("k=>d.active.originalPrescription[k]",st['k'])
    expected=st['k']=='stepup' or st['k']=='standingham' and os.environ.get('SIDE_ARM')=='B'
    label=page.locator('label:has(#reps)').inner_text()
    assert ('par côté' in label)==expected,(st,label,dose)
    assert page.evaluate("x=>strideDosePerSide(x)",dose)==expected
    if st['k']=='standingham' and page.evaluate('d.active.s===0') and not page.evaluate("d.history.some(h=>h.programId===d.program.id&&h.originalPlan?.includes('standingham'))"):
     old=page.evaluate("JSON.stringify([d.program,d.history,d.active])")
     page.reload(wait_until='domcontentloaded')
     assert old==page.evaluate("JSON.stringify([d.program,d.history,d.active])")
     page.get_by_role('button',name='Reprendre →',exact=True).click()
   kg=page.locator('#kg')""")
s=s.replace("  material=dlg.locator","""  for iKey,key in enumerate(desired['plan']):
   if key in ('standingham','stepup','ham','lyingham'):
    expected=key=='stepup' or key=='standingham' and os.environ.get('SIDE_ARM')=='B'
    card=dlg.locator('.stride-route-preview-row .journey-step').nth(iKey)
    assert ('par côté' in card.inner_text())==expected,(key,card.inner_text())
  material=dlg.locator""")
s=s.replace("  closed+=1","""  closed+=1
  for key in ('standingham','stepup','ham','lyingham'):
   if key not in seen['plan']:continue
   proof=page.evaluate(""" + '"""' + """key=>{
    const h=d.history.at(-1),dose=h.originalPrescription[key],logs=h.logs.filter(x=>x.k===key);
    return {key,sets:dose.sets,target:dose.reps,minutes:dose.minutes,rows:logs.map(z=>[z.setNumber,z.reps]),side:strideDosePerSide(dose)};
   }""" + '"""' + """,key)
   assert proof['rows']==[[j+1,10] for j in range(proof['sets'])],proof
   expected=key=='stepup' or key=='standingham' and os.environ.get('SIDE_ARM')=='B'
   assert proof['side']==expected
   page.evaluate("show('history');sessionDetail(d.history.length-1)")
   item=page.locator('.exercisehistory').filter(has=page.get_by_role('heading',name=page.evaluate("k=>strideRouteExerciseName(k)",key),exact=True))
   assert item.count()==1,(key,proof)
   assert ('par côté' in item.inner_text())==expected,(key,item.inner_text())
   print(json.dumps({'proved':proof}),flush=True)""")
s=s.replace(" coverageMatrix=page.evaluate", """ if variant=='lower-standing-only-legacy':
  page.evaluate(""" + '"""' + """()=>{const at=Date.now()-9*86400000;d.history.push({gym:d.gym,programId:'cycle-archive',programName:'Cycle ancien',sessionNumber:1,start:at,end:at+60000,plan:['standingham'],originalPlan:['standingham'],originalPrescription:{standingham:{sets:1,reps:'10–15',rest:90}},logs:[{k:'standingham',kg:63,reps:10,feel:'normal',status:'complete',setNumber:1,gym:d.gym}],feedback:{difficulty:'normal'},closureKind:'finished',skipEvents:[],skips:[]});save()}""" + '"""' + """)
  page.evaluate("show('history');sessionDetail(0)")
  assert 'par côté' not in page.locator('.exercisehistory').inner_text()
 coverageMatrix=page.evaluate""")
s=s.replace("page.evaluate('d.history.length')==closed", "page.evaluate('d.history.length')==closed+(variant=='lower-standing-only-legacy')")
Path(sys.argv[2]).write_text(s)
