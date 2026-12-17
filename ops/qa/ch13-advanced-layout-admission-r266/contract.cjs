const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const names=['priorityRegion','strideCheckedWeekdays','strideProgramLayout','strideEligiblePPL','chooseMethod','strideIntroWeek','strideUsesBalancedFive','strideRuntimeGymStrategy','stridePriorityCalendarRegion','stridePriorityCalendarOrder','stridePriorityCalendarKey','strideReadPriorityCalendar','methodFor','weekKinds','sessionKind','strideClassicGymLayout','stridePrioritySplitOrientation'];
const extract=(html,n)=>{let i=html.indexOf('function '+n+'('); if(i<0){assert.ok(n==='strideClassicGymLayout'||n==='stridePrioritySplitOrientation',n); return '';} const t=html.slice(i);return t.slice(0,t.indexOf('\nfunction ',10));};
const comps=[];
for (const name of ['stock','producer']){
const h=fs.readFileSync(name+'/index.html','utf8');
let ctx={console,assert};vm.createContext(ctx);
vm.runInContext(names.map(n=>extract(h,n)).join('\n')+"\nconst d={level:'advanced'}; const strideGymIntro=null;const strideAtHome=()=>false,strideJunior=()=>false,strideIsLowerFocus=()=>false; this.calc = (p) => [strideProgramLayout(p), methodFor(p), Array.from({length:p.frequency}, (_,i)=>sessionKind(p,i))]; ",ctx);
comps.push(ctx.calc)}
function p(frequency,focus,secondary,coachSplit='',at=0){return {frequency,focus,secondary,coachSplit,completed:at,started:Date.parse('2026-01-05T18:00:00Z'),strideWeekdays:[1,2,3,4,5,6].slice(0,frequency)}}
for(const [name,input,result] of [
['stock-2',p(2,'chest',['legs']),false],
['stock-3',p(3,'muscle',[],'ppl'),false],
['stock-4',p(4,'balanced',[]),false],
['stock-5',p(5,'glutes',['upper']),false],
['stock-6',p(6,'glutes',['upper']),false],
['PPL6',p(6,'muscle',['legs'],'ppl6'),true],
['Split5',p(5,'glutes',['upper'],'prioritysplit'),true],
['Split6',p(6,'glutes',['upper'],'prioritysplit'),true],
['PPL6-before-boundary',{...p(6,'muscle',['legs'],'',4),stridePendingLayout:{value:'ppl6',at:6}},false],
['PPL6-at-boundary',{...p(6,'muscle',['legs'],'',6),stridePendingLayout:{value:'ppl6',at:6}},true]
]){const a=comps[0](input),b=comps[1](input);const diff=JSON.stringify(a)!==JSON.stringify(b);assert.equal(diff,result,name+JSON.stringify({a,b}));console.log(JSON.stringify({name,diff,stock:a,producer:b}));}
