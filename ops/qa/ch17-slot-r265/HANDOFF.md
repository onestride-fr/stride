# CH17 — progression facultative d’une série réellement comparable

**Branche QA seulement.** [Delta produit `97228692362edec627bafc95d313e4c98c1ab8a3`](https://github.com/onestride-fr/stride/commit/97228692362edec627bafc95d313e4c98c1ab8a3), un seul fichier, parent `7899eda52ce50b4180da84c8d38ca6e0650dc203`. Appariement effectué sur la [composition CH17 figée](https://github.com/onestride-fr/stride/blob/3e04ae9c5a0d9bee89266bf9aff35eede7b9dd64/ops/qa/ch17-unified-r265/HANDOFF.md), sans fuzz, sans fusion ni publication. Le module lecteur ou ses réglages de saisie n’ont pas été modifiés.

## Manque observé

[Stock r265, 4/4 jobs](https://github.com/onestride-fr/stride/actions/runs/49944879644) : une série gardée au minimum avec effort normal pouvait cacher une autre série qui a déjà gagné une répétition à charge égale, avec effort facile des deux fois. Le vrai Parcours continue d’afficher un repère de maintien. Reproduit sur Chest Press et presse à jambes (Régulier), tirage horizontal et Hip Thrust (Expérimenté), programmes de 8 ou 12 semaines, autour des spécialisations pectoraux/dos/jambes/fessiers.

## Comportement candidat

Quand la cible ordinaire sur la série la plus basse est indisponible, la phase de progression peut proposer **un essai facultatif sur la seule série déjà en progrès**, sur appareil confirmé et avec la même charge. Deux séances clôturées, même exercice, même repos, prescription, salle et séries numérotées comparables. Pas de nouvelle suggestion après fatigue déclarée, baisse d’une autre série, changement de charge, repos, appareil, lieu, cas incomplet, doublon de numéro de série ou vieux cycle. La proposition reste sous la même limite de nombre de conseils que les autres repères. La charge et les répétitions en cours ne sont jamais préremplies avec le nouveau conseil. Aucune modification de la difficulté technique, de la variété, du volume, des seuils de récupération ou du parcours de séance.

## Preuves

- [A/B natif sur l’assemblage, 4/4](https://github.com/onestride-fr/stride/actions/runs/49945086307) : 44 scénarios appariés, 8 nouveaux conseils au bon emplacement, aucun dans les témoins négatifs. Pour chaque repère, la preuve d’un cycle précédent seul est insuffisante ; la proposition réapparaît quand le nouveau cycle a ses deux preuves propres. L’aperçu et le lancement restituent les mêmes plans, doses et Journal ; la saisie des reps reste manuelle. Profils et lignes d’historique fictifs dans ce banc, pas 44 séances clôturées.
- 4 réouvertures Chromium réellement hors ligne, service worker natif, 41 requêtes par parcours refusées par le serveur local, séance active et état inchangé. SHA-256 HTML composé exact en cache `edb4d427c6a1c9eda8165fc4d2c055f400be94d0b78351f02f9ae9bb0a6c74d5`. REC-001, RESET-001, BONUS-001 et Safety verts dans les deux bras.
- [Recette longitudinale Chromium, 2/2](https://github.com/onestride-fr/stride/actions/runs/49945285261) : deux cycles complets de quatre semaines pour Chest Press Régulier et Hip Thrust Expérimenté, changement de salle entre cycles. 48 paires de clôtures natives, mouvement/dose/Journal appariés. Dans les deux cas, nombre de conseils volontaires par cycle 0/0 → 1/1 : série 2 à même charge, sans préremplir cette valeur. Les deux premières expositions dans la nouvelle salle ne récupèrent aucune hausse, ni la charge de l'ancien poste. Il s’agit d’une preuve fonctionnelle sur profils fictifs, pas d’une mesure physiologique.

Ne pas publier le paquet de tests tel quel : mettre à jour le paquet/cache de la vraie livraison, vérifier la compatibilité avec les autres chapitres et faire la revue GPT indépendante. Pas de test physique ni de mise à jour interversions du présent delta. Les autres stations, niveaux et objectifs sont hors validation.
