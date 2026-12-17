'use strict';
// Isolated QA adapter. Its transport is a field-only capsule, not profile backup.
function createDailyAdapter(codecV4,model){
 const FORMAT='onestride-local-activity-field-5';
 const v4='onestride-local-envelope-4', older=new Set([v4,'onestride-local-envelope-3','onestride-local-envelope-2']);
 const LIMIT=220000, FIELD_LIMIT=1536;
 const own=(x,k)=>Object.hasOwn(x,k);
 const record=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
 const exact=(x,keys)=>record(x)&&Object.keys(x).every(k=>keys.includes(k));
 const clone=x=>JSON.parse(JSON.stringify(x));
 const compatible=v=>record(v)&&v.version===1&&model.compatible(v)&&codecV4.bytes(JSON.stringify(v))<=FIELD_LIMIT;
 const current=d=>!own(d,'strideDailyActivity')?{state:'absent'}:compatible(d.strideDailyActivity)?{state:'value',value:d.strideDailyActivity}:{state:'unknown'};
 async function encodeField(profile,{explicitClear=false,now=Date.now(),budget=LIMIT}={}){
  if(!record(profile)||!Number.isInteger(budget)||budget<120||budget>LIMIT)throw Error('Budget de test invalide.');
  const v=current(profile);
  if(v.state==='unknown')throw Error('Le réglage existant n’est pas compris. Aucun fichier créé.');
  if(explicitClear&&v.state==='value')throw Error('Confirme d’abord la suppression : la valeur existe encore.');
  const carrier=(await codecV4.encode({history:[],health:[]},{now,limit:budget})).envelope;
  const activity=explicitClear?{version:1,state:'clear'}:v.state==='value'?{version:1,state:'value',value:clone(v.value)}:undefined;
  const envelope={...carrier,schema:FORMAT,...(activity?{activity}:{})};
  if(codecV4.bytes(JSON.stringify(envelope))>budget)throw Error('Budget de cet essai dépassé. Aucun fichier créé.');
  return envelope;
 }
 async function readField(envelope){
  if(!record(envelope))throw Error('Sauvegarde incompatible.');
  if(older.has(envelope.schema)){
   await codecV4.decode(envelope);
   return {state:'absent',legacy:true}; // older transport never implies clearing this field
  }
  if(envelope.schema!==FORMAT||!exact(envelope,['schema','codec','capturedAt','payload','activity'])||
     codecV4.bytes(JSON.stringify(envelope))>LIMIT)throw Error('Sauvegarde incompatible.');
  const {activity,...carrier}=envelope;
  // Use the established compressed envelope reader and demand the canonical
  // empty carrier, preventing accidental inclusion of another profile record.
  if(carrier.codec!=='gzip-base64'||!Number.isSafeInteger(carrier.capturedAt)||carrier.capturedAt<0||
     typeof carrier.payload!=='string'||carrier.payload.length>256||!/^[A-Za-z0-9+/]+={0,2}$/.test(carrier.payload))throw Error('Sauvegarde incompatible.');
  const stream=new Blob([Uint8Array.from(atob(carrier.payload),c=>c.charCodeAt(0))]).stream().pipeThrough(new DecompressionStream('gzip')).getReader();
  const chunks=[];let size=0;
  try{while(true){const chunk=await stream.read();if(chunk.done)break;size+=chunk.value.byteLength;
   if(size>128){await stream.cancel();throw Error('Ce fichier n’est pas un réglage isolé.');}chunks.push(chunk.value);
  }}finally{stream.releaseLock();}
  const decoded=JSON.parse(await new Blob(chunks).text());
  if(!exact(decoded,['profile','parked'])||decoded.parked!==null||!exact(decoded.profile,['history','health'])||
     !Array.isArray(decoded.profile.history)||decoded.profile.history.length||!Array.isArray(decoded.profile.health)||decoded.profile.health.length)
   throw Error('Ce fichier n’est pas un réglage isolé.');
  if(!own(envelope,'activity'))return {state:'absent',legacy:false};
  if(!exact(activity,['version','state','value'])||activity.version!==1)throw Error('Version de réglage non prise en charge.');
  if(activity.state==='clear'&&!own(activity,'value'))return {state:'clear'};
  if(activity.state==='value'&&compatible(activity.value))return {state:'value',value:clone(activity.value)};
  throw Error('Réglage incompatible. Aucune donnée modifiée.');
 }
 function plan(data,incoming){
  if(!record(data)||!record(incoming)||!['absent','value','clear'].includes(incoming.state))throw Error('Opération invalide.');
  if(incoming.state==='absent')return {kind:'no-change',data};
  if(current(data).state==='unknown')return {kind:'unknown-local',data};
  const result={...data};
  if(incoming.state==='clear'){
   if(!own(data,'strideDailyActivity'))return {kind:'no-change',data};
   delete result.strideDailyActivity;
  }else{
   if(!compatible(incoming.value))throw Error('Valeur non prise en charge.');
   result.strideDailyActivity=clone(incoming.value);
  }
  return {kind:'confirm',data:result};
 }
 function sameOwner({owner,expected,actual,actualOwner}){
  // A same-device snapshot check only, never a server or cross-device lock.
  return typeof expected==='string'&&actualOwner===owner&&actual===expected;
 }
 return {FORMAT,encodeField,readField,plan,sameOwner,bytes:codecV4.bytes};
}
if(typeof module==='object'&&module.exports)module.exports={createDailyAdapter};
