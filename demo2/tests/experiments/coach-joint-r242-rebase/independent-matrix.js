const out=[];
const push=(at,day)=>{const t=new Date(at);t.setDate(t.getDate()+day);return +t};
const gear=['bike','press','incline','pec','row','lat','leg','ham','hip','shoulder','tri','curl','pal','dead','calf','cablefly','dbpress','abduct','kick'];
const captures=['complete','assumed','replacement'];
const targets=[['balanced',[]],['balanced',['arms']],['chest',['fat']],['back',['legs']],['glutes',['balanced']],['upper',['legs']]];
const station='Salle synthétique';
for(const [focus,secondary] of targets)for(const level of ['beginner','regular'])for(const freq of [2,3])for(const mins of [29,30,45,60])for(const equip of captures)for(const spacing of ['steady','moved']){
 const start=+new Date(2026,2,23,19), days=freq===3?[1,3,5]:[1,4];
 const program={id:'fictif',focus,secondary,frequency:freq,strideWeekdays:days,weeks:8,total:freq*8,completed:0,started:start,sessions:[],partialSessions:[],changes:[]};
 d={birthDate:'1984-05-21',history:[],gym:station,strideGymConfirmed:true,strideResistanceExperience:'new',coachScreen:'none',level,settings:{},lastDuration:mins,readiness:[],program};
 gyms={[station]:{present:equip==='complete'?gear.slice():gear.filter(k=>!['row','lat'].includes(k)).concat(equip==='replacement'?['lowrow','cablelatbar']:['eq_lat_bar']),absent:equip==='replacement'?['row','lat']:[]}};
 program.strideWeekStrategy=strideRuntimeGymStrategy(program);
 const scenarios=[];
 for(let w=0;w<3;w++){
  const normal=days.map(day=>push(start,w*7+day-1));
  const real=normal.map((x,i)=>spacing==='moved'&&w===1&&i===1?push(x,-1):x);
  // In the chronology control actual training may move, while the future draft remains as declared.
  const slots=[...real,...days.map(day=>push(start,(w+1)*7+day-1))];
  const before=JSON.stringify(d);
  const plan=window.qaMatrix.solve(d,mins,slots,['row','lowrow','lat','press','incline','hip','leg','ham']);
  if(before!==JSON.stringify(d))throw Error('solve mutated a live input');
  if(window.qaCostCurrent)throw Error('stale diagnostic context or nested run');
  const past=window.qaMatrix.simulate(d,mins,real);
  if(before!==JSON.stringify(d))throw Error('history simulation mutated a live input');
  scenarios.push({w,slots,plan});
  if(!past)break;d=past.ctx;
 }
 out.push({focus,secondary,level,freq,mins,equip,spacing,scenarios});
}
return out;
