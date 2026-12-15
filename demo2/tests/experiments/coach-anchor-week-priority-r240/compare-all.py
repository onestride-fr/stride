from collections import Counter,defaultdict
from datetime import datetime
from pathlib import Path
from zoneinfo import ZoneInfo
import json, sys
TARGET={'chest':{'chest'},'back':{'back'},'glutes':{'glutes'},'upper':{'chest','back','shoulders','biceps','triceps'},'legs':{'glutes','quads','hamstrings','calves'},'balanced':{'chest','back','shoulders','quads','hamstrings','glutes','core'}}
TZ=ZoneInfo('Europe/Paris')
def volume(rows):
 co=Counter()
 for s in rows:
  for k,n,mus,*_ in s['sets']:co[mus]+=n
 return co
def weeks(slots,freq,calendar=False):
 w=defaultdict(list)
 for i,s in enumerate(slots):
  day=datetime.fromtimestamp(s['at']/1000,TZ)
  key=day.strftime('%G-%V') if calendar else i//freq
  w[key].append(s)
 return {k:volume(v) for k,v in w.items()}
def report(a,b):
 metrics=defaultdict(Counter); first={}
 for x,y in zip(a['out'],b['out']):
  chars={k:v for k,v in x.items() if k!='slots'}
  assert chars=={k:v for k,v in y.items() if k!='slots'}
  key=x['focus']; target=TARGET[key]
  for l,r in zip(x['slots'],y['slots']):
   if (l['plan'],l['sets'],l['duration'],l['valid'])!=(r['plan'],r['sets'],r['duration'],r['valid']):metrics['changed'][key]+=1
   if r['anchor']:metrics['anchor'][key]+=1
   if l['valid']!=r['valid'] or r['duration']>y['mins']:metrics['invalidOrTooLong'][key]+=1
   dd,ee=volume([l]),volume([r])
   if any(dd[m] and not ee[m] for m in target):metrics['sessionExposureVanished'][key]+=1
   if any(ee[m] and not dd[m] for m in target):metrics['sessionExposureRestored'][key]+=1
   if any(dd[m]>ee[m] for m in target):
    metrics['sessionDirectDown'][key]+=1
    first.setdefault('sessionDown-'+key,{'fixture':chars,'slot':l['i'],'stock':{k:l[k] for k in ('plan','sets','counts','duration')},'candidate':{k:r[k] for k in ('plan','sets','counts','duration')}})
   if any(dd[m]<ee[m] for m in target):metrics['sessionDirectUp'][key]+=1
  for calendar in (False,True):
   field='calendar' if calendar else 'ordinal'
   aw,bw=weeks(x['slots'],x['freq'],calendar),weeks(y['slots'],y['freq'],calendar)
   for w in aw:
    dd,ee=aw[w],bw[w]
    if any(dd[m]>ee[m] for m in target):
     metrics[field+'WeekDown'][key]+=1;first.setdefault(field+'WeekDown-'+key,{'fixture':chars,'week':w,'stock':dd,'candidate':ee})
    if any(dd[m]<ee[m] for m in target):metrics[field+'WeekUp'][key]+=1
 return {'trajectoryCountPerBuild':a['trajectories'],'positionsPerBuild':a['positions'],'metrics':metrics,'firstCounterexample':first}
def load(name):
 return json.load(open(name+'.json'))
if __name__=='__main__':
 results={}
 for m in ('std','ind','dates'):
  for design in ('protected','neutral','missing','week-opening'):
   try:results[m+'/'+design]=report(load(m+'-clean'),load(m+'-'+design))
   except (FileNotFoundError,ValueError):pass
 print(json.dumps(results,ensure_ascii=False,indent=2))
