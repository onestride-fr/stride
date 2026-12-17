from pathlib import Path
_start=html.index('function strideProgramRoadmap(trigger){')
_end=html.index('function strideJourneyCurrentWeek(',_start)
_rm=Path('roadmap.js').read_text()
_rm=_rm.replace("""button('Réglages','data-rm-settings="reglages"')+button('Réévaluer','data-rm-settings="reevaluer"')""", """'<small>Ajuster le programme : indisponible pour le moment.</small>'""")
_rm=_rm.replace("if(!p||d.active)return;","if(!p||d.active||mode!=='bilan')return;")
_rm=_rm.replace(".os-rm-footer>*{flex:1}",".os-rm-footer>*{flex:1;min-width:0;overflow-wrap:anywhere}")
_rm=_rm.replace(".os-rm-footer small{font-size", ".os-rm-footer small{width:auto;min-width:0;font-size")
html=html[:_start]+_rm+'\n'+html[_end:]
