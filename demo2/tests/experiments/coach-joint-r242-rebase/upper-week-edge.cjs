const fs=require('fs'),assert=require('assert/strict'),file=process.argv[2];let h=fs.readFileSync(file,'utf8');
const header='function strideGymTargetWeeklyCounts(p,now){';
const helper='function strideQaComparableUpperEdge(p,now,bound){'+
' if(location.hostname!=="127.0.0.1"||strideAtHome()||d.active||p.focus!=="glutes"||p.secondary?.length!==1||p.secondary[0]!=="upper"||p.frequency!==3||p.completed%3!==1||p.completed<4||d.strideGymConfirmed!==true)return null;\n'+
' const dates=p.strideWeekdays, venue=gymName(),prev=new Date(now);prev.setDate(prev.getDate()-7);\n'+
' if(!Array.isArray(dates)||dates.length!==3||new Date(now).getDay()!==dates[1])return null;\n'+
' const h=recordedSessions().filter(x=>String(x.programId)===String(p.id)&&Number(x.sessionNumber)===p.completed-2);\n'+
' if(h.length!==1)return null;\n'+
' const x=h[0];if(x.closureKind!=="finished"||x.gym!==venue||x.originalGym&&x.originalGym!==venue||x.supplemental||x.once||x.isSharedWorkout||x.resumeEvents?.length||!Number.isFinite(x.start)||!Number.isFinite(x.end)||x.end<x.start||new Date(x.start).toDateString()!==prev.toDateString()||new Date(x.end).toDateString()!==prev.toDateString()||Math.abs(x.start-prev.getTime())>30*60000||x.feedback?.fatigue==="high"||x.logs.some(z=>z.feel==="pain"))return null;\n'+
' const debit={};for(const z of x.logs){const m=muscleFor(z.k);if(!goalMuscles.upper.includes(m)||!z||z.gym!==venue||!strideSeriesLogged(z)||!exercisePresent(z.k)||!safeAvailable(z.k)||!Number.isFinite(z.date)||z.date<Math.max(x.start,now-7*86400000)||z.date> x.end||z.date>=bound||!Number.isInteger(z.setNumber)||z.setNumber<1||z.setNumber>(x.originalPrescription?.[z.k]?.sets||0))continue;debit[m]=(debit[m]||0)+1;}\n'+
' return {session:x.sessionNumber,debit};\n}\n';
assert.equal(h.split(header).length,2);h=h.replace(header,helper+header);
const mark=' const bound=Math.min(+start,now-7*86400000+4*3600000);';
assert.equal(h.split(mark).length,2);
h=h.replace(mark,mark+'\n const edge=strideQaComparableUpperEdge(p,now,bound);if(location.hostname==="127.0.0.1"&&p.focus==="glutes"&&p.secondary?.includes("upper")) window.qaEdgeCounts={raw:{...counts},candidate:edge,apply:window.qaUpperWeekEdge===true,cap:Object.fromEntries(goalMuscles.upper.map(m=>[m,goalCap(p,m)]))};if(edge&&window.qaUpperWeekEdge===true)for(const [m,n] of Object.entries(edge.debit))counts[m]=Math.max(0,(counts[m]||0)-n);\n');
fs.writeFileSync(file,h);
