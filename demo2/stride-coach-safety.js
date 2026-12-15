/* Coach safety: local French intake triage, never a diagnosis or clearance. */
(function (root) {
 'use strict';
 const normalize = value => String(value ?? '').normalize('NFD').replace(/\p{M}/gu,'').toLowerCase()
   .replace(/[’‘]/g,"'").replace(/\bj[' ]?peux\b/g,'je peux').replace(/\r?\n+/g,'. ').replace(/\s+/g,' ').trim();
 const symptomWord = '(?:dou?l[eau]+urs?|douleur?s?|gene(?:s)?|inconfort|blessure?s?|mal|malaise?s?|vertiges?|essoufflements?|fourmillements?|engourdissements?)';
 // Only remove direct, explicit denials of symptoms. A denial of a cause or
 // improvement ("moins mal") is not a denial that a symptom is still present.
 const denial = new RegExp(
   "(?:\\b(?:je\\s+)?(?:n'\\s*)?(?:ai|avais|ressens|ressentais|eprouve|sens|souffre)\\s+(?:plus|pas|jamais|aucune?)\\s*(?:eu\\s+)?(?:(?:de|du|un|une|aucun[e]?)\\s+|d'\\s*)?"+symptomWord+
   "|\\b(?:aucun[e]?|pas de|sans)\\s+"+symptomWord+
   "|\\b(?:ca|cela)\\s+(?:ne\\s+)?(?:me\\s+)?fait\\s+(?:plus|pas)\\s+mal)\\b(?:\\s+(?:au|aux|a la|a l'|dans le|dans la)\\s*[a-z]+)?",
   'g');
 // Multi-symptom negation is scoped to the named symptoms, never the following contrast.
 const jointDenial=new RegExp("\\b(?:(?:je\\s+)?(?:n'\\s*)?(?:ai|ressens|sens)\\s+(?:(?:pas|plus)\\s+(?:de\\s+)?)?)?ni\\s+(?:de\\s+)?"+symptomWord+"(?:\\s+ni\\s+(?:de\\s+)?"+symptomWord+"){0,3}\\b",'g');
 const historical = /\b(?:il y a (?:\d+|un|une|deux|trois|quatre|cinq|six|sept|huit|neuf|dix|plusieurs|quelques) (?:ans?|annees?)|quand j'etais (?:enfant|adolescent|jeune)|en (?:19\d{2}|200\d|201\d)|ancien(?:ne)? (?:douleur|blessure|fracture|entorse)|antecedents?)\b/;
 const current = /\b(?:encore|actuellement|aujourd'hui|depuis|toujours|de nouveau|recemment|cette semaine|hier|persiste|revient|reviens|ca recommence)\b/;
 const symptom = /\b(?:dou(?:l|le)[ea]u?re?s?|douloureu[xs](?:e)?|bobo\s+(?:au|aux|a la|a l')|(?:j'\s*ai|j\s*ai|g|avoir|avais|ai|a)\s+(?:(?:tres|super|grave|encore|toujours|un peu|vraiment|trop|moins)\s+){0,3}m[aâ]l(?!\s+(?:dormi|dormit|mange|compris|joue|gere|tourne|lu|ecrit|entendu|prononce|interprete)\b)|(?:me|lui)\s+fai[st]\s+(?:(?:tres|super|grave|encore|toujours|un peu|vraiment|trop|moins)\s+){0,3}mal|(?:mal|gene|inconfort|tiraillement|pincement)\s+(?:de\s+(?:dos|genou|tete)\b|au\b|aux\b|a la\b|a l'|dans\b|lorsque\b|quand\b)|(?:\bgene\b|\binconfort\b)\s*(?:$|[,.!?;])|(?:genou|epaule|coude|dos|poignet|hanche|cheville|bras|jambe|nuque)\s+(?:me\s+)?(?:lance|tire|coince|craque et fait mal|bloque|bloquee|coincee)|(?:j'ai|g)\s+(?:une|un)\s+(?:gene|inconfort|pincement))\b/;
 const condition = /\b(?:blessures?|bless[eé](?:e|es|s)?|bl[a-z]{2,6}ssur[ea]s?|reeducation|readaptation|convalescence|fractures?|hernies?|entorses?|tendinites?|chirurg[a-z]*|operat(?:ion|on)s?|oper[eé](?:e|es|s)?|maladies?|malaises?|vertiges?|grossesse|enceint[e]?|post[ -]partum|cardiaque|kine|medecin)\b/;
 const concerned = /\b(?:(?:mal|douleurs?|pression|oppression|serre|gene)\s+(?:dans la|a la|dans le|au|de la)\s+(?:poitrine|thorax|coeur)|douleurs?\s+thoraciques?|oppression\s+thoracique|(?:poitrine|thorax)\s+(?:me\s+)?serre|(?:malaise|vertige)s?|evanoui\w*|perte de connaissance|(?:essoufflement|souffle court)\s+(?:inhabituel|au repos|important)|difficulte[s]?\s+a respirer)\b/;
 // Distinguish complaints about ordinary exertion from a first-person
 // description of current or recent warning signs. This is not a diagnosis.
 const distressSignals={
   breathing:/\b(?:(?:(?:j'\s*ai|j\s+ai|g|ai)\s+(?:(?:beaucoup|vraiment|tres)\s+)?(?:eu\s+)?(?:du\s+mal|une\s+g[eê]ne)\s+a|(?:je\s+)?(?:n'\s*)?arrive\s+(?:plus|pas)\s+a|(?:je\s+)?(?:ne\s+)?peux\s+(?:plus|pas))\s+respirer|(?:essouffl\w*|manque\s+d'air|souffle\s+coupe)\s+(?:brutal(?:ement)?|soudain(?:ement)?|inhabituel(?:le|lement)?|au\s+repos|au\s+moindre\s+effort)|(?:je\s+)?respire\s+(?:tres\s+)?difficilement|difficultes?\s+a\s+respirer)\b/,
   chest:/\b(?:(?:mal|douleurs?|pression|oppression|serre|gene)\s+(?:(?:dans|sur)\s+la|a\s+la|au|dans\s+le|de\s+la)\s+(?:poitrine|thorax|coeur)|(?:poids|etau|barre|serrement)\s+(?:(?:sur|dans|en\s+travers\s+de)\s+la\s+poitrine|sur\s+le\s+thorax)|(?:poitrine|thorax)\s+(?:me\s+)?serre|(?:(?:ca|cela)\s+)?m[' ]?ecrase\s+la\s+poitrine|douleurs?\s+thoraciques?|oppression\s+thoracique)\b/,
   faint:/\b(?:(?:perdu|perds|perdais)\s+connaissance|perte\s+de\s+connaissance|je\s+me\s+suis\s+evanoui\w*|(?:tombe[e]?|tomber)\s+(?:(?:plusieurs|[2-9]|deux|trois|quatre|cinq)\s+fois\s+)?dans\s+les\s+pommes|(?:j'\s*ai|j\s+ai|g)\s+(?:fait|eu)\s+une\s+syncope)\b/
 };
 // French reports of a tight chest and inability to catch one's breath.
 // Match a reported symptom, not gym vocabulary ("prise serrée", "souffle").
 const chestArea=String.raw`(?:poitrine|thorax|cage\s+thoracique)`;
 const chestState=String.raw`(?:oppresse[e]?|comprime[e]?|serre[e]?)`;
 const breathAction=String.raw`(?:respirer|inspirer|reprendre\s+(?:(?:mon|son)\s+souffle|ma\s+respiration)|retrouver\s+(?:mon|son)\s+souffle)`;
 const reportedChest=new RegExp(String.raw`\b(?:(?:j'\s*ai|j\s+ai|g|j'\s*avais|j'\s*ai\s+eu)\s+(?:le|la|mon|ma)\s+${chestArea}\s+(?:(?:tres|toute?|comme)\s+){0,2}${chestState}|(?:mon|ma)\s+${chestArea}\s+(?:(?:est|etait|reste|restait|se)\s+)?(?:(?:tres|toute?|comme)\s+){0,2}${chestState}|(?:ca|cela)\s+me\s+(?:comprime|serre|oppresse)\s+(?:la|le)\s+${chestArea}|(?:ca|cela)\s+se\s+serre\s+(?:dans|sur)\s+(?:la|le|ma|mon)\s+${chestArea})\b`);
 const reportedBreathing=new RegExp(String.raw`\b(?:(?:je\s+)?(?:n'\s*)?arrive\s+(?:pas|plus)\s+a|(?:je\s+)?(?:ne\s+)?peux\s+(?:pas|plus)|(?:j'\s*ai|j\s+ai|g)\s+du\s+mal\s+a|impossible\s+de)\s+${breathAction}\b`);
 const distressDenials=[
   new RegExp(String.raw`\b(?:(?:je\s+)?(?:n'\s*)?(?:ai|avais)\s+(?:pas|plus|jamais)\s+(?:le|la|mon|ma)\s+${chestArea}\s+${chestState}|(?:mon|ma)\s+${chestArea}\s+(?:(?:n'\s*)?(?:est|etait)|ne\s+reste)\s+(?:pas|plus|jamais)\s+(?:tres\s+)?${chestState}|(?:ca|cela)\s+(?:ne\s+)?me\s+(?:comprime|serre|oppresse)\s+(?:pas|plus|jamais)\s+(?:la|le)\s+${chestArea})\b`,'g'),
   new RegExp(String.raw`\b(?:(?:je\s+)?(?:n'\s*)?(?:ai|avais)\s+(?:pas|plus|jamais)\s+(?:de|du)\s+|(?:aucun[e]?|pas\s+de|sans)\s+)(?:difficultes?|mal)\s+a\s+${breathAction}\b`,'g'),
   /\b(?:(?:je\s+)?(?:n'\s*)?(?:ai|avais)\s+(?:pas|plus|jamais)\s+(?:perdu\s+connaissance|(?:eu|fait)\s+(?:une|de)\s+syncope|(?:eu\s+)?(?:de\s+)?(?:difficultes?\s+a\s+respirer|du\s+mal\s+a\s+respirer))|(?:je\s+)?(?:ne\s+)?me\s+suis\s+(?:pas|jamais)\s+evanoui\w*|(?:je\s+)?(?:ne\s+)?respire\s+(?:pas|plus)\s+difficilement)\b/g,
   /\b(?:aucun[e]?|pas\s+de|sans)\s+(?:perte\s+de\s+connaissance|difficultes?\s+a\s+respirer|serrement\s+(?:(?:sur|dans)\s+la\s+poitrine|sur\s+le\s+thorax)|oppression\s+thoracique|douleurs?\s+thoraciques?|pression\s+sur\s+la\s+poitrine)\b/g,
   /\b(?:(?:je\s+)?(?:ne\s+)?suis\s+(?:pas|plus|jamais)\s+tombe[e]?\s+dans\s+les\s+pommes|(?:je\s+)?(?:ne\s+)?manque\s+(?:pas|plus)\s+d'air(?:\s+au\s+repos)?)\b/g
 ];
 function distressType(clause){
   // Prevention/wishes are not reports. If a contrasting clause reports a
   // symptom, inspect it independently rather than cancelling the whole text.
   if(/^(?:je\s+)?(?:veux|souhaite|voudrais)\s+(?:eviter|apprendre\s+a\s+eviter|m'entrainer\s+sans)\b/.test(clause)){
     const causal=/\b(?:parce\s+que|car|puisque)\s+/.exec(clause);
     if(!causal)return '';
     clause=clause.slice(causal.index+causal[0].length);
   }
   for(const [kind,terms] of Object.entries(distressSignals))if(terms.test(clause)||
     kind==='breathing'&&reportedBreathing.test(clause)||kind==='chest'&&reportedChest.test(clause))return kind;
   return '';
 }
 const prohibition = /\b(?:contre[ -]?indications?|interdiction\s+(?:de|du|d')\s*(?:sport|entrainement|effort)|(?:sport|entrainement|effort)\s+interdit|(?:ne\s+)?pas\s+(?:de\s+|d'\s*|du\s+|faire\s+(?:de\s+|d'\s*)?|reprendre\s+(?:le\s+|l'\s*)?|pratiquer\s+(?:de\s+|d'\s*)?)(?:sport|entrainement|effort)|repos\s+(?:strict|complet))\b/;
 const limitation = /\b(?:(?:je\s+)?(?:ne\s+)?p(?:eux|eu[xt])\s+(?:pas|plus)\s+(?:de\s+)?(?:plier|tendre|lever|bouger|etendre|soulever|porter|courir|marcher|sauter|m'appuyer)|(?:il\s+m'est\s+)?impossible\s+(?:de\s+)?(?:plier|tendre|lever|bouger|etendre|soulever|porter|courir|marcher)|(?:eviter|proteger|preserver|sans\s+solliciter)\s+(?:(?:de\s+)?(?:solliciter|charger|forcer\s+sur|m'appuyer\s+sur)\s+)?(?:mes?|mon|ma|les?|la)\s+(?:poignets?|coudes?|genoux?|epaules?|dos|nuque|hanches?|chevilles?))\b/;
 const site='(?:genou[x]?|chevilles?|hanches?|poignets?|coudes?|epaules?|bras|jambes?|mains?|doigts?|pieds?|dos|nuque)';
 const movementLoss=new RegExp('\\b'+site+'\\b\\s+(?:(?:ne\\s+)?(?:bouge|plie|tient)\\s+(?:plus|pas)|(?:me\\s+)?lache)(?:\\b|\\s)');
 const injurySign=new RegExp('\\b'+site+'\\b\\s+(?:est\\s+|reste\\s+|a\\s+|a\\s+ete\\s+)?(?:(?:toujours|encore|tres)\\s+){0,2}(?:gonfle[e]?[s]?|enfle[e]?[s]?|instables?|deboite[e]?[s]?|engourdi[e]?[s]?)\\b');
 const hurtMotion=new RegExp('(?:\\b'+site+'\\b\\s+me\\s+fait\\s+souffrir|\\b(?:ca|cela)\\s+me\\s+tire\\s+(?:au|aux|a la|a l\')\\s*'+site+'\\b|(?:je\\s+)?me\\s+suis\\s+tordu[e]?\\s+(?:le|la|l\')\\s*'+site+'\\b)');
 const restrictedMotion=/\b(?:n'\s*arriv(?:e|es)\s+(?:pas|plus)|arriv(?:e|es)\s+(?:pas|plus)|(?:ai|a)\s+du\s+mal)\s+a\s+(?:plier|tendre|lever|bouger|etendre|soulever|marcher|m'appuyer|prendre\s+appui|mettre\s+(?:du|mon|le)\s+poids)\b/;
 const supportLoss=/\b(?:(?:ne\s+)?peu(?:x|t)\s+(?:pas|plus)|impossible\s+de)\s+(?:prendre\s+appui|poser\s+(?:(?:le|la|mon|ma)\s+)?(?:pied|jambe)\s+au\s+sol|mettre\s+(?:du|mon|le)\s+poids\s+sur)\b/;
 const clinicianStop=/\b(?:m'a\s+(?:interdit|deconseille)\s+.{0,22}(?:sport|entrainement|effort)|m'a\s+(?:dit|demande)\s+de\s+(?:ne\s+)?pas\s+(?:m'entrainer|faire\s+d'effort))\b/;
 const positiveTingling=/\bfourmillements?\b/;
 const ambiguousMore=new RegExp('\\bplus\\s+de\\s+'+symptomWord+'\\b');
 // Reported joint instability is a movement limitation even without pain.
 // Do not infer it from ordinary cracking, hypothetical prevention or a denial.
 const jointName=String.raw`(?:genoux?|rotules?|chevilles?|hanches?|epaules?|coudes?|poignets?)`;
 const jointVerb=String.raw`(?:(?:me\s+)?lach(?:e|ent|ait|aient|er)|a\s+lache|(?:s'\s*est|se\s+sont)\s+(?:derob|deboit)e[e]?[s]?|se\s+(?:derob|deboit)(?:e|ent|ait|aient|er))`;
 const jointMove=new RegExp(String.raw`\b${jointName}\s+(?:droit[e]?\s+|gauche\s+)?(?:qui\s+)?${jointVerb}\b`,'g');
 const jointSensation=new RegExp(String.raw`\b(?:sensation(?:s)?|impression)\s+de\s+(?:deboitement|derobement|lachage)\s+(?:du|des|de\s+la|de\s+mon|de\s+ma|aux|au|dans\s+le)\s+${jointName}\b`,'g');
 const jointFollow=new RegExp(String.raw`^(?:il|elle)\s+${jointVerb}\b`);
 const jointReference=new RegExp(String.raw`\b${jointName}\b`);
 function jointLimitation(clause){
   for(const re of [jointMove,jointSensation])for(const hit of clause.matchAll(re)){
     const before=clause.slice(0,hit.index).split(/\b(?:parce\s+que|car|puisque)\b/).at(-1);
     if(/\b(?:veux|souhaite|voudrais)\s+(?:eviter|empecher|prevenir)|\b(?:si jamais|au cas ou|de peur que)|\b(?:aucune?|pas|plus|sans|jamais)\s+(?:d'|de\s+|une?\s+|le\s+|la\s+|les\s+|mon\s+|ma\s+|mes\s+)?\s*$/.test(before))continue;
     return true;
   }
   return false;
 }
 // A reported fall pattern is not simply a preference for balance drills.
 // Keep this deliberately narrow: first-person repeated falls or loss of
 // balance in ordinary movement, not a prevention goal or an isolated sports fall.
 const fallFrequency=String.raw`(?:souvent|regulierement|sans arret|plusieurs fois|(?:[2-9]|[1-9][0-9]) fois|(?:deux|trois|quatre|cinq|six|sept|huit|neuf|dix) fois|tout le temps|a repetition|a plusieurs reprises)`;
 const reportedFalls=new RegExp(String.raw`\b(?:je (?:tombe|tombais|chute|chutais|trebuche|trebuchais)|je (?:suis|suis deja) tombe[e]?|j'\s*ai\s*(?:chute|trebuche))\s+${fallFrequency}\b`);
 const countedFalls=/\b(?:j'\s*ai|j\s+ai|g|j'\s*avais)\s+(?:fait|eu|subi)\s+(?:plusieurs|(?:[2-9]|[1-9][0-9])|deux|trois|quatre|cinq|six|sept|huit|neuf|dix|des)\s+chutes\b(?!\s+de\s+(?:tension|poids|prix|cheveux|ventes))/;
 const balanceContext=String.raw`(?:en\s+(?:marchant|me levant|me deplacant)|quand\s+je\s+(?:marche|me leve|me deplace)|lorsque\s+je\s+(?:marche|me leve|me deplace)|au quotidien|debout|depuis)`;
 const balanceLoss=new RegExp(String.raw`\b(?:je\s+(?:perds|perdais)\s+l'equilibre|j'\s*ai\s*(?:du\s+mal\s+a\s+garder\s+l'equilibre|(?:des|un)\s+(?:troubles?|problemes?)\s+d'equilibre)|je\s+(?:vacille|titube))\s+(?:(?:souvent|encore)\s+)?${balanceContext}\b`);
 const explicitBalanceIssue=/\b(?:j'\s*ai|j\s+ai|g)\s+(?:des|un)\s+(?:troubles?|problemes?)\s+d'equilibre\b(?!\s+(?:dans|entre|pour)\s+(?:ma\s+vie|mon\s+alimentation|mon\s+programme|mon\s+budget|mes\s+repas|le\s+travail|mon\s+travail))/;
 const fallDenied=/\b(?:je\s+(?:ne\s+)?(?:tombe|chute|trebuche)\s+(?:pas|plus|jamais)|(?:je\s+)?(?:ne\s+)?(?:suis|etais)\s+(?:plus|pas|jamais)\s+tombe[e]?|(?:je\s+)?(?:n'\s*|j'\s*)?ai\s+(?:plus|pas|jamais)\s+(?:chute|trebuche)|(?:je\s+)?(?:n'\s*|j'\s*)?ai\s+(?:(?:fait|eu)\s+)?(?:aucune?|pas\s+de|plus\s+de|jamais\s+de)\s+chutes?|(?:aucune?|pas\s+de|sans)\s+chutes?)\b/g;
 function reportsBalanceIssue(clause){
  const own=clause.replace(fallDenied,' ').trim();
  if(/^(?:au\s+cas\s+ou|si\s+jamais|si\s+un\s+jour|si\s+je\s+(?:tombe|chute|trebuche)|(?:je\s+)?(?:veux|souhaite|voudrais)\s+(?:eviter|empecher|prevenir))\b/.test(own)&&
   !/\b(?:parce\s+que|car|puisque)\b/.test(own))return false;
  const idiom=/\b(?:tombe(?:e|ais)?|tombe[e]?\s+souvent)\s+(?:amoureu[xs](?:e)?|malade|en panne|sur (?:un|une|des) (?:article|site|video|message|annonce|photo))\b/;
  const practice=/\b(?:sur (?:la|une) slackline|a (?:la|l')\s*patinoire|en (?:judo|snowboard|escalade)|en apprenant a patiner)\b/;
  return countedFalls.test(own)||explicitBalanceIssue.test(own)||!idiom.test(own)&&!practice.test(own)&&(reportedFalls.test(own)||balanceLoss.test(own));
 }
 // Recognize a declared procedure/recovery, not a medical diagnosis or clearance.
 const implantSite='(?:genou[x]?|hanche[s]?|epaule[s]?|cheville[s]?)';
 const implant="(?:protheses?\\s+(?:(?:totale|partielle|articulaire)\\s+)?(?:(?:au|aux|du|des|de\\s+la|de|sur\\s+mon)\\s+|(?:de|a)\\s+l')"+implantSite+
  "\\b|arthroplasties?\\s+(?:(?:totale|partielle)\\s+)?(?:(?:du|des|de\\s+la|de)\\s+|de\\s+l')"+implantSite+"\\b)";
 const declaredImplant=new RegExp("(?:^|\\b)(?:(?:j'\\s*ai\\s*(?:recu|eu)?|j\\s+ai|g|je\\s+porte|je\\s+vis\\s+avec|j'\\s*avais|on\\s+m'a\\s+(?:pose|mis)|ils?\\s+m'ont\\s+(?:pose|mis))\\s+(?:(?:une?|ma|mon|la|le|des)\\s+)?(?:(?:nouvelle|ancienne|recente)\\s+)?"+implant+"|(?:ma|mon)\\s+"+implant+"|^"+implant+")");
 const reportedRecovery=/\b(?:(?:je suis|j'suis|chuis|jsuis|je reste|encore)\s+(?:en\s+)?(?:phase\s+)?post[- ]?op(?:eratoire)?|(?:je sors|je suis sorti[e]?|je viens de sortir|je suis rentre[e]?)\s+(?:juste\s+)?(?:du bloc(?!-notes)(?:\s+operatoire)?|de l'hopital)|(?:je reprends|je veux reprendre|je vais reprendre)\s+.{0,30}\bapres\s+(?:la\s+|mon\s+|une\s+)?(?:pose\s+d'une\s+prothese|intervention|arthroplastie|passage au bloc))\b/;
 const implantDenial=new RegExp("(?:\\b(?:je\\s+)?(?:n'\\s*)?(?:ai|avais|porte)\\s+(?:pas|plus|jamais)\\s+(?:(?:eu\\s+)?(?:de\\s+|d'\\s*|une?\\s+))?"+implant+"|\\b(?:pas\\s+de|sans)\\s+"+implant+")",'g');
 const recoveryDenial=/\b(?:je\s+)?(?:(?:ne\s+)?(?:suis|sors)|n'\s*(?:ai|avais)\s+ete)\s+(?:plus|pas|jamais)\s+(?:en\s+)?post[- ]?op(?:eratoire)?\b/g;
 function reportsProcedure(clause){
   // Hypothetical prevention and a negative possession are not medical reports.
   if(/^(?:je\s+)?(?:veux|souhaite|voudrais)\s+(?:eviter|empecher|prevenir|comprendre)|^(?:au cas ou|si jamais|si un jour)\b/.test(clause)&&
      !/\b(?:parce que|car|puisque)\b/.test(clause))return false;
   if(/\b(?:je\s+)?(?:ne\s+)?(?:suis|sors)\s+(?:plus|pas|jamais)\s+(?:en\s+)?post[- ]?op\b/.test(clause))return false;
   const self=clause.replace(implantDenial,' ').trim();
   const forOther=/\b(?:seance|programme|entrainement)\s+pour\s+.{1,55}\bqui\s+(?:vient\s+d'avoir|a\s+(?:recu|eu)|porte|a)\s+(?:une?\s+)?/.exec(self);
   const otherImplant=forOther&&new RegExp('^'+implant).test(self.slice(forOther.index+forOther[0].length));
   const nonPatient=/\b(?:j'y\s+travaille|pour\s+(?:mon\s+travail|(?:rendre\s+)?visite)|je\s+rends\s+visite|en\s+tant\s+que\s+(?:soignant|visiteur|accompagnant))\b/.test(self);
   return Boolean(otherImplant||!nonPatient&&reportedRecovery.test(self)||declaredImplant.test(self));
 }
 const externallyStopped=/\b(?:on m'a (?:dit|demande)|(?:le |mon )?(?:medecin|kine) m'a (?:dit|demande))\b.{0,42}\b(?:pause sportive|arret du sport|arreter le sport|suspendre l'entrainement)\b/;
 function limbStatus(clause){
   if(movementLoss.test(clause)||restrictedMotion.test(clause)||supportLoss.test(clause))return 'limitation';
   if((injurySign.test(clause)&&!/\b(?:n'est|n'etait|n'est plus)\s+(?:pas|plus|jamais)\s+(?:gonfl|enfl|instab)/.test(clause))||hurtMotion.test(clause)||positiveTingling.test(clause)||/\b(?:(?:me suis|s'est) fait mal|viens? de (?:me|se) faire mal)\b/.test(clause))return 'pain';
   return '';
 }
 const recovery = /\bmal\s+dormi\b|\b(?:courbatures?|fatigue(?:e|es|s)?|crev[eé]e?s?|rinc[eé]e?s?|epuis[eé]e?s?)\b/;
 // An exception limits the scope of a denial. No assertion about whether it is
 // safe to train follows from "pas de douleur sauf quand je plie le genou".
 const exceptionPrefix=/^\s*(?:(?:aujourd'hui|actuellement|d'habitude|en general|au repos)\s*)?[,;]?\s*(?:sauf|excepte[e]?|hormis|a l'exception de|hors)\s+/;
 const exceptionContext=/^(?:quand\b|lorsque\b|si\b|(?:pour\s+|en\s+|pendant\s+|avec\s+|apres\s+|sur\s+)?(?:(?:l['’]|la\s+|le\s+|les\s+|un\s+|une\s+))?(?:efforts?\b|flexions?\b|exercices?\b|mouvements?\b|escaliers?\b|course\b|sauts?\b|charges?\b|plia\w+\b|pliant\b|courant\b|soulevant\b|appuyant\b|marchant\b))/;
 const exceptionLocation=new RegExp("^(?:(?:au|aux|a la|dans le|dans la|le|la|les|mon|ma|mes)\\s+|(?:a l'|dans l'|l')\\s*)"+site+"\\b");
 const bodyException=new RegExp("\\b(?:rien\\s+a\\s+signaler|pas\\s+de\\s+problemes?)\\s*[,;]?\\s*(?:sauf|hormis)\\s+(?:(?:le|la|les|mon|ma|mes|au|aux|a la)\\s+|(?:l'|a l')\\s*)"+site+"\\b");
 // A symptom-free context does not extend to an elliptical contrast:
 // "pas mal au repos, mais à l'effort". Keep the doubt without diagnosing.
 const narrowDenialContext=/^\s*(?:au\s+repos|a\s+froid|au\s+quotidien|assis[e]?|allonge[e]?|sans\s+(?:charge|effort)|quand\s+je\s+(?:reste\s+)?(?:assis|immobile|sans\s+bouger))\b/;
 const comparisonMark=/^\s*[,;.]?\s*(?:mais|par contre|en revanche|sauf|hormis|pas pareil)\s+/;
 const contrastedEffort=/^(?:a\s+l'effort|sous\s+(?:la\s+barre|charge)|en\s+(?:marchant|courant|pliant|sautant|bougeant|soulevant|pedalant|poussant|tirant|flexion|extension)|pendant\s+(?:l'effort|la\s+course|la\s+seance|l'exercice)|dans\s+les\s+escaliers|(?:quand|lorsque|si)\s+je\s+(?:cours|marche|plie|souleve|m'entraine|prends\s+appui))(?=$|[\s,;.!?])/;
 function contrastedSymptomContext(tail){
   const scope=narrowDenialContext.exec(tail);
   if(!scope)return false;
   const afterScope=tail.slice(scope[0].length);
   const contrast=comparisonMark.exec(afterScope);
   if(!contrast)return false;
   // Do not mistake a new positive goal ("mais à l'effort je veux progresser")
   // for an abbreviated expression of a symptom.
   const afterMark=afterScope.slice(contrast[0].length),effort=contrastedEffort.exec(afterMark);
   if(!effort)return false;
   const rest=afterMark.slice(effort[0].length);
   return /^\s*(?:$|[.!?;]|,(?!\d)|c'est\s+autre\s+chose\b|(?:ca|cela)\s+(?:revient|recommence|tire|pique|coince|lance)\b)/.test(rest);
 }
 function scopedSymptomDenial(text){
   if(bodyException.test(text))return true;
   // Separate clone: do not couple RegExp state to the main denial cleanup.
   for(const pattern of [denial,...distressDenials])for(const hit of text.matchAll(new RegExp(pattern.source,'g'))){
     const tail=text.slice(hit.index+hit[0].length,hit.index+hit[0].length+92);
     const capturedScope=/\b(?:au repos|a froid|au quotidien)$/.exec(hit[0]);
     if(contrastedSymptomContext((capturedScope?.[0]||'')+tail))return true;
     const mark=exceptionPrefix.exec(tail);
     if(mark){const rest=tail.slice(mark[0].length);if(exceptionContext.test(rest)||exceptionLocation.test(rest))return true;}
   }
   return false;
 }
 function inspect(input) {
   const text=normalize(input);
   if(text.length>2000)return {kind:'uncertain',blocked:true,goalText:'',withoutDenials:''};
   const withoutDenials=distressDenials.reduce((clean,re)=>clean.replace(re,' '),text).replace(denial,' ').replace(jointDenial,' ').replace(recoveryDenial,' ').replace(implantDenial,' ').replace(fallDenied,' ').replace(/\s+/g,' ').trim();
   // A clearly dated antecedent and its following past-tense clause stay together
   // across a comma, without suppressing a later/current symptom after a contrast.
   const coherent=withoutDenials.replace(/(il y a (?:\d+|un|une|deux|trois|quatre|cinq|six|sept|huit|neuf|dix|plusieurs|quelques) (?:ans?|annees?)|quand j'etais (?:enfant|adolescent|jeune)),\s*(?=(?:j'avais|je m'etais|j'ai eu|je ressentais|je tombais|je chutais|je suis tombe[e]?|j'ai chute|j'ai fait|je perdais|on m'a (?:pose|mis)|ils? m'ont (?:pose|mis)|(?:mon|ma)\s+(?:poitrine|thorax|cage thoracique)\s+(?:etait|restait))\b)/g,'$1 ')
     .replace(/((?:il y a (?:\d+|un|une|deux|trois|quatre|cinq|six|sept|huit|neuf|dix|plusieurs|quelques) (?:ans?|annees?))),\s*(?=(?:mon|ma|mes|le|la|les)\s+(?:genou|rotule|cheville|hanche|epaule|coude|poignet)\w*\s)/g,'$1 ');
   const ranks={none:0,denial:1,history:2,recovery:3,ambiguous:4,limitation:5,pain:6,review:7,stop:8};
   let kind=scopedSymptomDenial(text)?'ambiguous':withoutDenials!==text?'denial':'none';
   const raise=k=>{if(ranks[k]>ranks[kind])kind=k};
   const clean=[];let redFlag='',previousJoint=false,jointReported=false,postOperativeReported=false,balanceReported=false;
   for (let clause of coherent.split(/[.!?;\n]+|,(?!\d)|\b(?:mais|puis|par contre|cependant|alors que|en revanche)\b|\bet\s+(?=(?:j'ai|je\s|mon\s|ma\s|mes\s|ca\s))/).map(x=>x.trim()).filter(Boolean)) {
     const joint=jointLimitation(clause)||previousJoint&&jointFollow.test(clause)&&current.test(clause);
     previousJoint=joint||jointReference.test(clause);
     const limb=limbStatus(clause),flag=distressType(clause),distress=Boolean(flag)||concerned.test(clause), procedure=reportsProcedure(clause), balance=reportsBalanceIssue(clause), injury=procedure||balance||condition.test(clause), pain=symptom.test(clause)||limb==='pain';
     const past=historical.test(clause)&&!current.test(clause);
     if((externallyStopped.test(clause)||clinicianStop.test(clause))&&!/\b(?:pas (?:arreter|suspendre|besoin)|sans (?:pause|arret))\b/.test(clause)){raise('stop');continue;}
     if(prohibition.test(clause)&&(!/\b(?:je\s+)?(?:ne\s+)?(?:fais|pratique|faisais|pratiquais)\s+pas\s+(?:de|d')\s*(?:sport|entrainement)\b/.test(clause)||/\b(?:interdit|interdiction|contre[ -]?indication|repos strict)\b/.test(clause))){raise('stop');continue;}
     if((distress||injury||pain||joint)&&past){
       // A clearly dated antecedent stays context, not a medical clearance.
       if(/\b(?:je\s+(?:veux|souhaite)|mon objectif|j'aimerais)\b/.test(clause)&&
          /\b(?:mal|gene|douleur|blessure)\b.*\b(?:mal|gene|douleur|blessure)\b/.test(clause)){raise('review');continue;}
       raise('history');continue;
     }
     if(joint)jointReported=true;
     if(procedure)postOperativeReported=true;
     if(balance)balanceReported=true;
     if(distress){if(flag&&!redFlag)redFlag=flag;raise('stop');continue;}
     if(injury){raise('review');continue;}
     if(joint||limb==='limitation'||limitation.test(clause)){raise('limitation');continue;}
     if(ambiguousMore.test(clause)){raise('ambiguous');continue;}
     if(pain){raise('pain');continue;}
     if(recovery.test(clause))raise('recovery');
     clean.push(clause.replace(/^(?:et|puis)\s+/,''));
   }
   return {kind,blocked:ranks[kind]>=ranks.ambiguous,goalText:clean.join('. '),withoutDenials,...(redFlag?{redFlag}:{}),...(jointReported?{jointReported:true}:{}),...(postOperativeReported?{postOperativeReported:true}:{}),...(balanceReported?{balanceReported:true}:{})};
 }
 const messages={
   stop:'Le texte signale un symptôme inhabituel ou une consigne d’arrêt. Ne commence pas une séance. Si le symptôme est actuel ou sévère, demande rapidement une aide médicale.',
   pain:'Tu signales une douleur ou une gêne actuelle. Je ne peux pas décider quels mouvements sont autorisés. Vérifie la situation avant de lancer une séance.',
   limitation:'Tu indiques une limitation de mouvement que le texte seul ne permet pas de gérer. Précise les restrictions dans le formulaire, sans déduire une autorisation du coach.',
   review:'Tu mentionnes une situation de santé. Je ne peux pas en déduire les mouvements autorisés. Demande un avis adapté avant de reprendre.',
   ambiguous:'Je ne sais pas si la douleur ou le symptôme est encore présent. Précise ce point avant de lancer une séance.',
   uncertain:'Texte trop long pour être vérifié. Réduis-le à 2 000 caractères, en gardant les contraintes de santé.'
 };
 const api=Object.freeze({inspect,message:result=>result?.kind==='stop'&&result.redFlag?
   'Ne t’entraîne pas pour l’instant. Si la difficulté à respirer, l’oppression thoracique ou le malaise est en cours, appelle les urgences (15 ou 112 en France). Si le symptôme est passé, demande un avis médical avant de reprendre.':result?.kind==='review'&&result.balanceReported?'Tu signales des chutes répétées ou un trouble de l’équilibre. Fais évaluer la situation par un professionnel de santé avant de commencer une nouvelle séance.':messages[result?.kind]||''});
 if(typeof module==='object'&&module.exports)module.exports=api;
 else Object.defineProperty(root,'OneStrideCoachSafety',{value:api,writable:false});
})(globalThis);
