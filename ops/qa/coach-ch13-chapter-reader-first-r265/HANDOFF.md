# Coach 2.0 — CH13 Salle, composition et porte d’intégration

**QA uniquement. Aucun déploiement, aucune fusion.** Le résultat se reconstruit dans `ops/qa/coach-ch13-chapter-reader-first-r265/prepare.py` ; aucun fichier de `demo2`, du Lab ou de l’Officielle n’a été modifié dans cette branche. Les arbres produits par le test sont des artefacts séparés, non des commits de release. GPT conserve la revue et l’intégration.

## Périmètres et ordre retenu

| Source | Décision |
| --- | --- |
| Démo r265 `aa755d1f`, base Guide/Variété/Progression `e6d1f895` | Départ des deux candidats. Le bloc `stridePriorityCalendarRegion … strideDraftPriorityCalendar` est identique au r265 publié et contient déjà la frontière `cbe88f4`, le calcul v2 4–6 (pas de repos inséré en tête, pas d’adjacence supplémentaire). Ne pas réimporter l’ancien script 4 jours sur ce socle. Le rafraîchissement du Guide `e6d1f895` reste identique, ancre et marqueur vérifiés. |
| Pont `456cbe1b` (déjà revu en isolation dans `73b6c2eb`) | **Arbre A, lecteur-pont.** Delta vérifié à l’octet près sur stock avant application au socle Guide. Lit Full Body, Haut/Bas, Split 5/6 et PPL6 déjà persistés, mais n’offre pas leur création ; aucune évolution de leur lecteur de séance. |
| Producteur `3f6bdd05` | **Arbre B, producteur.** Appliquer ses 39 remplacements sur le même socle Guide, pas au-dessus du pont de façon mécanique. Le PPL6 et le Split6 sont effectivement créés par l’UI lors de la recette ; le pont reste leur cible minimale de retour. |
| Calendrier `793be9a3` et `877368eb` | Un seul module issu de la grammaire structurée `877368eb`, avec portage des classes historiques `793be9a3` : ni…ni, j’peux / plus, préambules « en fait » / « finalement », alternatives selon les semaines. Rien n’est empilé ou écrasé, 174 assertions sur chaque candidat. La confirmation reste volontaire et la moindre ambiguïté reconnue ne propose aucun jour. |
| Cycles courts `5ad93445`, Course + Force + Jambes `c4f5f067`, Sport secondaire `ca960ff0` | Appliqués une fois sur A et B. Les deux notices utiles de séance courte sont conservées dans B : le manque éventuel et l’accès au complément calculé. Les créneaux, la récupération facultative et les mouvements repères déjà faits restent protégés par chaque delta. |
| CH15 Tronc `821ce29d` | **Variante A/B de collision — pas incluse dans le producteur principal.** Deux hunks s’appliquent strictement ; le hunk du contexte `strideApplyCycleStrategy` ne s’applique pas brut après CH13/Guide (première [recette rouge](https://github.com/onestride-fr/stride/actions/runs/49949429869)). Le seul appel ajouté est extrait textuellement du commit CH15 et réinséré avant `strideApplyCycleStrategy`, sans reprendre ses anciens voisins. Aucune modification du fichier ni de la branche CH15 d’origine. |

## Preuves du composé exact

[Recette principale du composé `29c5492d`](https://github.com/onestride-fr/stride/actions/runs/49949555500). 

- **PWA Chromium 7/7**, profils fictifs Full Body 2 et 3, Haut/Bas 4, Split5 et Split6, PPL6 neuf et PPL6 en cours de frontière. **64 prescriptions historiques et 64 nouvelles** exactes dans les paires prévues. Même origine, transitions stock → A → B → A hors réseau → B, vieux travailleurs redondants, un seul cache applicatif à la fois, SHA-256 du HTML et du parseur du bon cache contrôlés à chaque transition, reprise de séance à l’octet près puis **7 clôtures offline uniques**, aperçu prochain créneau et Journal identiques. Création des quatre formats interdite et édition sans écriture sur le pont. Dans le cas différé, la semaine en cours conserve ses rôles et le PPL6 devient lisible à sa frontière. Les comptes de prescriptions ne sont pas un compte de séances réalisées.
- **Contrats** : deux passes de 174 cas du calendrier, et Safety / REC-001 / RESET-001 / BONUS-001 sur A et B. La clé de ressource du parseur est changée en v4 exclusivement dans les artefacts QA.
- **Collision CH13 + CH15** : [cas Raquette/Fessiers/Haut](https://github.com/onestride-fr/stride/actions/runs/49949555500/job/153957714097), deux vraies semaines, 8 créneaux (dont 2 récupérations facultatives), deux Bas B avec un seul Pallof de deux séries chacun, aucune donnée/dose/durée supplémentaire ou abandon du rappel.
- [Calendrier et stratégie natifs](https://github.com/onestride-fr/stride/actions/runs/49949555500/job/153957714116) : cinq profils par arbre, 42 clôtures fictives au total, 12 récupérations passées et 10 reprises. Premier créneau Fessiers + Haut à quatre jours = Haut A sur les deux arbres ; ordres 5/6 préservés, séances Haut/Bas 4 et PPL3 témoins inchangées. Ce compte est distinct des sept chemins PWA.
- [Témoin CH15 actif sur quatre semaines, vert](https://github.com/onestride-fr/stride/actions/runs/49949770160/job/153958431558) : Haut/Bas 4×75 avancé, 16 clôtures par bras, quatre Haut B avec flexion machine au lieu d’un Pallof redondant, 32 doses voisines exactes. La première exécution [rouge](https://github.com/onestride-fr/stride/actions/runs/49949555500/job/153957714069) n’avait demandé que deux semaines au scénario alors que le comparateur exige quatre substitutions ; elle obtenait 2 substitutions conformes, puis refusait le compte incomplet. Relance sur quatre semaines avec le même comparateur et les mêmes artefacts, pas d’assertion affaiblie. Bilan : dix jobs verts de la recette principale et ce onzième scénario vert à part.

Empreintes SHA-256 (HTML / worker QA / parseur) :
- A : `c81a512fdab7e5929cedfa0aa3a5abe728419f973bdb801ae48420c75bbb2eca` / `12015359a77a1e775eb21dc97173c9d6cfd61d95eafa1b49ac73f1ebf45718b5` / `ea8d051272a60be312ffdc1849d980c14489b6325496655335f014be408cbabd`.
- B : `5ab8019299ee0290a1c6474a30cf0531b60e06d55f2961f089b5edd421732ff7` / `7073168610a3c60c2b3755490ad542412716760d6ebc6a24fcb8b58756ac89e0` / même parseur.
- B + CH15 (témoin seulement) : `7f98e0410503b949cb4699cf0f0cf17a0e3c71e4108179f184529031090f4fe2` / `53c86c6bb779549d17720150959fcea78c36d5e35afa161556b8b2a1c5c567e3` / même parseur.

## Gates qui demeurent

1. Revue indépendante et un vrai build versionné du **pont A** sur la composition finale de GPT. Les estampilles du harnais ne sont pas à publier. Rejouer les tests sur les octets du vrai build.
2. Le retour B directement vers **r265 public** reste non compatible pour les nouveaux formats. Avant d’autoriser leur création : rendre A minimal pour le rollback, résoudre le cas des onglets/anciens clients r265 encore actifs ou offline, valider le chemin sur appareil physique et établir le protocole de retour vers A. Ne pas imposer un rechargement destructif d’une séance active. Aucun test de conflit d’écritures concurrentes ou multiappareil dans ce dossier.
3. Pas de preuve de publication, d’efficacité sportive sur personnes réelles ni de couverture exhaustive des 37 chapitres. CH15 reste un candidat séparé ; les tests de collision sont un élément de composition, pas une décision de fusion.
