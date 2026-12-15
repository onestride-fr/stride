'use strict';
// Prototype measurement only: no backend, profile store or application hooks.
const FORMAT='onestride-local-envelope-4';
const V3='onestride-local-envelope-3';
const LEGACY='onestride-local-envelope-2';
const encodedLimit=220000,plainLimit=4000000;
const utf8=new TextEncoder(), decoder=new TextDecoder('utf-8',{fatal:true});
const bytes=x=>utf8.encode(x).length;
const count=/^[-_\p{L}\p{N} .’'–—()&]{1,120}$/u;
const fields=s=>s.split(' ');
const schemas={
 profile:fields('name birthDate theme powerCharacter level focus secondary gym settings gymSettings strideSeriesPreference preferredFrequency lastDuration health history programHistory program active coachScreen coachRestrictions movementRestrictions painExcluded strideGymConfirmed strideGoalsConfirmed readiness'),
 session:fields('start end gym originalGym programId programName programNumber programTotal sessionNumber sessionKind sessionName status partial shortened cancelled canceled once isSharedWorkout supplemental feedback pauseCount skipEvents originalPlan originalPrescription prescription plan logs coachRevision stoppedAt pausedMs closureKind targetMinutes plannedMinutes mins i s sets rest cardioTimer pendingSets skips deferred resumeEvents'),
 log:fields('k gym reps kg set setNumber date at status feel durationSeconds plannedSeconds reason loadKind repetitionBasis'),
 dose:fields('sets reps rest minutes holdSeconds intensity strideForceRole strideForceReset strideLocalConsolidation'),
 health:fields('date weight waist naturalWaist hips chest arm thigh calf fat muscle pulse'),
 feedback:fields('stopReason fatigue difficulty pleasure notes note interpretation'),
 interpretation:fields('pain healthKind hard easy bored'),
 readiness:fields('day sleep sleepQuality stress energy soreness symptoms'),
 resume:fields('date fromGym toGym feedback skips skipEvents'),
 skip:fields('k reason replacement date completed gym note'),
 once:fields('focus easy effort effortApplied noArm noJump duration done percent status start'),
 program:fields('id name focus secondary weeks frequency completed total started gym method pool sports sportPriority sportFrequency eventName eventDate phase focusLevel availability strideWeekdays strideWeekStrategy coachSplit sessions partialSessions changes'),
 programSession:fields('id session date start end partial completed validated programSession sessionNumber feedback'),
 change:fields('kind date at from to'),
 cardio:fields('index k start end series')
};
const badKey=/^(?:__proto__|prototype|constructor|.*(?:photo|image|avatar|credential|secret|token|password|pin).*)$/i;
const isRecord=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const text=x=>typeof x==='string'&&x.length<=20000&&!/(?:data\s*:\s*|blob\s*:|https?\s*:\/\/)/i.test(x);
function simple(x){
 if(x===null||typeof x==='boolean'||Number.isFinite(x)||text(x))return x;
 if(Array.isArray(x)&&x.every(v=>v===null||typeof v==='boolean'||Number.isFinite(v)||text(v)))return [...x];
 throw Error('Valeur non prise en charge : le profil original est inchangé.');
}
function asMap(x,values){
 if(!isRecord(x))throw Error('Tableau de réglages invalide.');
 const result=Object.create(null);
 for(const [k,v] of Object.entries(x)){
  if(badKey.test(k))continue;
  if(!text(k)||!count.test(k))throw Error('Clé non prise en charge.');
  result[k]=values(v);
 }
 return result;
}
function list(x,n){if(!Array.isArray(x))throw Error('Liste invalide.');return x.map(v=>select(v,n));}
function cell(type,k,x){
 if(x===null)return null;
 if(k==='program')return select(x,'program');
 if(k==='history')return list(x,'session');
 if(k==='programHistory')return list(x,'program');
 if(k==='health')return list(x,'health');
 if(k==='active')return select(x,'session');
 if(['sessions','partialSessions'].includes(k))return list(x,'programSession');
 if(k==='changes'){
  if(!Array.isArray(x))throw Error('Liste de modifications invalide.');
  return x.map(v=>typeof v==='string'?simple(v):select(v,'change'));
 }
 if(k==='readiness')return list(x,'readiness');
 if(k==='logs')return list(x,'log');
 if(k==='feedback')return select(x,'feedback');
 if(k==='interpretation')return select(x,'interpretation');
 if(k==='once')return select(x,'once');
 if(k==='skipEvents')return list(x,'skip');
 if(k==='resumeEvents')return list(x,'resume');
 if(k==='cardioTimer')return select(x,'cardio');
 if(['originalPrescription','prescription'].includes(k))return asMap(x,v=>select(v,'dose'));
 if(k==='pendingSets')return asMap(x,simple);
 if(k==='settings')return asMap(x,setting);
 if(k==='gymSettings')return asMap(x,v=>asMap(v,setting));
 return simple(x);
}
function setting(z){
   if(!isRecord(z))return simple(z);
   const item={};
   if(Object.hasOwn(z,'note'))item.note=simple(z.note);
   if(Object.hasOwn(z,'values'))item.values=asMap(z.values,simple);
   return item;
}
function select(x,type){
 if(!isRecord(x))throw Error('Fiche invalide.');
 const result={};
 for(const k of schemas[type])if(Object.hasOwn(x,k))result[k]=cell(type,k,x[k]);
 // Preserve only the Journal's classification, not a private invitation ID,
 // sender/recipient metadata, or active synchronisation state.
 if(type==='session'&&(x.isSharedWorkout===true||x.once?.shared===true||
   (typeof x.sharedInviteId==='string'&&x.sharedInviteId.length>0)||
   (typeof x.once?.incomingId==='string'&&x.once.incomingId.length>0)))result.isSharedWorkout=true;

 return result;
}
function project(data){
 if(!isRecord(data)||!Array.isArray(data.history)||!Array.isArray(data.health))throw Error('Profil incompatible.');
 const safe=select(data,'profile');
 const parked=safe.active??null;delete safe.active;
 return {profile:safe,parked};
}
async function collect(readable,limit){
 const reader=readable.getReader(), chunks=[];
 let n=0;
 try{
  while(true){
   const {done,value}=await reader.read();if(done)break;
   n+=value.byteLength;
   if(n>limit)throw Error('La taille de sauvegarde dépasse la limite. Aucun enregistrement effectué.');
   chunks.push(value);
  }
 }catch(e){try{await reader.cancel()}catch{}throw e;}finally{reader.releaseLock();}
 const result=new Uint8Array(n);let i=0;
 for(const chunk of chunks){result.set(chunk,i);i+=chunk.byteLength;}
 return result;
}
function base64(u){
 let s='';
 for(let i=0;i<u.length;i+=16000)s+=String.fromCharCode(...u.subarray(i,i+16000));
 return btoa(s);
}
function unbase64(s){return Uint8Array.from(atob(s),x=>x.charCodeAt(0));}
function validateBudget(n){if(!Number.isInteger(n)||n<120||n>encodedLimit)throw Error('Budget invalide.');}
async function encode(data,{now=Date.now(),limit=encodedLimit}={}){
 validateBudget(limit);if(!Number.isSafeInteger(now)||now<0)throw Error('Date invalide.');
 if(typeof CompressionStream!=='function')throw Error('Compression indisponible : conserve l’export JSON local.');
 const selected=project(data),input=JSON.stringify(selected);
 if(bytes(input)>plainLimit)throw Error('Profil trop volumineux. Aucun enregistrement effectué.');
 const gz=await collect(new Blob([input]).stream().pipeThrough(new CompressionStream('gzip')),limit);
 const result={schema:FORMAT,codec:'gzip-base64',capturedAt:now,payload:base64(gz)};
 if(bytes(JSON.stringify(result))>limit)throw Error('La taille de sauvegarde dépasse la limite. Aucun enregistrement effectué.');
 return {envelope:result,selected};
}
async function decode(envelope){
 if(!isRecord(envelope)||![FORMAT,V3,LEGACY].includes(envelope.schema)||envelope.codec!=='gzip-base64'||
   !Number.isSafeInteger(envelope.capturedAt)||envelope.capturedAt<0||
   typeof envelope.payload!=='string'||envelope.payload.length>encodedLimit||
   !/^[A-Za-z0-9+/]+={0,2}$/.test(envelope.payload)||bytes(JSON.stringify(envelope))>encodedLimit)throw Error('Sauvegarde incompatible.');
 if(typeof DecompressionStream!=='function')throw Error('Décompression indisponible.');
 const output=await collect(new Blob([unbase64(envelope.payload)]).stream().pipeThrough(new DecompressionStream('gzip')),plainLimit);
 const json=JSON.parse(decoder.decode(output));
 if(!isRecord(json)||!isRecord(json.profile))throw Error('Sauvegarde incompatible.');
 const clean=project({...json.profile,active:json.parked??null});
 // No timer launch or write as part of decoding.
 return {...clean,capturedAt:envelope.capturedAt};
}
module.exports={encode,decode,project,bytes};
