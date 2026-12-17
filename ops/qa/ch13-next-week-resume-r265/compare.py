import json,sys
from pathlib import Path
a,b=(json.loads(Path(f).read_text().splitlines()[-1]) for f in sys.argv[1:])
assert not a.pop('date_label') and b.pop('date_label')=='jeudi 15 janvier'
assert a==b,(a,b)
print('stock = candidat : doses, prescription, Journal et aperçu')
