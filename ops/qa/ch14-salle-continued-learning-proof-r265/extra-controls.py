from pathlib import Path
import sys
p=Path(sys.argv[1]);s=p.read_text()
s=s.replace(" page.locator('#strideResistanceExperience').select_option(experience)"," page.locator('#strideResistanceExperience').select_option(experience)\n page.get_by_text('Préférence de séries en salle',exact=True).click()\n page.locator('#strideSeriesPreference').select_option('two')")
s=s.replace("  state=program()\n  page.evaluate", """  if j==3*freq:
   page.evaluate("show('home')")
   before_edit=page.evaluate("JSON.stringify([d.program,d.active,d.history])")
   page.get_by_role('button',name='Profil',exact=True).click()
   page.get_by_role('button',name='Modifier mon profil',exact=True).click()
   page.get_by_text('Mon expérience en musculation',exact=True).click()
   page.locator('#strideResistanceExperience').select_option('familiar')
   page.locator('#profilepicker').get_by_role('button',name='Enregistrer',exact=True).click()
   assert page.evaluate("d.strideResistanceExperience==='familiar' && d.strideSeriesPreference==='two'")
   assert page.evaluate("JSON.stringify([d.program,d.active,d.history])")==before_edit
  state=program()
  page.evaluate""")
assert s.count("select_option('familiar')")==1 and s.count("select_option('two')")==1
p.write_text(s)
