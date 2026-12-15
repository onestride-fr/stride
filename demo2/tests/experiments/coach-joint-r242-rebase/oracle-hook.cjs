const fs=require('fs'),crypto=require('crypto'),assert=require('assert/strict'),file=process.argv[2];
let h=fs.readFileSync(file,'utf8');assert.equal(crypto.createHash('sha256').update(h).digest('hex'),'06f4a675909e1bee4a8585c428d11a151932815d56f7d56c18ccf6c8547a1124');
const marker=' evaluate.cancel=()=>{ticket=null;};';
assert.equal(h.split(marker).length,2);
h=h.replace(marker,` window.qaJointMeaning=(mins)=>{
  const p=d.program,now=Date.now(),days=strideCheckedWeekdays(p?.strideWeekdays,p?.frequency);
  if(!p||!days.length||d.active)return null;
  const start=new Date(now);start.setSeconds(0,0);
  const slots=[0,7].flatMap(delta=>days.map(day=>shift(+start,delta+(day-days[0]+7)%7)));
  const begin={...diag},result=solve(d,mins,slots,["row","lowrow","lat","press","incline","hip","leg","ham"]);
  return {scopeAllowed:["balanced","back","chest"].includes(p.focus),slots,reservations:result.win?.chosen||null,examined:result.examined||0,reason:result.reason||null,delta:Object.fromEntries(Object.keys(diag).map(k=>[k,diag[k]-begin[k]])),plans:(result.base||[]).map(s=>s.plan)};
 };
 `+marker);
fs.writeFileSync(file,h);
