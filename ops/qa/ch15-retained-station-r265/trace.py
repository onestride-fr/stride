import re,sys
from pathlib import Path
p=Path(sys.argv[1]);s=p.read_text()
a=s.index('function strideLocalCablePush(');b=s.index('\n}\n',a)
block=s[a:b]
n=0
def mark(m):
 global n
 n+=1
 return "return (console.log('CableDebug rejected',"+str(n)+",p.completed,kind),null);"
block=re.sub(r'return null;',mark,block)
block=block.replace(' if(next.length!==expected.length)'," console.log('CableDebug compared', JSON.stringify({slot:p.completed,kind,proof,local:local?.sessionNumber,current:current.sets,base:expected.map(r=>[r.k,r.sets,r.rest,r.reps,r.minutes]),next:next.map(r=>[r.k,r.sets,r.rest,r.reps,r.minutes])}));\n if(next.length!==expected.length)")
p.write_text(s[:a]+block+s[b:])
