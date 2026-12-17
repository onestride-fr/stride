const A=require('node:assert/strict');
require('./contract.js');
const q=globalThis.OneStrideMoveQa;
const c={profileId:'fake',programId:'fake-cycle',programRevision:'p14',restoreEpoch:'e2',calendarRevision:8,
 weekKey:'fake-cycle:S4',weekStart:'2026-03-23',today:'2026-03-24',nowLocal:'10:00',timezone:'Europe/Paris',
 completedThrough:4,activeOrdinal:5,journalOrdinals:[4,5],
 slots:[{ordinal:4,kind:'training',date:'2026-03-23',time:null},{ordinal:5,kind:'training',date:'2026-03-25',time:null},
 {ordinal:6,kind:'recovery',date:'2026-03-27',time:null},{ordinal:7,kind:'training',date:'2026-03-29',time:null}]};
const bytes=JSON.stringify(c);
const v=q.proposal(c,6,'2026-03-28');
A.equal(v.status,'review');
A.equal(v.intent.from.date,'2026-03-27');
const r=q.replay(c,v.intent);
A.equal(r.status,'preview-only');A.match(r.notice,/aucun déplacement enregistré/i);
A.deepEqual(r.slots.map(x=>[x.ordinal,x.kind,x.date]),[[4,'training','2026-03-23'],[5,'training','2026-03-25'],[6,'recovery','2026-03-28'],[7,'training','2026-03-29']]);
A.equal(JSON.stringify(c),bytes);
A.equal(q.cancel().status,'cancelled');
const refusal=(state,n,t,why)=>A.equal(q.proposal(state,n,t).reason,why);
refusal(c,4,'2026-03-24','session-already-started-or-logged');
refusal(c,5,'2026-03-26','session-already-started-or-logged');
refusal({...c,journalOrdinals:[6]},6,'2026-03-28','session-already-started-or-logged');
refusal(c,8,'2026-03-28','unplanned-day');
refusal({...c,activeOrdinal:null,today:'2026-03-28'},6,'2026-03-29','source-in-past');
refusal(c,6,'2026-03-23','target-in-past');
refusal(c,6,'2026-04-04','other-week');
refusal(c,6,'2026-02-29','other-week');
refusal(c,6,'2026-03-27','unchanged');
refusal(c,6,'2026-03-29','occupied');
refusal(c,6,'2026-03-24','would-cross-session-order');
refusal({...c,weekStart:'2026-03-24'},6,'2026-03-28','calendar-unverified');
refusal({...c,slots:c.slots.map(s=>s.ordinal===6?{...s,time:'09:45'}:s)},6,'2026-03-28','timed-slot-not-admitted');
for(const altered of [{...c,calendarRevision:9},{...c,programRevision:'p15'},{...c,restoreEpoch:'e3'},
 {...c,profileId:'other-user'},{...c,slots:c.slots.map(s=>s.ordinal===5?{...s,date:'2026-03-26'}:s)}]){
 A.equal(q.replay(altered,v.intent).reason,'stale-review');
}
A.equal(q.replay({...c,journalOrdinals:[6]},v.intent).reason,'session-already-started-or-logged');
A.equal(q.add('2026-03-23',6),'2026-03-29');
A.equal(q.add('2026-03-29',1),'2026-03-30');
const w=q.proposal(c,7,'2026-03-28');A.equal(w.status,'review');A.equal(q.replay(c,w.intent).slots[3].kind,'training');
console.log('PURE: weekly bounds, chronology, next ordinal, past/active/history, same-day/DST civil arithmetic, cancel, stale review and no mutation');
