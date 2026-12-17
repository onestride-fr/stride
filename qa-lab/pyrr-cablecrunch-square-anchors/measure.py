from PIL import Image
from pathlib import Path
import numpy as np
import sys,json

SIZE=768
P=Path('animation-lab/exercise-images/ruby-h-cablecrunch-r1.webp')
BOX={'shoe':(145,635,224,688),'knee':(363,640,405,688),'tower':(582,250,608,450),'base':(514,650,639,698)}
def frames(path):
 im=Image.open(path).convert('RGB')
 assert im.width in (im.height,2*im.height),im.size
 if im.width==im.height:return [im.resize((SIZE,SIZE),Image.Resampling.LANCZOS)]
 return [im.crop((n*im.height,0,(n+1)*im.height,im.height)).resize((SIZE,SIZE),Image.Resampling.LANCZOS) for n in range(2)]
def edges(im):
 a=np.asarray(im.convert('L'),dtype=np.float32)
 dy,dx=np.gradient(a)
 return np.stack((dx,dy),axis=2)
def align(a,b,box):
 x1,y1,x2,y2=box
 base=a[y1:y2,x1:x2]
 baseline=float((base*base).sum())
 scores=[]
 for dy in range(-10,11):
  for dx in range(-110,51):
   t=b[y1+dy:y2+dy,x1+dx:x2+dx]
   score=float((base*t).sum())/max(1e-8,float((baseline*(t*t).sum())**0.5))
   scores.append((score,dx,dy))
 best=sorted(scores,reverse=True)[0]
 return {'dx':best[1],'dy':best[2],'score':round(best[0],3)}
def compare(a,b):
 z={k:align(edges(a),edges(b),v) for k,v in BOX.items()}
 threshold={'shoe':12,'knee':12,'tower':5,'base':5}
 candidate=all(abs(z[k]['dx'])<=threshold[k] and abs(z[k]['dy'])<=7 and z[k]['score']>=0.60 for k in BOX)
 return {'anchors':z,'withinQAThresholds':candidate}
a,b=frames(P)
hold=frames(sys.argv[1])[-1]
rows={'unchanged':compare(a,a),'stockFinish':compare(a,b),'archivedRejectedFinish':compare(a,hold)}
if len(sys.argv)>2:
 rows['newFinish']=compare(a,frames(sys.argv[2])[-1])
print(json.dumps(rows,ensure_ascii=False,indent=2))
assert rows['unchanged']['withinQAThresholds']
assert not rows['stockFinish']['withinQAThresholds']
assert not rows['archivedRejectedFinish']['withinQAThresholds']
if 'newFinish' in rows:assert rows['newFinish']['withinQAThresholds'], 'HOLD: inspect the visual and ground contact anchors'
