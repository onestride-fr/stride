'use strict';
// Describes logged practice. Not a determination of technical skill,
// cardiovascular fitness, readiness, or load tolerance.
const DAY=86400000;
function movementPractice({key,gym,basis,history,now,safe,okSession,okSet,dayKey}={}){
 if(safe!==true)return {state:'safety-first'};
 if(typeof key!=='string'||!key||typeof gym!=='string'||!gym||
    !['total','per_side'].includes(basis)||!Number.isFinite(now)||
    ![okSession,okSet,dayKey].every(f=>typeof f==='function'))return {state:'insufficient'};
 const dates=new Set();
 let elsewhere=false,earlier=false;
 for(const h of Array.isArray(history)?history:[]){
  const at=h?.end;
  if(!Number.isFinite(at)||at>now||!okSession(h)||h.doses?.[key]!==basis||
     (Array.isArray(h.skips)?h.skips:[]).some(z=>z?.k===key))continue;
  const logs=(Array.isArray(h.logs)?h.logs:[]).filter(z=>z?.k===key);
  if(!logs.length||logs.some(z=>!okSet(z,key)||z.feel==='pain'))continue;
  const venues=logs.map(z=>typeof z.gym==='string'?z.gym:h.gym);
  if(!venues.every(v=>typeof v==='string'&&v&&v===venues[0]))continue;
  if(at<now-42*DAY){if(venues[0]===gym)earlier=true;continue;}
  if(venues[0]!==gym){elsewhere=true;continue;}
  const day=dayKey(at);
  if(typeof day==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(day))dates.add(day);
 }
 if(dates.size>=2)return {state:'logged-here',days:dates.size};
 if(dates.size===1)return {state:'one-local-date',days:1};
 if(elsewhere)return {state:'different-venue'};
 if(earlier)return {state:'past-local-practice'};
 return {state:'unrecorded'};
}
function guidance(state,experience){
 if(!['new','returning'].includes(experience))return '';
 switch(state){
 case 'unrecorded':return 'Pas de repère récent ici. Commence par régler le poste et découvrir le mouvement avec une charge facile à maîtriser.';
 case 'different-venue':return 'Tu as noté ce mouvement ailleurs. Vérifie les réglages de ce poste et retrouve ta charge ici, sans reprendre les kilos de l’autre salle.';
 case 'past-local-practice':return 'Ton dernier repère ici date de plusieurs semaines. Reprends tes marques avant de te fier à l’ancienne charge.';
 default:return '';
 }
}
module.exports={movementPractice,guidance};
