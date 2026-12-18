'use strict';
const Diff=(()=>{
 const encode=JSON.stringify;
 const sha=async s=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s))),b=>b.toString(16).padStart(2,'0')).join('');
 const keys=['stride-demo-web-v1-profiles','coach-pessac-demo2-web-v1-profiles'];
 function parse(source){
  const docs=JSON.parse(source).filter(([k])=>keys.includes(k));
  if(!docs.length||new Set(docs.map(x=>x[1])).size!==1)throw Error('SOURCE_AMBIGUE');
  const {items}=JSON.parse(docs[0][1]);
  if(!items||Array.isArray(items)||typeof items!=='object')throw Error('FORMAT');
  return items;
 }
 function identity(row){
  if(typeof row.id==='string'&&row.id.trim())return ['id',row.id];
  if(Number.isSafeInteger(row.start)&&row.start>0&&typeof row.programId==='string'&&row.programId)
   return ['départ',row.programId,row.start];
  return null;
 }
 function provenance(a){
  if('movedFrom' in a||'afterIndex' in a)return false;
  if(!Array.isArray(a.logs))return !('logs' in a);
  const moves=a.logs.filter(z=>'movedFrom' in z||'afterIndex' in z||z.biset||z.partner||['super','biset'].includes(z.technique));
  if(!moves.length)return !(Object.keys(a.pendingSets||{}).length||
    (a.originalPlan&&a.plan&&encode(a.originalPlan)!==encode(a.plan)));
  const z=moves[0],i=z.afterIndex,j=z.movedFrom,plan=a.originalPlan;
  if(moves.length!==1||z!==a.logs.at(-1)||z.biset!=='A'||!['super','biset'].includes(z.technique)||
     !Array.isArray(plan)||new Set(plan).size!==plan.length||!Number.isSafeInteger(i)||!Number.isSafeInteger(j)||
     i<0||j<=i+1||j>=plan.length||a.i!==i||plan[i]!==z.k||plan[j]!==z.partner||
     z.setNumber!==1||z.status!=='complete'||!Number.isFinite(z.kg)||z.kg<=0||
     a.s!==0||encode(a.pendingSets)!==encode({[z.k]:1}))return false;
  const moved=plan.slice();
  moved.splice(i,0,...moved.splice(j,1));
  return encode(moved)===encode(a.plan);
 }
 async function compare(source,rows){
  const current=parse(source),groups=new Map(),evidence=[],seen=new Set();
  function scan(items,origin){
   for(const [profile,item] of Object.entries(items)){
    const data=item.data;
    if(!Array.isArray(data?.history))throw Error('JOURNAL_INVALIDE');
    const present=Object.hasOwn(current,profile);
    const owner=present&&typeof item.name==='string'&&item.name===current[profile].name;
    for(const [kind,list] of [['Journal',data.history],['En cours',data.active?[data.active]:[]]]){
     for(const value of list){
      const session=identity(value),key=encode([profile,session]);
      if(!groups.has(key))groups.set(key,{profile,session,versions:[],issues:[]});
      const g=groups.get(key);
      if(!present)g.issues.push('PROFIL_ABSENT');
      else if(!owner)g.issues.push('PROFIL_INCERTAIN');
      if(!session)g.issues.push('IDENTITE_INCONNUE');
      if(('id' in value&&!(typeof value.id==='string'&&value.id.trim()))||
         ('strideAttemptEpoch' in value&&!Number.isSafeInteger(value.strideAttemptEpoch)))g.issues.push('IDENTITE_INCONNUE');
      if(!provenance(value))g.issues.push('INDICES_REFUSES');
      let v=g.versions.find(v=>v.kind===kind&&encode(v.value)===encode(value));
      if(!v){v={kind,value,origins:[]};g.versions.push(v)}
      if(v.origins.includes(origin))g.issues.push('DOUBLON');
      v.origins.push(origin);
     }
    }
   }
  }
  scan(current,'source');
  for(const row of rows){
   if(!Number.isSafeInteger(row.id)||seen.has(row.id))throw Error('CAPTURE_AMBIGUE');
   seen.add(row.id);
   evidence.push([row.id,await sha(encode(row))]);
   scan(parse(row.source),'capture '+row.id);
   if(row.backup!=null){
    const x=JSON.parse(row.backup);
    if(x.format!=='qa-r265-profile-1'||typeof x.payload!=='string'||await sha(x.payload)!==x.digest)throw Error('EMPREINTE');
    const p=JSON.parse(x.payload).profiles;
    if(p.current!=='test'||encode(Object.keys(p.items))!=='["test"]')throw Error('PERIMETRE');
    scan(p.items,'fichier '+row.id);
   }
  }
  const sessions=[...groups.values()];
  // An id change must not turn a competing attempt into an unrelated lost entry.
  const aliases=new Map();
  for(const g of sessions)for(const {value:v} of g.versions){
   for(const [key,x] of [['start',v.start],['attempt',v.strideAttemptEpoch]]){
    if(x==null)continue;
    const alias=encode([g.profile,key,String(x)]);
    const prior=aliases.get(alias);
    if(prior&&prior!==g){prior.issues.push('IDENTITE_DOUBLE');g.issues.push('IDENTITE_DOUBLE')}
    aliases.set(alias,g);
   }
  }
  for(const g of sessions){
   if(g.versions.length>1)g.issues.push('CONFLIT');
   if(g.versions.some(v=>v.kind==='En cours'))g.issues.push('SEANCE_ACTIVE');
   g.issues=[...new Set(g.issues)];
   g.state=g.issues.length?'Refus':g.versions[0].origins.includes('source')?'Présente':'Absente de la source';
  }
  return {source:await sha(source),evidence,sessions};
 }
 async function excerpt(report,index){
  const g=report.sessions[index];
  if(!g||g.issues.length||g.state!=='Absente de la source')throw Error('REFUS');
  const payload=encode({source:report.source,evidence:report.evidence,entry:g,complete:false,activation:false});
  return encode({format:'qa-extrait-lecture-1',payload,digest:await sha(payload)});
 }
 return {compare,excerpt,sha,provenance};
})();
