const ENDPOINT='https://oukcdxjjwanfdzjertqv.supabase.co/functions/v1/exercise-image-review-sync';
const TOKEN_KEY='stride-animation-lab-private-token';
const keyShape=/^[a-z]+-[hf]:[-A-Za-z0-9_]{1,64}:r[1-9][0-9]{0,5}$/;
const values=new Set(['ready','ok','fix','bad']);
const valid=(key,value)=>keyShape.test(key)&&value&&values.has(value.status)&&typeof value.note==='string'&&value.note.length<=1600&&Number.isFinite(Date.parse(value.at));
export function mergeImageReviews(local,remote){
 const result={...local};
 for(const [key,value] of Object.entries(remote||{}))if(valid(key,value)&&(!valid(key,result[key])||Date.parse(value.at)>=Date.parse(result[key].at)))result[key]=value;
 return result;
}
export async function syncImageReviews(reviews,{dirty}={}){
 let token='';
 try{token=localStorage.getItem(TOKEN_KEY)||''}catch{}
 if(!/^[a-f0-9]{64}$/.test(token))return {reviews,state:'unpaired',message:'Avis enregistrés ici · active la synchronisation privée du Lab.'};
 const request=async body=>{
  const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),9000);
  try{
   const res=await fetch(ENDPOINT,{method:'POST',headers:{'Content-Type':'application/json','x-lab-token':token},body:JSON.stringify(body),cache:'no-store',signal:controller.signal});
   if(res.status===401||res.status===403)throw new Error('denied');
   if(!res.ok)throw new Error('offline');
   const data=await res.json();
   if(!Array.isArray(data.rows)||!(data.next===null||(typeof data.next==='string'&&keyShape.test(data.next))))throw new Error('offline');
   return data;
  }finally{clearTimeout(timeout)}
 };
 const selected=dirty==null?null:new Set(dirty);
 const rows=Object.entries(reviews||{}).filter(([k,v])=>(selected===null||selected.has(k))&&valid(k,v)).map(([key,value])=>({key,value})), downloaded={};
 try{
  for(let i=0;i<rows.length;i+=50)await request({rows:rows.slice(i,i+50),read:false});
  let after=null;
  do{
   const data=await request({rows:[],after});
   for(const row of data.rows)if(valid(row.key,row.value))downloaded[row.key]=row.value;
   if(data.next&&after&&data.next<=after)throw new Error('offline');
   after=data.next;
  }while(after);
  return {reviews:mergeImageReviews(reviews,downloaded),state:'synced',message:'Avis images synchronisés ✓'};
 }catch(e){
  if(e?.message==='denied')return {reviews,state:'denied',message:'Accès privé à réactiver · les avis restent sur cet appareil.'};
  return {reviews,state:'offline',message:'Synchronisation indisponible · les avis restent sur cet appareil.'};
 }
}
