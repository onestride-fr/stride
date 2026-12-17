from pathlib import Path
import sys
a,g=map(lambda f:Path(f).read_text(),sys.argv[1:3])
def one(s,x):
 assert s.count(x)==1,x
 return s.index(x)
def cut(s,left,right):
 i=one(s,left);j=one(s,right)
 assert j>i
 return s[i:j]
def install(old,new):
 global a
 i=one(a,old)
 a=a[:i]+new+a[i+len(old):]
assert '// Stable advice uses a consecutive history suffix:' in g
assert 'function strideHypertrophyCadenceConsolidates(' not in a
# Keep the exact d0 preconditions and release-specific preview contract.
start=' const variationApi=window.OneStrideSalleExerciseVariation;'
alloc='  const replaceAccessory=(from,to)=>strideSeriesBudget'
original=cut(a,start,alloc);prefix=cut(g,start,alloc)
install(original,prefix.replace(' let rankedAccessory=null;',' let rankedAccessory=null,shoulderExtension=null;'))
left="  const referenceChoice=typeof variationApi.selectConfirmedPress"
right="  rankedAccessory=rankedAccessory||referenceChoice;"
gpt=cut(g,left,right)
mark="  if(referenceChoice)warnings.push("
j=one(gpt,mark)
gpt=gpt[:j]+"""  // A new press repère already has a longitudinal A/B agreement. A
  // confirmed-fly fallback in A could erase the actual work B needs.
  if(!referenceForecast&&!referenceChoice&&!rankedAccessory)rankedAccessory=strideRankVerifiedAccessory({
   p,rows:afterReference,pool:workoutPool,allocate:varyAccessory,info:station,now
  });
"""+gpt[j:]
oldWarning="  else if(rankedAccessory)warnings.push((E[rankedAccessory.key][0]||'Cet exercice')+"
i=one(gpt,oldWarning)
gpt=gpt[:i]+"""  else if(rankedAccessory?.confirmedInventory)warnings.push(strideExerciseTitle(rankedAccessory.key)+
   ' est confirmé dans cette salle. Le Coach garde la même dose sans reprendre la charge d’un autre poste.');
"""+gpt[i:]
# The Dos allocator needs BOTH prior substitutions. d0 may retain two
# changes (reference and accessory) in the same rows even with one public key.
end="   shoulderExtension=strideBackShoulderExtension("
existing=cut(a,"  rankedAccessory=variationApi.select(",end)
keep="""  if(!referenceForecast&&kind==='upperB'){
   const first=rankedAccessory;
   const rankedPool=first?mapSlot(workoutPool,first.replaces,first.key):workoutPool;
   const rankedExtra=first?mapSlot(workoutExtras,first.replaces,first.key):workoutExtras;
   const currentRows=first?.rows||afterReference;
"""
install(existing,gpt+keep)
install("for(const row of shoulderExtension?.rows||rankedAccessory?.rows||prescribedRows){","for(const row of shoulderExtension?.rows||rankedAccessory?.rows||prescribedRows){")
# The reference must also flow through if neither later decision changes it.
needle="  }\n }\nfor(const row of shoulderExtension?.rows||rankedAccessory?.rows||prescribedRows){"
install(needle,needle.replace("  }\n }","  }\n  rankedAccessory=rankedAccessory||referenceChoice;\n }"))
install('coach-salle-exercise-variation.js?v=1','coach-salle-exercise-variation.js?v=2')
assert 'function strideHypertrophyCadenceConsolidates(' not in a
assert '// These movements use the generic Guide, not a stored cycleTarget.' not in a
Path(sys.argv[1]).write_text(a)
