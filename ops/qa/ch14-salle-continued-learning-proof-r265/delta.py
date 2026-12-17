from pathlib import Path
import subprocess,sys
p=Path(sys.argv[1]);s=p.read_text()
if subprocess.check_output(['git','hash-object',str(p)],text=True).strip()!='435242e8930b7287290ed009327f0328665e2433':
 raise SystemExit("Unexpected baseline: this delta may only be applied to the exact reviewed composition.")
first=" const firstTwoWeeksGuidedRow=ordinaryGymLearning&&!opts.strength&&p.completed<2*p.frequency;"
new=" const continuedBilateralLearning=ordinaryGymLearning&&!opts.strength;"
old="""  // Supported bilateral pulls stay in their conservative learning range
  // until two comparable local passages, for at most the first two weeks.
  // This changes neither the chosen sets nor their rest and does not infer a load.
  // The calendar does not prove technique. Give the already supported
  // bilateral stations the same short learning window as guided rows;
  // two comparable local executions still remove the narrower range.
  const weekTwoSupported=p.completed>=p.frequency&&['press','row','leg','lat','hip','shoulder'].includes(k);
  const guidedLearning=firstTwoWeeksGuidedRow&&!optional&&!perSide&&exercisePresent(k)&&
   (['lowrow','highrow'].includes(k)||weekTwoSupported)&&technical==='intro'&&reps==='8–12'?"""
next="""  // Keep the already supported range while the existing station-specific
  // history still says "intro". The week of first exposure is immaterial.
  // Do not change allocation, rest, load, existing guidance or safety: this is
  // an ordinary target range, not a gate on training or a judgement of fitness.
  const guidedLearning=continuedBilateralLearning&&!optional&&!perSide&&exercisePresent(k)&&
   ['press','row','leg','lat','hip','shoulder','lowrow','highrow'].includes(k)&&technical==='intro'&&reps==='8–12'?"""
assert s.count(first)==s.count(old)==1
p.write_text(s.replace(first,new,1).replace(old,next,1))
