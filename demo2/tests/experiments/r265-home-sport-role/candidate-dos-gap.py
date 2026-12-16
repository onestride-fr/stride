"""Candidate: one warning in strideHomePrescription; never used in a public build."""
from pathlib import Path
import sys,re
p=Path(sys.argv[1]);t=p.read_text()
a=t.index('function strideHomePrescription(');b=t.index('const strideOriginalPrescription=coachPrescription;',a)
before="Pas de tirage dans ce créneau avec ton inventaire et tes réglages : cette séance ne prévoit pas de travail direct du dos."
after="Pas de tirage compatible avec ton inventaire et tes réglages dans ce créneau : pas de travail direct du dos dans cette séance."
assert t.count(before)==1 and before in t[a:b]
patched=t[:a]+t[a:b].replace(before,after)+t[b:]
assert [i for i,(x,y) in enumerate(zip(t.splitlines(),patched.splitlines())) if x!=y]==[t[:t.index(before)].count('\n')]
p.write_text(patched)
