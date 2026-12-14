from pathlib import Path
w=Path('coach2/force-undulation-prototype')
stage=w/'integration-live'
phase=(w/'phase.cjs').read_text()
history=(w/'history-adapter.cjs').read_text()
stage.joinpath('stride-coach-force.js').write_text("""/* Coach Force: local deterministic strategy and evidence filters. */
(() => {
 'use strict';
 const pure=(()=>{
  const module={exports:{}};
"""+phase+"""
  return Object.freeze(module.exports);
 })();
 const module={exports:{}};
 const require=(name)=>{if(name!=='./phase.cjs')throw Error('Unknown local Coach component');return pure};
"""+history+"""
 globalThis.forcePilot=Object.freeze(module.exports);
 if(globalThis.__strideForcePilot===undefined)globalThis.__strideForcePilot=true;
})();
""")
p=stage/'index.html';s=p.read_text()
a='<script src="./release-history.js" defer></script>'
assert s.count(a)==1
p.write_text(s.replace(a,'<script src="./stride-coach-force.js?v=1"></script>'+a))
