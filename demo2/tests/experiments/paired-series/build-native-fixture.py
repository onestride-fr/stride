from pathlib import Path
w=Path('coach2/pair-prototype')
stage=w/'native-stage'
branch=w/'branch'
modules=['pair-machine','session-adapter','pair-controller','pair-screen','live-fixture-bridge','pair-admission','native-fixture-runtime','native-fixture-entry']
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
base=(w/'r217/index.html').read_text()
assert base.count('</body>')==1
save('index.html',base.replace('</body>','<script src="./stride-pair-native-fixture.js?v=1"></script></body>'))
sw=(w/'r217/sw.js').read_text()
a="const core=['./','./index.html',"
assert sw.count(a)==1 and sw.count('stride-demo-current-v1.0.164-r217-catalogue-5')==1
save('sw.js',sw.replace(a,a+"'./stride-pair-native-fixture.js?v=1',").replace('stride-demo-current-v1.0.164-r217-catalogue-5','stride-demo-current-pair-native-test'))
