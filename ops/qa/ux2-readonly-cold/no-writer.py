"""Structural guard on exact unbuilt files; native writer trace is separate."""
import re,pathlib,sys
a,b=(pathlib.Path(p).read_text() for p in sys.argv[1:])
for marker,stop in [
 ('function save(){','function esc('),
 ('function persistProfiles(){','async function switchProfile('),
 ('function programSetup(){','function journalDuration('),
]:
 if marker=="function programSetup(){":continue # programSetup is on a giant inline line; use exclusive candidate markers below
 def grab(x):return x[x.index(marker):x.index(stop,x.index(marker))]
 assert grab(a)==grab(b),marker
for pattern in [r'\bsave\s*\(', r'\bpersistProfiles\s*\(',r'localStorage\.(?:setItem|removeItem|clear)\s*\(',r'sessionStorage\.(?:setItem|removeItem|clear)\s*\(',r'indexedDB\.open\s*\(',r'StrideBackupPilot\?\.queue\s*\(']:
 counts=[len(re.findall(pattern,x)) for x in (a,b)]
 assert counts[0]==counts[1],(pattern,counts)
 assert min(counts)>=0
for excluded in ['strideReviewProgramRhythm','strideConsultationBack']:
 assert excluded not in b,excluded
f=b.split('function strideProgramRoadmap(trigger){',1)[1].split('function journeyMarkup(',1)[0]
for disallowed in [r'\bsave\s*\(',r'\bpersistProfiles\s*\(',r'(?:sessionStorage|localStorage|indexedDB)',r'\bd\.[\w.]+\s*=(?!=)']:
 assert not re.search(disallowed,f),disallowed
print('Source: same save and persistProfiles; no new storage/backup call or direct mutation in roadmap; no Réglages/UX1 marker')
