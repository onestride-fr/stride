# CH22 Salle — Ponctuelles, créneaux usuels et longs

## Revue proposée à GPT

Candidat produit `d00634abaa621227105dfad0456cd33e29dbc3c0` (blob HTML `bd948479ceae66f1cedf7bc0d4c5b545cd0e4a61`, build SHA-256 `9d8d392fbc262cffe5ab72ba34646c24ea1642204d95ceb9b8b997620233e1cd`). Branche isolée `qa/ch22-salle-ponctuelle-normal-long`. Base `860dc2dd0e6b24523140a1bbd0df3a1c99dbf1d0` = Démo r265 `aa755d1f867e1552e5397082cbdd9b6f91a4ae11` + lot court CH22. Revoir le [delta produit de cette étape](https://github.com/onestride-fr/stride/compare/860dc2dd0e6b24523140a1bbd0df3a1c99dbf1d0...d00634abaa621227105dfad0456cd33e29dbc3c0) en se limitant à `demo2/index.html`, pas le seul dernier commit. Ne pas intégrer isolément par rapport au précédent lot court.

**Défaut reproduit nativement** : à 30 min, une ponctuelle Dos avec salle sans tirage confirmé avait déjà le choix transparent du lot court. Dès 35 min, elle pouvait faire passer un TRX présumé pour du travail du dos ciblé, et lancer sans prévenir. Les ponctuelles Pecs et Épaules pouvaient aussi prescrire ce TRX alors qu’un mouvement correspondant à l’objectif était confirmé. Le Dos riche passait de deux vraies familles à trois seulement à partir d’environ 70 min, bien que la séance de 60 min n’utilise que 41 min.

**Correction ciblée** : pour les nouvelles ponctuelles locales d’adultes en salle confirmée, matériel compatible et confirmé (ou mouvement sans station explicitement admis). Objectifs Dos, Pecs, Fessiers, Jambes et Épaules, à partir de 35 min hors Épaules, aussi corrigées au créneau court. Sous effort normal et sans raison d’alléger, le générateur présente d’abord les rôles directs complémentaires qui manquaient au modèle existant, puis garde les compléments pertinents déjà proposés ; l’allocateur conserve sa responsabilité sur temps, repos, séries, récupération et plafonds. Si aucun travail direct n’est faisable, l’écran garde le choix explicite de revoir l’objectif ou accepter la séance telle quelle quand elle est sûre. Pas de garantie d’utiliser 60/75/120 min. Pas de copie arbitraire de l’objectif secondaire du programme : la ponctuelle a son propre objectif et ses compléments.

## Résultats synthétiques

| Cas, durée demandée | Référence | Candidat |
|---|---|---|
| Dos équipé, 45 min | 39 min ; tirage horizontal et vertical ; presse et curl | 39 min ; tirage horizontal, vertical et bras tendus puis presse ; le curl cède la place |
| Dos équipé, 60 min | 41 min ; deux familles Dos | 49 min ; trois familles Dos, presse et curl maintenus |
| Dos sans tirage, 35 à 120 min | TRX non confirmé, pas d’avis ciblé | Aucun tirage supposé ; avis visible, alternative compatible sur acceptation explicite |
| Pecs, 60 min | 40 min ; presse, écartés, TRX non confirmé et triceps | 40 min ; presse, écartés, incliné confirmé et triceps |
| Épaules, 30 / 60 / 75 min | TRX non confirmé ; avant de l’épaule dominant ; à 75 min, 6 séries directes dont élévations latérales | Plus de TRX supposé ; presse + arrière direct à 60 min ; à 75 min, 6 séries directes également, arrière à la place des élévations latérales, sans gonfler le volume |
| Fessiers riche, 60 min | 60 min ; extension, kickback et abduction complétés par ischios/jambes/mollets | Même ordre, mêmes doses |
| Fatigue déclarée et Maison | Profils témoins natifs | Prescriptions strictement identiques au témoin, pas de hausse automatique |

Le banc mesure les niveaux 20/30/35/45/60/75/90/120 minutes dans chaque scénario pour tracer les seuils (y compris moteur non modifié pour des témoins). L’ouverture de l’aperçu Parcours, le lancement, les séries et la clôture au Journal ont été effectués dans l’UI Chromium avec des profils fictifs. Progression du programme inchangée à 1 dans tous les témoins Salle et à 0 dans le témoin Maison. L’ancienne ligne du Journal est identique octet pour octet sur chacun. Les inventaires sont des fixtures, aucune écriture dans un service réel.

- [Diagnostic 7 parcours natifs](https://github.com/onestride-fr/stride/actions/runs/49968449547), référence exacte `860dc2dd`.
- [A/B 6 parcours verts sur le candidat `35b0d40d`](https://github.com/onestride-fr/stride/actions/runs/49968798060), dont Maison, fatigue et Fessiers. Le premier test Épaules demandait trois rôles contre le plafond effectivement conservé : son assertion ne vaut pas validation. Le delta final ne change que les conditions spécifiques aux Épaules courtes ; verdict exact de ce chemin ci-dessous.
- [A/B Épaules sur le final `d00634ab` avec REC, RESET et BONUS](https://github.com/onestride-fr/stride/actions/runs/49968992593) : vert, REC-001 141 + 5, RESET-001 45, BONUS-001 vert.

## Limites

Pas de preuve de bénéfice sportif terrain ; pas d’appareil physique ; pas de nouvelle recette SW hors ligne sur ce delta. Le [lot court CH22](https://github.com/onestride-fr/stride/actions/runs/49968016052) a sa propre preuve PWA ; ce n’est pas celle d’une autre version. Pas de modification du lecteur, des charges, de la saisie, des sauvegardes, de l’architecture de partage, des éditions, des versions ou du tableau. Le [constat distinct du préremplissage du lecteur](https://github.com/onestride-fr/stride/blob/f35b70d791d1a54755866cef19202bb4902b67a7/ops/qa/salle-ch22-ponctuelle-verite/PWA-HOLD.md) n’est ni corrigé ni redéfini par ce lot.
