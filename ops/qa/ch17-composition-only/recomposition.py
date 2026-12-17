#!/usr/bin/env python3
"""Stage a QA-only advice delta on the independently reviewable exact CH17 assembly."""
from hashlib import sha256
from pathlib import Path
import sys

file=Path(sys.argv[1])
raw=file.read_bytes()
assert sha256(raw).hexdigest() == "edb4d427c6a1c9eda8165fc4d2c055f400be94d0b78351f02f9ae9bb0a6c74d5"
s=raw.decode()
def change(old,new):
    global s
    assert s.count(old)==1, repr(old)
    s=s.replace(old,new,1)

mark="function strideCycleWorkTarget({attempts,key,dose,gym,program,now,phase,decision,extras=[]}){"
change(mark, """// A fat-loss-only or muscle-retention goal is not a request for hypertrophy.
 // For an explicit concurrent growth goal, allow advice only on its direct
 // confirmed station, never dynamic load suggestions or an altered prescription.
function strideCycleMixedGrowthGoal(p,k){
 if(p.focus!=='fat'||!Array.isArray(p.secondary)||!p.secondary.length||
    p.secondary.some(goal=>!['muscle','upper','chest','back','legs','glutes'].includes(goal))||
    !['regular','advanced'].includes(d.level)||d.strideResistanceExperience!=='familiar')return false;
 const direct={press:['muscle','upper','chest'],row:['muscle','upper','back'],leg:['muscle','legs'],hip:['muscle','glutes']}[k];
 return !!direct&&direct.some(goal=>p.secondary.includes(goal));
}
"""+mark)
change(" const recovering=decision.state==='recover';\n if(!recovering&&!['build','progress'].includes(phase))",
""" const mixed=strideCycleMixedGrowthGoal(program,key);
 if(mixed&&(phase!=='progress'||decision.state!=='reps'))return hold(phase==='progress'?decision.state:'phase');
 const recovering=decision.state==='recover';
 if(!recovering&&!['build','progress'].includes(phase))""")
change(" if(index>=0)return {action:'reps',slot:index+1,target:decision.target,kg:b[index].kg,reason:'comparable'};",
" if(index>=0&&!mixed)return {action:'reps',slot:index+1,target:decision.target,kg:b[index].kg,reason:'comparable'};")
change("    !['muscle','upper','chest','back','arms','shoulders','legs','glutes'].includes(program.focus)||\n    program.secondary?.includes('strength')",
"    (!mixed&&!['muscle','upper','chest','back','arms','shoulders','legs','glutes'].includes(program.focus))||\n    program.secondary?.includes('strength')")
change(" if(!p.id||p.onceKind||p.trial||!(ordinary||runningStrength)||",
" if(!p.id||p.onceKind||p.trial||!(ordinary||runningStrength||strideCycleMixedGrowthGoal(p,k))||")
change(" if(restricted||p.gym&&p.gym!==gym||strideRecentHealthSignal(now))return accessory?null:{action:'hold',reason:'reference'};",
       " if(restricted||p.gym&&p.gym!==gym||strideRecentHealthSignal(now))return accessory||p.focus==='fat'?null:{action:'hold',reason:'reference'};")
change(" return accessory&&!['load','reps'].includes(target.action)?null:target;",
       " return (accessory&&!['load','reps'].includes(target.action)||p.focus==='fat'&&target.action!=='reps_advisory')?null:target;")
file.write_bytes(s.encode())
print(sha256(file.read_bytes()).hexdigest())
