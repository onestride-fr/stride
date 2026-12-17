from pathlib import Path
_start=html.index('function strideProgramRoadmap(trigger){')
_end=html.index('function strideJourneyCurrentWeek(',_start)
html=html[:_start]+Path('roadmap.js').read_text()+'\n'+html[_end:]
