import sys,tempfile,subprocess
from pathlib import Path
src,target=map(Path,sys.argv[1:])
text=src.read_text()
old="w.startsWith('Tu as déjà pratiqué la poussée double poulie dans ce lieu.'))"
new="w.startsWith('Aucun leg curl utilisable'))"
assert text.count(old)==1
prior=target.read_text()
assert prior.count(new)==1
with tempfile.TemporaryDirectory() as tmp:
 p=Path(tmp)/'vertical-adapter.py'
 p.write_text(text.replace(old,new))
 subprocess.run([sys.executable,str(p),str(target)],check=True)
result=target.read_text()
for s in ("w.startsWith('Tu as déjà pratiqué la poussée double poulie dans ce lieu.')","w.startsWith('Aucun leg curl utilisable')","w.startsWith('Le développé épaules haltères est déjà pratiqué')","function strideLocalCablePush(","function strideTemporaryKneeStation(","function strideVerifiedVerticalPush(","function strideSalleHingeComplement("):
 assert result.count(s)==1,s
assert result.count('function strideDosePlannedEvidence(')==1
