/* STRIDE Démo cloud-backup transport. No authenticated data is read before explicit confirmation. */
(function(root){
'use strict';
const HEX=/^[0-9a-f]{64}$/;
const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const ascii=x=>new TextEncoder().encode(x);
const hex=bytes=>Array.from(bytes,b=>b.toString(16).padStart(2,'0')).join('');
const random=()=>hex(crypto.getRandomValues(new Uint8Array(32)));
const digest=x=>crypto.subtle.digest('SHA-256',ascii(x)).then(x=>new Uint8Array(x));
const b64=x=>btoa(String.fromCharCode(...x)).replace(/=/g,'').replace(/\+/g,'-').replace(/\//g,'_');
const plain=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const compact=x=>JSON.parse(JSON.stringify(x));
const keys=(obj,allowed)=>Object.fromEntries(allowed.filter(k=>Object.hasOwn(obj,k)).map(k=>[k,obj[k]]));
const workoutKeys=['start','plan','originalPlan','i','s','mins','targetMinutes','plannedMinutes','gym','originalGym','skips','sets','programId','programName','programNumber','programTotal','sessionNumber','sessionKind','sessionName','supplemental','pausedMs','shortened','partial','stoppedAt'];
const onceKeys=['focus','easy','effort','effortApplied','noArm','noJump','duration','done','percent','status','start'];
const logKeys=['k','gym','at','date','set','sets','reps','kg','durationSeconds','plannedSeconds','status','feel','reason'];
const exerciseKey=/^[A-Za-z0-9_-]{1,80}$/;
const onlyMap=(obj,allowed)=>Object.fromEntries(Object.entries(plain(obj)?obj:{}).filter(([k,v])=>exerciseKey.test(k)&&plain(v)).map(([k,v])=>[k,keys(v,allowed)]));
const asList=x=>Array.isArray(x)?x:[];
const recoverable=a=>plain(a)&&Array.isArray(a.plan)&&a.plan.length>0&&a.plan.length<=80&&a.plan.every(k=>typeof k==='string'&&exerciseKey.test(k))&&Number.isInteger(a.i)&&a.i>=0&&a.i<=a.plan.length&&Number.isInteger(a.s)&&a.s>=0&&Number.isFinite(a.start);
// Keep only typed workout data. Never copy a nested object wholesale.
function methodLog(row,fields){
 const out=keys(row,fields);
 if(Number.isSafeInteger(row.setNumber)&&row.setNumber>0)out.setNumber=row.setNumber;
 if(['drop','pause','super','biset','tempo','pyramid'].includes(row.technique))out.technique=row.technique;
 if(['A','B'].includes(row.biset)){
  out.biset=row.biset;
  if(typeof row.partner==='string'&&exerciseKey.test(row.partner))out.partner=row.partner;
  // Chapter 16: only A can move its partner. Preserve both indices or neither.
  const {afterIndex,movedFrom}=row;
  if(row.biset==='A'&&out.partner&&Number.isSafeInteger(afterIndex)&&afterIndex>=0&&
     Number.isSafeInteger(movedFrom)&&movedFrom>afterIndex+1&&movedFrom<80){
   out.afterIndex=afterIndex;
   out.movedFrom=movedFrom;
  }
 }
 const s=row.segment;
 if(plain(s)&&Number.isFinite(s.kg)&&s.kg>0&&Number.isInteger(s.reps)&&s.reps>0&&s.reps<=50&&
    ((row.technique==='drop'&&s.kg<row.kg)||(row.technique==='pause'&&s.kg===row.kg)))
  out.segment=keys(s,['kg','reps',...(Number.isFinite(s.date)?['date']:[])]);
 return out;
}
function packWorkout(a,t){
 if(!recoverable(a))return null;
 const state=keys(a,workoutKeys);
 if(a.resumedFrom||a.resumeEvents?.length)state.resumedFrom=true;
 state.logs=asList(a.logs).filter(plain).map(x=>methodLog(x,logKeys));
 const pending=Object.entries(plain(a.pendingSets)?a.pendingSets:{}).filter(([k,n])=>
  a.plan.slice(a.i+1).includes(k)&&Number.isSafeInteger(n)&&n>0&&n<a.prescription?.[k]?.sets&&
  state.logs.filter(z=>z.k===k&&z.status==='complete').length===n);
 if(pending.length)state.pendingSets=Object.fromEntries(pending);
 const f=a.methodFollow,last=state.logs.at(-1);
 if(plain(f)&&['drop','pause'].includes(f.kind)&&last&&last.k===f.k&&last.date===f.date&&
    Number.isFinite(f.until)&&Number.isFinite(f.date)&&!last.segment&&a.rest>t)
  state.methodFollow={kind:f.kind,k:last.k,date:last.date,until:f.until};
 state.skips=asList(a.skips).filter(k=>typeof k==='string'&&exerciseKey.test(k));
 state.skipEvents=asList(a.skipEvents).filter(plain).map(x=>keys(x,['k','reason','replacement','date','completed']));
 state.deferred=asList(a.deferred).filter(x=>typeof x==='string'||plain(x)).map(x=>typeof x==='string'?x:keys(x,['k','i','s','attempt','reason','prior']));
 for(const k of ['prescription','originalPrescription','setAdjustments'])state[k]=onlyMap(a[k],['sets','reps','rest','minutes','holdSeconds','intensity']);
 state.videoMeta=onlyMap(a.videoMeta,['id','videoId','seconds','duration','channel','title']);
 if(plain(a.feedback))state.feedback=keys(a.feedback,['stopReason','fatigue','difficulty']);
 if(plain(a.once))state.once=keys(a.once,onceKeys);
 const timer=a.cardioTimer, k=a.plan[a.i];
 const clock=plain(timer)&&timer.index===a.i&&timer.k===k&&Number.isFinite(timer.start)&&Number.isFinite(timer.end)&&timer.end>timer.start?
  {...keys(timer,['index','k','series']),ms:Math.max(0,t-timer.start),targetMs:timer.end-timer.start}:null;
 return compact({capturedAt:t, state, restMs:Number.isFinite(a.rest)?Math.max(0,a.rest-t):0, clock});
}
function unpackWorkout(draft,now=Date.now()){
 if(!plain(draft)||!recoverable(draft.state)||!Number.isFinite(draft.capturedAt))return null;
 const a=compact(draft.state),t=draft.clock;
 if(a.methodFollow)a.methodFollow.until=now+Math.min(20000,Math.max(0,a.methodFollow.until-draft.capturedAt));
 a.pausedMs=(a.pausedMs||0)+Math.max(0,now-draft.capturedAt);
 a.rest=Number.isFinite(draft.restMs)&&draft.restMs>0?now+Math.min(draft.restMs,3600000):0;
 if(t&&Number.isFinite(t.ms)&&Number.isFinite(t.targetMs)&&t.targetMs>0&&t.index===a.i&&t.k===a.plan[a.i]){
  a.cardioTimer={...keys(t,['index','k','series']),start:now-Math.max(0,t.ms),end:now-Math.max(0,t.ms)+t.targetMs};
 }
 return a;
}
function snapshot(p,now=Date.now()){
 if(!plain(p?.data)||typeof p.name!=='string'||!p.name.trim())throw Error('Profil invalide.');
 const d=p.data;
 if(d.birthDate && new Date(d.birthDate+'T00:00:00')>new Date(new Date().setFullYear(new Date().getFullYear()-18)))throw Error('Cet essai de sauvegarde est réservé aux profils adultes.');
 const data=keys(d,['theme','powerCharacter','level','focus','secondary','gym','strideGymConfirmed','strideGoalsConfirmed','lastDuration','coachScreen','coachRestrictions','movementRestrictions','painExcluded','homeMode','videoLang','videoPace']);
 if(['new','returning','familiar'].includes(d.strideResistanceExperience))data.strideResistanceExperience=d.strideResistanceExperience;
 if(plain(d.program)){
  data.program=keys(d.program,['id','name','focus','secondary','weeks','frequency','completed','total','started','gym','method','pool','sports','sportPriority','sportFrequency','eventName','eventDate','phase','focusLevel']);
  const series=values=>(Array.isArray(values)?values:[]).filter(plain).map(row=>{
   const value=keys(row,['id','session','date','start','end','partial','completed','programSession','sessionNumber']);
   value.feedback=keys(plain(row.feedback)?row.feedback:{},['fatigue','difficulty','stopReason']);
   return value;
  });
  data.program.sessions=series(d.program.sessions);
  data.program.partialSessions=series(d.program.partialSessions);
  data.program.changes=[];
 }
 data.history=(Array.isArray(d.history)?d.history:[]).filter(plain).map(h=>{
  const z=keys(h,['start','end','programId','programSession','sessionNumber','sessionName','gym','status','partial','shortened','cancelled','plan','originalPlan','duration','supplemental','oneOff','once','sessionKind','progressionAdvanced','stoppedAt','pausedMs','skips','logs']);
  z.logs=(Array.isArray(z.logs)?z.logs:[]).filter(plain).map(row=>methodLog(row,['k','gym','at','set','sets','reps','kg','durationSeconds','status','feel']));
  return z;
 });
 if(plain(d.strideOnce))data.strideOnce=keys(d.strideOnce,onceKeys);
 const draft=packWorkout(d.active,now);
 if(draft)data.strideBackupRecovery=draft;
 const out=compact({format:'stride-demo-1',name:p.name.trim().slice(0,80),data});
 if(ascii(JSON.stringify(out)).length>220000)throw Error('La sauvegarde est trop volumineuse.');
 return out;
}
function restore(raw){
 if(!plain(raw)||raw.format!=='stride-demo-1'||typeof raw.name!=='string'||!plain(raw.data)||!Array.isArray(raw.data.history))
  throw Error('Sauvegarde incompatible.');
 const clean=snapshot(raw);
 const draft=raw.data.strideBackupRecovery;
 if(plain(draft)&&recoverable(draft.state)&&Number.isFinite(draft.capturedAt)){
  // Keep the draft parked until the person explicitly resumes; never start timers during restore.
  const safe=packWorkout(unpackWorkout(draft,draft.capturedAt),draft.capturedAt);
  if(safe)clean.data.strideBackupRecovery=safe;
 }
 return {name:clean.name,data:{settings:{},active:null,health:[],photos:[],...clean.data}};
}
function client({base,key,fetcher=root.fetch.bind(root)}){
 const req=async(path,{body,token,method=body?'POST':'GET',headers={}}={})=>{
  const res=await fetcher(base+path,{method,headers:{apikey:key,...(token?{Authorization:'Bearer '+token}:{}),...(body?{'Content-Type':'application/json'}:{}),...headers},body:body?JSON.stringify(body):undefined,cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer'});
  let result=null;try{result=await res.json()}catch{}
  if(!res.ok){const e=new Error('Connexion ou sauvegarde indisponible.');e.code=result?.error_code||result?.code||'';e.status=res.status;throw e;}return result;
 };
 const rpc=(method,body)=>req('/rest/v1/rpc/stride_backup_demo_'+method,{body});
 return {
  async prepareGoogle(returnUrl,popup=false){
   const poll=random(),v=random(),state=hex(await digest(poll)),challenge=b64(await digest(v));
   const redirect=new URL(returnUrl);
   if(redirect.protocol!=='https:'||redirect.hostname!=='kamikazzev2.github.io'||redirect.port||redirect.pathname!=='/stride/demo2/backup-return.html'||redirect.search||redirect.hash)
    throw Error('Adresse de retour Démo invalide.');
   if(!await rpc('begin',{p_state:state}))throw Error('Impossible de démarrer la confirmation.');
   redirect.searchParams.set('s',state);
   if(popup)redirect.searchParams.set('popup','1');
   const endpoint=new URL('/auth/v1/authorize',base);
   for(const [name,value] of Object.entries({provider:'google',redirect_to:redirect.href,code_challenge:challenge,code_challenge_method:'s256',scopes:'openid email profile',prompt:'select_account'})){
    endpoint.searchParams.set(name,value);
   }
   return {url:endpoint.href,pending:{kind:'google',state,poll,v,expires:Date.now()+570000}};
  },
  async preparePassword(email,password,returnUrl){
   const poll=random(),v=random(),state=hex(await digest(poll)),challenge=b64(await digest(v));
   const redirect=new URL(returnUrl);
   if(redirect.origin!=='https://kamikazzev2.github.io'||redirect.pathname!=='/stride/demo2/backup-return.html'||redirect.search||redirect.hash)
    throw Error('Adresse de retour Démo invalide.');
   if(!await rpc('begin',{p_state:state}))throw Error('Impossible de préparer la confirmation.');
   redirect.searchParams.set('s',state);
   const answer=await req('/auth/v1/signup?redirect_to='+encodeURIComponent(redirect.href),{body:{email,password,code_challenge:challenge,code_challenge_method:'s256'}});
   if(answer?.access_token||answer?.session?.access_token)throw Error('La confirmation par e-mail doit rester obligatoire. Aucune sauvegarde activée.');
   return {kind:'password',state,poll,v,email,expires:Date.now()+570000};
  },
  async signInPassword(email,password){
   const session=await req('/auth/v1/token?grant_type=password',{body:{email,password}});
   if(!session?.access_token||!session?.refresh_token||!session?.user?.email_confirmed_at||session.user.app_metadata?.provider!=='email'||session.user.email?.toLowerCase()!==email)
    throw Error('Adresse non confirmée. Aucune donnée envoyée.');
   return {access_token:session.access_token,refresh_token:session.refresh_token,expires_at:session.expires_at,user:{id:session.user.id,email}};
  },
  async prepare(email,returnUrl){
   const poll=random(),v=random(),state=hex(await digest(poll)), challenge=b64(await digest(v));
   if(!await rpc('begin',{p_state:state}))throw Error('Impossible de démarrer la confirmation.');
   const redirect=new URL(returnUrl);redirect.searchParams.set('s',state);
   await req('/auth/v1/otp?redirect_to='+encodeURIComponent(redirect.href),{body:{email,create_user:true,code_challenge:challenge,code_challenge_method:'s256'}});
   return {poll,v,email,expires:Date.now()+570000};
  },
  async deliver(state,code){
   if(!HEX.test(state)||!/^[a-zA-Z0-9_-]{20,180}$/.test(code))return false;
   return rpc('deliver',{p_state:state,p_code:code});
  },
  async finish(p){
   if(p.expires<=Date.now())throw Error('Ce lien a expiré. Demande un nouveau lien.');
   const code=await rpc('receive',{p_poll:p.poll});if(!code)return null;
   const session=await req('/auth/v1/token?grant_type=pkce',{body:{auth_code:code,code_verifier:p.v}});
   const email=session?.user?.email;
   if(!session?.access_token||!session?.refresh_token||!email||!session?.user?.email_confirmed_at)
    throw Error('Adresse non confirmée. Aucune donnée envoyée.');
   if(p.kind==='google'){
    if(!session.user.identities?.some(x=>x.provider==='google'))throw Error('Compte Google non confirmé.');
   }else if((p.kind==='password'&&session.user.app_metadata?.provider!=='email')||email.toLowerCase()!==p.email.toLowerCase())throw Error('Adresse non confirmée. Aucune donnée envoyée.');
   // Session STRIDE only. Never retain Google access/refresh tokens.
   return {access_token:session.access_token,refresh_token:session.refresh_token,expires_at:session.expires_at,user:{id:session.user.id,email}};

  },
  refresh(session){return req('/auth/v1/token?grant_type=refresh_token',{body:{refresh_token:session.refresh_token}})},
  allowed(token){return req('/rest/v1/rpc/stride_backup_demo_account_allowed',{token,body:{}})},
  list(token){return req('/rest/v1/stride_demo_profile_backups?select=profile_id,snapshot,updated_at,revision&order=updated_at.desc',{token})},
  async write(id,p,revision,token){
   if(!uuid.test(id))throw Error('Identifiant de sauvegarde invalide.');
   const path='/rest/v1/stride_demo_profile_backups', headers={Prefer:'return=representation'};
   const snapshotValue=snapshot(p);
   const patch=revision?{snapshot:snapshotValue,revision:revision+1,updated_at:new Date().toISOString()}:{profile_id:id,snapshot:snapshotValue};
   const saved=await req(path+(revision?'?profile_id=eq.'+id+'&revision=eq.'+revision:''),{token,body:patch,method:revision?'PATCH':'POST',headers});
   if(!Array.isArray(saved)||saved.length!==1||saved[0].profile_id!==id)
    throw Error('Une version plus récente existe. Cette copie locale est conservée.');
   return saved[0];
  }
 };
}
const api={client,snapshot,restore,unpackWorkout};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.StrideBackupCore=api;
})(globalThis);
