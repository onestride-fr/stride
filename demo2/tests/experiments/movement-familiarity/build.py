from pathlib import Path
import hashlib,shutil
b=Path(__file__).parent
stage=b/'fixture'; public=b/'r218'
p=public/'index.html'; text=p.read_text()
assert hashlib.sha256(p.read_bytes()).hexdigest()=='346173c97c712c1f56975f4bb58e1d79e5a57249716f9d0d83605c66a971b78f'
assert text.count('</body>')==1
for source in public.iterdir():
    target=stage/source.name
    target.unlink(missing_ok=True)
    shutil.copyfile(source,target)
bundle="""/* Local fictional profiles only. Never publish. */
(()=>{if(location.hostname!=='127.0.0.1')return;
const modules={
'./movement-familiarity.cjs':(require,module,exports)=>{"""+(b/'movement-familiarity.cjs').read_text()+"""},
'./entry.cjs':(require,module,exports)=>{"""+(b/'entry.cjs').read_text()+"""}};
const require=(name)=>{const mod={exports:{}};modules[name](require,mod,mod.exports);return mod.exports;};
require('./entry.cjs');})();
"""
(stage/'stride-familiarity-fixture.js').write_text(bundle)
(stage/'index.html').write_text(text.replace('</body>','<script src="./stride-familiarity-fixture.js"></script></body>'))
