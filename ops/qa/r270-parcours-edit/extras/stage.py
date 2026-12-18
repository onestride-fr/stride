from pathlib import Path
import hashlib,re,sys
d=Path(sys.argv[1]); f=d/'index.html'; s=f.read_text()
def repl(a,b):
 global s
 assert s.count(a)==1,(a[:100],s.count(a))
 s=s.replace(a,b,1)
a="function strideEndBonusCandidates(a,group,preceding,wanted,outcome={}){\n if(!strideBonusEligible(a))"
b="function strideEndBonusCandidates(a,group,preceding,wanted,outcome={},planning=null){\n if(!planning&&!strideBonusEligible(a))"
repl(a,b)
repl(" const own=d.program?.id&&a.programId===d.program.id&&!a.once&&!a.supplemental&&!a.shared&&!a.sharedInviteId&&!a.sharedPeer?d.program:null;",
" const own=planning?.program||(d.program?.id&&a.programId===d.program.id&&!a.once&&!a.supplemental&&!a.shared&&!a.sharedInviteId&&!a.sharedPeer?d.program:null);")
repl("  if(rows.length===5)break;","  if(!planning&&rows.length===5)break;")
repl("function strideRouteOrdered(spec,key,group){\n if(!spec?.valid||!spec.plan?.length)return spec;",
"""function strideRouteOrdered(spec,key,group){
 if(!spec?.valid||!spec.plan?.length)return spec;
 spec=stridePlannedExtrasApply(spec,key);""")
# Revalidate the exact exercise list. A newly added exercise must not void
# a prior user reorder of the same original entries.
repl(""" if(Array.isArray(order)&&order.length===indices.length&&new Set(order).size===indices.length&&indices.every(i=>order.includes(plan[i])))
  indices.forEach((i,j)=>{plan[i]=order[j]});""",
""" if(Array.isArray(order)&&order.length===indices.length&&new Set(order).size===indices.length&&indices.every(i=>order.includes(plan[i])))
  indices.forEach((i,j)=>{plan[i]=order[j]});
 else if(Array.isArray(order)&&spec.stridePlannedExtra?.length){
  const extras=spec.stridePlannedExtra,kept=indices.map(i=>plan[i]).filter(k=>!extras.includes(k));
  if(new Set(order).size===kept.length&&order.length===kept.length&&kept.every(k=>order.includes(k))){
   const result=[...order,...extras];
   indices.forEach((i,j)=>{plan[i]=result[j]});
  }
 }""")
a=""" if(source)strideParcoursSessionSheet(dlg,{source,name:sessionName(current,i)||'Séance prévue',
  ordinal:i+1,state:future?'future':'next',status:(future?'À venir':'Prochaine séance')+(stridePlannedRecovery(current,i)?' · Récupération facultative':'')});"""
b=""" if(source){
  strideParcoursSessionSheet(dlg,{source,name:sessionName(current,i)||'Séance prévue',
   ordinal:i+1,state:future?'future':'next',status:(future?'À venir':'Prochaine séance')+(stridePlannedRecovery(current,i)?' · Récupération facultative':'')});
  strideBindPlannedExtras(dlg,current,i,target,spec,source);
 }"""
repl(a,b)
a="function strideUpcomingSession(i=d.program?.completed,source=null){"
extras=(Path(__file__).parent/'extras.js').read_text()
assert '</script' not in extras.lower()
repl(a,extras+'\n'+a)
css=(Path(__file__).parent/'extras.css').read_text()
assert '</style' not in css.lower()
assert s.count('</style>')>=1
s=s.replace('</style>',css+'</style>',1)
f.write_text(s)
sw=d/'sw.js'; h=hashlib.sha256(f.read_bytes()).hexdigest()[:16]
w,n=re.subn(r"(const C='[^']+-)[0-9a-f]{16}';",lambda m:m[1]+h+"';",sw.read_text())
assert n==1
sw.write_text(w)
