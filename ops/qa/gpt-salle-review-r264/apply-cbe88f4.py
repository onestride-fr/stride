# Exact application-only change from cbe88f4daa6c1a7b86317aac86f8997614b97e1b.
from pathlib import Path
import sys
p=Path(sys.argv[1])
s=p.read_bytes()
before="function strideReadPriorityCalendar(p){\n const v=p.stridePriorityCalendarV1;\n if(!v||p.onceKind||p.trial||strideAtHome()||strideJunior()||strideProgramLayout(p)||p.stridePendingLayout||\n    !v.key||v.key!==stridePriorityCalendarKey(p)||!Array.isArray(v.stock)||!Array.isArray(v.order))return null;\n const expected=stridePriorityCalendarOrder(v.stock,p.strideWeekdays,new Date(p.started).getDay(),priorityRegion(p.focus,[]));\n return expected&&expected.length===v.order.length&&expected.every((x,i)=>x===v.order[i])?expected:null;\n}\n".encode('utf-8')
after="function strideReadPriorityCalendar(p){\n const v=p.stridePriorityCalendarV1,pending=p.stridePendingLayout;\n // The current week keeps its persisted roles until the scheduled split takes effect.\n const pendingNow=pending&&(!Number.isSafeInteger(pending.at)||!Number.isSafeInteger(p.completed)||\n  pending.at%p.frequency!==0||pending.at<=p.completed);\n if(!v||p.onceKind||p.trial||strideAtHome()||strideJunior()||strideProgramLayout(p)||pendingNow||\n    !v.key||v.key!==stridePriorityCalendarKey(p)||!Array.isArray(v.stock)||!Array.isArray(v.order))return null;\n const expected=stridePriorityCalendarOrder(v.stock,p.strideWeekdays,new Date(p.started).getDay(),priorityRegion(p.focus,[]));\n return expected&&expected.length===v.order.length&&expected.every((x,i)=>x===v.order[i])?expected:null;\n}\n".encode('utf-8')
assert s.count(before)==1, 'Expected exactly one original function in composed candidate'
p.write_bytes(s.replace(before,after,1))
assert p.read_bytes().replace(after,before,1)==s, 'Unexpected modifications'
print('cbe88f4: exact application-only fix applied',flush=True)
