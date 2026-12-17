from PIL import Image
from pathlib import Path
import hashlib
root=Path(__file__).resolve().parents[2]
src=Path(__file__).parent
out=root/'animation-lab/exercise-images'
atlas=Image.open(src/'same-platform.png').convert('RGB')
assert atlas.width==atlas.height and 1200<atlas.width<1300, atlas.size
half=atlas.width//2
tiles=[atlas.crop((x+1,y+1,x+half-1,y+half-1)).resize((768,768),Image.Resampling.LANCZOS) for x,y in [(0,0),(half,0),(0,half),(half,half)]]
combined=Image.new('RGB',(2304,768))
for i,tile in enumerate(tiles[:3]):
 combined.paste(tile,(768*i,0))
opp=tiles[3]
# Compare plateau rims and floor contact visually in the retained four-tile atlas.
# Runtime pose dimension is identical; this build does not move, mask, or flip the apparatus.
for fname,art in [('amber-h-stepup-side-r3.webp',combined),('amber-h-stepup-side-opposite-r3.webp',opp)]:
 p=out/fname
 assert not p.exists()
 art.save(p,'WEBP',quality=91,method=6)
 print(fname, art.size, p.stat().st_size, hashlib.sha256(p.read_bytes()).hexdigest())
review=out/'review.js'
s=review.read_text()
old=" 'amber-h:stepup':{\"file\":\"amber-h-stepup-r1.webp\",\"rev\":2,\"width\":1448,\"height\":724,\"columns\":2,\"note\":\"Pars à côté de la box, les deux pieds au sol. Pose le pied le plus proche sur la marche, monte, puis redescends et alterne le côté.\",\"oppositeFile\":\"amber-h-stepup-opposite-r1.webp\",\"labels\":[\"Appui côté A\",\"Debout sur la marche\",\"Appui côté B\",\"Départ au sol\"],\"centreFile\":\"amber-h-stepup-floor-r2.webp\",\"playSequence\":[3,0,1,0,3,2,1,2]},"
new=" 'amber-h:stepup':{\"file\":\"amber-h-stepup-side-r3.webp\",\"rev\":3,\"width\":2304,\"height\":768,\"columns\":3,\"note\":\"De profil, démarre avec les deux pieds au sol. Pose un pied entier sur la marche et redresse-toi avec les deux pieds dessus. Redescends du même côté, puis alterne le pied d’appel.\",\"oppositeFile\":\"amber-h-stepup-side-opposite-r3.webp\",\"labels\":[\"Départ au sol\",\"Appui côté A\",\"Debout sur la marche\",\"Appui côté B\"],\"playSequence\":[0,1,2,1,0,3,2,3]},"
assert s.count(old)==1
review.write_text(s.replace(old,new,1))
