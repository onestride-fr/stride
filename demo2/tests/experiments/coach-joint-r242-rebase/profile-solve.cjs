const fs=require("node:fs"),assert=require("node:assert/strict");
const [file,mode]=process.argv.slice(2);
assert(["instrument","reuse"].includes(mode));let h=fs.readFileSync(file,"utf8");
const edit=(a,b)=>{assert.equal(h.split(a).length,2,a);h=h.replace(a,b)};
edit("function strideSeriesBudget(p,pool,now,opts={}){","function strideSeriesBudget(p,pool,now,opts={}){if(window.qaCostCurrent)window.qaCostCurrent.nativeBudgetCalls++;");
const m=" const p=ctx.program,F=p.frequency, target=targets[p.focus], explicit=p.secondary.flatMap(k=>targets[k]||[]);";
edit(m," const cost={mode:"+JSON.stringify(mode)+",phases:{},nativeBudgetCalls:0};window.qaCostCurrent=cost;\n"+m);
edit("return {reason:'ambiguous'};","{window.qaCostCurrent=null;return {reason:'ambiguous'};}");
edit("if(!base)return {reason:'incomplete'};","if(!base){window.qaCostCurrent=null;return {reason:'incomplete'};}");
const end=" return {base:base.results,win:plans[0]||null,examined:plans.length};";
edit(end," window.qaCostPrivate=cost;window.qaCostCurrent=null;\n"+end);
edit(" const previous=d;try{d=ctx;return coachPrescription",' const c=window.qaCostCurrent;\n const started=performance.now();if(c){const bucket=c.phases[anchor?"reserve":c.phase||"stock"]??={calls:0,ms:0};bucket.calls++;c.current=bucket;}\n const previous=d;try{d=ctx;return coachPrescription');
edit(");}finally{d=previous;}\n}\nfunction virtualAdvance",");}finally{d=previous;if(c&&c.current)c.current.ms+=performance.now()-started;}\n}\nfunction virtualAdvance");
edit("diag.formats++;const base=simulate(ctx,mins,slots);","diag.formats++;cost.phase='base';const base=simulate(ctx,mins,slots);");
edit("   const tail=simulate(state,mins,slots.slice(F));","   cost.phase='tail';const tail=simulate(state,mins,slots.slice(F));");
edit("  const at=slots[i],old=calc(state,mins,at);","  cost.phase='search';const at=slots[i],old=calc(state,mins,at);");
if(mode==="reuse"){
 edit("function simulate(ctx,mins,slots,prior,results=[]){","function simulate(ctx,mins,slots,prior,results=[],trace=null){");
 edit(" return simulate(virtualAdvance(ctx,at,s,mins),mins,tail,prior?.slice(1),[...results,s]);"," if(trace)trace.push({ctx,s});return simulate(virtualAdvance(ctx,at,s,mins),mins,tail,prior?.slice(1),[...results,s],trace);");
 edit("const base=simulate(ctx,mins,slots);","const trace=[];const base=simulate(ctx,mins,slots,null,[],trace);");
 edit("  if(i===F){","  if(i===F){\n   if(!chosen.some(Boolean))return;");
 edit("const at=slots[i],old=calc(state,mins,at);","const at=slots[i],same=state===trace[i].ctx,old=same?trace[i].s:calc(state,mins,at);");
 edit("candidates(i+1,virtualAdvance(state,at,y,mins),[...chosen,k],[...ss,y]);","candidates(i+1,!k&&same?trace[i+1].ctx:virtualAdvance(state,at,y,mins),[...chosen,k],[...ss,y]);");
}
fs.writeFileSync(file,h);