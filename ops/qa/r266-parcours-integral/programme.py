from pathlib import Path
_start=html.index('function strideProgramRoadmap(trigger){')
_end=html.index('function strideJourneyCurrentWeek(',_start)
_rm=Path('roadmap.js').read_text()
_rm=_rm.replace("""button('Réglages','data-rm-settings="reglages"')+button('Réévaluer','data-rm-settings="reevaluer"')""", """'<small>Ajuster le programme : indisponible pour le moment.</small>'""")
_rm=_rm.replace("if(!p||d.active)return;","if(!p||d.active||mode!=='bilan')return;")
html=html[:_start]+_rm+'\n'+html[_end:]
