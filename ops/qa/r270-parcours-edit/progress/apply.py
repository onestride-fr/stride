from pathlib import Path
import sys
p=Path(sys.argv[1])
s=p.read_text()
a=s.index('function strideParcoursProgress(p,records){')
b=s.index('function strideParcoursTitle(',a)
s=s[:a]+'''// Programme position is not the number of workouts fully validated in the Journal.
function strideProgramPosition(p){
 const total=Number.isSafeInteger(p?.total)&&p.total>0?p.total:0;
 const done=Number.isSafeInteger(p?.completed)?Math.max(0,Math.min(total,p.completed)):0;
 return {done,total,pct:total?Math.round(done/total*100):0,
  text:done+' / '+total+' '+(total===1?'étape':'étapes')+' du programme'};
}
'''+s[b:]
def replace(a,b):
 global s
 assert s.count(a)==1,a
 s=s.replace(a,b)
replace('const cycle=program?strideParcoursProgress(program,records):null;', 'const cycle=program?strideProgramPosition(program):null;')
replace('const current=program?strideParcoursWeek(program,a):0,records=program?strideParcoursRecords(program,h):new Map();','const current=program?strideParcoursWeek(program,a):0;')
replace('function powerMarkup(p,done,total){','function powerMarkup(p,done,total,positionText=null){')
replace("'+done+' / '+total+' séances</div>", "'+esc(positionText||done+' / '+total+' séances')+'</div>")
replace('let n=p?Math.min(p.completed+1,p.total):1,percent=celebration?100:once?strideOncePercent(a,once):p?Math.round(p.completed/p.total*100):0;', 'const position=strideProgramPosition(p);let n=p?Math.min(p.completed+1,p.total):1,percent=celebration?100:once?strideOncePercent(a,once):position.pct;')
replace("p?.completed||0,celebration||selectedShare||once?1:p?.total||0)", "position.done,celebration||selectedShare||once?1:position.total,(!celebration&&!selectedShare&&!once&&position.total)?position.text:null)")
replace("oldPower=p?Math.round(p.completed/p.total*100):0","oldPower=strideProgramPosition(p).pct")
replace("animatePower(oldPower,Math.round(p.completed/p.total*100))","animatePower(oldPower,strideProgramPosition(p).pct)")
p.write_text(s)
