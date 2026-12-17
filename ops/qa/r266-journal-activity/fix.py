from pathlib import Path
import sys
src=Path(sys.argv[1])
raw=src.read_text()

def replace(old,new):
 global raw
 assert raw.count(old)==1,old
 raw=raw.replace(old,new)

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
   const events=latestData.externalSports??[];
   // Keep the existing numeric identifier contract even when two submissions share a clock tick.
   while(events.some(entry=>entry?.id===x.id))x.id++;
   const next=[...events,x];
   latestData.externalSports=next;
   if(localStorage.getItem(profileKey)!==previousRaw)return 'conflict';
   localStorage.setItem(profileKey,JSON.stringify(latest));
   target.externalSports=next;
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
replace(''' add.onclick=()=>{
  if(!dlg.isConnected||!dlg.open||page!=='history'||profiles.current!==profile)return;
  const before=externalSportEvents().length;
  saveExternalSport();
  if(externalSportEvents().length!==before+1)return;''',''' add.onclick=async()=>{
  if(!dlg.isConnected||!dlg.open||page!=='history'||profiles.current!==profile)return;
  if(!await saveExternalSport()||page!=='history'||profiles.current!==profile)return;''')
replace("  section.outerHTML=strideJournalExternalMarkup();","  if(section)section.outerHTML=strideJournalExternalMarkup();")
src.write_text(raw)
