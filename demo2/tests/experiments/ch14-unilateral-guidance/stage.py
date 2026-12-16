import pathlib,sys
f=pathlib.Path(sys.argv[1])/'index.html'
s=f.read_text()
old="""  const unilateralState=unilateralScope?strideLiftTechniqueState(p,k,now,{...opts,strength:false},true):'';
  const technical=unilateralScope?unilateralState:bilateralState;"""
new="""  // A later first encounter is still a first encounter. Only attach the
  // existing technique cue to the repère already selected by the programme.
  const laterUnilateralCue=ordinaryGymLearning&&!firstWeekGymLearning&&perSide&&!optional&&
   !opts.strength&&!opts.futurePreview&&!opts.chooseTraining&&exercisePresent(k)&&
   window.OneStrideCoachResistanceExperience?.unilateralLearningKey?.(k);
  const unilateralState=unilateralScope||laterUnilateralCue?strideLiftTechniqueState(p,k,now,{...opts,strength:false},true):'';
  const technical=unilateralScope||laterUnilateralCue?unilateralState:bilateralState;"""
assert s.count(old)==1
f.write_text(s.replace(old,new,1))
