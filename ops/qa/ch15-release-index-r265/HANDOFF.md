# Coach 2.0 — Chapitre 15, dossier unique de revue

**Candidat QA seulement.** Repartir de r265 : aucune modification d’édition, aucune fusion, aucune activation de fiche, aucun changement des routines communes d’exécution ou des données. [Recette sur les mêmes octets : 19/19](https://github.com/onestride-fr/stride/actions/runs/49962023886).

## Identité et recette reproductible

- HTML Git **blob** `6192f148f4a65776516cc2a5c566c8ebf9f20591`, SHA256 `6b638b6e0961e3c5b693bd1d9791a10e7377aead079fb078bf14d67340de0a8e`.
- Module familles inchangé, Git blob `81c080b893d45f59c0559feb9769d03e8d36cd29`.
- Depuis `6a9738914dc465625ed34a02da4bb3a9dbb1de11`, exécuter `bash ops/qa/ch15-release-index-r265/prepare.sh` ; sortie `/tmp/ch15-release`. Le manifeste fournit les ancres, `run.sh` rejoue chaque cas via `CASE`, la racine r265 et les comparateurs intermédiaires ne sont pas modifiés.
- Provenance : [paquet familles, lieu et maintien poulie `826f9402`](https://github.com/onestride-fr/stride/blob/21105e747aeb3a287067aa76a21dc4d948d0dc2a/ops/qa/ch15-venue-reference-union-r265/HANDOFF.md) → [charnière `98586031`](https://github.com/onestride-fr/stride/blob/8937855d41ac1dbf49ff2f7272882d416e399a86/ops/qa/ch15-posterior-hinge-family-r265/HANDOFF.md) → [poussée verticale `d73d0075` reprise à l’identique hors ancre](https://github.com/onestride-fr/stride/blob/1bce7e26ba52946dafed8be1fac23b55e66fe6e1/ops/qa/ch15-vertical-push-family-r265/HANDOFF.md). Les deux blobs seuls sont reconstruits et vérifiés. L’unique collision est textuelle dans le filtre des messages d’aperçu : l’adaptateur positionne la notice épaules après la notice charnière, garde toutes les précédentes et vérifie l’unicité des fonctions/conditions. Aucune règle sportive fusionnée à la main. Si CH14 est déjà importé, réutiliser son unique helper exact, jamais deux définitions. Aucun hunk CH13, CH16 ou CH17 repris.

## Validation, départ, comparateurs

| Cas | Preuve sur le blob complet |
|---|---|
| Tirages / équipement | 24 séances par bras, 16 équivalences horizontales et 144 doses voisines égales ; la télémétrie de légende du créneau 3 ne modifie pas la dose. Trajectoires Salle 5 et 6 créneaux également vertes. |
| Rotation provisoire Salle A→B→A | Trois bras × 16 parcours terminés, bascule au Hack confirmé en salle B uniquement aux créneaux 6 et 8. Dans le même programme, la poussée poulie est conservée en A puis au retour (6 créneaux) ; 37 kg fictifs retrouvés au départ, presse B démarre à 0 puis retrouve ses 11 kg fictifs, retour A retrouve ses propres 20 kg fictifs. Journal/programme/reprise préservés aux changements ; ces charges viennent des fixtures/saisies, pas de recommandations. |
| Maintien poulie et dose | Régime 3×75 : 12/12, 84 doses voisines égales à historique identique ; trois quatrièmes séries seulement si le mécanisme CH14 existant l’admet. Un écart d’une série de hip thrust sur certaines trajectoires indépendantes est enregistré (historiques réellement différents), pas masqué. Régime 2×60 conserve le repère. Douleur/perte matériel : maintien initial, puis pas de poulie après contre-indication. |
| Poussée verticale | Épaules+Jambes 3×75, huit semaines complètes : 8/8 Haut A prennent l’haltère pratiqué dans ce lieu à la place d’une machine présumée ; 64 doses voisines intacts à historique identique. Slot 3×45 et banc absent vérifiés. Ni dose ni charge transférée. |
| Charnière | Dans deux inventaires sans leg curl et avec marge réelle sous le plafond, 4 Bas B sur 4 par cas, 56 doses voisines intacts ; 2×10–12, repos 90 s, 6 min dans le créneau choisi. L’aperçu précise que ce n’est pas une flexion de genou. Contre-exemples douleur, leg curl seulement présumé et journal partiel verts. |
| Courts / Maison / règles existantes | Salle 2×35 : 8 séances exactement identiques ; Maison tapis : 16 séances identiques. REC, RESET, BONUS et sécurité exécutés sur le blob avant les scénarios. |

PWA Chromium : montée stock → candidat exact → retour stock, avec réel service worker et origine refusant les sondes non mises en cache. À la montée et à la descente, ancien worker redondant et octets effectivement servis vérifiés. Deux séries de planche exécutées pendant coupure ; reprise, Journal et séance active préservés au retour arrière. Seules les **clés locales** de cache du banc sont renommées pour observer les versions ; aucun SW produit retouché.

## Limites avant publication

Aucun téléphone physique ni donnée réelle. Variantes catalogue inactives (y compris fentes, Smith, RDL barre et variantes de pompes) non débloquées, aucun nouveau visuel. Les lots latéraux indépendants non présents dans le graphe ne sont pas implicitement intégrés : transparence matériel `131372ab` et tirage unilatéral `3ab66bd0`. Le test de retour stock concerne CH15 sans nouveau format d’exécution ; il ne valide pas la migration d’un autre chapitre ni l’Officielle. Premier démarrage du CI interrompu par référence donneuse absente d’un checkout peu profond ; fetch explicite et recette finale verte.
