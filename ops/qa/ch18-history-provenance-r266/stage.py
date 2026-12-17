from pathlib import Path
import hashlib,subprocess,re,sys
q=Path(__file__).parent
stock=subprocess.check_output(['git','show','77571df79deee7e68af3a420e382cbfe07e8a547:demo2/index.html']) if len(sys.argv)==1 else Path(sys.argv[1]).read_bytes()
assert hashlib.sha256(stock).hexdigest()=='092a96e18a066bb298e43ff0b1de112f686288bcbe2393f57f3f3f963e491943'
text=stock.decode()
def replace(old,new):
 global text
 assert text.count(old)==1,old
 text=text.replace(old,new,1)
key='function strideOpenMovementGuide(){'
replace(key,(q/'provenance.js').read_text()+'\n'+key)
key=" if(cue&&exerciseDose(k).techniqueGuidance)cue.textContent=advice(k);\n dialog.showModal();"
replace(key," if(cue&&exerciseDose(k).techniqueGuidance)cue.textContent=advice(k);\n dialog.querySelector('[data-stride-history-source]')?.remove();\n if(cue)cue.insertAdjacentHTML('afterend',strideHistoryProvenanceMarkup(d.program,k,exerciseDose(k)));\n dialog.showModal();")
key=" const extra=lead&&spec.details[lead]?.sets===4&&strideVolumeEvidence"
replace(key," const source=lead?strideHistoryProvenanceMarkup(p,lead,spec.details[lead]):'';\n"+key)
key=" return cue||extra?'<section data-stride-progression><small>TON REPÈRE · '+esc(strideExerciseTitle(lead))+'</small>'+(extra?'<p>'+esc(extra)+'</p>':'')+(cue?'<p>'+esc(cue)+'</p>':'')+'</section>':'';"
replace(key,key.replace("+'</section>'","+source+'</section>'"))
for i,match in enumerate(re.finditer(r'<script(?:\s[^>]*)?>(.*?)</script>',text,re.S)):
 inline=match.group(1).strip()
 if not inline or '<script type="application/json"' in match.group(0)[:50]:continue
 subprocess.run(['node','--check','--input-type=commonjs'],input=inline,text=True,check=True)
(q/'stock.html').write_bytes(stock)
(q/'candidate.html').write_text(text)
print('stock',hashlib.sha256(stock).hexdigest(),'candidate',hashlib.sha256(text.encode()).hexdigest())
# Repeat on the real published HTML, reproduced by the exact historical Pages catalogue builder.
if len(sys.argv)==1:
 import tempfile
 release='72fb6dfa3797c83f0e7f25c7d99a989c1b496ccd'
 def get(path):return subprocess.check_output(['git','show',release+':'+path])
 with tempfile.TemporaryDirectory(prefix='ch18-pages-') as tmp:
  root=Path(tmp); support=root/'ops'; support.mkdir()
  for name in ('build-stride-demo-catalogue.py','stride_catalogue_build.py','stride-official-catalogue.js'):
   (support/name).write_bytes(get('ops/'+name))
  for stem,html in (('stock',stock),('candidate',text.encode())):
   packaged=root/stem; packaged.mkdir()
   (packaged/'index.html').write_bytes(html)
   for name in ('VERSION','BUILD_REVISION','sw.js','release-history.json','CHANGELOG.md',
                'stride-exercise-avatar-atlas.js','stride-gym-expansion.js'):
    (packaged/name).write_bytes(get('demo2/'+name))
   subprocess.run([sys.executable,str(support/'build-stride-demo-catalogue.py'),str(packaged)],check=True)
   built=(packaged/'index.html').read_bytes()
   digest=hashlib.sha256(built).hexdigest()
   if stem=='stock':
    assert digest=='9b88ca04cf7690087b44608cac244f7beef9d7808d743fbb253469a1ccb9ea73',digest
   (q/(stem+'.html')).write_bytes(built)
   (q/'stride-gym-reports.js').write_bytes((packaged/'stride-gym-reports.js').read_bytes())
   print('Pages-built',stem,digest)
