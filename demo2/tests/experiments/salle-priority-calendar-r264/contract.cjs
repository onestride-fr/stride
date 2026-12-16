const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const f='demo2/index.html',src=fs.readFileSync(f,'utf8');
const start=src.indexOf('function stridePriorityCalendarRegion('),end=src.indexOf('function weekKinds(p){',start);
assert(start>0&&end>start);
const evaluate=new Function(src.slice(start,end)+';return stridePriorityCalendarOrder;');
const solve=evaluate();
const check=(stock,days,start,region,want)=>assert.deepEqual(solve(stock,days,start,region),want);
check(['lowerA','upperA','lowerB'],[1,2,6],1,'lower',['upperA','lowerA','lowerB']);
check(['upperA','lowerA','upperB'],[1,2,6],1,'upper',['lowerA','upperA','upperB']);
check(['lowerA','upperA','lowerB'],[1,3,5],1,'lower',null);
check(['lowerA','upperA','lowerB'],[1,2,2],1,'lower',null);
check(['lowerA','upperA','lowerB'],[1,3],1,'lower',null);
check(['push','pull','lowerSplit'],[1,2,6],1,'lower',null);
const original=src.replace(src.slice(src.indexOf('// Weekly strategy only:'),end),'')
 .replace('const priorityCalendar=strideReadPriorityCalendar(p);if(priorityCalendar)return priorityCalendar;','')
 .replace(' const calendar=strideDraftPriorityCalendar(program);\n if(calendar)program.stridePriorityCalendarV1=calendar;\n','');
const digest=require('node:crypto').createHash('sha1').update('blob '+Buffer.byteLength(original)+'\x00').update(original).digest('hex');
assert.equal(digest,'45bedd2e762fb5feffd56366c62dc63d5e730bfc');
fs.writeFileSync('coach-stock-original.html',original);
let total=0,changed=0,combos=Array.from({length:128},(_,mask)=>[0,1,2,3,4,5,6].filter(i=>mask>>i&1));
for(const [stock,region] of [
 [['lowerA','upperA','lowerB'],'lower'],[['upperA','lowerA','upperB'],'upper'],
 [['lowerA','upperA','lowerB','upperB'],'lower'],[['upperA','lowerA','recovery','upperB'],'upper'],
 [['lowerA','recovery','upperA','recovery','lowerB'],'lower'],[['upperA','lowerA','recovery','upperB','lowerB','recovery'],'upper']]){
 for(const days of combos.filter(a=>a.length===stock.length))for(let start=0;start<7;start++){
  const result=solve(stock,days,start,region);total++;
  if(!result)continue;
  changed++;
  assert.deepEqual([...result].sort(),[...stock].sort());
  const offsets=days.map(x=>(x-start+7)%7).sort((a,b)=>a-b);
  const score=(seq,which)=>{const a=seq.flatMap((x,i)=>x.startsWith(which)?[offsets[i]]:[]);return a.length===2?Math.min(a[1]-a[0],7-a[1]+a[0]):7;};
  assert(score(result,region)>score(stock,region));
  const other=region==='upper'?'lower':'upper'; assert(score(result,other)>=score(stock,other));
  assert.deepEqual(result.filter(x=>x.startsWith(region)),stock.filter(x=>x.startsWith(region)));
 }
}
assert(changed>0);
console.log(JSON.stringify({total,changed,properties:'Strict priority spacing, roles conserved, no complement regression'}));
