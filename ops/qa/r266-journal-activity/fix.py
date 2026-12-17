from pathlib import Path
import sys
src=Path(sys.argv[1])
raw=src.read_text()

def replace(old,new):
 global raw
 assert raw.count(old)==1,old
 raw=raw.replace(old,new)

replace("function externalSportEvents(now=Date.now()){return (Array.isArray(d.externalSports)?d.externalSports:[]).filter(x=>validExternalSport(x,now))}",
'''function strideActivityKey(id){return profileKey+':activity-v1:'+encodeURIComponent(id)}
function strideActivityLedger(id,data){
 const epoch=data.strideActivityEpoch??null;
 const dataText=localStorage.getItem(strideActivityKey(id));
 if(!dataText)return {epoch,adds:[],removed:[]};
 const raw=JSON.parse(dataText);
 if(raw?.epoch!==epoch)return {epoch,adds:[],removed:[]};
 if(!Array.isArray(raw.adds)||!Array.isArray(raw.removed))throw Error('Journal local invalide');
 return raw;
}
function strideActivityMerged(data,ledger){
 const out=new Map();
 for(const x of [...(Array.isArray(data.externalSports)?data.externalSports:[]),...ledger.adds])if(x&&Number.isSafeInteger(x.id))out.set(x.id,x);
 for(const id of ledger.removed)out.delete(id);
 return [...out.values()];
}
function strideActivityView(id,data){
 const stored=JSON.parse(localStorage.getItem(profileKey))?.items?.[id]?.data;
 if(!stored)return Array.isArray(data.externalSports)?data.externalSports:[];
 if((stored.strideActivityEpoch??null)!==(data.strideActivityEpoch??null))return [];
 return strideActivityMerged(stored,strideActivityLedger(id,stored));
}
function externalSportEvents(now=Date.now()){
 const current=profiles.current;
 // Coach simulations substitute d temporarily. They must not inherit the actual journal.
 let source=Array.isArray(d.externalSports)?d.externalSports:[];
 if(current&&profiles.items[current]?.data===d){try{source=strideActivityView(current,d)}catch{}}
 return source.filter(x=>validExternalSport(x,now));
}
function strideActivityBackupData(id,data){
 return {...data,externalSports:strideActivityView(id,data)};
}''')
i=raw.index('function saveExternalSport(){')
j=raw.index('\n',i)
replace(raw[i:j],'''function strideExternalSportStatus(dlg,message){
 let status=dlg.querySelector('[data-stride-external-status]');
 if(!status){status=document.createElement('p');status.dataset.strideExternalStatus='';status.setAttribute('role','alert');dlg.append(status)}
 status.textContent=message;
}
function strideActivityProfileShape(state,id){
 return JSON.stringify({...state,items:{...state.items,[id]:{...state.items[id],data:{...state.items[id].data,externalSports:undefined}}}});
}
async function saveExternalSport(){
 const dlg=document.getElementById('activitydialog');
 if(!dlg?.open||dlg.dataset.saving)return false;
 const read=(id)=>dlg.querySelector('#'+id).value;
 const x={id:Date.now(),type:read('exttype'),date:new Date(read('extdate')).getTime(),minutes:Number(read('extminutes')),effort:read('exteffort')};
 if(!validExternalSport(x)){strideExternalSportStatus(dlg,'Vérifie la date, la durée et le ressenti.');return false}
 if(!navigator.locks){strideExternalSportStatus(dlg,'Ce navigateur ne permet pas de protéger un enregistrement entre onglets. Ouvre OneStride dans un navigateur à jour.');return false}
 const id=profiles.current,target=d;
 dlg.dataset.saving='1';
 try{
  const result=await navigator.locks.request(profileKey+':external-activity',()=>{
   if(!dlg.isConnected||!dlg.open||profiles.current!==id||d!==target)return 'cancel';
   const previousRaw=localStorage.getItem(profileKey),latest=JSON.parse(previousRaw);
   if(latest?.current!==id||!latest?.items?.[id]?.data||!profiles.items[id])return 'conflict';
   const memory={...profiles,items:{...profiles.items,[id]:{...profiles.items[id],data:target}}};
   if(strideActivityProfileShape(latest,id)!==strideActivityProfileShape(memory,id))return 'conflict';
   const latestData=latest.items[id].data;
   if(latestData.externalSports!=null&&!Array.isArray(latestData.externalSports))return 'conflict';
   const ledger=strideActivityLedger(id,latestData);
   const idParts=crypto.getRandomValues(new Uint32Array(2));
   x.id=4503599627370496+(idParts[0]&1048575)*4294967296+idParts[1];
   const used=new Set([...strideActivityMerged(latestData,ledger).map(row=>row.id),...ledger.removed]);
   if(used.has(x.id))return 'conflict';
   if(localStorage.getItem(profileKey)!==previousRaw)return 'conflict';
   // This is the single durable commit. Legacy open tabs only write profileKey, never this key.
   ledger.adds.push(x);
   localStorage.setItem(strideActivityKey(id),JSON.stringify(ledger));
   return 'saved';
  });
  if(result==='cancel')return false;
  if(result==='conflict'){
   strideExternalSportStatus(dlg,'Le profil a changé dans un autre onglet. Cette activité n’a pas été enregistrée. Ferme l’autre onglet et actualise cette page avant de réessayer.');
   return false;
  }
 }catch(e){
  strideExternalSportStatus(dlg,'Enregistrement impossible sur cet appareil. Cette activité n’a pas été enregistrée.');
  return false;
 }finally{delete dlg.dataset.saving}
 try{window.StrideBackupPilot?.queue();window.StrideGooglePilot?.queue()}catch{}
 if(dlg.isConnected&&dlg.open&&d===target)activityDialog();
 return true;
}''')
i=raw.index('function removeExternalSport(id){')
j=raw.index('\n',i)
replace(raw[i:j],'''async function removeExternalSport(activityId){
 const dlg=document.getElementById('activitydialog'),id=profiles.current,target=d;
 if(!dlg?.open||dlg.dataset.saving||!confirm('Supprimer cette activité ?'))return;
 if(!navigator.locks){strideExternalSportStatus(dlg,'Mets ton navigateur à jour pour supprimer cette activité.');return}
 dlg.dataset.saving='1';
 try{
  const applied=await navigator.locks.request(profileKey+':external-activity',()=>{
   if(!dlg.isConnected||!dlg.open||profiles.current!==id||d!==target)return false;
   const before=localStorage.getItem(profileKey),latest=JSON.parse(before);
   const stored=latest?.items?.[id]?.data;
   if(latest?.current!==id||!stored||(stored.strideActivityEpoch??null)!==(target.strideActivityEpoch??null))return false;
   const ledger=strideActivityLedger(id,stored);
   if(!strideActivityMerged(stored,ledger).some(row=>row.id===activityId))return false;
   const removedFromLedger=ledger.adds.some(row=>row.id===activityId);
   if(removedFromLedger)ledger.adds=ledger.adds.filter(row=>row.id!==activityId);
   else ledger.removed=[...new Set([...ledger.removed,activityId])];
   if(localStorage.getItem(profileKey)!==before)return false;
   localStorage.setItem(strideActivityKey(id),JSON.stringify(ledger));
   return true;
  });
  if(!applied){strideExternalSportStatus(dlg,'Cette activité n’a pas été supprimée. Actualise la page puis réessaie.');return}
 }catch{strideExternalSportStatus(dlg,'Suppression impossible. Cette activité est conservée.');return}
 finally{delete dlg.dataset.saving}
 try{window.StrideBackupPilot?.queue();window.StrideGooglePilot?.queue()}catch{}
 if(dlg.isConnected&&dlg.open&&d===target)activityDialog();
}''')
replace("function backup(){strideDownloadBackup({kind:strideStorageKey,data:d},'profil')}",
        "function backup(){strideDownloadBackup({kind:strideStorageKey,data:strideActivityBackupData(profiles.current,d)},'profil')}")
