from pathlib import Path
import hashlib,sys
source,target=map(Path,sys.argv[1:3])
branch=Path(__file__).parent
raw=(source/'index.html').read_bytes()
expected=(sys.argv[3] if len(sys.argv)>3 else 'c3825e8989441afe6d3b8c6559e4153fbfaf4ceaf2576871e10638994bc76e8d')
assert hashlib.sha256(raw).hexdigest()==expected
text=raw.decode()
bundle="(() => { if(location.protocol!=='http:'||location.hostname!=='127.0.0.1')return; const blocks={"
for n in ('blueprint','editor','templates','native-entry'):
 bundle+="'./"+n+".cjs':(require,module,exports)=>{\n"+(branch/(n+'.cjs')).read_text()+"\n},"
bundle+="}; const cache={}; const require=k=>{if(cache[k])return cache[k].exports;const m=cache[k]={exports:{}};blocks[k](require,m,m.exports);return m.exports};require('./native-entry.cjs');})();"
assert text.count('</body>')==1
(target/'index.html').unlink(missing_ok=True)
(target/'index.html').write_text(text.replace('</body>','<script src="./stride-manual-editor-fixture.js"></script></body>'))
(target/'stride-manual-editor-fixture.js').write_text(bundle)
