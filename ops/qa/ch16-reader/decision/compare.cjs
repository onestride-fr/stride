'use strict';
// Diagnostic only. No store, mutation, repair, ordering by last modification or winner.
const {isDeepStrictEqual:equal}=require('node:util');
const distinct=values=>values.filter((v,i)=>!values.slice(0,i).some(x=>equal(x,v)));
const key=x=>JSON.stringify([x.line,x.owner,x.program,x.session,x.attempt]);
const valid=x=>x&&[x.line,x.owner,x.program,x.session,x.attempt].every(v=>typeof v==='string'&&v.trim());
function compare(copies){
 const flags=new Set(),groups=new Map(),programs=[],neighbors=[],journals=[];
 const flag=x=>flags.add(x);
 for(const [i,c] of copies.entries()){
  if(!c){flag('UNREADABLE');continue}
  if(c.owner!=='A'||c.line!=='L'){flag('SCOPE');continue}
  if(!c.neighbor)flag('NEIGHBOR_UNKNOWN');else neighbors.push(c.neighbor);
  if(!c.program)flag('PROGRAM_UNKNOWN');else programs.push(c.program);
  if(!Array.isArray(c.history)){flag('JOURNAL_UNKNOWN');continue}
  const ids=new Set();
  for(const [type,entries] of [['journal',c.history],['active',c.active?[c.active]:[]]]){
   for(const row of entries){
    if(!valid(row)||row.owner!==c.owner||row.line!==c.line){flag('IDENTITY');continue}
    const id=key(row);
    if(type==='journal'){
     if(ids.has(id))flag('DUPLICATE');
     ids.add(id);
    }
    if(!groups.has(id))groups.set(id,[]);
    groups.get(id).push({i,type,row});
   }
  }
  journals.push([...ids]);
  if(c.program&&c.program.completed!==c.history.filter(x=>x?.program===c.program.id&&!x.once&&!x.partial).length)
   flag('COUNT_MISMATCH');
  if(c.receipt){
   const r=c.receipt;
   if(!valid(r)||r.line!==c.line||r.owner!==c.owner)flag('RECEIPT_SCOPE');
   else{
    const matching=c.history.filter(x=>valid(x)&&key(x)===key(r));
    if(matching.length!==1)flag('UNLINKED_RECEIPT');
    else if(!r.payload)flag('RECEIPT_METADATA_ONLY');
    else if(!equal(r.payload,matching[0])||r.rev!==c.rev||r.parent!==r.rev-1)flag('RECEIPT_CONFLICT');
   }
  }else flag('NO_RECEIPT');
 }
 if(distinct(neighbors).length>1)flag('NEIGHBOR_DIFF');
 if(distinct(programs).length>1)flag('PROGRAM_DIFF');
 if(distinct(journals).length>1)flag('JOURNAL_DIFF');
 const sessions=[];
 for(const [id,rows] of groups){
  const origins=type=>rows.filter(x=>x.type===type).map(x=>x.i);
  const journal=origins('journal'),active=origins('active');
  if(journal.length&&active.length)flag('ACTIVE_AND_CLOSED');
  const versions=distinct(rows.filter(x=>x.type==='journal').map(x=>x.row));
  if(versions.length>1)flag('CONTENT_CONFLICT');
  if(distinct(rows.filter(x=>x.type==='active').map(x=>x.row)).length>1)flag('ACTIVE_CONFLICT');
  if(active.length&&active.length<journals.length)flag('ACTIVE_DIFF');
  if(rows.some(x=>!Array.isArray(x.row.logs)))flag('LINES_UNKNOWN');
  sessions.push({id,journal,active,observedLines:versions.map(x=>x.logs?.length??null)});
 }
 return {flags:[...flags].sort(),sessions,exhaustive:false,activation:false};
}
module.exports={compare};
