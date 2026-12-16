from pathlib import Path
import sys
p=Path(sys.argv[1]);s=p.read_text()
old="  lat:'ramène les coudes vers les côtes, puis laisse la barre remonter sous contrôle.',\n"
new="  lat:'ramène les coudes vers les côtes, puis laisse la barre remonter sous contrôle.',\n  lowrow:'garde le buste stable, tire les coudes vers toi sans élan et contrôle le retour.',\n  highrow:'tire les coudes vers les côtes en gardant les épaules basses, puis relâche sous contrôle.',\n"
assert s.count(old)==1,old
s=s.replace(old,new,1)
old=" const firstWeekGymLearning=!!(p?.id&&Number.isInteger(p.completed)&&p.completed>=0&&p.completed<p.frequency&&"
new=" const ordinaryGymLearning=!!(p?.id&&Number.isInteger(p.completed)&&p.completed>=0&&"
assert s.count(old)==1,old
s=s.replace(old,new,1)
old="  eventContext(p,opts.eventNow??now).stage==='none');\n const experiencedSplit="
new="  eventContext(p,opts.eventNow??now).stage==='none');\n const firstWeekGymLearning=ordinaryGymLearning&&p.completed<p.frequency;\n const firstTwoWeeksGuidedRow=ordinaryGymLearning&&!opts.strength&&p.completed<2*p.frequency;\n const experiencedSplit="
assert s.count(old)==1,old
s=s.replace(old,new,1)
old="  const learning=firstWeekGymLearning&&!optional&&(!perSide||unilateralScope)&&exercisePresent(k)&&"
new="  // Supported bilateral pulls stay in their conservative learning range\n  // until two comparable local passages, for at most the first two weeks.\n  // This changes neither the chosen sets nor their rest and does not infer a load.\n  const guidedLearning=firstTwoWeeksGuidedRow&&!optional&&!perSide&&exercisePresent(k)&&\n   ['lowrow','highrow'].includes(k)&&technical==='intro'&&reps==='8–12'?\n   {desired,reps:'8–10',restIfRoom:rest}:null;\n  const learning=guidedLearning||firstWeekGymLearning&&!optional&&(!perSide||unilateralScope)&&exercisePresent(k)&&"
assert s.count(old)==1,old
s=s.replace(old,new,1)
p.write_text(s)
