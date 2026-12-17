from pathlib import Path
import json,sys,hashlib
file=Path(sys.argv[1])
delta=json.loads(Path(__file__).with_name('refit-calendar-delta.json').read_text())
raw=file.read_text()
for i,(before,after) in enumerate(delta):
 assert raw.count(before)==1,(i,raw.count(before),before[:140])
 raw=raw.replace(before,after,1)
file.write_text(raw)
print('calendar-update-html-sha256',hashlib.sha256(file.read_bytes()).hexdigest())
