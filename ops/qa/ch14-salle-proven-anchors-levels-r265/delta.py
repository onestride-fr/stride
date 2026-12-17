from pathlib import Path
import sys
p=Path(sys.argv[1]);s=p.read_text()
a="""  const guidedLearning=firstTwoWeeksGuidedRow&&!optional&&!perSide&&exercisePresent(k)&&
   ['lowrow','highrow'].includes(k)&&technical==='intro'&&reps==='8–12'?"""
b="""  // The calendar does not prove technique. Give the already supported
  // bilateral stations the same short learning window as guided rows;
  // two comparable local executions still remove the narrower range.
  const weekTwoSupported=p.completed>=p.frequency&&['press','row','leg','lat','hip','shoulder'].includes(k);
  const guidedLearning=firstTwoWeeksGuidedRow&&!optional&&!perSide&&exercisePresent(k)&&
   (['lowrow','highrow'].includes(k)||weekTwoSupported)&&technical==='intro'&&reps==='8–12'?"""
assert s.count(a)==1
p.write_text(s.replace(a,b,1))
