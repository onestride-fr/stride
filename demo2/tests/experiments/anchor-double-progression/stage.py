from pathlib import Path
import hashlib,sys
source,target=map(Path,sys.argv[1:3])
html=(source/'index.html').read_bytes()
assert hashlib.sha256(html).hexdigest()=='908b65cbb98e1f0e25ae6f5455ee28c57cd3d4b4dcbd549191204d68f21edbed'
home=Path(__file__).parent
(target/'index.html').unlink(missing_ok=True)
(target/'index.html').write_bytes(html.replace(b'</body>',b'<script src="anchor-qa.js"></script></body>'))
(target/'anchor-qa.js').write_text('(()=>{const module={exports:{}};'+(home/'anchor.cjs').read_text()+
 'window.strideQaDouble=module.exports;'+(home/'native-hook.js').read_text()+'})();')
