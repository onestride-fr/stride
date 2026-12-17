from pathlib import Path
import sys
p=Path(sys.argv[1]);s=p.read_text()
def put(a,b):
 global s
 assert s.count(a)==1,a
 s=s.replace(a,b,1)
put(" const experience=d.strideResistanceExperience;\n // Keeping the ordinary session", """ const experience=d.strideResistanceExperience;
 // A Force objective chooses its repetitions and rest, not an automatic
 // third set from the general fitness label. Keep established and advanced
 // strength blocks, explicit preferences and mixed objectives on their path.
 const forceLearning=opts.strength&&p?.focus==='strength'&&[2,3,4].includes(p.frequency)&&
  d.level==='regular'&&['new','returning'].includes(experience)&&
  !['two','three'].includes(d.strideSeriesPreference)&&!p.secondary?.some(g=>['sport','endurance','mobility'].includes(g));
 // Keeping the ordinary session""")
put("    opts.home||opts.strength||opts.chooseTraining||opts.restManualComplement||opts.protectRecent||\n    opts.forceCheck||opts.qaColdCeil||factor!==1||",
    "    opts.home||opts.strength&&!forceLearning||opts.chooseTraining||opts.restManualComplement||opts.protectRecent||\n    opts.forceCheck||opts.qaColdCeil||factor!==1||")
put(" return {learning:experience!=='familiar'};", " return {learning:experience!=='familiar',forceLearning};")
put("const requirePlannedProof=doseContext.learning&&p.frequency<=4&&['chest','glutes'].includes(p.focus);",
    "const requirePlannedProof=doseContext.learning&&p.frequency<=4&&(['chest','glutes'].includes(p.focus)||doseContext.forceLearning);")
p.write_text(s)
