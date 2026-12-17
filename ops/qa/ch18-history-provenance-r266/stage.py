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
