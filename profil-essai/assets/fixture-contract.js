const DAYS=7, MAX=2;
function normalize(frame, trusted){
 if(frame?.version!==1||frame.program!==trusted.program||frame.week!==trusted.week||
    !Number.isSafeInteger(frame.revision)||frame.revision<0||frame.revision>=Number.MAX_SAFE_INTEGER||
    !Array.isArray(frame.days)||frame.days.length!==DAYS)return null;
 const seen=new Set(), allowed=new Map(trusted.known.map(k=>[k.id,k]));
 if(allowed.size!==trusted.known.length||new Set(trusted.known.map(k=>k.slot)).size!==trusted.known.length)return null;
 const days=[];
 for(const raw of frame.days){
  if(!Array.isArray(raw)||raw.length>MAX)return null;
  const row=[];
  for(const id of raw){
   if(typeof id!=='string'||!id||seen.has(id)||!allowed.has(id))return null;
   seen.add(id);row.push(id);
  }
  days.push(row);
 }
 if(seen.size!==allowed.size)return null;
 const visible=ranks(days,trusted);
 if(trusted.known.some(k=>k.locked!==false&&visible.get(k.id)!==(k.pinnedRank??k.slot+1)))return null;
 return {...frame,days};
}
function ranks(days,trusted){
 const order=[1,2,3,4,5,6,0].flatMap(d=>days[d]);
 const sorted=trusted.known.map(k=>k.slot+1).sort((a,b)=>a-b);
 return new Map(order.map((id,i)=>[id,sorted[i]]));
}
function move(frame, command, trusted){
 const accepted=normalize(frame,trusted);
 const result=(reason)=>({ok:false,reason});
 if(!accepted||trusted.source!=='manual'||trusted.canPreviewMove!==true)return result('unavailable');
 if(command?.program!==trusted.program||command?.week!==trusted.week||command.revision!==accepted.revision)return result('changed');
 const validDay=i=>Number.isSafeInteger(i)&&i>=0&&i<DAYS;
 const {from,to,id,before}=command;
 if(!validDay(from)||!validDay(to)||!accepted.days[from].includes(id)||trusted.blockedDays.includes(from)||trusted.blockedDays.includes(to))return result('unavailable');
 const locked=k=>trusted.known.find(x=>x.id===k)?.locked!==false;
 if(locked(id))return result('unavailable');
 const previous=ranks(accepted.days,trusted);
 const src=accepted.days[from],dest=accepted.days[to];
 if(from!==to){
  if(dest.length>=MAX)return result('full');
  src.splice(src.indexOf(id),1);dest.push(id);
 }else{
  if(before===id||dest.length<2)return result('noop');
  if((before!==null&&!dest.includes(before))||dest.some(locked))return result('unavailable');
  const original=dest.join('\0');
  dest.splice(dest.indexOf(id),1);
  dest.splice(before===null?dest.length:dest.indexOf(before),0,id);
  if(dest.join('\0')===original)return result('noop');
 }
 const next=ranks(accepted.days,trusted);
 if(trusted.known.some(k=>k.locked!==false&&previous.get(k.id)!==next.get(k.id)))return result('locked-rank');
 accepted.revision++;
 return {ok:true,frame:accepted};
}
