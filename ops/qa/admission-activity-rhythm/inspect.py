"""Read-only comparison, not an alternative write mechanism."""
from pathlib import Path
import sys,re
stock,shell,bridge=map(lambda p:Path(p).read_text(),sys.argv[1:])
f=lambda text,name,nextname:text[text.index(name):text.index(nextname,text.index(name))]
for text in (stock,shell):
 p=f(text,'function persistProfiles(){','async function switchProfile(')
 assert "localStorage.setItem(profileKey,JSON.stringify(profiles))" in p
 assert "navigator.locks" not in p and "indexedDB" not in p
 assert 'qa-ch16-iso' not in text
assert "indexedDB.open('qa-ch16-iso',1)" in bridge
assert "need(equal(current,h.accepted),'LEGACY_CONFLICT')" in bridge
assert re.search(r'\b(?:case|cmd===)\s*["\x27](?:B1|RESET|CLOSE)',bridge)
assert 'strideActivityLedger' not in bridge and 'strideReviewProgramRhythm' not in bridge
print('Source proof: native r266 + native CH16 branch do not call the IDB QA bridge; no native activity/rythm command accepted by an explicit bridge interface.')
