from pathlib import Path
import sys
s=Path(sys.argv[1]).read_text()
a="await pg.evaluate(()=>{show('train');window.qaFault=true;"
b="""const ownership=await pg.evaluate(async()=>{
 show('train');
 const source=d, owner=profiles.current, old=document.getElementById('strideWorkSetAction');
 const peer=structuredClone(source);
 peer.name='Autre profil fictif';peer.active.logs=[];
 profiles.items.peer.data=peer;persistProfiles();
 // Delayed dispatch after the actual app profile switch, not two synchronous taps.
 await new Promise(resolve=>setTimeout(resolve,20));
 await switchProfile('peer');show('train');
 const current=document.getElementById('strideWorkSetAction');
 document.getElementById('kg').value='35';document.getElementById('reps').value='9';
 const before=localStorage.getItem(profileKey);
 await new Promise(resolve=>setTimeout(()=>{old.click();old.click();resolve();},20));
 const oldBlocked=before===localStorage.getItem(profileKey)&&d.active.logs.length===0&&!d.active.rest;
 // Inject inconsistent ownership, distinct from the valid asynchronous switch above.
 profiles.items.peer.data=source;
 const beforeMismatch=localStorage.getItem(profileKey);
 current.click();
 const mismatchBlocked=beforeMismatch===localStorage.getItem(profileKey)&&d.active.logs.length===0&&!d.active.rest;
 profiles.items.peer.data=peer;
 current.click();const peerValidated=d.active.logs.length===1&&d.active.logs[0].kg===35;
 await switchProfile(owner);show('train');
 return {oldDetached:!old.isConnected,oldBlocked,mismatchBlocked,peerValidated,original:d.active.logs.length,peer:profiles.items.peer.data.active.logs.length};
 });
 assert.deepEqual(ownership,{oldDetached:true,oldBlocked:true,mismatchBlocked:true,peerValidated:true,original:1,peer:1});
 // Restore untouched witness profile for the archived assertions.
 await pg.evaluate(()=>{profiles.items.peer.data={history:[],marker:'unchanged'};persistProfiles();});
 console.log(JSON.stringify({ownership}));
 """+a
assert s.count(a)==1
sys.stdout.write(s.replace(a,b))
