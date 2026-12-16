from pathlib import Path
import sys
p=Path(sys.argv[1])/'index.html';mode=sys.argv[2];s=p.read_text()
def swap(old,new):
 global s
 assert s.count(old)==1,(mode,old,s.count(old))
 s=s.replace(old,new,1)
if mode=='phase':
 a=s.index(' // These movements use the generic Guide, not a stored cycleTarget.')
 b=s.index(" if(step.state==='reps'&&strideHypertrophyCadenceConsolidates",a)
 s=s[:a]+s[b:]
elif mode=='cadence':
 a=s.index('// Stable advice uses a consecutive history suffix:')
 b=s.index('function strideProgressionCue(p,k,dose){',a)
 s=s[:a]+s[b:]
 a=s.index(" if(step.state==='reps'&&strideHypertrophyCadenceConsolidates")
 b=s.index(" if(step.state==='reps'&&step.afterPlateau)",a)
 s=s[:a]+s[b:]
elif mode=='preview':
 swap(" const referenceForecast=opts.futurePreview===true&&!!p?.id&&p.id===d.program?.id&&p.completed>d.program.completed;\n","")
 swap("(p.completed===d.program.completed||referenceForecast)","p.completed===d.program.completed")
 swap("(!opts.futurePreview||referenceForecast)","!opts.futurePreview")
 swap("index:referenceForecast?d.program.completed:p.completed","index:p.completed")
 swap("rankedAccessory=!referenceForecast?variationApi.select","rankedAccessory=variationApi.select")
 swap("since:Math.max(Number(p.started)||0,Number(p.strideVolumeGoalChangedAt)||0),health:strideHistoryHealthSignal}):null;","since:Math.max(Number(p.started)||0,Number(p.strideVolumeGoalChangedAt)||0),health:strideHistoryHealthSignal});")
else: raise ValueError(mode)
p.write_text(s)
