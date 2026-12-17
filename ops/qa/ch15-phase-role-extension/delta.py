from pathlib import Path
import sys
p=Path(sys.argv[1]);m=p/'coach-salle-exercise-variation.js';s=m.read_text()
def one(s,a,b):
 assert s.count(a)==1,(a,s.count(a))
 return s.replace(a,b,1)
s=one(s,"focus==='glutes'&&['lowerA','lowerB','fullA','fullB'].includes(kind)?['kick','cablekick']:null;",
 "focus==='glutes'&&['lowerA','lowerB','fullA','fullB'].includes(kind)?['kick','cablekick']:\n   focus==='back'&&['upperA','upperB','fullA','fullB','pull'].includes(kind)?['rear','facepull']:\n   focus==='legs'&&['lowerA','lowerB','fullA','fullB'].includes(kind)?['calf','seatedcalf']:null;")
s=one(s,"const a=info(base),b=info(target);","""// An accessory only exists as such if a confirmed main exercise retains the slot's priority.
  if(focus==='back'||focus==='legs'){
   const anchors=focus==='back'?['pullH','pullV']:['squat','kneeExt','kneeFlex','hinge','hipExt'];
   if(!rows.slice(0,pos).some(r=>{
    const x=info(r.k);
    return r.sets>=2&&x?.confirmed&&x.allowed&&anchors.includes(x.pattern);
   }))return null;
  }
  const a=info(base),b=info(target);""")
m.write_text(s)
html=p/'index.html';sw=p/'sw.js'
for f in (html,sw):
 x=f.read_text();f.write_text(one(x,'coach-salle-exercise-variation.js?v=3','coach-salle-exercise-variation.js?v=4'))
