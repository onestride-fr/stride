from collections import Counter,defaultdict
import json,sys
s,t=map(lambda s:json.load(open(s)),sys.argv[1:3])
a,b=s['panel'],t['panel']
assert len(a)==len(b)==144
parts=defaultdict(Counter); exposure=[set(),set()]
def pair_stats(stats,x,y):
 stats['slot_pairs']+=1
 stats['valid_stock']+=x['valid'];stats['valid_candidate']+=y['valid']
 stats['validity_delta']+=x['valid']!=y['valid']
 if not(x['valid'] and y['valid']):return
 stats['joint_valid']+=1
 xs=x['all'];ys=y['all']
 ids=lambda rows:[m['k'] for m in rows]
 xx=set(ids(xs)); yy=set(ids(ys))
 stats['lists_changed']+=ids(xs)!=ids(ys)
 stats['membership_changed']+=xx!=yy
 stats['reorder_only']+=xx==yy and ids(xs)!=ids(ys)
 stats['anchor_changed']+=x['anchor']!=y['anchor']
 stats['stock_anchor_dropped']+=bool(x['anchor'] and x['anchor'] not in yy)
 stats['dose_priority_decrease_slots']+=y['direct']<x['direct']
 stats['dose_priority_increase_slots']+=y['direct']>x['direct']
 px={m['k']:m for m in xs};py={m['k']:m for m in ys}
 stats['duration_changed']+=x['planned']!=y['planned']
 stats['duration_net_minutes']+=y['planned']-x['planned']
 stats['unsafe_increment_slots']+=sum(not m['safe'] for m in ys)>sum(not m['safe'] for m in xs)
 stats['unconfirmed_stock']+=sum(not m['confirmed'] and not m['timed'] for m in xs)
 stats['unconfirmed_candidate']+=sum(not m['confirmed'] and not m['timed'] for m in ys)
 stats['dose_neighbor_changed']+=sum(any(px[k][f]!=py[k][f] for f in ('sets','rest','reps','minutes')) for k in xx&yy)
 if xx!=yy:
  dose=lambda m:tuple(m[f] for f in ('sets','rest','reps','minutes'))
  stats['substitution_same_dose_slots']+= sorted(dose(px[k]) for k in xx-yy)==sorted(dose(py[k]) for k in yy-xx)
  stats['substitution_same_primary_slots']+= sorted(px[k]['primary'] for k in xx-yy)==sorted(py[k]['primary'] for k in yy-xx)
 stats['added_unknown']+=sum(not py[k]['confirmed'] and not py[k]['timed'] for k in yy-xx)
 stats['added_with_load_target']+=sum(py[k]['kg'] is not None for k in yy-xx)
 stats['equipment_upgrade_slots']+= bool(xx!=yy and sum(not m['confirmed'] and not m['timed'] for m in ys)<sum(not m['confirmed'] and not m['timed'] for m in xs))
 stats['new_family_proxy_slots']+= bool(xx!=yy and set(m['pattern'] for m in ys if m['pattern'] and not m['timed'])-set(m['pattern'] for m in xs if m['pattern'] and not m['timed']))
 examples=(sorted(xx-yy),sorted(yy-xx))
 return examples
def repeat(stats,xs,ys,i,n):
 a0,a1=xs[i-n],xs[i];b0,b1=ys[i-n],ys[i]
 stats['adjacent_week_candidates']+=1
 if not all(x['valid'] for x in (a0,a1,b0,b1)):return
 stats['paired_weeks']+=1
 def plan(x):return [m['k'] for m in x['all']]
 def comp(x):return sorted(m['k'] for m in x['all'] if not m['timed'] and m['k']!=x['anchor'])
 for arm,u,v in [('stock',a0,a1),('candidate',b0,b1)]:
  stats['same_full_'+arm]+=plan(u)==plan(v)
  stats['same_members_'+arm]+=set(plan(u))==set(plan(v))
  stats['same_anchor_'+arm]+=u['anchor'] is not None and u['anchor']==v['anchor']
 if all(comp(x) for x in (a0,a1,b0,b1)):
  stats['paired_complements']+=1
  stats['same_complements_stock']+=comp(a0)==comp(a1)
  stats['same_complements_candidate']+=comp(b0)==comp(b1)
changed=Counter()
for u,v in zip(a,b):
 assert u['cfg']==v['cfg']
 focus,level,n,budget,inventory=u['cfg'];xs,ys=u['rows'],v['rows']
 assert len(xs)==len(ys)==4*n
 tags=['all',focus,level,'freq-'+str(n),'duration-'+str(budget),inventory]
 for i,(x,y) in enumerate(zip(xs,ys)):
  for k in tags:
   delta=pair_stats(parts[k],x,y)
   if i>=n:repeat(parts[k],xs,ys,i,n)
   if x['valid'] and y['valid']:
    parts[k]['duration_over_stock']+=x['planned']>budget
    parts[k]['duration_over_candidate']+=y['planned']>budget
  if delta and any(delta):changed[str(delta)]+=1
  if x['valid'] and y['valid']:
   for catalogue,z in zip(exposure,[x,y]):catalogue.update(m['k'] for m in z['all'] if not m['timed'])
print('METRICS27 '+json.dumps(parts,sort_keys=True))
print('ROTATIONS27 '+json.dumps(dict(changed),sort_keys=True))
print('COVERAGE27',len(exposure[0]),len(exposure[1]),sorted(exposure[1]-exposure[0]),sorted(exposure[0]-exposure[1]))
for a,b in zip(s['native'],t['native']):
 print('WITNESS27',a['cfg'],a.get('native',a.get('error')),b.get('native',b.get('error')))
