from pathlib import Path
import sys
p=Path(sys.argv[1]);s=p.read_text()
a=s.index('reopenSession=function(i){'); b=s.index('\n};',a)
fn=s[a:b]
fn=fn.replace(' const h=d.history[i];',' const owner=profiles.current, source=d;\n const h=d.history[i];',1)
fn=fn.replace(' if(d.active||d.history[i]!==h',' if(profiles.current!==owner||d!==source||d.active||d.history[i]!==h',1)
old=""" d.history.splice(i,1);if(d.program?.partialSessions)d.program.partialSessions=d.program.partialSessions.filter(x=>!(x.start===a.start&&x.end===oldEnd));
 d.active=a;save();show('train');"""
new=""" const item=profiles.items[owner];
 if(!item||item.data!==source)return alert('Le profil a changé. Réessaie depuis le journal.');
 const history=d.history.filter((_,index)=>index!==i);
 const program=d.program?.partialSessions?{...d.program,partialSessions:d.program.partialSessions.filter(x=>!(x.start===a.start&&x.end===oldEnd))}:d.program;
 const next={...d,history,program,active:a};
 const nextProfiles={...profiles,items:{...profiles.items,[owner]:{...item,data:next}}};
 try{localStorage.setItem(profileKey,JSON.stringify(nextProfiles));}
 catch(e){alert('Séance non reprise : le stockage est indisponible ou plein. Le journal et les séries restent intacts.');return;}
 profiles=nextProfiles;d=next;
 if(owner==='initial')try{localStorage.setItem(key,JSON.stringify(d));}catch(e){}
 try{window.StrideBackupPilot?.queue();}catch(e){}
 try{window.StrideGooglePilot?.queue();}catch(e){}
 show('train');"""
assert fn.count(old)==1
sys.stdout.write(s[:a]+fn.replace(old,new)+s[b:])
