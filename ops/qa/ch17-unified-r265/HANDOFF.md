# CH17 — composition de trois lots Salle sur la base r265

Cette branche est **uniquement QA**. Le dépôt ne contient pas de nouvelle édition. Aucune fusion, intégration Démo, modification du Lab ou de l’Officielle. Toute adoption relève de la revue indépendante et de l’intégration par GPT.

## Sources et compatibilité

- Base `aa755d1f867e1552e5397082cbdd9b6f91a4ae11`. Continuité multi-cycles reconstruite au [blob HTML exact `f16bf7c6`](https://github.com/onestride-fr/stride/blob/e33f0fa1d4351b1fc1246da0a3f19ae26b183a81/ops/qa/salle-r265-ch17-combined-native/HANDOFF.md), avec le catalogue, le module et le service worker de ce même banc.
- [Force `4f909e09`](https://github.com/onestride-fr/stride/commit/4f909e09ea1443bec80d32051fbeed1764dd75c6), seulement le module Force, SHA-256 `dddb482e63eac6bdb5645c7dffd43d8d5874c9649fef86d20f87d3bf4a9f7d40`.
- [Consolidation `7899eda5`](https://github.com/onestride-fr/stride/commit/7899eda52ce50b4180da84c8d38ca6e0650dc203), seulement le delta de l’index. Contexte exact, sans conflit ni fuzz sur le candidat multi-cycles ; deux scripts HTML classiques analysés sans erreur de syntaxe. Assemblage fonctionnel mesuré : blob `3805f78635867c638a739e11e34c447df9286390`, SHA-256 HTML `bf0d994cb44f68bd5b5ed7b4a6409106cfb270e834bc5626ea1bd9670a41f819`.

`bash ops/qa/ch17-unified-r265/stage.sh` (dans un checkout de la branche, sur une machine de recette) reconstruit cinq paquets sous `/tmp/ch17-unified` et vérifie que le dépôt ne modifie aucun fichier d’édition.

## Vérification

[Recette composée `49940918269`](https://github.com/onestride-fr/stride/actions/runs/49940918269) **7/7**. Baseline des conseils : le paquet multi-cycles sans les deux derniers deltas ; témoins d’extension : le paquet composé auquel est retirée **seulement** la couverture évaluée.

- Deux jobs de scénarios à 8 et à 12 semaines : 30 scénarios Force appariés, 8 conseils invalides en moins et deux conseils légitimes conservés ; 20 scénarios de consolidation appariés, six répétitions de conseil neutralisées. Doses, plans, lancement et Journal conservés. Safety, REC-001, RESET-001 et BONUS-001 verts dans ce périmètre.
- 20 trajectoires de programmes fictifs, 740 créneaux par version : exercices, séries, repos, répétitions, durées et rôles inchangés ; quatre vrais conseils de progression Force maintenus. Les historiques sont simulés par le banc : ce nombre n’est **pas** un nombre de clôtures utilisateur.
- Quatre réouvertures Chromium (Force et consolidation, à deux horizons) sur le paquet exact : travail et Journal conservés, service worker natif, 41 requêtes par scénario refusées par le serveur local, modules / index vérifiés octet par octet. Pas d’appareil physique.
- Cinq parcours natifs de cycles successifs **verts** : **104 paires de clôtures**. Cibles positives, contrôle → composé, cycle 1 / cycle 2 : Curl 0/0 → 2/2 ; Reverse Fly 0/0 → 1/1 ; Élévation latérale témoin 0/0 → 0/0 ; charnière kettlebell 0/0 → 1/1 ; Goblet squat 0/0 → 2/2. Plans, doses et comptes de séries identiques ; Journal apparié quand contrôlé, ordre et réouverture intacts. Les contre-épreuves de charnière écartent la variante voisine, une autre salle, un conflit le même jour et le matériel absent. Les conseils auparavant répétés 4/4 sur Curl et Goblet passent à 2/2 : les logs attribuent les autres à la consolidation sur série inchangée, pas à une perte de dose ni à une suppression d’un gain mesuré.

Le paquet de test à hash fonctionnel conserve volontairement la révision SW r265 : **ne pas publier ce paquet tel quel**. Pour une livraison, nouvelle clé de cache distincte, URL/version Force coordonnée dans le HTML et le précache, et preuve de cache/réinstallation exigées. La recette de transition installe ces deux métadonnées sur une copie **éphémère**, puis rejoue r265 → composé → r265 à deux onglets. Elle ne modifie aucun fichier produit de la branche.

## Avant clôture du chapitre

- Revue indépendante des trois deltas et composition finale contre la base Démo réellement choisie par GPT. Le blob hérité `f16bf7c6` est déjà un candidat précomposé avec le catalogue et les retours Salle de sa recette ; ce n’est pas un delta pur à transplanter sur un autre état. Vérifier les dépendances et préserver les remises CH13/14/15/16 ; ne pas recopier l’index entier sur la Démo. Aucun verdict de ce banc ne vaut validation GPT.
- Recette physique du retour d’interruption, de la machine différente, de la reprise réseau et de la mise à jour PWA sur téléphone. Pas de test multiappareil ni d’écritures concurrentes.
- Restent hors périmètre ou partiels : extension à tous les objectifs, exercices et niveaux (en particulier débutant et Maison), assistance et charges non directement comparables, périodisation générale et décharge globale, recommandations de charge lorsqu’elles ne reposent pas sur une preuve comparable. Ne pas élargir automatiquement les prescriptions à partir de ces résultats.
