from pathlib import Path
import sys
app=Path(sys.argv[1]);source=app.read_text()
def single(t,old,new):
 assert t.count(old)==1,old
 return t.replace(old,new,1)
s=single(source,'</head>','<script src="./stride-salle-daily-context.js"></script>\n</head>')
s=single(s,'function editLocalProfile(){',Path(__file__).with_name('profile-hook.txt').read_text()+'function editLocalProfile(){')
s=single(s,"+strideSeriesPreferenceField()+strideResistanceExperienceField()+","+strideSeriesPreferenceField()+strideResistanceExperienceField()+((strideAge()>=18&&!d.active&&window.StrideSalleDailyContext)?btn('Mon activité quotidienne','strideOpenDailyActivity()'):'')+")
s=single(s,"+consolidationNote+(!future?strideNextProgression(p,spec):'')","+consolidationNote+strideDailyActivityPreviewNote(spec,future)+(!future?strideNextProgression(p,spec):'')")
app.write_text(s)
app.with_name('stride-salle-daily-context.js').write_text(Path(__file__).with_name('activity-context.cjs').read_text())