replace("const items=entries.map(([id,p])=>({id,name:p.name,avatar:p.avatar,data:p.data}));",
        "const items=entries.map(([id,p])=>({id,name:p.name,avatar:p.avatar,data:strideActivityBackupData(id,p.data)}));")
replace("const next={...profiles,items:{...profiles.items,[atStart]:{...profiles.items[atStart],data}}};",
        "data.strideActivityEpoch=crypto.randomUUID();\n   const next={...profiles,items:{...profiles.items,[atStart]:{...profiles.items[atStart],data}}};")
replace("profiles=next;d=next.items[atStart].data;render();",
        "profiles=next;d=next.items[atStart].data;localStorage.removeItem(strideActivityKey(atStart));render();")
replace(" window.StrideGooglePilot?.forgetDeviceProfile(id);",
        " localStorage.removeItem(strideActivityKey(id));\n window.StrideGooglePilot?.forgetDeviceProfile(id);")
replace(''' add.onclick=()=>{
  if(!dlg.isConnected||!dlg.open||page!=='history'||profiles.current!==profile)return;
  const before=externalSportEvents().length;
  saveExternalSport();
  if(externalSportEvents().length!==before+1)return;''',''' add.onclick=async()=>{
  if(!dlg.isConnected||!dlg.open||page!=='history'||profiles.current!==profile)return;
  if(!await saveExternalSport()||page!=='history'||profiles.current!==profile)return;''')
replace("  section.outerHTML=strideJournalExternalMarkup();","  if(section)section.outerHTML=strideJournalExternalMarkup();")
src.write_text(raw)
