import json
from pathlib import Path
import sys
import numpy as np
from anchors import frames,compare

D=Path('animation-lab/exercise-images')
def arr(pose):
 return np.asarray(pose.convert('L'),dtype=np.float32)
def crop(img,box):
 x1,y1,x2,y2=box
 return arr(img)[y1:y2,x1:x2]
def plate_energy(img,y0,y1):
 # Horizontal plate seams preserve a strong edge across median signal at x544..567.
 return float(np.mean(np.abs(np.diff(np.median(crop(img,(544,y0,568,y1)),axis=1)))))
def torso_delta(a,b):
 return float(np.mean(np.abs(crop(a,(257,221,465,489))-crop(b,(257,221,465,489)))))
def chest_stack(a,b):
 ra,rb=[{k:plate_energy(img,i,j) for k,(i,j) in {'raised':(420,462),'gap':(492,527),'remaining':(551,629)}.items()} for img in (a,b)]
 torso=torso_delta(a,b)
 deltas={'upperSeamsAdded':rb['raised']-ra['raised'],'middleSeamsRemoved':ra['gap']-rb['gap'],'seamsStillPresentBelow':rb['remaining'],'torsoActivity':torso}
 checks={'raised':deltas['upperSeamsAdded']>1.0,'gap':deltas['middleSeamsRemoved']>1.0,'remaining':deltas['seamsStillPresentBelow']>1.0,'torso':torso>7.0}
 return {'pass':all(checks.values()),'phases':[{k:round(v,3) for k,v in v.items()} for v in (ra,rb)],'signals':{k:round(v,3) for k,v in deltas.items()},'checks':checks}

p1,p2=frames(D/'ruby-h-cablecrunch-r1.webp')
e1,e2=frames(D/'emerald-cablecrunch-r2.webp')
controls={'unchangedPyrrStart':{'anchors':compare(p1,p1),'motion':chest_stack(p1,p1)},'originalPyrrFaultyFinish':{'anchors':compare(p1,p2),'motion':chest_stack(p1,p2)},'approvedEmeraldSeparatesStack':{'motion':chest_stack(e1,e2)}}
if len(sys.argv)>1:
 c=frames(sys.argv[1])[-1]
 controls['candidate']={'anchors':compare(p1,c),'motion':chest_stack(p1,c)}
print(json.dumps(controls,ensure_ascii=False,indent=2))
assert controls['unchangedPyrrStart']['anchors']['withinQAThresholds']
assert not controls['unchangedPyrrStart']['motion']['pass']
assert not controls['originalPyrrFaultyFinish']['anchors']['withinQAThresholds']
assert controls['originalPyrrFaultyFinish']['motion']['pass']
assert controls['approvedEmeraldSeparatesStack']['motion']['pass']
if 'candidate' in controls:
 result=controls['candidate']
 assert result['anchors']['withinQAThresholds'] and result['motion']['pass'], 'HOLD: inspect anchors, plate geometry and torso'
