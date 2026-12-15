from pathlib import Path
from hashlib import sha256
import sys
branch=Path(__file__).parent
public=Path(sys.argv[1])
stage=Path(sys.argv[2])
modules=['pair-machine','session-adapter','pair-controller','pair-screen','live-fixture-bridge','pair-admission','pair-plan','native-fixture-runtime','native-fixture-entry']
def save(name,text):
 p=stage/name
 if p.exists():p.unlink()
 p.write_text(text)
bundle="""/* Local experimental fixture. Do not publish this bundle. */
(() => {
 if(location.protocol!=='http:'||location.hostname!=='127.0.0.1')return;
 const blocks={
"""
for name in modules:
 bundle+=" './"+name+".cjs':(require,module,exports)=>{\n"+(branch/(name+'.cjs')).read_text()+"\n },\n"
bundle+=""" };
 const cache={};
 function require(name){
  if(cache[name])return cache[name].exports;
  const mod=cache[name]={exports:{}};
  blocks[name](require,mod,mod.exports);return mod.exports;
 }
 require('./native-fixture-entry.cjs');
})();
"""
save('stride-pair-native-fixture.js',bundle)
html_source=(public/'index.html').read_bytes()
assert sha256(html_source).hexdigest()=='64ece3a462dbc27b19d5561b80fe63d16c7920780745e65ff4bd871aeed85023'
base=html_source.decode()
assert base.count('</body>')==1
style='''<style>
/* Fixture only; actual training shell remains untouched. */
.stride-pair-offer{display:grid;align-content:start;gap:.45rem;max-inline-size:min(100%,36rem);margin-inline:auto;padding:.6rem;min-height:0}
.stride-pair-offer h2,.stride-pair-offer p{margin:0;line-height:1.26}
.stride-pair-offer button{margin:0;min-height:44px;white-space:normal}
.stride-pair-offer [role=status]:empty{display:none}

.stride-pair-live [data-pair-heading]{font-size:clamp(1.25rem,4vi,1.9rem);line-height:1.13}
.stride-pair-live [data-pair-round]{font-size:1.05rem;font-weight:700}
.stride-pair-live [data-pair-reps-target]{font-size:clamp(1.24rem,4vi,1.65rem);font-weight:750}
.stride-pair-live [data-pair-ring]{width:clamp(3.65rem,17vmin,6rem);aspect-ratio:1;border-radius:50%;display:grid;place-items:center;
background:conic-gradient(currentColor calc(var(--pair-remaining,1)*1turn),transparent 0);margin:.35rem auto}
.stride-pair-live [data-pair-seconds]{display:grid;place-items:center;width:calc(100% - .45rem);aspect-ratio:1;border-radius:50%;font-variant-numeric:tabular-nums;font-weight:750;font-size:clamp(1.12rem,4vi,1.65rem);background:var(--card,#172126)}
.stride-pair-live [data-pair-actions]{display:flex;flex-wrap:wrap;gap:.22rem}
.stride-pair-live [data-pair-actions] button{flex:1 1 max-content;min-height:44px;padding:.18rem .35rem}
.stride-pair-live [data-pair-exact-visual]{max-width:100%;margin-inline:0}
.stride-pair-live [data-pair-view] p{margin-block:.22rem}
.stride-pair-live [data-pair-view] form input,.stride-pair-live [data-pair-view] form select{max-inline-size:min(100%,14rem)}
@media (max-width:400px) and (max-height:720px), (orientation:landscape) and (max-height:500px){
 .stride-pair-live{gap:.15rem;min-height:0;padding:.3rem}
 .stride-pair-live>h2{font-size:.875rem;line-height:1.15;margin:0}
 .stride-pair-live [data-pair-view]{padding:.35rem;gap:.22rem}
 .stride-pair-live [data-pair-heading]{margin:0;line-height:1.1}
 .stride-pair-live [data-pair-view] p{margin:0;line-height:1.15}
 .stride-pair-live [data-pair-exact-visual] .stride-mannequin-frame,
 .stride-pair-live [data-pair-exact-visual] .stride-avatar-pose{max-height:min(20dvh,7rem)}
 .stride-pair-live [data-pair-exact-visual] .stride-zone-inline,
 .stride-pair-live [data-pair-exact-visual] .stride-zone-inline svg{max-height:min(19dvh,6.5rem)}
 .stride-pair-live [data-pair-view] form{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:.22rem;min-width:0}
 .stride-pair-live [data-pair-view] form label{display:block;font-size:.81rem;line-height:1.15;margin:0;min-width:0}
 .stride-pair-live [data-pair-view] form select,.stride-pair-live [data-pair-view] form input{margin:.16rem 0 0;padding:.2rem .3rem;display:block;width:100%;height:auto;min-height:36px;font-size:1rem}
 .stride-pair-live [data-pair-view] form button{min-height:44px;padding:.2rem .3rem;align-self:end;margin:0;font-size:.92rem;line-height:1.13}
 .stride-pair-live [data-pair-actions]{display:grid;grid-template-columns:repeat(3,minmax(0,1fr))}
 .stride-pair-live [data-pair-actions] button{width:auto;min-width:0;margin:0;font-size:.825rem;line-height:1.14}
 .stride-pair-live [data-pair-message]:empty{display:none}
}
@media (orientation:landscape) and (max-height:500px){
 .stride-pair-live [data-pair-phase=work]{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.15fr);align-content:start;align-items:start}
 .stride-pair-live [data-pair-heading],.stride-pair-live [data-pair-actions]{grid-column:1/-1}
 .stride-pair-live [data-pair-exact-visual]{grid-column:1;grid-row:3/6}
 .stride-pair-live [data-pair-round]{grid-column:1/-1}
 .stride-pair-live [data-pair-view] form{grid-column:2}
}
@media (orientation:landscape) and (min-width:640px) and (max-height:500px){.stride-pair-live [data-pair-actions]{grid-template-columns:repeat(5,minmax(0,1fr))}}
.stride-pair-live button[hidden]{display:none}
/* Let enlarged text reflow inside the experimental pane only. */
body.training #app:has(.stride-pair-live){overflow-y:auto!important;overscroll-behavior-y:contain}
.stride-pair-live,.stride-pair-live [data-pair-view],.stride-pair-live [data-pair-actions]{
 min-inline-size:0;max-inline-size:100%
}
.stride-pair-live [data-pair-view] h2,.stride-pair-live [data-pair-view] p,.stride-pair-live [data-pair-view] button{
 overflow-wrap:anywhere;white-space:normal;min-inline-size:0;max-inline-size:100%;flex-shrink:0;
}
.stride-pair-live [data-pair-view] h2,.stride-pair-live [data-pair-view] p{padding-block-end:max(0px,calc(.375rem - 6px))}
.stride-pair-live [data-pair-actions]{grid-template-columns:repeat(auto-fit,minmax(min(100%,5rem),1fr))}
.stride-pair-live [data-pair-view] form{max-inline-size:100%}
.stride-pair-live [data-pair-view] form label{overflow-wrap:anywhere;min-inline-size:0}
.stride-pair-live [data-pair-exact-visual],.stride-pair-live [data-pair-ring]{min-inline-size:0;max-inline-size:100%}
</style>'''
save('index.html',base.replace('</body>',style+'<script src="./stride-pair-native-fixture.js?v=1"></script></body>'))
sw_source=(public/'sw.js').read_bytes()
assert sha256(sw_source).hexdigest()=='2e58641958559e1e57722151029d55e2a6536fa51a8b827ec7af77286b6e46cf'
sw=sw_source.decode()
a="const core=['./','./index.html',"
assert sw.count(a)==1 and sw.count('stride-demo-current-v1.0.180-r233-catalogue-5')==1
save('sw.js',sw.replace(a,a+"'./stride-pair-native-fixture.js?v=1',").replace('stride-demo-current-v1.0.180-r233-catalogue-5','stride-demo-current-pair-runtime-r233-local-only'))
