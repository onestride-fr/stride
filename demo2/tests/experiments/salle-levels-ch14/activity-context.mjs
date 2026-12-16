// Prototype de lecture seulement. Ces valeurs ne sont pas un schéma de sauvegarde.
const contexts=new Set(['work-seated','work-standing','work-physical','walk','bike','ebike']);
const assists=new Set(['off','low','medium','high']);
const efforts=new Set(['easy','moderate','hard']);
const groups=new Set(['legs','upper','whole']);
const lower=new Set(['quads','hamstrings','glutes','calves','adductors']);
const upper=new Set(['chest','back','shoulders','biceps','triceps']);
const day=86400000;
function record(x){return x&&typeof x==='object'&&!Array.isArray(x)?x:null}
function integer(x,min,max){return Number.isInteger(x)&&x>=min&&x<=max?x:null}
function member(x,choices){return choices.has(x)?x:null}

export function readActivityContext(input,now=Date.now()){
 const declared=record(input);
 if(!declared)return {habit:null,event:null};
 const h=record(declared.habit);
 const habitType=member(h?.context,contexts);
 const habit=habitType?{context:habitType,assistance:habitType==='ebike'?member(h.assistance,assists):null,
   daysPerWeek:integer(h.daysPerWeek,1,7),minutes:integer(h.minutes,1,960),effort:member(h.effort,efforts)}:null;
 const e=record(declared.event);
 const type=member(e?.context,contexts);
 const delta=now-e?.endedAt;
 const event=type&&Number.isFinite(now)&&Number.isFinite(e.endedAt)&&e.endedAt>0&&delta>=0&&delta<=day
   ?{context:type,endedAt:e.endedAt,effort:member(e.effort,efforts),
   unusual:e.usualComparison==='more-than-usual',affected:member(e.affected,groups)}:null;
 return {habit,event};
}

// No workload, readiness, technique or progression mutations. A context or
// a habitual effort is not evidence about the user's state today.
export function declaredActivityAdvice(input,plannedDirectMuscles,now=Date.now()){
 const {event}=readActivityContext(input,now);
 if(!event||!event.unusual||event.effort!=='hard'||!event.affected||!Array.isArray(plannedDirectMuscles))return null;
 const touches=plannedDirectMuscles.some(m=>event.affected==='legs'?lower.has(m):
 event.affected==='upper'?upper.has(m):lower.has(m)||upper.has(m)||m==='core');
 if(!touches)return null;
 const name={'work-seated':'travail','work-standing':'travail','work-physical':'travail',walk:'marche',bike:'trajet à vélo',ebike:'trajet à vélo électrique'}[event.context];
 const area={legs:'les jambes',upper:'le haut du corps',whole:'le corps'}[event.affected];
 return 'Tu as signalé un effort inhabituellement difficile ('+name+') qui a sollicité '+area+'. Garde une marge si tu te sens fatigué ; tu peux suivre ta séance prévue.';
}
