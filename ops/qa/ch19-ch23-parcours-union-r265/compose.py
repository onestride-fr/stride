import sys
from pathlib import Path
c,src19=map(Path,sys.argv[1:]);a=c.read_text();donor=src19.read_text()
def grab(start,end):
 assert donor.count(start)==donor.count(end)==1,(start,end)
 i=donor.index(start);j=donor.index(end,i);return donor[i:j]
def before(target,block):
 global a
 assert a.count(target)==1,target
 a=a.replace(target,block+target,1)
def one(old,new):
 global a
 assert a.count(old)==1,old
 a=a.replace(old,new,1)
def contract(h):
 assert h.count('function strideParcoursRecoveryContext(')==1,'CH19 missing context helper'
 assert h.count('+strideParcoursRecoveryContext(current,i,spec)+')==1,'CH19 missing context call'
 assert h.count("(!future&&spec.valid&&spec.warnings?.includes(strideExternalUpperPreserved)") == 1,'CH19 future guard missing'
 assert h.count("+strideEquipmentPreviewNote(spec,p,future,equipmentPreviewTrace)+")==1,'CH23 lost inputs'
 assert "+strideEquipmentPreviewNote(spec)+" not in h,'stale CH23 call'
 assert h.count('function stridePreviewChestCoverage(')==1 and h.count("function stridePreviewGear(")==1
 assert h.count('hardFatigue(now)&&strideRecTrainingFatigue(now)')==1
raw=a
before('function strideQaOrdinaryChoice(',grab('function strideRecTrainingFatigue(','function strideQaOrdinaryChoice('))
needle="if(hardFatigue(now))reasons.push('Tu as signalé une forte fatigue ou un effort très difficile récemment.');"
replacement=needle.replace('hardFatigue(now))','hardFatigue(now)&&strideRecTrainingFatigue(now))')
assert donor.count(replacement)==1
one(needle,replacement)
before('function strideUpcomingSession(',grab('// A source note only: calendar, evidence in the Journal and external logs are distinct.','function strideUpcomingSession('))
x='+consolidationNote+(!future?strideNextProgression(p,spec)'
y='+consolidationNote+strideParcoursRecoveryContext(current,i,spec)+(!future?strideNextProgression(p,spec)'
assert donor.count(y)==1
one(x,y)
x=' (spec.valid&&spec.warnings?.includes(strideExternalUpperPreserved)'
y=' (!future&&spec.valid&&spec.warnings?.includes(strideExternalUpperPreserved)'
assert donor.count(y)==1
one(x,y)
contract(a)
def equipmentline(h):
 lines=[s for s in h.splitlines() if 'strideExternalUpperPreserved' in s and '+strideEquipmentPreviewNote(' in s]
 assert len(lines)==1
 return lines[0]
for broken,exp in ((a.replace(equipmentline(a),equipmentline(donor)),'CH23 lost inputs'),
                  (a.replace(equipmentline(a),equipmentline(raw)),'CH19 future guard missing')):
 try:contract(broken)
 except AssertionError as e:assert str(e)==exp,(exp,e)
 else:raise AssertionError('naive last-writer substitution was mistakenly accepted')
print('CONTRACT: naive last-writer replacement rejected in both directions, both rendered calls once',flush=True)
c.write_text(a)
