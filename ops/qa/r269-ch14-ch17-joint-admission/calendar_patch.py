from pathlib import Path
import sys
p=Path(sys.argv[1])
s=p.read_text()
old=" document.getElementById('methodname').textContent=trainingMethods[draft.method]||'';"
new=" document.getElementById('methodname').textContent=trainingMethods[!strideAtHome()&&!strideJunior()&&(!current||freq===current.frequency)?methodFor(draft):draft.method]||'';"
assert s.count(old)==1 and s.count(new)==0, "CH13 product hunk must apply unambiguously"
p.write_text(s.replace(old,new,1))
