from PIL import Image
from pathlib import Path
import hashlib
root=Path(__file__).resolve().parents[2]
src=Path(__file__).parent
out=root/'animation-lab/exercise-images'
review=out/'review.js'
original=s=review.read_text()
transitions=[["amber-f"," 'amber-f:stepup':{\"file\":\"amber-f-stepup-r2.webp\",\"rev\":3,\"width\":1448,\"height\":724,\"columns\":2,\"note\":\"Pars les deux pieds au sol. Monte sur la box, redescends, puis alterne le pied d’appel.\",\"oppositeFile\":\"amber-f-stepup-opposite-r2.webp\",\"labels\":[\"Debout sur la marche\",\"Appui côté A\",\"Appui côté B\",\"Départ au sol\"],\"centreFile\":\"amber-f-stepup-floor-r3.webp\",\"playSequence\":[3,1,0,1,3,2,0,2],\"stepUpTopSource\":0},"," 'amber-f:stepup':{\"file\":\"amber-f-stepup-side-r4.webp\",\"rev\":4,\"width\":2304,\"height\":768,\"columns\":3,\"note\":\"De profil, démarre avec les deux pieds au sol. Pose un pied entier sur la marche et redresse-toi avec les deux pieds dessus. Redescends du même côté, puis alterne le pied d’appel.\",\"oppositeFile\":\"amber-f-stepup-side-opposite-r4.webp\",\"labels\":[\"Départ au sol\",\"Appui côté A\",\"Debout sur la marche\",\"Appui côté B\"],\"playSequence\":[0,1,2,1,0,3,2,3]},"],["gold-h"," 'gold-h:stepup':{\"file\":\"gold-h-stepup-r2.webp\",\"rev\":3,\"width\":1440,\"height\":720,\"columns\":2,\"note\":\"Pars les deux pieds au sol. Monte sur la box, redescends, puis alterne le pied d’appel.\",\"oppositeFile\":\"gold-h-stepup-opposite-r2.webp\",\"labels\":[\"Appui côté A\",\"Debout sur la marche\",\"Appui côté B\",\"Départ au sol\"],\"centreFile\":\"gold-h-stepup-floor-r3.webp\",\"playSequence\":[3,0,1,0,3,2,1,2]},"," 'gold-h:stepup':{\"file\":\"gold-h-stepup-side-r4.webp\",\"rev\":4,\"width\":2304,\"height\":768,\"columns\":3,\"note\":\"De profil, démarre avec les deux pieds au sol. Pose un pied entier sur la marche et redresse-toi avec les deux pieds dessus. Redescends du même côté, puis alterne le pied d’appel.\",\"oppositeFile\":\"gold-h-stepup-side-opposite-r4.webp\",\"labels\":[\"Départ au sol\",\"Appui côté A\",\"Debout sur la marche\",\"Appui côté B\"],\"playSequence\":[0,1,2,1,0,3,2,3]},"]]
for id,old,new in transitions:
 atlas=Image.open(src/(id+'.png')).convert('RGB')
 assert atlas.width==atlas.height and 1200<atlas.width<1300, atlas.size
 half=atlas.width//2
 tiles=[atlas.crop((x+1,y+1,x+half-1,y+half-1)).resize((768,768),Image.Resampling.LANCZOS) for x,y in [(0,0),(half,0),(0,half),(half,half)]]
 combined=Image.new('RGB',(2304,768))
 for i,tile in enumerate(tiles[:3]):
  combined.paste(tile,(768*i,0))
 for fname,art in [(id+'-stepup-side-r4.webp',combined),(id+'-stepup-side-opposite-r4.webp',tiles[3])]:
  p=out/fname
  assert not p.exists()
  art.save(p,'WEBP',quality=91,method=6)
  print(fname, art.size, p.stat().st_size, hashlib.sha256(p.read_bytes()).hexdigest())
 assert s.count(old)==1 and new not in s
 s=s.replace(old,new,1)
assert sum(a!=b for a,b in zip(original.splitlines(),s.splitlines()))==2
review.write_text(s)
