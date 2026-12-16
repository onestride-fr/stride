# CH15 Salle — dossier de consolidation des familles d’exercices
**Recette isolée, aucun déploiement.** Exécution [49934315903](https://github.com/onestride-fr/stride/actions/runs/49934315903). Recette figée au commit `6238066afeb1a33b0d9821e815656501c905484e`.

## Périmètre
- Base Démo r265 `aa755d1f867e1552e5397082cbdd9b6f91a4ae11`, fichier Git `c0946665f3904760cc4aaa23e335083954ecc64b`.
- TRX `194a83c6031860d8a90a6389c7b7d154ed3b6521`, complément Dos `ed4637dfce4286d7e3d17720b496de5af235dc86`, charnière `9996f86d350f72709d3649e6baf8e92f5b899c1b`, step-up `a3605addc4ac999c18e5a6ca9e7388758f2d257a`.
- Composition de chaque **version finale contre r265**, et non des seuls cherry-picks. Le dernier commit charnière ne contient pas son habilitation de départ.
- Produit isolé dans `composed.patch` (seul `demo2/index.html` ; pas de cache, catalogue, visuel, lecteur, sauvegarde, Lab ou CH16). Voir `prepare.sh` pour l'autre construction à partir des quatre arbres Git.


## Résultat vérifié : 7 jobs natifs sur 7
Le diff isolé appliqué à r265 produit le blob Git `9af2f6c7478ddb8a9291bcac324874b202ab7495`, SHA256 `9f4390ec7e52e32a509f8fb1349399801b21b1f45bf175100bc3424e84948119`. La construction via les quatre arbres testée dans Actions et l’application stricte du patch avec calcul indépendant du blob concordent. En local de revue : `git apply --check ops/qa/salle-r265-ch15-combined-native/composed.patch`, appliquer uniquement sur r265 propre, puis `git hash-object demo2/index.html`. Ne pas fusionner les scripts ou workflows QA dans la publication.

| Programme sur huit semaines | Avant → après | Clôtures par bras | Autres effets |
|---|---|---:|---|
| Salle Pecs équilibré, Régulier, 2×45 | 0 → 16 substitutions presse présumée par TRX confirmé | 16 | 64 doses voisines mêmes séries/répétitions/repos ; 63/64 JSON exact, sur hip la justification change mais reste `hold`. 40–42 → 40 min. |
| Salle Dos + jambes, Régulier, 3×60 | 0 → 8 extensions d’épaule pullover sur le deuxième haut de chaque semaine ; rowing maintenu sur Haut A | 24 | 152 doses voisines mêmes séries/rép./repos/minutes/intensité ; 148 JSON exact, 4 changements de raison `hold` sur le rowing repère, aucun conseil d'augmenter la dose. |
| Salle Fessiers + haut, Expérimenté, 3×90 | 0 → 12 step-ups sur support confirmé à la place de presses seulement présumées, mêmes crédits et séries | 24 | 202 doses communes JSON exact ; séances et repères haut inchangés, les substitutions prennent 1 min de plus et restent dans le budget. |
| Salle Équilibre, Régulier, Haut/Bas 4×60, pratique récente kettlebell | 0 → 1 charnière complémentaire sollicitée à la séance 4 avec le leg curl conservé | 32 | 49 → 55 min pour cette séance ; chaque prescription stock reste strictement identique sur 32 séances. Le conseil reste conditionnel et ne s'active pas artificiellement plus tard si le nouvel historique ou les caps ne l’autorisent pas. |

Total non redondant des **quatre cycles positifs : 96 clôtures par bras**. Les signatures de listes distinctes sur huit semaines sont 3→3, 3→3, 6→6, 4→5 : meilleure **complémentarité et adéquation à l’inventaire**, pas une promesse de renouveler toutes les listes chaque semaine. Témoins séparés : 24 clôtures par bras inventaire mixte (12 step-ups, zéro charnière sur spécialisation 3 jours), 41 par bras sur 14 profils/témoins négatifs (dont Maison et PPL explicite, sans nouveau témoin débutant dans la composition), 16 par bras sur trois programmes commencés (recharge entre semaines 1 et 2, prescriptions et repères exacts). Safety, REC-001, RESET-001, BONUS-001 verts sur les deux arbres.

**À la revue GPT** : compiler les conflits avec d'autres CH13/CH15/CH17 avant réintégration (seam commun dans la construction des prescriptions) et rejouer sur l’assemblage de publication. Pas de preuve pour le rechargement PWA hors ligne, pour le téléphone réel, ni pour l'ensemble du catalogue ou des niveaux. Un résultat vert n’autorise aucun déploiement.

## Recette
Profils fictifs et horloge simulée. Objectifs → Parcours → aperçu → C'est parti → reprise navigateur → clôture et Journal. Témoins contrôle matériel, restriction, domicile, PPL explicite, changement après une semaine réellement clôturée et annulation d'édition. Le scénario inventaire commun ajoute une pratique passée sûre de la charnière au profil fessiers 3 jours du step-up : l’inventaire commun seul ne doit pas activer la règle charnière 4 jours/équilibre, et ce test ne prétend pas appliquer les quatre règles sur une même séance. Les résultats du job n'établissent pas la qualité clinique ni le renforcement réel d'un athlète. Chromium avec PWA/service worker bloqué par le banc ; tests hors-ligne/appareil physique restent hors du lot. La recette de composition ne remplace pas celle de l'intégration finale avec d'autres chapitres.

Aucun élargissement automatique de la règle de sécurité ou d'activation d'exercices absents. RDL, pompes classiques, genoux et inclinées hors de ce lot ; prérequis catalogue/visuel conservés. Ni déploiement, ni modification de profil réel.
