from pathlib import Path
from hashlib import sha256
import sys
p=Path(sys.argv[1]);s=p.read_text()
before=" document.getElementById('methodname').textContent=trainingMethods[draft.method]||'';"
after=""" // Keep the saved programme's actual strategy when the selected frequency
 // is unchanged. A different frequency remains the existing setup projection.
 const visibleMethod=current&&freq===current.frequency?methodFor(current):draft.method;
 document.getElementById('methodname').textContent=trainingMethods[visibleMethod]||'';"""
assert s.count(before)==1
p.write_text(s.replace(before,after,1))
print('CH13_VISIBLE_HTML',sha256(p.read_bytes()).hexdigest())
