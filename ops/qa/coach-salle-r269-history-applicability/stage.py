from pathlib import Path
import hashlib,sys,re,subprocess
q=Path(__file__).parent
path=Path(sys.argv[1])
stock=path.read_bytes()
assert hashlib.sha256(stock).hexdigest()=='80daa5757afbf17f65a255322e02e69119cc9010aad68ec170548343ef353fe0'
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
replace(key," const provenance=lead?strideHistoryProvenanceMarkup(p,lead,spec.details[lead]):'';\n"+key)
key=" return cue||extra?'<section data-stride-progression><small>TON REPÈRE · '+esc(strideExerciseTitle(lead))+'</small>'+(extra?'<p>'+esc(extra)+'</p>':'')+(cue?'<p>'+esc(cue)+'</p>':'')+'</section>':'';"
replace(key,key.replace('cue||extra?', 'cue||extra||provenance?').replace("+'</section>'","+provenance+'</section>'"))
for m in re.finditer(r'<script(?:\s[^>]*)?>(.*?)</script>',text,re.S):
 inline=m.group(1).strip()
 if not inline or '<script type="application/json"' in m.group(0)[:50]:continue
 subprocess.run(['node','--check','--input-type=commonjs'],input=inline,text=True,check=True)
path.write_text(text)
print('SOURCE candidate',hashlib.sha256(text.encode()).hexdigest())
